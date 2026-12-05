// Progresso de nível da ficha Nightfall: XP, o que falta para o próximo nível, o botão de subir e a tabela de todos os níveis.
import { useState } from "react";
import type { Character } from "../../shared/types.ts";
import { api } from "../game.ts";
import { ganhosDoNivel, nivelPorXp, textoSubida } from "../nightfall/niveis.ts";
import { XP_TABLE, xpNext } from "../nightfall/rules.ts";
import { levelPatch, pontosLivres } from "../nightfall/state.ts";
import { toast } from "../ui/Toast.tsx";

export function Progresso({ ch, editable }: { ch: Character; editable: boolean }) {
  const [tabela, setTabela] = useState(false);
  const nivel = Math.max(1, Math.min(20, Number(ch.data.nivel) || 1));
  const xp = Number(ch.data.xp) || 0;
  const classe = String(ch.data.nf_classe ?? "");
  const proximo = xpNext(nivel);
  const base = XP_TABLE[nivel];
  const pct = proximo > 0 ? Math.max(0, Math.min(100, ((xp - base) / (proximo - base)) * 100)) : 100;
  const alvo = nivelPorXp(xp);
  const livres = pontosLivres(ch.data);
  const subir = () => {
    const patch = levelPatch(ch.data, alvo);
    api.update("characters", ch.id, Object.fromEntries(Object.entries(patch).map(([k, v]) => [`data.${k}`, v])));
    toast(textoSubida(ch.name, ch.data, patch));
  };
  return (
    <div className="col" style={{ gridColumn: "1 / -1", gap: 6 }}>
      <div className="row wrap" style={{ gap: 10, alignItems: "center" }}>
        <b>Nível {nivel}</b>
        <span className="small muted">{proximo > 0 ? `XP ${xp.toLocaleString("pt-BR")} de ${proximo.toLocaleString("pt-BR")} · faltam ${Math.max(0, proximo - xp).toLocaleString("pt-BR")} para o nível ${nivel + 1}` : `XP ${xp.toLocaleString("pt-BR")} · nível máximo`}</span>
        {alvo > nivel && editable && <button className="btn small primary" onClick={subir}>Subir para o nível {alvo}</button>}
        {livres > 0 && <span className="nf-fx" title="Distribua no Criador, passo Atributos">{livres} ponto{livres > 1 ? "s" : ""} de atributo livre{livres > 1 ? "s" : ""}</span>}
        <button type="button" className="btn small" onClick={() => setTabela(!tabela)}>{tabela ? "Esconder tabela" : "Tabela de níveis"}</button>
      </div>
      <div className="nf-xp"><i style={{ width: `${pct}%` }} /></div>
      {tabela && (
        <table className="small" style={{ borderCollapse: "collapse" }}>
          <thead><tr><th style={{ textAlign: "left" }}>Nível</th><th style={{ textAlign: "right" }}>XP</th><th style={{ textAlign: "right" }}>Faltam</th><th style={{ textAlign: "left", paddingLeft: 12 }}>Libera</th></tr></thead>
          <tbody>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((l) => (
              <tr key={l} style={{ opacity: l <= nivel ? 0.55 : 1, fontWeight: l === nivel + 1 ? 700 : 400, background: l === nivel ? "rgba(201,182,255,0.12)" : undefined }}>
                <td>{l}{l === nivel ? " ◀" : ""}</td>
                <td style={{ textAlign: "right" }}>{XP_TABLE[l].toLocaleString("pt-BR")}</td>
                <td style={{ textAlign: "right" }}>{l > nivel ? Math.max(0, XP_TABLE[l] - xp).toLocaleString("pt-BR") : "—"}</td>
                <td style={{ paddingLeft: 12 }}>{ganhosDoNivel(l, classe).join(" · ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
