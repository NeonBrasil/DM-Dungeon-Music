// Subclasses do Nightfall: a partir do nível 3 o jogador escolhe uma (multiclasse não existe no sistema).
// Cada subclasse tem 4 evoluções, nos níveis 3, 6, 10 e 14 (como no D&D).
// Conteúdo: subclasses-base.ts (as 12 classes clássicas, 4 subclasses cada) e subclasses-extra.ts (as demais, 3 cada).
import { SUBCLASSES_BASE } from "./subclasses-base.ts";
import { SUBCLASSES_EXTRA } from "./subclasses-extra.ts";
import type { Subclass } from "./subclassKit.ts";
import { traitLine } from "./rules.ts";

export { SUBCLASS_LEVEL, SUBCLASS_LEVELS, subId, type Subclass } from "./subclassKit.ts";

/** classe (id em CLASSES) → subclasses */
export const SUBCLASSES: Record<string, Record<string, Subclass>> = { ...SUBCLASSES_BASE, ...SUBCLASSES_EXTRA };

/** Subclasses de uma classe, vazio se ela não tiver. */
export const subclassesOf = (classe: string): Record<string, Subclass> => SUBCLASSES[classe] ?? {};

/** Evoluções da subclasse liberadas até o nível, no formato de linha de habilidade da ficha (auto: o criador as refaz). */
export function subclassAbilities(classe: string, subclasse: string, nivel: number): Record<string, unknown>[] {
  const s = subclassesOf(classe)[subclasse];
  if (!s) return [];
  return s.habilidades.filter((h) => h.nivel <= nivel).map((h) => ({
    auto: true,
    sub: true,
    name: `${h.nome} — ${s.nome}, nv ${h.nivel}`,
    custo: h.custo,
    efeito: traitLine(h.efeito),
    teste: h.teste ?? "",
    dano: typeof h.dano === "function" ? h.dano(nivel) : h.dano ?? "",
  }));
}
