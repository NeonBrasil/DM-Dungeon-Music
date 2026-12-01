// Catálogo de geradores e seus parâmetros (o formulário do estúdio é montado daqui).
import { makeDungeon } from "./buildDungeon.ts";
import { STYLES, type StyleName } from "./ink.ts";
import { THEMES, type Theme, type Title } from "./names.ts";
import type { GenKind, Maker } from "./types.ts";
import type { DungeonSize } from "./dungeon.ts";
import { makeCave, type CaveSize } from "./cave.ts";
import { CITY_STYLES, type CitySize, type CityStyle, makeCity } from "./city.ts";
import { makeRegion, REGION_STYLES, type RegionShape, type RegionStyle } from "./region.ts";
import { BUILDING_TYPES, type BuildingSize, type BuildingType, makeBuilding } from "./building.ts";
import { type Biome, BIOMES, makeWild, type WildSize } from "./wild.ts";
import { makeShip, type ShipSize } from "./ship.ts";
import { makeHold } from "./shipHold.ts";

export type ParamDef =
  | { key: string; label: string; type: "select"; options: [string, string][] }
  | { key: string; label: string; type: "check" }
  | { key: string; label: string; type: "range"; min: number; max: number; step?: number };

export interface KindDef {
  id: GenKind;
  label: string;
  icon: string;
  desc: string;
  battlemap: boolean;
  params: ParamDef[];
  defaults: Record<string, unknown>;
  /** Gera uma vez para a semente; o resultado redesenha com as edições do editor. */
  make(p: Record<string, unknown> & { seed: string }): Maker;
}

const styleOptions = Object.entries(STYLES).map(([k, s]) => [k, s.label] as [string, string]);

export const KINDS: KindDef[] = [
  {
    id: "dungeon",
    label: "Masmorra",
    icon: "door",
    desc: "Salas, corredores e segredos",
    battlemap: true,
    params: [
      { key: "size", label: "Tamanho", type: "select", options: [["small", "Pequena"], ["medium", "Média"], ["large", "Grande"], ["huge", "Enorme"]] },
      { key: "theme", label: "Tema", type: "select", options: THEMES.map((t) => [t.id, t.label]) },
      { key: "style", label: "Estilo", type: "select", options: styleOptions },
    ],
    defaults: { size: "medium", theme: "cripta", style: "classic" },
    make: (p) => makeDungeon({ seed: p.seed, size: p.size as DungeonSize, theme: p.theme as Theme, style: p.style as StyleName, title: p.title as Title | undefined }),
  },
  {
    id: "cave",
    label: "Caverna",
    icon: "target",
    desc: "Grutas naturais e lagos",
    battlemap: true,
    params: [
      { key: "size", label: "Tamanho", type: "select", options: [["small", "Pequena"], ["medium", "Média"], ["large", "Grande"]] },
      { key: "style", label: "Estilo", type: "select", options: styleOptions },
      { key: "open", label: "Espaço aberto", type: "range", min: 1, max: 5 },
      { key: "water", label: "Lagos subterrâneos", type: "check" },
    ],
    defaults: { size: "medium", style: "dark", open: 3, water: true },
    make: (p) => makeCave({ seed: p.seed, size: p.size as CaveSize, style: p.style as StyleName, water: !!p.water, open: Number(p.open), name: p.name as string | undefined }),
  },
  {
    id: "city",
    label: "Cidade / Vila",
    icon: "home",
    desc: "Muralhas, bairros e porto",
    battlemap: false,
    params: [
      { key: "size", label: "Tamanho", type: "select", options: [["village", "Aldeia"], ["town", "Vila"], ["city", "Cidade"], ["capital", "Grande cidade"]] },
      { key: "style", label: "Estilo", type: "select", options: Object.entries(CITY_STYLES).map(([k2, v]) => [k2, v.label] as [string, string]) },
      { key: "walls", label: "Muralhas", type: "check" },
      { key: "citadel", label: "Castelo", type: "check" },
      { key: "river", label: "Rio", type: "check" },
      { key: "coast", label: "Litoral", type: "check" },
    ],
    defaults: { size: "town", style: "parchment", walls: true, citadel: true, river: false, coast: false },
    make: (p) => makeCity({
      seed: p.seed, size: p.size as CitySize, style: p.style as CityStyle,
      walls: !!p.walls, citadel: !!p.citadel, river: !!p.river, coast: !!p.coast, name: p.name as string | undefined,
    }),
  },
  {
    id: "region",
    label: "Região",
    icon: "map",
    desc: "Costas, rios, reinos",
    battlemap: false,
    params: [
      { key: "shape", label: "Formato", type: "select", options: [["coast", "Litoral"], ["island", "Ilha"], ["continent", "Interior"], ["archipelago", "Arquipélago"]] },
      { key: "size", label: "Tamanho", type: "select", options: [["small", "Pequena"], ["medium", "Média"], ["large", "Grande"]] },
      { key: "style", label: "Estilo", type: "select", options: Object.entries(REGION_STYLES).map(([k2, v]) => [k2, v.label] as [string, string]) },
      { key: "hex", label: "Grade hexagonal", type: "check" },
    ],
    defaults: { shape: "coast", size: "medium", style: "parchment", hex: false },
    make: (p) => makeRegion({ seed: p.seed, shape: p.shape as RegionShape, size: p.size as "small" | "medium" | "large", style: p.style as RegionStyle, hex: !!p.hex, name: p.name as string | undefined }),
  },
  {
    id: "building",
    label: "Interior",
    icon: "users",
    desc: "Taverna, casa, loja, capela…",
    battlemap: true,
    params: [
      { key: "type", label: "Lugar", type: "select", options: BUILDING_TYPES },
      { key: "size", label: "Tamanho", type: "select", options: [["small", "Pequeno"], ["medium", "Médio"], ["large", "Grande"]] },
      { key: "style", label: "Estilo", type: "select", options: styleOptions },
    ],
    defaults: { type: "taverna", size: "medium", style: "parchment" },
    make: (p) => makeBuilding({ seed: p.seed, type: p.type as BuildingType, size: p.size as BuildingSize, style: p.style as StyleName, name: p.name as string | undefined }),
  },
  {
    id: "wild",
    label: "Natureza",
    icon: "paw",
    desc: "Floresta, pântano, deserto, neve",
    battlemap: true,
    params: [
      { key: "biome", label: "Terreno", type: "select", options: BIOMES },
      { key: "size", label: "Tamanho", type: "select", options: [["small", "Pequeno"], ["medium", "Médio"], ["large", "Grande"]] },
      { key: "road", label: "Trilha / estrada", type: "check" },
      { key: "water", label: "Rio, lago ou oásis", type: "check" },
      { key: "camp", label: "Acampamento", type: "check" },
      { key: "ruins", label: "Ruínas", type: "check" },
    ],
    defaults: { biome: "floresta", size: "medium", road: true, water: true, camp: true, ruins: false },
    make: (p) => makeWild({ seed: p.seed, biome: p.biome as Biome, size: p.size as WildSize, road: !!p.road, water: !!p.water, camp: !!p.camp, ruins: !!p.ruins, name: p.name as string | undefined }),
  },
  {
    id: "ship",
    label: "Navio",
    icon: "globe",
    desc: "Convés, mastros e cabine",
    battlemap: true,
    params: [
      { key: "level", label: "Parte do navio", type: "select", options: [["deck", "Convés"], ["hold", "Porão"]] },
      { key: "size", label: "Navio", type: "select", options: [["small", "Veleiro"], ["medium", "Caravela"], ["large", "Galeão"]] },
      { key: "sea", label: "Mar", type: "select", options: [["day", "Calmo (dia)"], ["storm", "Tempestade"], ["night", "Noite"]] },
    ],
    defaults: { level: "deck", size: "medium", sea: "day" },
    make: (p) => {
      const o = { seed: p.seed, size: p.size as ShipSize, sea: p.sea as "day" | "storm" | "night", name: p.name as string | undefined };
      return p.level === "hold" ? makeHold({ ...o, level: "hold" }) : makeShip(o);
    },
  },
];
