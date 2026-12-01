// Culinária de Nightfall no compêndio do mestre: ingredientes (preço base), porções das receitas do
// Cozinheiro e pratos dos restaurantes de cada nação. Porções e pratos viram consumíveis ("Consumir" cura).
import type { Item } from "../../shared/compendium.ts";
import { INGREDIENTES, RECEITAS, RESTAURANTES, TIPO_NOME, custoReceita } from "../../shared/culinaria.ts";

const CAT = "Culinária (Nightfall)";

export const CULINARIA_ITEMS: Item[] = [
  ...Object.entries(INGREDIENTES).map(([id, i]): Item => ({
    id: `cul-ing-${id}`, name: i.nome, cat: CAT, sub: `Ingrediente: ${TIPO_NOME[i.tipo]}`, cost: `${i.preco} PO (preço base)`,
    desc: `${i.desc} O preço muda de nação para nação: veja o mercado no mapa do criador Nightfall.`,
  })),
  ...Object.entries(RECEITAS).map(([id, r]): Item => ({
    id: `cul-rec-${id}`, name: `${r.nome} (porção)`, cat: CAT,
    sub: `${r.grande ? "Comida grande" : "Comida de Verdade"} · ${r.turnos} turno${r.turnos > 1 ? "s" : ""} para fazer · ${r.porcoes} porções`,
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
