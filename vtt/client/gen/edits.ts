// Edições à mão dos mapas gerados (todos os geradores): objetos do gerador movidos, girados, redimensionados,
// renomeados ou apagados; objetos e textos novos; terreno pintado por célula; paredes e portas desenhadas.
// Tudo é guardado como diferença sobre o mapa da semente: sem edição, o mapa sai igual ao gerado.
import type { DoorType } from "./dungeon.ts";
import type { Built } from "./types.ts";

export type Material = "chao" | "grama" | "terra" | "areia" | "neve" | "agua" | "rocha" | "madeira";
export const MATERIAL_LABEL: Record<Material, string> = {
  chao: "Chão", grama: "Grama", terra: "Terra", areia: "Areia", neve: "Neve", agua: "Água", rocha: "Rocha (parede)", madeira: "Madeira",
};

/** Objeto do gerador: posição nova, ângulo (rad), tamanho (raio em células) ou apagado. */
export interface ObjEdit { x?: number; y?: number; a?: number; r?: number; del?: boolean }
/** Objeto novo (k = tipo do próprio gerador, ou "text" para um texto escrito no mapa). */
export interface Added { id: string; k: string; x: number; y: number; r: number; a: number; name?: string }
export interface EdDoor { x1: number; y1: number; x2: number; y2: number; type: DoorType }

export interface MapEdits {
  objs: Record<string, ObjEdit>;
  added: Added[];
  names: Record<string, string>;            // nome de objeto do gerador (vila, rótulo…) → texto novo ("" = some)
  paint: Record<string, Material | "">;     // "x,y" → material ("" = volta ao terreno do gerador)
  walls: number[];                          // segmentos [x1, y1, x2, y2, …] em células
  doors: EdDoor[];
  title?: string;
}

export const emptyEdits = (): MapEdits => ({ objs: {}, added: [], names: {}, paint: {}, walls: [], doors: [] });

export function isEmpty(e: MapEdits | null | undefined): boolean {
  return !e || (!Object.keys(e.objs).length && !e.added.length && !Object.keys(e.names).length && !Object.keys(e.paint).length
    && !e.walls.length && !e.doors.length && !e.title);
}

/** Aceita o que veio do servidor (ou de uma versão antiga) e completa os campos. */
export function normalizeEdits(v: unknown): MapEdits {
  const e = (v && typeof v === "object" ? v : {}) as Partial<MapEdits>;
  return {
    objs: e.objs && typeof e.objs === "object" ? e.objs : {},
    added: Array.isArray(e.added) ? e.added : [],
    names: e.names && typeof e.names === "object" ? e.names : {},
    paint: e.paint && typeof e.paint === "object" ? e.paint : {},
    walls: Array.isArray(e.walls) ? e.walls : [],
    doors: Array.isArray(e.doors) ? e.doors : [],
    ...(typeof e.title === "string" && e.title ? { title: e.title } : {}),
  };
}

// ─── Objetos ─────────────────────────────────────────────────────────────────

/** O que o editor enxerga de cada objeto (em células). name: dá para renomear. */
export interface GenObj { id: string; k: string; x: number; y: number; r: number; a: number; name?: string; added?: boolean }
export type ObjInfo = Omit<GenObj, "id" | "added">;

/**
 * Lista do gerador com as edições: cada item ganha um id estável (prefixo + índice na lista gerada),
 * os apagados somem e os movidos trazem posição, ângulo, tamanho e nome novos. src = o item original.
 */
export function editedList<T>(list: T[], prefix: string, e: MapEdits | undefined, info: (t: T) => ObjInfo): { o: GenObj; src: T }[] {
  const out: { o: GenObj; src: T }[] = [];
  list.forEach((src, i) => {
    const id = `${prefix}${i}`;
    const ed = e?.objs[id];
    if (ed?.del) return;
    const base = info(src);
    const name = e && Object.hasOwn(e.names, id) ? e.names[id] : base.name;
    out.push({ src, o: { ...base, id, x: ed?.x ?? base.x, y: ed?.y ?? base.y, a: ed?.a ?? base.a, r: ed?.r ?? base.r, ...(name !== undefined ? { name } : {}) } });
  });
  return out;
}

/** Objetos novos destes tipos. */
export const addedOf = (e: MapEdits | undefined, kinds: readonly string[]): GenObj[] =>
  (e?.added ?? []).filter((a) => kinds.includes(a.k)).map((a) => ({ ...a, added: true }));

/** Semente dos detalhes aleatórios de um objeto novo (o mesmo id desenha sempre igual). */
export function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return (h % 999999) + 1;
}

// ─── Pintura ─────────────────────────────────────────────────────────────────

export const cellKey = (x: number, y: number) => `${x},${y}`;
export function paintedCells(e: MapEdits | undefined): { x: number; y: number; m: Material }[] {
  const out: { x: number; y: number; m: Material }[] = [];
  for (const [k, m] of Object.entries(e?.paint ?? {})) {
    if (!m) continue;
    const [x, y] = k.split(",").map(Number);
    if (Number.isFinite(x) && Number.isFinite(y)) out.push({ x, y, m });
  }
  return out;
}

/** Cor de cada material no estilo do mapa. */
export type PaintLook = Partial<Record<Material, string>>;

/** Pinta as células por baixo dos objetos (o gerador chama no meio do desenho). Ignora a transformação do contexto. */
export function drawPaint(ctx: CanvasRenderingContext2D, e: MapEdits | undefined, cell: number, look: PaintLook) {
  const cells = paintedCells(e);
  if (!cells.length) return;
  const rock = new Set(cells.filter((p) => p.m === "rocha").map((p) => cellKey(p.x, p.y)));
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const { x, y, m } of cells) {
    ctx.fillStyle = look[m] ?? "#888";
    ctx.fillRect(x * cell - 0.5, y * cell - 0.5, cell + 1, cell + 1);
  }
  // marolas na água e borda escura na rocha
  ctx.lineWidth = Math.max(1, cell * 0.05);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  for (const { x, y, m } of cells) {
    if (m !== "agua") continue;
    const yy = (y + 0.45 + ((x * 7 + y * 3) % 3) * 0.12) * cell;
    ctx.moveTo((x + 0.2) * cell, yy);
    ctx.quadraticCurveTo((x + 0.45) * cell, yy - cell * 0.15, (x + 0.75) * cell, yy);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.6)";
  ctx.lineWidth = Math.max(1, cell * 0.1);
  ctx.beginPath();
  const w = rockWalls(rock);
  for (let i = 0; i < w.length; i += 4) {
    ctx.moveTo(w[i] * cell, w[i + 1] * cell);
    ctx.lineTo(w[i + 2] * cell, w[i + 3] * cell);
  }
  ctx.stroke();
  ctx.restore();
}

/** Bordas das células de rocha que encostam em célula sem rocha (paredes para a iluminação), emendadas em linhas. */
export function rockWalls(rock: Set<string>): number[] {
  const h = new Map<number, number[]>(); // y da borda → x das células (borda horizontal)
  const v = new Map<number, number[]>(); // x da borda → y das células (borda vertical)
  const push = (m: Map<number, number[]>, k: number, n: number) => (m.get(k) ?? m.set(k, []).get(k)!).push(n);
  for (const key of rock) {
    const [x, y] = key.split(",").map(Number);
    if (!rock.has(cellKey(x, y - 1))) push(h, y * 2, x);
    if (!rock.has(cellKey(x, y + 1))) push(h, (y + 1) * 2 + 1, x); // ímpar: lado de baixo (não emenda com o de cima de outra)
    if (!rock.has(cellKey(x - 1, y))) push(v, x * 2, y);
    if (!rock.has(cellKey(x + 1, y))) push(v, (x + 1) * 2 + 1, y);
  }
  const out: number[] = [];
  const runs = (ns: number[], emit: (a: number, b: number) => void) => {
    ns.sort((a, b) => a - b);
    let s = ns[0];
    for (let i = 1; i <= ns.length; i++) {
      if (i < ns.length && ns[i] === ns[i - 1] + 1) continue;
      emit(s, ns[i - 1] + 1);
      s = ns[i];
    }
  };
  for (const [k, xs] of h) runs(xs, (a, b) => out.push(a, k >> 1, b, k >> 1));
  for (const [k, ys] of v) runs(ys, (a, b) => out.push(k >> 1, a, k >> 1, b));
  return out;
}

// ─── Portas e textos ─────────────────────────────────────────────────────────

/** Portas desenhadas no editor viram portas da página (mesmos tipos e cores da masmorra). */
export function doorOut(d: EdDoor): NonNullable<Built["doors"]>[number] {
  return {
    x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2,
    open: d.type === "ajar", locked: d.type === "locked", secret: d.type === "secret", seeThrough: d.type === "portcullis",
    seal: d.type === "magic" || d.type === "puzzle" ? d.type : undefined,
  };
}

/** Cores do texto escrito no mapa. */
export interface TextLook { fill: string; halo: string }

function drawTexts(cv: HTMLCanvasElement, texts: GenObj[], cell: number, look: TextLook) {
  if (!texts.length) return;
  const ctx = cv.getContext("2d")!;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const t of texts) {
    const fs = Math.max(6, t.r * cell);
    ctx.font = `700 ${fs}px "Palatino Linotype", Georgia, serif`;
    ctx.save();
    ctx.translate(t.x * cell, t.y * cell);
    if (t.a) ctx.rotate(t.a);
    ctx.lineWidth = fs * 0.22;
    ctx.strokeStyle = look.halo;
    ctx.strokeText(t.name ?? "", 0, 0);
    ctx.fillStyle = look.fill;
    ctx.fillText(t.name ?? "", 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** Tipos que o editor oferece e como o gerador aplica: preenchido por cada gerador no Built. */
export interface EditInfo {
  objects: GenObj[];                               // já com as edições (inclui os textos novos)
  palette: { k: string; label: string; r: number }[];
  materials: Material[];
  nativePaint?: boolean;                           // caverna: o pincel muda o piso de verdade
  rotate?: boolean;                                // os objetos giram
}

/**
 * Parte comum depois do gerador: título novo, paredes da rocha pintada e as desenhadas, portas novas
 * e textos escritos por cima do desenho.
 */
export function finish(b: Built, e: MapEdits | undefined, info: Omit<EditInfo, "objects"> & { objects: GenObj[] }, text: TextLook): Built {
  const texts = (e?.added ?? []).filter((a) => a.k === "text").map((a) => ({ ...a, added: true }));
  const out: Built = { ...b, edit: { ...info, objects: [...info.objects, ...texts] } };
  if (!e || isEmpty(e)) return out;
  const title = e.title?.trim();
  const rock = new Set(paintedCells(e).filter((p) => p.m === "rocha").map((p) => cellKey(p.x, p.y)));
  const walls = [...(b.walls ?? []), ...(info.nativePaint ? [] : rockWalls(rock)), ...e.walls];
  const doors = [...(b.doors ?? []), ...e.doors.map(doorOut)];
  return {
    ...out,
    ...(title ? { title, notes: b.notes?.replace(b.title, title) } : {}),
    ...(walls.length ? { walls } : {}),
    ...(doors.length ? { doors } : {}),
    render: (cell, gm) => {
      const cv = b.render(cell, gm);
      drawTexts(cv, texts, cell, text);
      return cv;
    },
  };
}

// ─── Guardar na campanha ─────────────────────────────────────────────────────

/** JSON com as chaves em ordem (a mesma lugar dá sempre a mesma chave). */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

/** Id do mapa na coleção "maps": gerador + semente + parâmetros (FNV-1a de 64 bits em base 36). */
export function mapId(kind: string, seed: string, params: Record<string, unknown>): string {
  const s = `${kind}|${seed}|${stable(params)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
  }
  return `map-${h1.toString(36)}${h2.toString(36)}`;
}
