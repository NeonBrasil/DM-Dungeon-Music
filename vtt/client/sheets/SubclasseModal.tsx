// Escolha da subclasse na ficha: mostra cada caminho com o resumo e as 4 evoluções antes de confirmar.
import { useState } from "react";
import type { Character } from "../../shared/types.ts";
import { api } from "../game.ts";
import { subclassPatch } from "../nightfall/state.ts";
import { subclassesOf } from "../nightfall/subclasses.ts";
import { traitLine } from "../nightfall/rules.ts";
import { Modal } from "../ui/Window.tsx";
import { toast } from "../ui/Toast.tsx";

export function SubclasseModal({ ch, onClose }: { ch: Character; onClose: () => void }) {
  const classe = String(ch.data.nf_classe ?? "");
  const nivel = Number(ch.data.nivel) || 1;
  const subs = subclassesOf(classe);
  const atual = String(ch.data.nf_subclasse ?? "");
  const [id, setId] = useState(subs[atual] ? atual : Object.keys(subs)[0]);
  const sc = subs[id];
  const confirmar = () => {
    if (!sc || id === atual) return;
    const texto = subs[atual]
      ? `Trocar a subclasse de ${subs[atual].nome} para ${sc.nome}?\n\nAs evoluções da antiga saem da ficha e as da nova entram.`
      : `Escolher ${sc.nome}?\n\nDepois de escolhida, trocar exige confirmação.`;
    if (!confirm(texto)) return;
    try {
      const patch = subclassPatch(ch.data, id);
      api.update("characters", ch.id, Object.fromEntries(Object.entries(patch).map(([k, v]) => [`data.${k}`, v])));
      toast(`${ch.name}: subclasse ${sc.nome}.`);
      onClose();
    } catch (e) {
      toast((e as Error).message);
    }
  };
  return (
    <Modal title={subs[atual] ? `Trocar subclasse (hoje: ${subs[atual].nome})` : "Escolher subclasse"} onClose={onClose}>
      <div className="col" style={{ gap: 10, minWidth: 380, maxHeight: "72vh", overflowY: "auto" }}>
        <div className="nf-chips">
          {Object.entries(subs).map(([k, s]) => (
            <button key={k} type="button" className={`nf-chip ${id === k ? "on" : ""}`} onClick={() => setId(k)}>{s.nome}{k === atual ? " ✓" : ""}</button>
          ))}
        </div>
        {sc && (
          <div className="col" style={{ gap: 6 }}>
            <p className="small muted" style={{ margin: 0, fontStyle: "italic" }}>{sc.resumo}</p>
            {sc.habilidades.map((h) => (
              <div key={h.nome} className={`nf-abil ${h.nivel > nivel ? "locked" : ""}`}>
                <div className="nf-lvl">Nv {h.nivel}</div>
                <div>
                  <b>{h.nome}</b> <span className="muted small">· {h.custo}</span>
                  {h.dano && <span className="nf-dice" title="Dano / cura">{String(h.dano)}</span>}
                </div>
                <p>{traitLine(h.efeito)}</p>
              </div>
            ))}
            <p className="small muted" style={{ margin: 0 }}>Você está no nível {nivel}: as evoluções de nível maior aparecem apagadas e entram quando você chegar lá.</p>
          </div>
        )}
        <div className="row" style={{ gap: 8 }}>
          <span className="grow small muted">{subs[atual] ? "Trocar pede confirmação." : "Depois de escolhida, trocar pede confirmação."}</span>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={!sc || id === atual} onClick={confirmar}>{subs[atual] ? "Trocar para esta" : "Escolher esta"}</button>
        </div>
      </div>
    </Modal>
  );
}
