// Boneco do corpo (ficha e token): clique numa parte para marcar ferida, aleijada, arrancada ou prótese.
// Embaixo, o que o corpo muda: CA, iniciativa, acerto e deslocamento (as regras ficam em shared/body.ts).
import { useState } from "react";
import {
  type Body, bodyFx, canHave, type Part, type PartId, PART_BY_ID, PARTS, partNote, PROSTHESES, type Prosthesis, speedWith, STATES, stateLabel,
} from "../../shared/body.ts";
import { EditField } from "../ui/EditField.tsx";

// figura de frente: o braço direito do personagem fica à esquerda de quem olha
const SHAPE: Record<PartId, { d: string; tip: [number, number] }> = {
  cabeca: { d: "M60 6 a17 17 0 1 0 0.01 0 Z", tip: [60, 24] },
  tronco: { d: "M44 44 h32 a8 8 0 0 1 8 8 v58 a8 8 0 0 1 -8 8 h-32 a8 8 0 0 1 -8 -8 v-58 a8 8 0 0 1 8 -8 Z", tip: [60, 80] },
  braco_d: { d: "M22 50 a8 8 0 0 1 8 -6 h2 a2 2 0 0 1 2 2 v64 a8 8 0 0 1 -16 0 v-56 a4 4 0 0 1 4 -4 Z", tip: [26, 80] },
  braco_e: { d: "M98 50 a8 8 0 0 0 -8 -6 h-2 a2 2 0 0 0 -2 2 v64 a8 8 0 0 0 16 0 v-56 a4 4 0 0 0 -4 -4 Z", tip: [94, 80] },
  perna_d: { d: "M42 122 h16 v80 a8 8 0 0 1 -16 0 Z", tip: [50, 160] },
  perna_e: { d: "M62 122 h16 v80 a8 8 0 0 1 -16 0 Z", tip: [70, 160] },
};

const sign = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

export function BodyDoll({ body, scars, speed, editable, onChange, compact }: {
  body: unknown; scars?: unknown; speed?: unknown; editable: boolean; onChange: (b: Body) => void; compact?: boolean;
}) {
  const b = (body && typeof body === "object" ? body : {}) as Body;
  const [sel, setSel] = useState<PartId | null>(null);
  const fx = bodyFx(b, scars);
  const moved = speedWith(speed, fx);

  const put = (id: PartId, p: Part) => {
    const next = { ...b };
    if (p.state === "ok" && !p.nota) delete next[id];
    else next[id] = p;
    onChange(next);
  };
  const cur = sel ? b[sel] ?? { state: "ok" as const } : null;

  const totals = [
    fx.ca && `CA ${sign(fx.ca)}`,
    fx.init && `Iniciativa ${sign(fx.init)}`,
    fx.atkWeapon && `Ataques com arma ${sign(fx.atkWeapon)}`,
    fx.atkRanged && `Ataques à distância ${sign(fx.atkRanged)}`,
    fx.disWeapon.length && "Desvantagem em ataques com arma",
    fx.disRanged.length && "Desvantagem em ataques à distância",
    moved && `Deslocamento ${String(speed)} → ${moved}`,
  ].filter(Boolean) as string[];

  return (
    <div className={`body-doll ${compact ? "compact" : ""}`}>
      <svg viewBox="0 0 120 214" role="group" aria-label="Corpo">
        {PARTS.map(({ id, label }) => {
          const st = b[id]?.state ?? "ok";
          return (
            <path
              key={id} d={SHAPE[id].d}
              className={`bd-part st-${st} ${sel === id ? "sel" : ""}`}
              onClick={() => setSel(sel === id ? null : id)}
            >
              <title>{`${label}: ${stateLabel(id, st)}${b[id]?.nota ? ` — ${b[id]!.nota}` : ""}`}</title>
            </path>
          );
        })}
        <text x="26" y="124" className="bd-side">D</text>
        <text x="94" y="124" className="bd-side">E</text>
      </svg>

      <div className="bd-side-panel">
        {sel && cur ? (
          <div className="bd-edit">
            <div className="row"><b className="grow">{PART_BY_ID[sel].label}</b><span className={`bd-chip st-${cur.state}`}>{stateLabel(sel, cur.state)}</span></div>
            {editable && (
              <div className="row wrap" style={{ gap: 4 }}>
                {STATES.filter((s) => canHave(sel, s)).map((s) => (
                  <button
                    key={s} className={`btn small ${cur.state === s ? "primary" : ""}`}
                    onClick={() => put(sel, s === "protese" ? { state: s, protese: cur.protese ?? "mecanica", nota: cur.nota } : { state: s, nota: cur.nota })}
                  >
                    {stateLabel(sel, s)}
                  </button>
                ))}
              </div>
            )}
            {cur.state === "protese" && (
              <select className="input small" value={cur.protese ?? "mecanica"} disabled={!editable} onChange={(e) => put(sel, { ...cur, protese: e.target.value as Prosthesis })}>
                {PROSTHESES.map(([k, l]) => <option key={k} value={k}>Prótese {l.toLowerCase()}</option>)}
              </select>
            )}
            {partNote(sel, cur) && <div className="small">{partNote(sel, cur)}</div>}
            <EditField className="input small" value={cur.nota ?? ""} placeholder="Nota (como aconteceu, quem fez a prótese…)" readOnly={!editable}
              onCommit={(v) => put(sel, { ...cur, nota: v.trim() || undefined })} />
          </div>
        ) : (
          <div className="small muted">{editable ? "Clique numa parte do corpo para marcar o dano ou a prótese." : "Clique numa parte para ver."}</div>
        )}
        {totals.length > 0 ? (
          <div className="bd-fx small">
            {totals.map((x) => <span key={x}>{x}</span>)}
          </div>
        ) : <div className="small muted">Corpo inteiro: nada muda.</div>}
        {!compact && fx.lines.length > 0 && (
          <ul className="bd-lines small">
            {fx.lines.map((l, i) => <li key={i}>{l.part && <b>{PART_BY_ID[l.part].label}: </b>}{l.text}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
