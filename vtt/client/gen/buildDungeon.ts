import type { Rect } from "../../shared/types.ts";
import { generateDungeon, type Dungeon, type DungeonSize, type Prop, type PropKind } from "./dungeon.ts";
import { doorKey, dungeonNotes, numberSpot, renderDungeon, roundWallSegments, wallSegments } from "./dungeonDraw.ts";
import { areaAt } from "./dungeonEdit.ts";
import { addedOf, drawPaint, finish, type GenObj, type MapEdits } from "./edits.ts";
import { STYLES, type StyleName } from "./ink.ts";
import type { Theme, Title } from "./names.ts";
import type { Built, Maker } from "./types.ts";

export interface DungeonOpts { seed: string; size: DungeonSize; theme: Theme; style: StyleName; title?: Title }

export function makeDungeon(o: DungeonOpts): Maker {
  const d = withUids(generateDungeon({ seed: o.seed, size: o.size, theme: o.theme, title: o.title }));
  return (e, edited) => builtFromDungeon(edited ?? d, o, e);
}

export function buildDungeon(o: DungeonOpts): Built {
  return makeDungeon(o)();
}

/** Cada sala ganha um id que não muda quando o editor de salas move ou apaga outras. */
export function withUids(d: Dungeon): Dungeon {
  d.areas.forEach((a, i) => (a.uid ??= i));
  return d;
}

export const PROP_PALETTE: { k: PropKind; label: string; r: number }[] = [
  { k: "chest", label: "Baú", r: 0.5 }, { k: "barrel", label: "Barril", r: 0.5 }, { k: "crate", label: "Caixa", r: 0.5 },
  { k: "table", label: "Mesa", r: 1 }, { k: "bed", label: "Cama", r: 1 }, { k: "shelf", label: "Estante", r: 1 },
  { k: "column", label: "Coluna", r: 0.5 }, { k: "statue", label: "Estátua", r: 0.5 }, { k: "altar", label: "Altar", r: 0.75 },
  { k: "throne", label: "Trono", r: 0.75 }, { k: "sarcophagus", label: "Sarcófago", r: 1 }, { k: "fountain", label: "Fonte", r: 1 },
  { k: "well", label: "Poço", r: 0.75 }, { k: "brazier", label: "Braseiro", r: 0.5 }, { k: "cage", label: "Jaula", r: 0.75 },
  { k: "pit", label: "Fosso", r: 0.75 }, { k: "circle", label: "Círculo mágico", r: 1 }, { k: "rubble", label: "Escombros", r: 0.5 },
  { k: "bones", label: "Ossos", r: 0.5 }, { k: "rug", label: "Tapete", r: 1 }, { k: "hearth", label: "Lareira", r: 0.75 },
  { k: "counter", label: "Balcão", r: 1 }, { k: "pew", label: "Banco", r: 1 }, { k: "stairsDown", label: "Escada para baixo", r: 0.75 },
  { k: "stairsUp", label: "Escada para cima", r: 0.75 },
];

const propInfo = (p: Prop) => ({ k: p.kind, x: p.x, y: p.y, r: Math.max(p.w, p.h) / 2, a: p.vertical ? Math.PI / 2 : 0 });
function propAt(src: Prop | null, k: PropKind, x: number, y: number, r: number, a: number): Prop {
  const base = src ? Math.max(src.w, src.h) / 2 : 0.5;
  const s = r / base;
  return { kind: k, x, y, w: (src?.w ?? 1) * s, h: (src?.h ?? 1) * s, ...(Math.abs(Math.sin(a)) > 0.7 ? { vertical: true } : {}) };
}

/** Objetos das salas com as edições (id = sala estável + índice) e os objetos novos, cada um na sala onde caiu. */
function editProps(d: Dungeon, e: MapEdits | undefined): { d: Dungeon; objects: GenObj[] } {
  const objects: GenObj[] = [];
  const areas = d.areas.map((a, ai) => {
    const props: Prop[] = [];
    a.props.forEach((p, i) => {
      const id = `p${a.uid ?? ai}:${i}`;
      const ed = e?.objs[id];
      if (ed?.del) return;
      const b = propInfo(p);
      const o: GenObj = { id, ...b, x: ed?.x ?? b.x, y: ed?.y ?? b.y, r: ed?.r ?? b.r, a: ed?.a ?? b.a };
      objects.push(o);
      props.push(o.x === b.x && o.y === b.y && o.r === b.r && o.a === b.a ? p : propAt(p, p.kind, o.x, o.y, o.r, o.a));
    });
    return props;
  });
  const extra = addedOf(e, PROP_PALETTE.map((p) => p.k));
  for (const a of extra) {
    const at = areaAt(d, a.x, a.y);
    areas[at >= 0 ? at : 0]?.push(propAt(null, a.k as PropKind, a.x, a.y, a.r, a.a));
    objects.push(a);
  }
  if (!e) return { d, objects };
  return { d: { ...d, title: e.title?.trim() || d.title, areas: d.areas.map((a, i) => (areas[i] === a.props ? a : { ...a, props: areas[i] })) }, objects };
}

/** Monta o resultado a partir de uma masmorra (gerada ou editada à mão no estúdio). */
export function builtFromDungeon(d0: Dungeon, o: Pick<DungeonOpts, "seed" | "style">, e?: MapEdits): Built {
  const S = STYLES[o.style];
  const { d, objects } = editProps(withUids(d0), e);
  // Cada sala/corredor vira uma área de névoa revelável com um clique
  const rooms: Rect[][] = d.areas.map((a) => (a.kind === "room" ? [{ x: a.x, y: a.y, w: a.w, h: a.h }] : a.cells.map(([x, y]) => ({ x, y, w: 1, h: 1 }))));
  const gmLabels: Built["gmLabels"] = [];
  for (const a of d.areas) {
    if (a.kind !== "room") continue;
    const [x, y] = numberSpot(a);
    gmLabels.push({ x, y, text: String(a.num), color: "#ffd24a" });
    if (a.trap) gmLabels.push({ x: Math.min(a.x + a.w - 0.5, x + 0.8), y, text: "!", color: "#ff5a4f" });
  }
  for (const door of d.doors) {
    if (door.type !== "secret") continue;
    gmLabels.push({ x: door.horiz ? door.x + 0.5 : door.x, y: door.horiz ? door.y : door.y + 0.5, text: "S", color: "#ff5a4f" });
  }
  // Iluminação: toda porta abre um vão na parede; portas "de verdade" viram objetos (arcos ficam só como vão)
  const walls = [...wallSegments(d, new Set(d.doors.map(doorKey))), ...roundWallSegments(d, () => true)];
  const doors = d.doors.filter((dr) => dr.type !== "open").map((dr) => ({
    x1: dr.x, y1: dr.y, x2: dr.horiz ? dr.x + 1 : dr.x, y2: dr.horiz ? dr.y : dr.y + 1,
    open: dr.type === "ajar", locked: dr.type === "locked", secret: dr.type === "secret", seeThrough: dr.type === "portcullis",
    seal: dr.type === "magic" || dr.type === "puzzle" ? dr.type : undefined,
  }));
  const paint = { chao: S.floor, agua: S.water, rocha: S.wall, terra: "#b9a27a", madeira: "#a57c4f" };
  const built: Built = {
    walls,
    doors,
    title: d.title,
    notes: dungeonNotes(d),
    cols: d.cols,
    rows: d.rows,
    grid: false,
    bg: S.bg,
    scale: { value: 1.5, unit: "m" },
    render: (cell, gm) => renderDungeon(d, { cell, style: o.style, numbers: gm, secrets: gm, seed: o.seed, ...(e ? { under: (ctx) => drawPaint(ctx, e, cell, paint) } : {}) }),
    rooms,
    gmLabels,
    editable: { dungeon: d0, rebuild: (next) => builtFromDungeon(next, o, e) },
  };
  return finish(built, e, { objects, palette: PROP_PALETTE, materials: ["chao", "agua", "terra", "madeira", "rocha"], rotate: true }, { fill: S.text, halo: S.floor });
}
