// Armas mágicas do SRD 5.1 como armas de verdade: o items-dnd.json só traz o texto, então aqui cada uma ganha o bônus,
// a arma-base (fixa ou escolhida pelo mestre na hora de entregar) e os extras que valem em situações (contra dragões,
// em chamas…). "Dar como ataque" no compêndio monta a linha da ficha com acerto e dano já somados. Escritas à mão a partir do texto do item.
import type { Item, MagicInfo } from "../../shared/compendium.ts";

const SWORDS = ["longsword", "shortsword", "rapier", "scimitar", "greatsword"];
const SLASHING_SWORDS = ["longsword", "scimitar", "greatsword"];
const AXES = ["battleaxe", "handaxe", "greataxe"];
const LAUNCHERS = ["shortbow", "longbow", "crossbow-light", "crossbow-hand", "crossbow-heavy", "sling", "blowgun"];

const sword = (bonus = 0, more: Partial<MagicInfo> = {}): MagicInfo => ({ pick: SWORDS, bonus, ...more });

/** Por id do item mágico (items-dnd.json). */
export const MAGIC_WEAPONS: Record<string, MagicInfo> = {
  "magic-weapon-1": { pick: "any", bonus: 1 },
  "magic-weapon-2": { pick: "any", bonus: 2 },
  "magic-weapon-3": { pick: "any", bonus: 3 },
  "magic-ammunition-1": { pick: LAUNCHERS, bonus: 1 },
  "magic-ammunition-2": { pick: LAUNCHERS, bonus: 2 },
  "magic-ammunition-3": { pick: LAUNCHERS, bonus: 3 },
  "magic-arrow-of-slaying": { pick: ["shortbow", "longbow"], alts: [{ label: "tipo certo, CD 17 de Constituição, metade se passar", dmg: "6d10", type: "perfurante" }] },
  "magic-berserker-axe": { pick: AXES, bonus: 1 },
  "magic-dagger-of-venom": { base: "dagger", bonus: 1, alts: [{ label: "lâmina envenenada, CD 15 de Constituição", dmg: "2d10", type: "veneno" }] },
  "magic-dancing-sword": sword(),
  "magic-defender": sword(3),
  "magic-dragon-slayer": sword(1, { alts: [{ label: "contra dragão", dmg: "3d6" }] }),
  "magic-dwarven-thrower": {
    base: "warhammer", bonus: 3,
    alts: [{ label: "arremessado", dmg: "1d8", alcance: "6/18 m" }, { label: "arremessado contra gigante", dmg: "2d8", alcance: "6/18 m" }],
  },
  "magic-flame-tongue": sword(0, { alts: [{ label: "em chamas", dmg: "2d6", type: "fogo" }] }),
  "magic-frost-brand": sword(0, { plus: "1d6", plusType: "gelo" }),
  "magic-giant-slayer": { pick: [...SWORDS, ...AXES], bonus: 1, alts: [{ label: "contra gigante, CD 15 de Força", dmg: "2d6" }] },
  "magic-hammer-of-thunderbolts": { base: "maul", bonus: 1 },
  "magic-holy-avenger": sword(3, { alts: [{ label: "contra ínfero ou morto-vivo", dmg: "2d10", type: "radiante" }] }),
  "magic-javelin-of-lightning": {
    base: "javelin", alcance: "9/36 m",
    alts: [{ label: "relâmpago em linha, CD 13 de Destreza, metade se passar", dmg: "4d6", type: "elétrico", alcance: "36 m", only: true }],
  },
  "magic-luck-blade": sword(1),
  "magic-mace-of-disruption": { base: "mace", alts: [{ label: "contra ínfero ou morto-vivo", dmg: "2d6", type: "radiante" }] },
  "magic-mace-of-smiting": { base: "mace", bonus: 1 },
  "magic-mace-of-terror": { base: "mace" },
  "magic-nine-lives-stealer": sword(2),
  "magic-oathbow": { base: "longbow", alts: [{ label: "inimigo jurado", dmg: "3d6", type: "perfurante" }] },
  "magic-scimitar-of-speed": { base: "scimitar", bonus: 2 },
  "magic-sun-blade": { base: "longsword", bonus: 2, type: "radiante", alts: [{ label: "contra morto-vivo", dmg: "1d8", type: "radiante" }] },
  "magic-sword-of-life-stealing": sword(),
  "magic-sword-of-sharpness": { pick: SLASHING_SWORDS },
  "magic-sword-of-wounding": sword(),
  "magic-trident-of-fish-command": { base: "trident" },
  "magic-vicious-weapon": { pick: "any" },
  "magic-vorpal-sword": { pick: SLASHING_SWORDS, bonus: 3 },
};

/** O item com o bloco mágico, se for uma arma mágica conhecida. */
export const withMagic = (it: Item): Item => (MAGIC_WEAPONS[it.id] ? { ...it, magic: MAGIC_WEAPONS[it.id] } : it);
