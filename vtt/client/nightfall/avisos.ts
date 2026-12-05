// Avisos da ficha Nightfall: XP para subir de nível e subclasse ainda não escolhida.
import { nivelPorXp } from "./niveis.ts";
import { CLASSES, xpNext } from "./rules.ts";
import { pontosLivres } from "./state.ts";
import { SUBCLASS_LEVEL, subclassesOf } from "./subclasses.ts";

/** `turnos`: rodada e se o combate está aberto, para saber se o prato que estava no fogo já ficou pronto. */
export function avisosDe(data: Record<string, unknown>, turnos?: { round: number; open: boolean }): string[] {
  const out: string[] = [];
  const fogo = data.cozinhando as { nome?: string; inicio?: number; pronto?: number } | undefined;
  if (fogo?.nome) {
    const falta = turnos?.open && turnos.round >= (fogo.inicio ?? 0) ? Math.max(0, (fogo.pronto ?? 0) - turnos.round) : 0;
    out.push(falta > 0 ? `🔥 ${fogo.nome} no fogo: faltam ${falta} rodada${falta > 1 ? "s" : ""}.` : `🔥 ${fogo.nome} está pronto! Abra a panela e sirva.`);
  }
  const nivel = Math.max(1, Math.min(20, Number(data.nivel) || 1));
  const xp = Number(data.xp) || 0;
  const next = xpNext(nivel);
  if (next > 0 && xp >= next) out.push(`XP suficiente para o nível ${nivelPorXp(xp)} (${xp.toLocaleString("pt-BR")} XP): use o botão "Subir para o nível" em Progresso.`);
  const livres = pontosLivres(data);
  if (livres > 0) out.push(`${livres} ponto${livres > 1 ? "s" : ""} de atributo para distribuir: abra o Criador, passo Atributos.`);
  const classe = String(data.nf_classe ?? "");
  const subs = subclassesOf(classe);
  if (CLASSES[classe] && nivel >= SUBCLASS_LEVEL && Object.keys(subs).length && !subs[String(data.nf_subclasse ?? "")]) {
    out.push(`Nível ${SUBCLASS_LEVEL} em diante: escolha a subclasse de ${CLASSES[classe].nome}. Use o menu Subclasse no topo da ficha (${Object.keys(subs).length} caminhos).`);
  }
  return out;
}
