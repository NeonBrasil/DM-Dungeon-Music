// Culinária de Nightfall no compêndio do mestre: ingredientes, utensílios, livros de receita, porções das receitas
// e pratos dos restaurantes de cada nação. Porções e pratos viram consumíveis ("Consumir" cura); o resto vai para as
// listas da ficha (despensa, utensílios, receitas).
import type { Item } from "../../shared/compendium.ts";
import { INGREDIENTES, RECEITAS, RESTAURANTES, TIPO_NOME, UTENSILIOS, custoReceita } from "../../shared/culinaria.ts";
import { NATIONS } from "../../client/nightfall/world.ts";

const CAT = "Culinária (Nightfall)";
const onde = (so?: string[]) => (so ? ` Exclusivo de: ${so.map((n) => NATIONS[n]?.nome ?? n).join(", ")}.` : "");
const tempo = (n: number) => `${n} rodada${n > 1 ? "s" : ""}`;

export const CULINARIA_ITEMS: Item[] = [
  ...Object.entries(INGREDIENTES).map(([id, i]): Item => ({
    id: `cul-ing-${id}`, name: i.nome, cat: CAT, sub: `Ingrediente: ${TIPO_NOME[i.tipo]}`, cost: `${i.preco} PO (preço base)`, list: "ingredientes", ref: id,
    desc: `${i.desc}${i.qual === "ruim" ? (i.sempre ? " Estraga qualquer panela." : " Piora a comida.") : i.qual === "bom" ? (i.sempre ? " Nunca deixa a panela sair ruim." : " Melhora a comida.") : ""} O preço muda de nação para nação: veja o mercado no mapa do criador Nightfall.${onde(i.so)}`,
  })),
  ...Object.entries(UTENSILIOS).map(([id, u]): Item => ({
    id: `cul-uten-${id}`, name: u.nome, cat: CAT, sub: `Utensílio de cozinha${u.tecnicas.length ? ` · ${u.tecnicas.join(", ")}` : ""}`, cost: `${u.preco} PO (preço base)`, list: "utensilios", ref: id,
    desc: `${u.desc}${u.tempo ? ` Reduz ${tempo(-u.tempo)} do tempo de preparo em combate.` : ""}${onde(u.so)}`,
  })),
  ...Object.entries(RECEITAS).filter(([, r]) => !r.grande || r.regional).map(([id, r]): Item => ({
    id: `cul-livro-${id}`, name: `Receita: ${r.nome}`, cat: CAT, sub: `Livro de receitas${r.regional ? " · segredo regional" : ""}`, cost: `${r.regional ? (r.grande ? 300 : 180) : 60} PO (preço base)`, list: "receitas", ref: id,
    desc: `${r.desc} Rende ${r.porcoes} porções de ${r.cura} PV, ${tempo(r.turnos)} em combate${r.tecnica ? `, técnica: ${r.tecnica}` : ""}.${onde(r.so)}`,
  })),
  ...Object.entries(RECEITAS).map(([id, r]): Item => ({
    id: `cul-rec-${id}`, name: `${r.nome} (porção)`, cat: CAT,
    sub: `${r.grande ? "Comida grande" : r.regional ? "Prato regional" : "Comida de Verdade"} · ${tempo(r.turnos)} para fazer · ${r.porcoes} porções`,
    cost: `${Math.round(custoReceita("", id)! / r.porcoes)} PO por porção (preço base)`,
    use: { expr: r.cura, res: "PV", turn: "Turno inteiro" },
    desc: `${r.desc} Cura ${r.cura} PV${r.extra ? ` ${r.extra}` : ""}. Ingredientes: ${Object.entries(r.ingredientes).map(([ing, n]) => `${n > 1 ? `${n}× ` : ""}${INGREDIENTES[ing].nome}`).join(", ")}.`,
  })),
  ...Object.entries(RESTAURANTES).flatMap(([nacao, r]) => r.pratos.map((p, i): Item => ({
    id: `cul-rest-${nacao}-${i}`, name: p.nome, cat: CAT, sub: `Restaurante: ${r.nome}`, cost: `${p.preco} PO`,
    use: { expr: p.cura, res: "PV", turn: "Turno inteiro" },
    desc: `${p.desc} Cura ${p.cura} PV. ${r.desc}`,
  }))),
];
