// Lugares da cidade (armeiro, ferreiro, imobiliária, garagem…): o mestre sorteia e os jogadores compram com o dinheiro da ficha.
import { useState } from "react";
import { LUGARES, estoqueNaNacao, precoNaNacao, sortearLugares } from "../../shared/lugares.ts";
import type { Page } from "../../shared/types.ts";
import { api, send, useColl } from "../game.ts";
import { NATIONS } from "../nightfall/world.ts";
import { canControl } from "./ui.ts";

const ICONE_POSSE: Record<string, string> = { casa: "🏠", veículo: "🚗", navio: "⛵" };

export function Lugares({ page, gm }: { page: Page; gm: boolean }) {
  const characters = useColl("characters");
  const mine = Object.values(characters).filter((c) => c.template === "nightfall" && canControl(c.controlledBy)).sort((a, b) => a.name.localeCompare(b.name));
  const [who, setWho] = useState("");
  const ch = characters[who] ?? mine[0];
  const nacao = page.regiao!;
  const ids = (page.lugares ?? []).filter((id) => LUGARES[id] && estoqueNaNacao(id, nacao).length > 0);
  const po = Number(ch?.data.po) || 0;
  const posses = ((ch?.data.posses as Record<string, unknown>[] | undefined) ?? []).filter((p) => p.nacao === nacao);
  return (
    <div className="col" style={{ gap: 10, marginTop: 14 }}>
      <div className="row wrap" style={{ gap: 8 }}>
        <h3 className="grow" style={{ margin: 0 }}>Lugares de {NATIONS[nacao]?.nome ?? "esta cidade"}</h3>
        {gm && <button className="btn small" onClick={() => api.update("pages", page.id, { lugares: sortearLugares(Math.random, nacao) })}>{ids.length ? "Sortear de novo" : "Sortear lugares"}</button>}
        {gm && ids.length > 0 && <button className="btn small" onClick={() => api.update("pages", page.id, { lugares: [] })}>Limpar</button>}
      </div>
      {ids.length === 0 && <p className="small muted" style={{ margin: 0 }}>{gm ? "Nenhum lugar ainda: sorteie para abrir 2 a 4 lojas nesta cidade." : "O mestre ainda não abriu nenhuma loja aqui."}</p>}
      {ids.length > 0 && (
        <div className="row wrap" style={{ gap: 8 }}>
          {mine.length > 0 ? (
            <label className="row small" style={{ gap: 6 }}>Comprar como
              <select value={ch?.id ?? ""} onChange={(e) => setWho(e.target.value)}>{mine.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
          ) : <span className="small muted">Você não tem ficha Nightfall para comprar.</span>}
          {ch && <b>{po} PO</b>}
        </div>
      )}
      {ch && posses.length > 0 && (
        <div className="small">Você tem aqui: {posses.map((p) => `${ICONE_POSSE[String(p.tipo)] ?? "📦"} ${String(p.name)}`).join(", ")}</div>
      )}
      {ids.map((id) => {
        const l = LUGARES[id];
        return (
          <div key={id} className="nf-box col" style={{ gap: 6 }}>
            <b>{l.icone} {l.nome}</b>
            <span className="small muted">{l.desc}</span>
            {estoqueNaNacao(id, nacao).map((e) => {
              const preco = precoNaNacao(e, nacao);
              return (
                <div key={e.id} className="row" style={{ gap: 8, alignItems: "flex-start" }}>
                  <div className="grow"><b>{e.nome}</b>{e.so && <span className="nf-fx" title="Só se vende em algumas nações" style={{ marginLeft: 6 }}>exclusivo</span>} <span className="small muted">— {e.desc}</span></div>
                  <b style={{ whiteSpace: "nowrap" }}>{preco === null ? "em falta" : `${preco} PO`}</b>
                  <button className="btn small primary" disabled={!ch || preco === null || po < (preco ?? 0)} onClick={() => ch && send({ t: "buy", characterId: ch.id, pageId: page.id, lugar: id, item: e.id })}>Comprar</button>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
