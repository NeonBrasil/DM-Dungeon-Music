// Ataques a mais para criaturas que já existiam (SRD 5.1 e Star Wars): arma reserva, ataque natural que faltava,
// truque de ataque dos conjuradores. Acerto, dano e CD saem dos atributos do próprio monstro, então batem com a ficha.
// Fichas de criatura já criadas na campanha não mudam: só as criadas depois trazem as linhas novas.
import type { CompSystem, Monster } from "../../shared/compendium.ts";
import { act, dmgText, hit, type How } from "./author.ts";

type Action = Monster["actions"][number];
type Add = (m: Monster) => Action;
const AB = { for: 0, des: 1, con: 2, int: 3, sab: 4, car: 5 } as const;
type Ab = keyof typeof AB;

const mod = (m: Monster, ab: Ab) => Math.floor((m.abil[AB[ab]] - 10) / 2);
const withMod = (dice: string, k: number) => (k ? `${dice}${k > 0 ? "+" : ""}${k}` : dice);

/** Arma: acerto = proficiência + atributo; dano = dados + atributo. */
const weapon = (name: string, how: How, ab: Ab, reach: string, dice: string, type: string, extra?: string): Add =>
  (m) => hit(name, how, m.pb + mod(m, ab), reach, withMod(dice, mod(m, ab)), type, { extra });
/** Truque de ataque: acerto = proficiência + atributo; o dano não soma o atributo. */
const cantrip = (name: string, how: How, ab: Ab, reach: string, dice: string, type: string, extra?: string): Add =>
  (m) => hit(name, how, m.pb + mod(m, ab), reach, dice, type, { extra });
/** Efeito com salvaguarda: CD = 8 + proficiência + atributo. */
const saveAct = (name: string, ab: Ab, text: (dc: number) => string, dice?: string): Add =>
  (m) => act(name, text(8 + m.pb + mod(m, ab)), dice);

const SWAP = "Pode substituir um dos ataques dos Ataques múltiplos.";

// ─── D&D 5e (SRD) ────────────────────────────────────────────────────────────
const flame = (dice: string) => saveAct("Chama sagrada (truque)", "sab",
  (dc) => `Uma criatura que possa ver a até 18 m faz salvaguarda de Destreza CD ${dc} ou sofre ${dmgText(dice, "radiante")}. Cobertura não ajuda.`, dice);
const dagger = weapon("Adaga", "both", "des", "1,5 m ou distância 6/18 m", "1d4", "perfurante");
const wyrmClaw = weapon("Garra", "melee", "for", "1,5 m", "1d6", "cortante");
const WYRMLINGS = ["black", "blue", "brass", "bronze", "copper", "gold", "green", "red", "silver", "white"];

const DND: Record<string, Add[]> = {
  acolyte: [flame("1d8")],
  "cult-fanatic": [flame("1d8")],
  priest: [flame("2d8")],
  druid: [
    cantrip("Produzir chamas (truque)", "spell", "sab", "9 m", "1d8", "de fogo"),
    cantrip("Chicote de espinhos (truque)", "touch", "sab", "9 m", "1d6", "perfurante", "Um alvo Grande ou menor é puxado 3 m na direção do druida."),
  ],
  mage: [cantrip("Raio de fogo (truque)", "spell", "int", "36 m", "2d10", "de fogo")],
  archmage: [cantrip("Raio de fogo (truque)", "spell", "int", "36 m", "4d10", "de fogo")],
  lich: [cantrip("Raio de gelo (truque)", "spell", "int", "18 m", "4d8", "de frio", "O deslocamento do alvo cai 3 m até o início do próximo turno do lich.")],
  cultist: [weapon("Adaga ritual", "both", "des", "1,5 m ou distância 6/18 m", "1d4", "perfurante")],
  commoner: [weapon("Funda", "ranged", "des", "9/36 m", "1d4", "contundente")],
  guard: [weapon("Besta leve", "ranged", "des", "24/96 m", "1d8", "perfurante")],
  "tribal-warrior": [weapon("Arco curto", "ranged", "des", "24/96 m", "1d6", "perfurante")],
  noble: [dagger],
  bandit: [dagger],
  berserker: [weapon("Azagaia", "both", "for", "1,5 m ou distância 9/36 m", "1d6", "perfurante")],
  knight: [weapon("Lança de montaria", "melee", "for", "3 m", "1d12", "perfurante", `Desvantagem contra alvo a até 1,5 m. ${SWAP}`)],
  zombie: [weapon("Mordida", "melee", "for", "1,5 m", "1d4", "perfurante")],
  ...Object.fromEntries(WYRMLINGS.map((c) => [`${c}-dragon-wyrmling`, [wyrmClaw]])),
};

// ─── Star Wars ───────────────────────────────────────────────────────────────
const saberThrow = weapon("Arremesso do sabre", "ranged", "des", "9/18 m", "1d8", "de energia", "O sabre volta à mão no fim do turno.");
const butt = weapon("Coronhada", "melee", "for", "1,5 m", "1d4", "cinético");
const stomp = weapon("Pisão", "melee", "for", "1,5 m", "2d6", "cinético", "Só contra criatura caída.");

const SW: Record<string, Add[]> = {
  "sw-oom-commander": [butt],
  "sw-tactical-droid": [weapon("Pancada", "melee", "for", "1,5 m", "1d4", "cinético")],
  "sw-dwarf-spider-droid": [weapon("Patas", "melee", "for", "1,5 m", "1d6", "cinético")],
  "sw-octuptarra": [weapon("Pisão", "melee", "for", "1,5 m", "1d8", "cinético")],
  "sw-general-grievous": [
    weapon("Garras dos pés", "melee", "for", "1,5 m", "1d8", "cinético", SWAP),
    weapon("Pistola blaster DT-57", "ranged", "des", "12/48 m", "1d8", "de energia", SWAP),
  ],
  "sw-count-dooku": [saveAct("Arremesso da Força (recarga 5–6)", "car",
    (dc) => `Arremessa destroços em uma criatura a até 18 m: salvaguarda de Destreza CD ${dc}, ${dmgText("4d10", "cinético")} se falhar, metade se passar.`, "4d10")],
  "sw-clone-trooper": [weapon("Pistola DC-17", "ranged", "des", "12/48 m", "1d6", "de energia"), butt],
  "sw-clone-sergeant": [butt],
  "sw-arc-trooper": [weapon("Vibrofaca", "melee", "des", "1,5 m", "1d4", "cinético", SWAP)],
  "sw-clone-commander": [weapon("Carabina DC-15S", "ranged", "des", "18/72 m", "1d8", "de energia", SWAP)],
  "sw-jedi-padawan": [saberThrow],
  "sw-jedi-knight": [saberThrow],
  "sw-jedi-master": [saberThrow],
  "sw-asajj-ventress": [saberThrow],
  "sw-astromech": [weapon("Serra circular", "melee", "for", "1,5 m", "1d4", "cinético")],
  "sw-nightsister": [weapon("Adaga", "melee", "des", "1,5 m", "1d4", "cinético", SWAP)],
  "sw-dark-acolyte": [saveAct("Relâmpago da Força (recarga 5–6)", "car",
    (dc) => `Uma criatura a até 9 m faz salvaguarda de Destreza CD ${dc}: ${dmgText("2d6", "elétrico")} se falhar, metade se passar.`, "2d6")],
  "sw-darth-maul": [
    weapon("Chute", "melee", "for", "1,5 m", "1d6", "cinético", SWAP),
    saveAct("Empurrão da Força", "car", (dc) => `Uma criatura a até 9 m faz salvaguarda de Força CD ${dc} ou é empurrada 4,5 m e fica caída.`),
  ],
  "sw-bounty-hunter": [weapon("Vibrofaca", "melee", "des", "1,5 m", "1d4", "cinético", SWAP)],
  "sw-pirate-captain": [weapon("Vibroespada", "melee", "for", "1,5 m", "1d8", "cinético", SWAP)],
  "sw-gamorrean-guard": [weapon("Soco", "melee", "for", "1,5 m", "1d4", "cinético")],
  "sw-death-watch-warrior": [weapon("Vibrolâmina", "melee", "des", "1,5 m", "1d6", "cinético", SWAP)],
  "sw-acklay": [weapon("Mordida", "melee", "for", "1,5 m", "2d8", "cinético", SWAP)],
  "sw-gundark": [weapon("Pedra arremessada", "ranged", "for", "9/36 m", "2d6", "cinético")],
  "sw-varactyl": [weapon("Cauda", "melee", "for", "3 m", "1d8", "cinético")],
  "sw-reek": [stomp],
  "sw-bantha": [stomp],
};

export const EXTRA_ATTACKS: Record<CompSystem, Record<string, Add[]>> = { dnd: DND, sw: SW };

/** Acrescenta as linhas novas no fim das ações de cada criatura listada. */
export function withExtraAttacks(list: Monster[], sys: CompSystem): Monster[] {
  const extra = EXTRA_ATTACKS[sys];
  return list.map((m) => (extra[m.id] ? { ...m, actions: [...m.actions, ...extra[m.id].map((add) => add(m))] } : m));
}
