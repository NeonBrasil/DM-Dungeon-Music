// Lojas de Nightfall no compêndio do mestre: o que cada lugar vende, para o mestre entregar de graça (ou usar de base).
// Ingredientes, peças e cartuchos já estão nas pastas de Culinária e Oficina.
import type { Item } from "../../shared/compendium.ts";
import { LUGARES } from "../../shared/lugares.ts";

const CAT = "Lojas de Nightfall";

export const LOJA_ITEMS: Item[] = Object.entries(LUGARES).flatMap(([lid, l]) => l.estoque.flatMap((e): Item[] => {
  const base = { id: `loja-${lid}-${e.id}`, name: e.nome, cat: CAT, sub: `${l.nome}`, cost: `${e.preco} PO (preço base)`, desc: e.desc };
  const d = e.dest;
  if (d.k === "arma") {
    return [{ ...base, dmg: /^\d+d\d+/.exec(d.row.dmg)![0], dmgType: d.row.kind, abil: /@\{for_mod\}/.test(d.row.atk) ? "str" : "dex", props: `alcance ${d.row.alcance}${d.row.qtd ? `; vem com ${d.row.qtd} cargas` : ""}` }];
  }
  if (d.k === "consumivel") return [{ ...base, use: { expr: d.efeito, res: d.recurso, turn: d.uso } }];
  if (d.k === "posse") return [{ ...base, sub: `${l.nome} · ${d.tipo === "casa" ? "casa" : d.tipo === "navio" ? "navio" : "veículo"}` }];
  if (d.k === "item") return [base];
  return []; // ingrediente, receita, peça, munição: já têm item nas pastas de Culinária e Oficina
}));
