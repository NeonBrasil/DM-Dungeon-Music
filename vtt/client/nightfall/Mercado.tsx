// Mercado e restaurante de uma nação, mostrado ao clicar nela no mapa do criador Nightfall.
import { INGREDIENTES, RECEITAS, RESTAURANTES, TIPO_NOME, custoReceita, mercadoDe, precoEm } from "../../shared/culinaria.ts";

export function Mercado({ nacao }: { nacao: string }) {
  const m = mercadoDe(nacao);
  const r = RESTAURANTES[nacao];
  const tag = (list: string[] | undefined, label: string) => (list?.length ? `${label}: ${list.map((t) => TIPO_NOME[t as keyof typeof TIPO_NOME]).join(", ")}` : "");
  return (
    <div className="nf-detail nf-mercado">
      <h3>Mercado {m.mult !== 1 && <span className="muted small"> · preços ×{m.mult.toLocaleString("pt-BR")}</span>}</h3>
      <p className="nf-span small muted" style={{ margin: 0 }}>
        {m.nota} {[tag(m.barato, "Pela metade"), tag(m.caro, "O dobro"), tag(m.falta, "Em falta")].filter(Boolean).join(" · ")}
      </p>
      <div className="nf-span nf-precos">
        {Object.entries(INGREDIENTES).filter(([, i]) => !i.so || i.so.includes(nacao)).map(([id, i]) => {
          const p = precoEm(nacao, id);
          return <span key={id} className={`nf-chip ${p === null ? "off" : ""}`} title={i.desc}>{i.nome} <b>{p === null ? "em falta" : `${p} PO`}</b></span>;
        })}
      </div>
      <div className="nf-span">
        <div className="nf-sub">Receitas do Cozinheiro (custo aqui)</div>
        <div className="nf-chips">
          {Object.entries(RECEITAS).filter(([, rc]) => !rc.regional || rc.so?.includes(nacao)).map(([id, rc]) => {
            const c = custoReceita(nacao, id);
            return <span key={id} className={`nf-chip ${c === null ? "off" : ""}`} title={`${rc.desc} ${rc.porcoes} porções, ${rc.cura} PV cada${rc.extra ? ` ${rc.extra}` : ""}.`}>
              {rc.nome} <b>{c === null ? "sem ingredientes" : `${c} PO`}</b>
            </span>;
          })}
        </div>
      </div>
      {r && (
        <div className="nf-span">
          <div className="nf-sub">Restaurante: {r.nome}</div>
          <p className="small muted" style={{ margin: "0 0 6px" }}>{r.desc}</p>
          <ul className="nf-pratos">
            {r.pratos.map((p) => <li key={p.nome}><b>{p.nome}</b> · {p.preco} PO · cura {p.cura} PV <span className="muted">— {p.desc}</span></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
