// Compêndio do mestre: bestiário e itens por sistema. O servidor só entrega ao mestre (/api/compendium/<nome>).

export type CompSystem = "dnd" | "sw";
export const COMP_SYSTEMS: [CompSystem, string][] = [["dnd", "D&D 5e"], ["sw", "Star Wars"]];

export interface Monster {
  id: string; name: string; size: string; token: number; type: string; alignment: string;
  ac: number; acNote?: string; hp: number; hd: string; speed: string; abil: number[];
  saves: string; skills: string; senses: string; languages: string; cr: string; crNum: number; xp: number; pb: number;
  vuln?: string; resist?: string; immune?: string; condImmune?: string;
  group?: string;        // facção / pasta (Star Wars)
  traits: { name: string; desc: string }[];
  actions: { name: string; desc: string; atk?: number; dmg?: string }[];
  reactions: { name: string; desc: string }[];
  legendary: { name: string; desc: string }[];
}

/** Arma mágica: bônus de acerto e dano, arma-base (fixa ou escolhida pelo mestre) e linhas extras de ataque. */
export interface MagicInfo {
  bonus?: number;                 // +N em acerto e dano
  base?: string;                  // id da arma-base do SRD (arma fixa)
  pick?: string[] | "any";        // ou: armas-base possíveis ("qualquer espada"); "any" = qualquer arma
  type?: string;                  // tipo de dano que substitui o da arma (Sun Blade: radiante)
  plus?: string;                  // dano extra sempre ativo (Frost Brand: 1d6)
  plusType?: string;
  alcance?: string;               // alcance quando não é o da arma (arma de arremesso)
  /** Outras linhas de ataque: o extra só vale em certa situação (contra dragões, em chamas…). only = efeito próprio, sem acerto. */
  alts?: { label: string; dmg: string; type?: string; alcance?: string; only?: boolean }[];
}

export interface Item {
  id: string;
  name: string;
  cat: string;           // pasta: Armas, Armaduras, Blasters…
  sub?: string;          // linha curta abaixo do nome
  cost?: string;
  weight?: string;
  dmg?: string;          // arma: dado de dano (vira ataque na ficha)
  dmgType?: string;
  abil?: "str" | "dex" | "con" | "int" | "wis" | "cha"; // atributo do ataque (poder: o que define a CD)
  /** Poder com salvaguarda (sopro, onda da Força): sem jogada de ataque; a CD vem da ficha (CD de magia / da Força). */
  save?: { vs: string; half?: boolean };
  props?: string;
  ac?: string;           // armadura / escudo
  rarity?: string;
  desc?: string;
  use?: { expr: string; res: string; turn: string }; // consumível: efeito (dado ou número), recurso ("PV", "Mana") e uso ("Turno inteiro", "Ação bônus"…)
  magic?: MagicInfo;       // arma mágica (vira linha de ataque com o bônus)
  /** Nightfall: "Dar ao personagem" põe numa lista da ficha; `ref` é o id dentro do catálogo da lista (ingrediente, peça, utensílio, plano, receita). */
  list?: "pecas" | "ingredientes" | "utensilios" | "planos" | "receitas";
  ref?: string;
  ammo?: { for: string; qtd: number }; // munição: soma na quantidade da arma com este nome, na lista de Ataques
}

/** Linha da lista de Ataques da ficha D&D / SW5e. `dice` = dano sem o modificador de atributo (para rolar no compêndio). */
export interface WeaponRow { name: string; atk: string; dmg: string; kind: string; alcance: string; dice: string }

/** Armas-base do compêndio: as que têm atributo e dano. */
export const baseWeapons = (all: Item[]): Item[] => all.filter((i) => i.cat === "Armas" && i.abil && i.dmg);

/** Armas que servem de base para o item: ele mesmo, a arma fixa da arma mágica ou as que o mestre pode escolher. */
export function weaponChoices(it: Item, all: Item[]): Item[] {
  const m = it.magic;
  if (!m) return it.abil && it.dmg ? [it] : [];
  const bases = baseWeapons(all);
  if (m.base) return bases.filter((b) => b.id === m.base);
  if (m.pick === "any") return [...bases.filter((b) => b.id === "longsword"), ...bases.filter((b) => b.id !== "longsword")]; // espada longa já vem escolhida
  return (m.pick ?? []).map((id) => bases.find((b) => b.id === id)).filter((b): b is Item => !!b);
}

/** "distância 24/96 m" → "24/96 m" (poder: "distância 18 m" → "18 m"); corpo a corpo: 1,5 m (3 m com a propriedade alcance). */
export function weaponRange(base: Item): string {
  const far = /dist[âa]ncia\s+([\d.,]+(?:\/[\d.,]+)?\s*m)/i.exec(base.props ?? "");
  if (far) return far[1];
  return /\balcance\b/i.test(base.props ?? "") ? "3 m" : "1,5 m";
}

const NF_ATTR: Record<string, string> = { str: "for", dex: "des", con: "con", int: "int", wis: "sab", cha: "car" };

/** Ficha Nightfall: atributos com nome em português (@{for_mod}) e bônus de treino (@{bt}) no lugar da proficiência. */
export function rowForTemplate<R extends Pick<WeaponRow, "atk" | "dmg">>(row: R, templateId: string): R {
  if (templateId !== "nightfall") return row;
  const fix = (s: string) => s.replace(/@\{(str|dex|con|int|wis|cha)_mod\}/g, (_, a: string) => `@{${NF_ATTR[a]}_mod}`).replace(/@\{pb\}/g, "@{bt}");
  return { ...row, atk: fix(row.atk), dmg: fix(row.dmg) };
}

/** Linhas de ataque da ficha: a arma com o bônus mágico e, se houver, uma linha por extra situacional. */
export function weaponRows(it: Item, base: Item): WeaponRow[] {
  if (it.save) {
    // sem acerto: o combate lê a salvaguarda na coluna Tipo e usa a CD da ficha
    const kind = `${it.dmgType ?? ""} (salvaguarda de ${it.save.vs}${it.save.half ? ", metade se passar" : ""})`.trim();
    return [{ name: it.name, atk: "", dmg: it.dmg ?? "", kind, alcance: weaponRange(it), dice: it.dmg ?? "" }];
  }
  const m = it.magic;
  const mod = `@{${base.abil}_mod}`;
  const bonus = m?.bonus ?? 0;
  const dice = `${base.dmg}${bonus ? ` + ${bonus}` : ""}${m?.plus ? ` + ${m.plus}` : ""}`;
  const type = [m?.type ?? base.dmgType, m?.plusType].filter(Boolean).join(" + ");
  const name = !m ? it.name : m.base ? it.name : `${it.name} (${base.name})`;
  const alcance = m?.alcance ?? weaponRange(base);
  const rows: WeaponRow[] = [{ name, atk: `${mod} + @{pb}${bonus ? ` + ${bonus}` : ""}`, dmg: `${dice} + ${mod}`, kind: type, alcance, dice }];
  for (const a of m?.alts ?? []) {
    // o rótulo (com a CD, se houver) também vai na coluna Tipo: é de lá que o combate lê a resistência do alvo
    const aType = `${a.type ? (a.only ? a.type : [type, a.type].join(" + ")) : type} (${a.label})`;
    const aName = `${name}: ${a.label.replace(/,.*$/, "")}`;
    rows.push(a.only
      ? { name: aName, atk: "", dmg: a.dmg, kind: aType, alcance: a.alcance ?? alcance, dice: a.dmg }
      : { name: aName, atk: rows[0].atk, dmg: `${dice} + ${a.dmg} + ${mod}`, kind: aType, alcance: a.alcance ?? alcance, dice: `${dice} + ${a.dmg}` });
  }
  return rows;
}
