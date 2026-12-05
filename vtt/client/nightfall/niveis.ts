// Níveis do Nightfall na ficha: XP de cada nível, o nível que o XP dá e o que cada nível libera.
import { CLASSES, XP_TABLE, destinyMax, totalPoints, trainBonus } from "./rules.ts";
import { SUBCLASS_LEVEL, SUBCLASS_LEVELS, subclassesOf } from "./subclasses.ts";

/** Maior nível (1 a 20) que o XP já alcançou. */
export function nivelPorXp(xp: number): number {
  let n = 1;
  for (let l = 2; l <= 20; l++) if (xp >= XP_TABLE[l]) n = l;
  return n;
}

/** O que o nível libera, para a tabela da ficha: PV, treino, destino, pontos de atributo, habilidades de classe e subclasse. */
export function ganhosDoNivel(nivel: number, classe: string): string[] {
  if (nivel <= 1) return ["Nível inicial"];
  const out = ["+3 PV"];
  if (CLASSES[classe]?.mana) out.push("+2 mana");
  if (trainBonus(nivel) > trainBonus(nivel - 1)) out.push(`treino +${trainBonus(nivel)}`);
  if (destinyMax(nivel, 10) > destinyMax(nivel - 1, 10)) out.push("+1 destino");
  if (totalPoints(nivel) > totalPoints(nivel - 1)) out.push("+1 ponto de atributo");
  const hab = CLASSES[classe]?.habilidades.filter((h) => h.nivel === nivel).map((h) => h.nome.replace(/\s*\(.*\)$/, ""));
  if (hab?.length) out.push(`habilidade: ${hab.join(", ")}`);
  if ((SUBCLASS_LEVELS as readonly number[]).includes(nivel) && Object.keys(subclassesOf(classe)).length) out.push(nivel === SUBCLASS_LEVELS[0] ? "escolha da subclasse" : "evolução da subclasse");
  return out;
}

/** Frase para o aviso de "subiu de nível": o que mudou entre a ficha antes e o patch que a subida gerou. */
export function textoSubida(nome: string, antes: Record<string, unknown>, patch: Record<string, unknown>): string {
  const nivel = Number(patch.nivel) || Number(antes.nivel) || 1;
  const velho = Number(antes.nivel) || 1;
  const partes: string[] = [];
  const dpv = Number(patch.hp_max) - Number(antes.hp_max);
  if (Number.isFinite(dpv) && dpv !== 0) partes.push(`${dpv > 0 ? "+" : ""}${dpv} PV`);
  const dmana = Number(patch.mana_max) - Number(antes.mana_max);
  if (Number.isFinite(dmana) && dmana !== 0) partes.push(`${dmana > 0 ? "+" : ""}${dmana} mana`);
  const tinha = new Set(((antes.habilidades as { name?: string }[] | undefined) ?? []).map((h) => String(h.name)));
  const novas = ((patch.habilidades as { name?: string }[] | undefined) ?? []).map((h) => String(h.name)).filter((n) => !tinha.has(n));
  if (novas.length) partes.push(`${novas.length} habilidade${novas.length > 1 ? "s" : ""} nova${novas.length > 1 ? "s" : ""}`);
  const pontos = totalPoints(nivel) - totalPoints(velho);
  if (pontos > 0) partes.push(`+${pontos} ponto de atributo (Criador, passo Atributos)`);
  const classe = String(antes.nf_classe ?? "");
  if (nivel >= SUBCLASS_LEVEL && velho < SUBCLASS_LEVEL && Object.keys(subclassesOf(classe)).length && !antes.nf_subclasse) partes.push("escolha a subclasse");
  return `${nome} ${nivel > velho ? "subiu" : "foi"} para o nível ${nivel}${partes.length ? `: ${partes.join(", ")}` : ""}.`;
}
