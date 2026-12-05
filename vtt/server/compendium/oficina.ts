// Oficina do Ferreiro no compêndio do mestre: as peças, os planos de criação e os cartuchos.
// "Dar ao personagem" põe a peça na lista Peças, o plano na lista Planos e o cartucho soma na munição da arma.
import type { Item } from "../../shared/compendium.ts";
import { PECAS, PROJETOS } from "../../shared/oficina.ts";
import { NATIONS } from "../../client/nightfall/world.ts";

const CAT = "Oficina (Ferreiro)";
const onde = (so?: string[]) => (so ? ` Exclusivo de: ${so.map((n) => NATIONS[n]?.nome ?? n).join(", ")}.` : "");

export const OFICINA_ITEMS: Item[] = [
  ...Object.entries(PECAS).map(([id, p]): Item => ({
    id: `ofi-peca-${id}`, name: p.nome, cat: CAT, sub: "Peça de projeto", cost: `${p.preco} PO`, list: "pecas", ref: id,
    desc: `${p.desc} Usada em: ${Object.entries(PROJETOS).filter(([, pr]) => pr.pecas[id]).map(([, pr]) => pr.nome).join(", ")}.${onde(p.so)}`,
  })),
  ...Object.entries(PROJETOS).filter(([, p]) => p.so).map(([id, p]): Item => ({
    id: `ofi-plano-${id}`, name: `Plano: ${p.nome}`, cat: CAT, sub: "Plano de criação", cost: `${p.planoPreco ?? 300} PO`, list: "planos", ref: id,
    desc: `${p.desc} Peças: ${Object.entries(p.pecas).map(([pid, n]) => `${n}× ${PECAS[pid].nome}`).join(", ")}. Só se forja fora de combate.${onde(p.so)}`,
  })),
  {
    id: "ofi-cartucho", name: "Cartuchos de Pipe Gun (6)", cat: CAT, sub: "Munição", cost: "12 PO", ammo: { for: "Pipe Gun", qtd: 6 },
    desc: `Seis cargas de pólvora e chumbo para a ${PROJETOS.pipe_gun.nome}. Somam na munição da arma na ficha.`,
  },
];
