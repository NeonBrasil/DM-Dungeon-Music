// Compêndio do mestre: bestiário e itens de cada sistema, entregues só ao mestre (/api/compendium/<nome>).
// D&D 5e vem do SRD 5.1 (scripts/build-srd.ts) mais os blocos desta mesa; Star Wars é escrito à mão neste diretório.
import fs from "node:fs";
import path from "node:path";
import type { Item, Monster } from "../../shared/compendium.ts";
import { CULINARIA_ITEMS } from "./culinaria.ts";
import { OFICINA_ITEMS } from "./oficina.ts";
import { LOJA_ITEMS } from "./lugares.ts";
import { DND_BESTIARY } from "./dnd-bestiary.ts";
import { DND_ITEMS } from "./dnd-items.ts";
import { withExtraAttacks } from "./extra-attacks.ts";
import { withMagic } from "./magic-weapons.ts";
import { DND_POTIONS, SRD_USE } from "./potions.ts";
import { SW_BESTIARY } from "./sw-bestiary.ts";
import { SW_ITEMS } from "./sw-items.ts";

const file = (name: string) => () => fs.readFileSync(path.join(import.meta.dirname, name), "utf8");

const SOURCES: Record<string, () => string> = {
  // SRD (na pasta "SRD 5.1", com ataques a mais em algumas criaturas) + criaturas desta mesa
  "bestiary-dnd": () => JSON.stringify([
    ...withExtraAttacks((JSON.parse(file("bestiary-dnd.json")()) as Monster[]).map((m) => ({ ...m, group: "SRD 5.1" })), "dnd"),
    ...DND_BESTIARY,
  ]),
  // SRD + efeito das poções de cura + armas mágicas com bônus e arma-base + poções, armas e ataques desta mesa + culinária de Nightfall
  "items-dnd": () => JSON.stringify([
    ...(JSON.parse(file("items-dnd.json")()) as Item[]).map((it) => withMagic(SRD_USE[it.id] ? { ...it, use: SRD_USE[it.id] } : it)),
    ...DND_POTIONS,
    ...DND_ITEMS,
    ...CULINARIA_ITEMS,
    ...OFICINA_ITEMS,
    ...LOJA_ITEMS,
  ]),
  "bestiary-sw": () => JSON.stringify(withExtraAttacks(SW_BESTIARY, "sw")),
  "items-sw": () => JSON.stringify(SW_ITEMS),
};

const cache = new Map<string, string>();

/** JSON pronto para enviar, ou null se o nome não existe. */
export function compendium(name: string): string | null {
  if (!Object.hasOwn(SOURCES, name)) return null;
  if (!cache.has(name)) cache.set(name, SOURCES[name]());
  return cache.get(name)!;
}
