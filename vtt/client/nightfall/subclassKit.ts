// Peças para montar subclasses (separado de subclasses.ts para os arquivos de conteúdo não importarem em círculo).
import { nameKey, type Ability } from "./rules.ts";

export const SUBCLASS_LEVEL = 3;
export const SUBCLASS_LEVELS = [3, 6, 10, 14] as const;

export interface Subclass {
  nome: string;
  resumo: string;
  habilidades: Ability[];
}

/** Uma evolução: [nome, custo, efeito, dano?, teste?]. O nível vem da posição (3, 6, 10, 14). */
export type Evo = [nome: string, custo: string, efeito: string, dano?: string, teste?: string];

export const subId = (nome: string) => nameKey(nome).replace(/ /g, "_");

/** Monta uma subclasse a partir das 4 evoluções. */
export function sub(nome: string, resumo: string, evos: [Evo, Evo, Evo, Evo]): Subclass {
  return {
    nome,
    resumo,
    habilidades: evos.map(([n, custo, efeito, dano, teste], i) => ({ nome: n, nivel: SUBCLASS_LEVELS[i], custo, efeito, dano, teste })),
  };
}

/** Agrupa subclasses de uma classe pelo id (nome sem acento, com "_"). */
export const subs = (...list: Subclass[]): Record<string, Subclass> => Object.fromEntries(list.map((s) => [subId(s.nome), s]));
