// Conteúdo da ajuda de fórmulas: atributos, outros códigos e exemplos montados a partir do modelo da ficha,
// para os códigos citados (ex.: @{for_mod}, @{sor_mod}) existirem de verdade em qualquer sistema.
import type { SheetField, SheetTemplate } from "../../shared/types.ts";

export type IdField = SheetField & { id: string };

export interface HelpModel {
  attrs: IdField[];       // atributos (valor e, quando há fórmula, modificador)
  hasMod: boolean;        // algum atributo tem modificador (`_mod`)
  computed: IdField[];    // outros códigos úteis (CA, iniciativa, bônus de proficiência…)
  examples: [expr: string, why: string][];
}

const code = (id: string) => `@{${id}}`;

/** Código que vale como "bônus" do atributo: o modificador ou, sem modificador no sistema, o próprio valor. */
export const bonusCode = (f: IdField) => (f.formula ? `${f.id}_mod` : f.id);

export function helpModel(t: SheetTemplate): HelpModel {
  const all = t.sections.flatMap((s) => s.fields).filter((f): f is IdField => !!f.id);
  const attrs = all.filter((f) => f.type === "attribute");
  const computed = all.filter((f) => f.type === "computed").slice(0, 10);
  const prof = all.find((f) => f.type === "computed" && ["pb", "bt", "treino"].includes(f.id));
  const luck = attrs.find((f) => f.id === "sor" || /sorte/i.test(f.label ?? ""));
  const a0 = attrs[0];
  const a1 = attrs[1] ?? attrs[0];

  const examples: [string, string][] = [];
  if (a0) examples.push([`1d8 + ${code(bonusCode(a0))}`, `Dano: dado de 1d8 mais ${a0.label}.`]);
  if (a1 && a1 !== a0) examples.push([`1d6 + ${code(bonusCode(a1))}`, `Dano de arma leve ou à distância: 1d6 mais ${a1.label}.`]);
  if (a1) examples.push([`${code(bonusCode(a1))}${prof ? ` + ${code(prof.id)}` : ""}`, `Acerto: ${a1.label}${prof ? " mais o bônus de proficiência" : ""} (o botão Ataque soma ao d20).`]);
  if (a0 && a1 && a1 !== a0) examples.push([`1d6 + ${code(bonusCode(a0))} + ${code(bonusCode(a1))}`, `Dano que soma dois atributos (${a0.label} e ${a1.label}).`]);
  if (luck) examples.push([`1d4 + ${code(bonusCode(luck))}`, `Dano ou efeito com ${luck.label}.`]);
  if (a0) examples.push([`1d6 + floor(${code(bonusCode(a0))} / 2)`, `Metade do bônus de ${a0.label}, arredondada para baixo.`]);

  return { attrs, hasMod: attrs.some((f) => f.formula), computed, examples };
}
