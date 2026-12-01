// Editor de qualquer mapa gerado no estúdio: mover, girar, redimensionar, renomear e apagar o que o gerador pôs;
// pôr objetos novos da paleta do gerador; pintar o terreno por célula; desenhar paredes e portas; escrever textos.
// As edições são uma diferença sobre o mapa da semente (edits.ts); o painel fica na lateral e a camada por cima do mapa.
import { useEffect, useState } from "react";
import { newId } from "../../shared/util.ts";
import { Icon } from "../ui/Icon.tsx";
import type { DoorType } from "./dungeon.ts";
import { DOOR_TYPES } from "./dungeonEdit.ts";
import type { EditorLayer } from "./DungeonEditor.tsx";
import { cellKey, type EditInfo, type GenObj, type MapEdits, type Material, MATERIAL_LABEL } from "./edits.ts";

type Pt = { x: number; y: number };
type Tool = "select" | "add" | "paint" | "wall" | "door" | "text";
type Sel = { kind: "obj"; id: string } | { kind: "wall"; i: number } | { kind: "door"; i: number } | null;
type Drag =
  | { mode: "move"; start: Pt; cur: Pt }
  | { mode: "paint"; cells: string[] }
  | { mode: "line"; start: Pt; cur: Pt }
  | null;

const TOOLS: [Tool, string][] = [["select", "Mover"], ["add", "Objeto"], ["paint", "Pintar"], ["wall", "Parede"], ["door", "Porta"], ["text", "Texto"]];
const HELP: Record<Tool, string> = {
  select: "Clique num objeto, nome, parede ou porta para selecionar; arraste para mover. Delete apaga, Ctrl+Z desfaz.",
  add: "Escolha o objeto e clique no mapa para pôr.",
  paint: "Arraste para pintar as células. A borracha volta o terreno do gerador.",
  wall: "Arraste de um ponto a outro: a parede bloqueia a vista e o caminho com a iluminação dinâmica.",
  door: "Arraste de um ponto a outro na largura da passagem; o tipo da porta é o escolhido abaixo.",
  text: "Clique no mapa para escrever um texto (aparece para todos no mapa).",
};
const SWATCH: Record<Material, string> = {
  chao: "#cdbf9f", grama: "#7fa957", terra: "#a88c5d", areia: "#d9bf87", neve: "#eef3f6", agua: "#5b9bb8", rocha: "#4b4b47", madeira: "#b88f5a",
};
const DOOR_COLOR = Object.fromEntries(DOOR_TYPES.map((t) => [t.id, t.color])) as Record<DoorType, string>;
const snap = (p: Pt): Pt => ({ x: Math.round(p.x * 2) / 2, y: Math.round(p.y * 2) / 2 });
const segDist = (p: Pt, x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy));
};

// ─── Operações (cada uma devolve uma cópia nova) ─────────────────────────────

function patchObj(e: MapEdits, o: GenObj, patch: Partial<Pick<GenObj, "x" | "y" | "a" | "r" | "name">>): MapEdits {
  if (o.added) return { ...e, added: e.added.map((a) => (a.id === o.id ? { ...a, ...patch } : a)) };
  const { name, ...pos } = patch;
  const next = { ...e };
  if (Object.keys(pos).length) next.objs = { ...e.objs, [o.id]: { ...e.objs[o.id], ...pos } };
  if (name !== undefined) next.names = { ...e.names, [o.id]: name };
  return next;
}
function removeObj(e: MapEdits, o: GenObj): MapEdits {
  if (o.added) return { ...e, added: e.added.filter((a) => a.id !== o.id) };
  return { ...e, objs: { ...e.objs, [o.id]: { del: true } } };
}

/** d = null: não está editando (o hook continua sendo chamado, só não devolve nada). */
export function useMapEditor(
  info: EditInfo | null, e: MapEdits, size: { cols: number; rows: number }, title: string,
  commit: (next: MapEdits) => void, undo: (() => void) | null, discard: () => void,
): { panel: React.ReactNode; layer: EditorLayer | null } {
  const [tool, setTool] = useState<Tool>("select");
  const [kind, setKind] = useState("");
  const [material, setMaterial] = useState<Material | "" | null>(null); // null: o primeiro terreno do gerador
  const [brush, setBrush] = useState(1);
  const [doorType, setDoorType] = useState<DoorType>("door");
  const [sel, setSel] = useState<Sel>(null);
  const [drag, setDrag] = useState<Drag>(null);

  const obj = info && sel?.kind === "obj" ? info.objects.find((o) => o.id === sel.id) : undefined;
  const remove = () => {
    if (!sel) return;
    if (sel.kind === "obj" && obj) commit(removeObj(e, obj));
    if (sel.kind === "wall") commit({ ...e, walls: e.walls.filter((_, k) => Math.floor(k / 4) !== sel.i) });
    if (sel.kind === "door") commit({ ...e, doors: e.doors.filter((_, k) => k !== sel.i) });
    setSel(null);
  };

  useEffect(() => {
    if (!info) return;
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).closest("input, textarea, select")) return;
      if (ev.key === "Delete" || ev.key === "Backspace") remove();
      else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z" && undo) {
        ev.preventDefault();
        undo();
        setSel(null);
      } else if (ev.key === "Escape") setSel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!info) return { panel: null, layer: null };
  const palette = info.palette;
  const pick = kind && palette.some((p) => p.k === kind) ? kind : palette[0]?.k ?? "";
  const mat: Material | "" = material === "" || (material && info.materials.includes(material)) ? material : info.materials[0];
  const clamp = (p: Pt): Pt => ({ x: Math.max(0, Math.min(size.cols, p.x)), y: Math.max(0, Math.min(size.rows, p.y)) });
  const brushCells = (p: Pt): string[] => {
    const out: string[] = [];
    const x0 = Math.floor(p.x) - Math.floor((brush - 1) / 2);
    const y0 = Math.floor(p.y) - Math.floor((brush - 1) / 2);
    for (let j = 0; j < brush; j++) for (let i = 0; i < brush; i++) {
      const x = x0 + i;
      const y = y0 + j;
      if (x >= 0 && y >= 0 && x < size.cols && y < size.rows) out.push(cellKey(x, y));
    }
    return out;
  };
  /** O que está debaixo do ponteiro: objeto mais perto (relativo ao tamanho), parede ou porta desenhada. */
  const hit = (p: Pt): Sel => {
    for (let i = 0; i < e.doors.length; i++) {
      const d = e.doors[i];
      if (segDist(p, d.x1, d.y1, d.x2, d.y2) < 0.3) return { kind: "door", i };
    }
    let best: GenObj | undefined;
    let score = Infinity;
    for (const o of info.objects) {
      const d = Math.hypot(p.x - o.x, p.y - o.y);
      const reach = Math.max(0.45, o.r);
      if (d > reach) continue;
      const s = d / reach + o.r * 0.01; // empate: o menor (uma caixa em cima da escotilha ganha da escotilha)
      if (s < score) {
        score = s;
        best = o;
      }
    }
    if (best) return { kind: "obj", id: best.id };
    for (let i = 0; i < e.walls.length; i += 4) {
      if (segDist(p, e.walls[i], e.walls[i + 1], e.walls[i + 2], e.walls[i + 3]) < 0.3) return { kind: "wall", i: i / 4 };
    }
    return null;
  };

  const layer: EditorLayer = {
    cursor: tool === "select" ? "default" : "crosshair",
    down(p0) {
      const p = clamp(p0);
      if (tool === "add") {
        const def = palette.find((x) => x.k === pick);
        if (!def) return true;
        const id = newId(8);
        commit({ ...e, added: [...e.added, { id, k: def.k, x: p.x, y: p.y, r: def.r, a: 0 }] });
        setSel({ kind: "obj", id });
        return true;
      }
      if (tool === "text") {
        const id = newId(8);
        commit({ ...e, added: [...e.added, { id, k: "text", x: p.x, y: p.y, r: 0.8, a: 0, name: "Texto" }] });
        setSel({ kind: "obj", id });
        setTool("select");
        return true;
      }
      if (tool === "paint") {
        setDrag({ mode: "paint", cells: brushCells(p) });
        return true;
      }
      if (tool === "wall" || tool === "door") {
        const s = snap(p);
        setDrag({ mode: "line", start: s, cur: s });
        return true;
      }
      const h = hit(p);
      setSel(h);
      if (h?.kind === "obj") {
        setDrag({ mode: "move", start: p, cur: p });
        return true;
      }
      return !!h;
    },
    move(p0) {
      const p = clamp(p0);
      if (!drag) return;
      if (drag.mode === "paint") {
        const more = brushCells(p).filter((k) => !drag.cells.includes(k));
        if (more.length) setDrag({ mode: "paint", cells: [...drag.cells, ...more] });
      } else if (drag.mode === "line") setDrag({ ...drag, cur: snap(p) });
      else setDrag({ ...drag, cur: p });
    },
    up() {
      const d = drag;
      setDrag(null);
      if (!d) return;
      if (d.mode === "paint") {
        const paint = { ...e.paint };
        for (const k of d.cells) {
          if (mat) paint[k] = mat;
          else delete paint[k];
        }
        commit({ ...e, paint });
      } else if (d.mode === "line") {
        if (Math.hypot(d.cur.x - d.start.x, d.cur.y - d.start.y) < 0.4) return;
        if (tool === "wall") {
          commit({ ...e, walls: [...e.walls, d.start.x, d.start.y, d.cur.x, d.cur.y] });
          setSel({ kind: "wall", i: e.walls.length / 4 });
        } else {
          commit({ ...e, doors: [...e.doors, { x1: d.start.x, y1: d.start.y, x2: d.cur.x, y2: d.cur.y, type: doorType }] });
          setSel({ kind: "door", i: e.doors.length });
        }
      } else if (obj && (d.cur.x !== d.start.x || d.cur.y !== d.start.y)) {
        const to = clamp({ x: obj.x + d.cur.x - d.start.x, y: obj.y + d.cur.y - d.start.y });
        commit(patchObj(e, obj, to));
      }
    },
    overlay(c) {
      const off = drag?.mode === "move" ? { x: drag.cur.x - drag.start.x, y: drag.cur.y - drag.start.y } : { x: 0, y: 0 };
      return (
        <>
          {/* paredes e portas desenhadas no editor (o mapa não as desenha: a mesa mostra as portas) */}
          {Array.from({ length: e.walls.length / 4 }, (_, i) => (
            <line key={`w${i}`} x1={e.walls[i * 4] * c} y1={e.walls[i * 4 + 1] * c} x2={e.walls[i * 4 + 2] * c} y2={e.walls[i * 4 + 3] * c}
              stroke={sel?.kind === "wall" && sel.i === i ? "#fff" : "#ff8a3d"} strokeWidth={4} strokeLinecap="round" />
          ))}
          {e.doors.map((d, i) => (
            <line key={`d${i}`} x1={d.x1 * c} y1={d.y1 * c} x2={d.x2 * c} y2={d.y2 * c}
              stroke={DOOR_COLOR[d.type] ?? "#e0902f"} strokeWidth={sel?.kind === "door" && sel.i === i ? 9 : 6} strokeLinecap="round" />
          ))}
          {drag?.mode === "line" && (
            <line x1={drag.start.x * c} y1={drag.start.y * c} x2={drag.cur.x * c} y2={drag.cur.y * c}
              stroke={tool === "door" ? DOOR_COLOR[doorType] : "#ff8a3d"} strokeWidth={tool === "door" ? 6 : 4} strokeDasharray="6 4" />
          )}
          {drag?.mode === "paint" && drag.cells.map((k) => {
            const [x, y] = k.split(",").map(Number);
            return <rect key={k} x={x * c} y={y * c} width={c} height={c} fill={mat ? SWATCH[mat] : "#fff"} opacity={mat ? 0.7 : 0.35} stroke={mat ? "none" : "#e5484d"} />;
          })}
          {obj && (
            <circle cx={(obj.x + off.x) * c} cy={(obj.y + off.y) * c} r={Math.max(0.45, obj.r) * c}
              fill="rgba(212,167,58,0.12)" stroke="#d4a73a" strokeWidth={2} strokeDasharray="6 4" />
          )}
        </>
      );
    },
  };

  const label = (o: GenObj) => (o.k === "text" ? "Texto" : o.k === "label" ? "Nome no mapa" : o.k === "poi" ? "Ponto de interesse"
    : palette.find((p) => p.k === o.k)?.label ?? o.k);

  const panel = (
    <div className="col" style={{ gap: 8 }}>
      <div className="seg small wrap">
        {TOOLS.map(([t, l]) => <button key={t} className={tool === t ? "on" : ""} onClick={() => { setTool(t); setDrag(null); }}>{l}</button>)}
      </div>
      <span className="small muted">{HELP[tool]}</span>

      {tool === "add" && (
        <div className="gen-palette">
          {palette.map((p) => <button key={p.k} className={`btn small ${pick === p.k ? "primary" : ""}`} onClick={() => setKind(p.k)}>{p.label}</button>)}
        </div>
      )}
      {tool === "paint" && (
        <>
          <div className="gen-palette">
            {info.materials.map((m) => (
              <button key={m} className={`btn small ${mat === m ? "primary" : ""}`} onClick={() => setMaterial(m)}>
                <i className="gen-swatch" style={{ background: SWATCH[m] }} />{MATERIAL_LABEL[m]}
              </button>
            ))}
            <button className={`btn small ${mat === "" ? "primary" : ""}`} onClick={() => setMaterial("")}>Borracha</button>
          </div>
          <label className="row small">Pincel
            <select className="input small" style={{ width: "auto" }} value={brush} onChange={(ev) => setBrush(Number(ev.target.value))}>
              <option value={1}>1 célula</option><option value={2}>2 × 2</option><option value={3}>3 × 3</option><option value={5}>5 × 5</option>
            </select>
          </label>
          {info.nativePaint && <span className="small muted">Aqui a rocha vira parede de verdade e o chão abre passagem.</span>}
          {!info.nativePaint && info.materials.includes("rocha") && <span className="small muted">Rocha pintada vira parede na iluminação dinâmica.</span>}
        </>
      )}
      {(tool === "door" || sel?.kind === "door") && (
        <div className="door-types">
          {DOOR_TYPES.filter((t) => t.id !== "open").map((t) => {
            const on = sel?.kind === "door" ? e.doors[sel.i]?.type === t.id : doorType === t.id;
            return (
              <button key={t.id} className={`door-type ${on ? "on" : ""}`} onClick={() => {
                setDoorType(t.id);
                if (sel?.kind === "door") commit({ ...e, doors: e.doors.map((d, k) => (k === sel.i ? { ...d, type: t.id } : d)) });
              }}>
                <i style={{ background: t.color }} />{t.label}
              </button>
            );
          })}
        </div>
      )}

      {obj && <ObjPanel key={obj.id} o={obj} label={label(obj)} rotate={!!info.rotate || obj.k === "text"} onChange={(p) => commit(patchObj(e, obj, p))} onRemove={remove} />}
      {sel?.kind === "wall" && <button className="btn small danger" onClick={remove}><Icon name="trash" size={13} /> Apagar parede</button>}
      {sel?.kind === "door" && <button className="btn small danger" onClick={remove}><Icon name="trash" size={13} /> Apagar porta</button>}

      <label className="field"><span>Nome do mapa</span>
        <input className="input" defaultValue={e.title ?? title} key={`${title}:${e.title ?? ""}`}
          onBlur={(ev) => { const v = ev.target.value.trim(); if (v !== (e.title ?? title)) commit({ ...e, title: v && v !== title ? v : undefined }); }} />
      </label>
      <div className="row wrap">
        <button className="btn small" disabled={!undo} onClick={() => { undo?.(); setSel(null); }} title="Ctrl+Z"><Icon name="undo" size={13} /> Desfazer</button>
        <button className="btn small ghost" onClick={() => confirm("Descartar todas as edições deste mapa?") && (discard(), setSel(null))}>Descartar edições</button>
      </div>
    </div>
  );

  return { panel, layer };
}

function ObjPanel({ o, label, rotate, onChange, onRemove }: {
  o: GenObj; label: string; rotate: boolean; onChange: (p: Partial<Pick<GenObj, "a" | "r" | "name">>) => void; onRemove: () => void;
}) {
  const [name, setName] = useState(o.name ?? "");
  const named = o.name !== undefined || o.k === "text";
  const step = Math.PI / 12; // 15°
  return (
    <div className="col" style={{ gap: 6 }}>
      <b className="small">{label}{o.added ? " (novo)" : ""}</b>
      {named && (
        <input className="input" value={name} placeholder={o.k === "text" ? "Texto" : "Nome"} onChange={(ev) => setName(ev.target.value)}
          onBlur={() => name !== (o.name ?? "") && onChange({ name })} onKeyDown={(ev) => ev.key === "Enter" && (ev.target as HTMLInputElement).blur()} />
      )}
      <div className="row wrap" style={{ gap: 4 }}>
        <button className="btn small" title="Menor" onClick={() => onChange({ r: Math.max(0.1, +(o.r / 1.2).toFixed(3)) })}>−</button>
        <span className="small muted">tamanho</span>
        <button className="btn small" title="Maior" onClick={() => onChange({ r: +(o.r * 1.2).toFixed(3) })}>+</button>
        {rotate && (
          <>
            <button className="btn small" title="Girar 15° para a esquerda" onClick={() => onChange({ a: o.a - step })}>↺</button>
            <button className="btn small" title="Girar 15° para a direita" onClick={() => onChange({ a: o.a + step })}>↻</button>
          </>
        )}
      </div>
      <button className="btn small danger" onClick={onRemove}><Icon name="trash" size={13} /> {o.added ? "Apagar" : "Tirar do mapa"}</button>
    </div>
  );
}
