// Oficina do ferreiro da ficha Nightfall: cada projeto mostra plano, peças e resultado; forja quando tem tudo.
import { PECAS, PROJETOS, faltam, pecasDe, projetosConhecidos } from "../../shared/oficina.ts";
import type { Character } from "../../shared/types.ts";
import { send } from "../game.ts";
import { NATIONS } from "../nightfall/world.ts";
import { Modal } from "../ui/Window.tsx";

export function Oficina({ ch, onClose }: { ch: Character; onClose: () => void }) {
  const have = pecasDe(ch.data.pecas);
  const known = projetosConhecidos(ch.data.planos);
  // projetos que a ficha sabe fazer primeiro; os que ainda exigem plano aparecem trancados, com a dica de onde comprar
  const ids = Object.keys(PROJETOS).sort((a, b) => Number(known.includes(b)) - Number(known.includes(a)));
  return (
    <Modal title={`Oficina de ${ch.name}`} onClose={onClose}>
      <div className="col" style={{ gap: 12, minWidth: 340, maxHeight: "70vh", overflowY: "auto" }}>
        {ids.map((id) => {
          const p = PROJETOS[id];
          const ok = known.includes(id);
          const missing = faltam(ch.data.pecas, id);
          return (
            <div key={id} className="nf-box col" style={{ gap: 6, opacity: ok ? 1 : 0.7 }}>
              <b>{ok ? "" : "🔒 "}{p.nome}</b>
              <p className="small muted" style={{ margin: 0 }}>{p.desc}</p>
              {!ok && <p className="nf-warn" style={{ margin: 0 }}>Plano de criação necessário. Vende o Mestre de Projetos em: {p.so?.map((n) => NATIONS[n]?.nome ?? n).join(", ")}{p.planoPreco ? ` (base ${p.planoPreco} PO)` : ""}.</p>}
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                {Object.entries(p.pecas).map(([pid, n]) => (
                  <li key={pid} title={PECAS[pid].desc}>{(have[pid] ?? 0) >= n ? "✓" : "✗"} {n > 1 ? `${n}× ` : ""}{PECAS[pid].nome}{(have[pid] ?? 0) > 0 ? ` (tem ${have[pid]})` : ""}</li>
                ))}
              </ul>
              {p.arma && <div className="small muted">Arma: acerto {p.arma.atk} · dano {p.arma.dmg} {p.arma.kind} · alcance {p.arma.alcance}{p.arma.qtd ? ` · ${p.arma.qtd} cargas iniciais` : ""}</div>}
              {p.item && <div className="small muted">Item: {p.item.texto}</div>}
              <button className="btn primary" disabled={!ok || missing.length > 0} onClick={() => { send({ t: "forge", characterId: ch.id, projeto: id }); onClose(); }}>
                {!ok ? "Sem plano" : missing.length ? `Faltam: ${missing.join(", ")}` : `Forjar ${p.nome}`}
              </button>
            </div>
          );
        })}
        <p className="small muted" style={{ margin: 0 }}>Peças vêm das forjas e do mestre (lista Peças); planos vêm do Mestre de Projetos de cada nação (lista Planos). Só se forja fora de combate.</p>
      </div>
    </Modal>
  );
}
