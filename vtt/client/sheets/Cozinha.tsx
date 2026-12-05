// Panela da ficha Nightfall: livro de receitas, despensa, utensílios e o caldeirão. O servidor rola o d20.
// Em combate o prato leva rodadas: põe no fogo, espera, serve.
import { useState } from "react";
import {
  FAIXA_NOME, INGREDIENTES, PENA_TECNICA, RECEITAS, SABOR_NOME, TECNICA_NOME, TEMPO_GENERICO, UTENSILIOS,
  cozinhaDe, despensaDe, guardarIngrediente, guardarReceita, guardarUtensilio, perfilSabor, receitasConhecidas, receitasSabidas, tempoDe, utensiliosDe,
} from "../../shared/culinaria.ts";
import type { Character } from "../../shared/types.ts";
import { api, game, send, useColl } from "../game.ts";
import { Modal } from "../ui/Window.tsx";

export function Cozinha({ ch, secret, onClose }: { ch: Character; secret: boolean; onClose: () => void }) {
  const turns = useColl("settings").main?.turns;
  const emCombate = !!turns?.open;
  const cozinheiro = ch.data.nf_classe === "cozinheiro";
  const despensa = despensaDe(ch.data.ingredientes);
  const utens = utensiliosDe(ch.data.utensilios);
  const cozinha = cozinhaDe(utens);
  const aprendidas = receitasSabidas(ch.data.receitas);
  const sabe = receitasConhecidas(cozinheiro, aprendidas);
  const [sel, setSel] = useState<Record<string, number>>({});
  const [receita, setReceita] = useState("");
  const fogo = ch.data.cozinhando as { nome: string; pronto: number; inicio: number; rodadas: number } | undefined;
  const total = Object.values(sel).reduce((a, b) => a + b, 0);
  const r = RECEITAS[receita];
  const { sabores, equilibrio } = perfilSabor(sel);
  const tempo = tempoDe(receita || undefined, cozinheiro, utens);
  const falta = r ? Object.entries(r.ingredientes).filter(([id, n]) => (sel[id] ?? 0) < n) : [];
  const semTecnica = r?.tecnica && !cozinha.tecnicas.includes(r.tecnica);
  const owned = Object.entries(despensa).filter(([, n]) => n > 0);
  const gm = game.use((s) => s.role) === "gm";

  const step = (id: string, d: number) => setSel((s) => ({ ...s, [id]: Math.max(0, Math.min(despensa[id] ?? 0, (s[id] ?? 0) + d)) }));
  const usar = (id: string) => {
    setReceita(id);
    setSel(Object.fromEntries(Object.entries(RECEITAS[id].ingredientes).map(([ing, n]) => [ing, Math.min(n, despensa[ing] ?? 0)])));
  };
  const go = () => {
    send({ t: "cook", characterId: ch.id, itens: sel, receita: receita || undefined, secret });
    setSel({});
    setReceita("");
  };
  const prontoEm = fogo ? (turns?.open && turns.round >= fogo.inicio ? Math.max(0, fogo.pronto - turns.round) : 0) : 0;

  return (
    <Modal title={`Panela de ${ch.name}`} onClose={onClose}>
      <div className="col" style={{ gap: 10, minWidth: 360, maxHeight: "72vh", overflowY: "auto" }}>
        <div className="small muted">
          d20: 1–5 ruim (sem cura), 6–10 cura pouco, 11–20 cura normal. {cozinheiro ? "Cozinheiro soma SAB + treino, nunca sai ruim, faz comida grande e cozinha 1 rodada mais rápido." : "Sem receita é sorte: ingredientes bons ajudam, ruins estragam e uma mistura certa às vezes acerta uma receita."}
        </div>
        <div className="nf-box small" style={{ display: "grid", gap: 2 }}>
          <b>Sua cozinha</b>
          <span>Capacidade: {cozinha.cap} ingredientes · Técnicas: {cozinha.tecnicas.length ? cozinha.tecnicas.map((t) => TECNICA_NOME[t]).join(", ") : "nenhuma (só uma lata na fogueira)"}</span>
          <span>Bônus de utensílios: +{cozinha.bonus} · Tempo: {cozinha.tempo ? `${cozinha.tempo} rodada` : "normal"}</span>
          <span className="muted">{utens.length ? utens.map((u) => UTENSILIOS[u].nome).join(" · ") : "Sem utensílios: compre na Casa de Panelas ou peça ao mestre."}</span>
        </div>

        {fogo ? (
          <div className="nf-box col" style={{ gap: 6 }}>
            <b>🔥 No fogo: {fogo.nome}</b>
            <span className="small muted">{emCombate && prontoEm > 0 ? `Faltam ${prontoEm} rodada${prontoEm > 1 ? "s" : ""} (pronto na rodada ${fogo.pronto}).` : "Pronto para servir!"}</span>
            <button className="btn primary" disabled={emCombate && prontoEm > 0} onClick={() => send({ t: "serve", characterId: ch.id, secret })}>Servir (rola o d20)</button>
          </div>
        ) : (
          <>
            <div className="nf-sub">Livro de receitas</div>
            <div className="col" style={{ gap: 4 }}>
              {sabe.length === 0 && <span className="small muted">Você não conhece nenhuma receita. Compre no Mestre de Cozinha, peça ao mestre ou misture e torça.</span>}
              {sabe.map((id) => {
                const rc = RECEITAS[id];
                const pode = Object.entries(rc.ingredientes).every(([ing, n]) => (despensa[ing] ?? 0) >= n);
                const panela = rc.grande && !cozinheiro;
                return (
                  <div key={id} className="row" style={{ gap: 8, opacity: pode ? 1 : 0.6 }} title={rc.desc}>
                    <span className="grow">
                      <b>{rc.nome}</b>{rc.grande ? " (grande)" : ""}{rc.regional ? " ★" : ""}
                      <span className="small muted"> · {Object.entries(rc.ingredientes).map(([ing, n]) => `${(despensa[ing] ?? 0) >= n ? "✓" : "✗"} ${n > 1 ? `${n}× ` : ""}${INGREDIENTES[ing].nome}`).join(", ")}{rc.tecnica ? ` · ${TECNICA_NOME[rc.tecnica]}` : ""}</span>
                    </span>
                    <button className="btn small" disabled={!pode || panela} onClick={() => usar(id)}>{receita === id ? "Na panela" : "Usar"}</button>
                  </div>
                );
              })}
            </div>

            <div className="nf-sub">Despensa</div>
            {owned.length === 0 && <p className="muted small" style={{ margin: 0 }}>Despensa vazia. Compre ingredientes no Empório e na Feira, ou peça ao mestre.</p>}
            <div className="col" style={{ gap: 4 }}>
              {owned.map(([id, have]) => (
                <div key={id} className="row" style={{ gap: 8 }}>
                  <span className="grow" title={INGREDIENTES[id].desc}>
                    {INGREDIENTES[id].nome} <span className="muted small">(tem {have})</span>
                    {INGREDIENTES[id].qual === "ruim" && <span title="Piora a comida"> 🤢</span>}
                    {INGREDIENTES[id].qual === "bom" && <span title="Melhora a comida"> ✨</span>}
                  </span>
                  <button className="icon-btn small" disabled={!sel[id]} onClick={() => step(id, -1)}>−</button>
                  <b style={{ minWidth: 18, textAlign: "center" }}>{sel[id] ?? 0}</b>
                  <button className="icon-btn small" disabled={(sel[id] ?? 0) >= have || total >= cozinha.cap} onClick={() => step(id, 1)}>+</button>
                </div>
              ))}
            </div>

            <div className="nf-box small col" style={{ gap: 2 }}>
              <span><b>Na panela:</b> {total} de {cozinha.cap} ingredientes</span>
              <span>Sabores: {sabores.length ? sabores.map((s) => SABOR_NOME[s]).join(", ") : "—"}{equilibrio > 0 ? ` · equilíbrio +${equilibrio}` : ""}</span>
              <span>{emCombate ? `Em combate leva ${tempo} rodada${tempo > 1 ? "s" : ""}${receita ? "" : " (mistura sem receita)"}.` : `Sem pressa: sai na hora. Em combate: ${receita ? tempo : Math.max(1, TEMPO_GENERICO - (cozinheiro ? 1 : 0) + cozinha.tempo)} rodada(s).`}</span>
              {semTecnica && <span className="nf-warn" style={{ margin: 0 }}>Sem utensílio para {TECNICA_NOME[r!.tecnica!]}: −{PENA_TECNICA} no total.</span>}
            </div>
            {falta.length > 0 && <p className="nf-warn" style={{ margin: 0 }}>Falta: {falta.map(([id, n]) => `${n - (sel[id] ?? 0)}× ${INGREDIENTES[id].nome}`).join(", ")}.</p>}
          </>
        )}

        {gm && (
          <div className="row wrap" style={{ gap: 8 }}>
            <select value="" onChange={(e) => e.target.value && api.update("characters", ch.id, { "data.ingredientes": guardarIngrediente(ch.data.ingredientes, e.target.value) })}>
              <option value="">Mestre: dar 1 ingrediente…</option>
              {Object.entries(INGREDIENTES).map(([id, i]) => <option key={id} value={id}>{i.nome}{i.qual === "bom" ? " (bom)" : i.qual === "ruim" ? " (ruim)" : ""}</option>)}
            </select>
            <select value="" onChange={(e) => e.target.value && api.update("characters", ch.id, { "data.utensilios": guardarUtensilio(ch.data.utensilios, e.target.value) })}>
              <option value="">Mestre: dar utensílio…</option>
              {Object.entries(UTENSILIOS).map(([id, u]) => <option key={id} value={id}>{u.nome}</option>)}
            </select>
            <select value="" onChange={(e) => e.target.value && api.update("characters", ch.id, { "data.receitas": guardarReceita(ch.data.receitas, e.target.value) })}>
              <option value="">Mestre: ensinar receita…</option>
              {Object.entries(RECEITAS).filter(([id]) => !sabe.includes(id) && !(RECEITAS[id].grande && !cozinheiro)).map(([id, rc]) => <option key={id} value={id}>{rc.nome}</option>)}
            </select>
          </div>
        )}

        {!fogo && (
          <div className="row" style={{ gap: 8 }}>
            <span className="grow muted small">Faixas: {Object.values(FAIXA_NOME).join(" / ")}</span>
            <button className="btn primary" disabled={!total || falta.length > 0} onClick={go}>{emCombate ? `Pôr no fogo (${tempo} rod.)` : "Cozinhar"}</button>
          </div>
        )}
      </div>
    </Modal>
  );
}
