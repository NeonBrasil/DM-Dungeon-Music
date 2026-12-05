// Estado do criador Nightfall e conversão para os dados da ficha (e de volta, para atualizar depois).
import {
  ATTRS, CLASSES, ERAS, ORIGINS, RACES, allTraits, baseCa, classBan, destinyMax, findByName, hpMax, manaMax, mod, nameKey, sumEffects, totalPoints,
  trainBonus, traitLine, xpNext, type Attr,
} from "./rules.ts";
import { parseUses } from "./usos.ts";
import { NATIONS, factionName } from "./world.ts";
import { SUBCLASS_LEVEL, subclassAbilities, subclassesOf } from "./subclasses.ts";
import { bodyData } from "../../shared/body.ts";

type Row = Record<string, unknown>;

export interface NfState {
  nome: string;
  jogador: string;
  avatar?: string;
  raca: string;   // id em RACES
  classe: string; // id em CLASSES
  subclasse: string; // id em subclassesOf(classe); só vale a partir do nível 3 ("" = nenhuma)
  origem: string; // id em ORIGINS ("" = não escolhida, ex.: ficha antiga importada)
  era: string;    // id em ERAS (só para "chegado")
  eraOutra: string; // nome da época quando era = "outra"
  nacao: string;    // id em NATIONS (nativo: onde nasceu; chegado: onde vive agora)
  faccao: string;   // id dentro da nação ("" = nenhuma)
  faccaoOutra: string; // facção escrita à mão (nações com facções demais para listar, ex.: Grokkar)
  nivel: number;
  xp: number;
  alinhamento: string;
  antecedente: string;
  idade: string;
  peso: string;
  atributos: Record<Attr, number>;
  // guardamos o que foi gasto, não o atual: subir de nível ou mexer em CON mantém o dano levado
  dano: number;
  manaGasta: number;
  destinoGasto: number;
  caBonus: number;
  cicatrizes: { name: string; efeito: string }[];
  inventario: string;
  magias: string;
  fraquezasExtra: string;
  ideais: string;
  tracos: string;
  historia: string;
}

const EIGHTS = (): Record<Attr, number> => ({ for: 8, des: 8, con: 8, int: 8, sab: 8, car: 8, sor: 8 });

export function newState(): NfState {
  return {
    nome: "", jogador: "", raca: "", classe: "", subclasse: "", origem: "", era: "", eraOutra: "", nacao: "", faccao: "", faccaoOutra: "", nivel: 1, xp: 0, alinhamento: "Neutro", antecedente: "", idade: "", peso: "",
    atributos: EIGHTS(), dano: 0, manaGasta: 0, destinoGasto: 0, caBonus: 0, cicatrizes: [],
    inventario: "", magias: "", fraquezasExtra: "", ideais: "", tracos: "", historia: "",
  };
}

/** Trocar de raça recomeça os atributos pela base dela e solta a classe se for proibida (como no criador antigo). */
export function pickRace(s: NfState, raca: string): NfState {
  const r = RACES[raca];
  if (!r) return s;
  return { ...s, raca, atributos: { ...r.base }, classe: classBan(raca, s.classe) ? "" : s.classe, subclasse: classBan(raca, s.classe) ? "" : s.subclasse };
}

export function derived(s: NfState) {
  const base = RACES[s.raca]?.base ?? EIGHTS();
  const spent = ATTRS.reduce((n, a) => n + s.atributos[a] - base[a], 0);
  // vantagens e fraquezas (raça, origem, era) com efeito nos números
  const fx = sumEffects([...allTraits(s.raca, s.origem, s.era), ...subclassTraits(s)]);
  const hp = Math.max(1, hpMax(s.nivel, s.atributos.con) + fx.pv);
  const baseMana = manaMax(s.nivel, s.classe, s.atributos);
  const mana = baseMana > 0 ? Math.max(0, baseMana + fx.mana) : 0;
  const destino = Math.max(0, destinyMax(s.nivel, s.atributos.sor) + fx.destino);
  return {
    base,
    fx,
    pontos: totalPoints(s.nivel),
    livres: totalPoints(s.nivel) - spent,
    hpMax: hp,
    hp: Math.max(0, hp - s.dano),
    manaMax: mana,
    mana: Math.max(0, mana - s.manaGasta),
    destinoMax: destino,
    destino: Math.max(0, destino - s.destinoGasto),
    ca: baseCa(s.atributos.des) + s.caBonus + fx.ca,
    init: mod(s.atributos.des) + fx.init,
    bt: trainBonus(s.nivel),
    xpNext: xpNext(s.nivel),
  };
}

/** Subclasse em vigor: só existe a partir do nível 3 e se pertencer à classe. */
export const activeSubclass = (s: Pick<NfState, "classe" | "subclasse" | "nivel">) =>
  s.nivel >= SUBCLASS_LEVEL ? subclassesOf(s.classe)[s.subclasse] : undefined;

/** Evoluções da subclasse (até o nível) com marcadores [ca+1], [pv+2]…: entram nas contas como as vantagens da raça. */
export const subclassTraits = (s: Pick<NfState, "classe" | "subclasse" | "nivel">): string[] =>
  activeSubclass(s)?.habilidades.filter((h) => h.nivel <= s.nivel).map((h) => h.efeito) ?? [];

/** Id da subclasse pelo nome escrito à mão ("Soulknife", "Monge - Caminho da Misericórdia"…); "" se não achar. */
export function findSubclass(classe: string, text: string): string {
  const k = nameKey(text);
  if (!k) return "";
  const subs = Object.entries(subclassesOf(classe));
  return (subs.find(([id, v]) => id === k.replace(/ /g, "_") || nameKey(v.nome) === k) ?? subs.find(([, v]) => k.includes(nameKey(v.nome))))?.[0] ?? "";
}

/** Habilidades da classe (e da subclasse, se houver) liberadas até o nível (linhas marcadas como auto: o criador as refaz a cada atualização). */
export function classAbilities(classe: string, nivel: number, subclasse = "", atributos?: Record<Attr, number>): Row[] {
  const c = CLASSES[classe];
  if (!c) return [];
  const own = c.habilidades.filter((h) => h.nivel <= nivel).map((h) => ({
    auto: true,
    name: h.nivel > 1 ? `${h.nome} (nv ${h.nivel})` : h.nome,
    custo: h.custo,
    efeito: h.efeito,
    teste: h.teste ?? "",
    dano: typeof h.dano === "function" ? h.dano(nivel) : h.dano ?? "",
  }));
  const all = nivel >= SUBCLASS_LEVEL ? [...own, ...subclassAbilities(classe, subclasse, nivel)] : own;
  // "1/descanso", "3/dia"…: a linha ganha contador de usos e a recarga (os botões de descanso da ficha devolvem)
  return all.map((r) => {
    const u = parseUses(String(r.custo), atributos);
    return u ? { ...r, usos: u.max, usos_max: u.max, rec: u.rec } : r;
  });
}

/** "Chegado · Grandes Guerras" / "Nativo da Terra Inferior (Oca)". */
export function originLabel(s: Pick<NfState, "origem" | "era" | "eraOutra">): string {
  const o = ORIGINS[s.origem];
  if (!o) return "";
  if (s.origem !== "chegado") return o.nome;
  const era = s.era === "outra" ? s.eraOutra.trim() || ERAS.outra.nome : ERAS[s.era]?.nome;
  return era ? `Chegado · ${era}` : o.nome;
}

/** Vantagens (+) e fraquezas (−) da origem e da era, para a ficha. */
function originText(s: NfState): string {
  const o = ORIGINS[s.origem];
  if (!o) return "";
  const lines = [originLabel(s)];
  for (const src of [o, s.origem === "chegado" ? ERAS[s.era] : undefined]) {
    for (const v of src?.vantagens ?? []) lines.push(`+ ${traitLine(v)}`);
    for (const v of src?.fraquezas ?? []) lines.push(`− ${traitLine(v)}`);
  }
  return lines.join("\n");
}

/**
 * Habilidades automáticas + as escritas à mão na ficha. Uma linha à mão que já descreve uma habilidade automática de subclasse
 * (o nome dela aparece no nome da automática, ex.: "Mão da Cura") fica no lugar: não duplica e não perde o texto do jogador.
 */
function mergeAbilities(auto: Row[], prev: Row[]): Row[] {
  const manual = prev.filter((r) => !r.auto);
  const keys = manual.map((r) => nameKey(String(r.name ?? ""))).filter((k) => k.length >= 6);
  const fresh = auto.filter((a) => !a.sub || !keys.some((k) => nameKey(String(a.name)).includes(k)));
  // usos já gastos não voltam a cada vez que a ficha é salva no criador
  const spent = new Map(prev.filter((r) => r.auto).map((r) => [String(r.name), Number(r.usos)]));
  const kept = fresh.map((a) => {
    const had = spent.get(String(a.name));
    return Number(a.usos_max) > 0 && had !== undefined && Number.isFinite(had) ? { ...a, usos: Math.max(0, Math.min(Number(a.usos_max), had)) } : a;
  });
  return [...kept, ...manual];
}

/** Dados da ficha "nightfall". Parte dos dados anteriores para não perder ataques, anotações e afins. */
export function toData(s: NfState, prev: Record<string, unknown> = {}): Record<string, unknown> {
  const d = derived(s);
  const race = RACES[s.raca];
  const cls = CLASSES[s.classe];
  const out: Record<string, unknown> = {
    ...prev,
    jogador: s.jogador, raca: race?.nome ?? String(prev.raca ?? ""), classe: cls?.nome ?? String(prev.classe ?? ""),
    nivel: s.nivel, xp: s.xp, alinhamento: s.alinhamento, antecedente: s.antecedente, idade: s.idade, peso: s.peso,
    ...s.atributos,
    hp: d.hp, hp_max: d.hpMax, mana: d.mana, mana_max: d.manaMax, destino: d.destino, destino_max: d.destinoMax,
    ca_bonus: s.caBonus,
    ca_traits: d.fx.ca,
    init_traits: d.fx.init,
    origem: originLabel(s) || String(prev.origem ?? ""),
    nacao: NATIONS[s.nacao]?.nome ?? String(prev.nacao ?? ""),
    faccao: factionName(s.nacao, s.faccao, s.faccaoOutra),
    tracos_origem: originText(s) || String(prev.tracos_origem ?? ""),
    subclasse: activeSubclass(s)?.nome ?? "",
    nf_subclasse: activeSubclass(s) ? s.subclasse : "",
    conj_mod: `@{${cls?.chave ?? "int"}_mod}`,
    deslocamento: race?.desloc ?? prev.deslocamento ?? "9 m",
    habilidades: mergeAbilities(classAbilities(s.classe, s.nivel, s.subclasse, s.atributos), (prev.habilidades as Row[] | undefined) ?? []),
    cicatrizes: s.cicatrizes,
    attacks: prev.attacks ?? [],
    tracos_raca: race ? race.vantagens.map(traitLine).join("\n") : String(prev.tracos_raca ?? ""),
    fraquezas_raca: race ? race.fraquezas.map(traitLine).join("\n") : String(prev.fraquezas_raca ?? ""),
    fraquezas: s.fraquezasExtra, inventario: s.inventario, magias: s.magias, ideais: s.ideais, tracos: s.tracos, historia: s.historia,
    nf_raca: s.raca, nf_classe: s.classe, nf_origem: s.origem, nf_era: s.era, nf_era_outra: s.eraOutra, nf_nacao: s.nacao, nf_faccao: s.faccao, nf_faccao_outra: s.faccaoOutra,
  };
  for (const a of ATTRS) {
    out[`save_${a}_prof`] = cls?.resist.includes(a) ? 1 : 0;
    out[`save_${a}_extra`] = d.fx.res[a];
  }
  // boneco (fica como estava na ficha) + marcas [ca+1] / [init+1] das cicatrizes
  Object.assign(out, bodyData(prev.corpo, s.cicatrizes));
  return out;
}

const num = (v: unknown, def = 0) => (Number.isFinite(Number(v)) && v !== "" && v !== undefined && v !== null ? Number(v) : def);
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** Lê uma ficha "nightfall" de volta para o criador. */
export function fromData(name: string, avatar: string | undefined, data: Record<string, unknown>): NfState {
  const raca = RACES[str(data.nf_raca)] ? str(data.nf_raca) : findByName(RACES, str(data.raca));
  const classe = CLASSES[str(data.nf_classe)] ? str(data.nf_classe) : findByName(CLASSES, str(data.classe));
  const subclasse = subclassesOf(classe)[str(data.nf_subclasse)] ? str(data.nf_subclasse) : findSubclass(classe, str(data.subclasse));
  const atributos = EIGHTS();
  for (const a of ATTRS) atributos[a] = num(data[a], RACES[raca]?.base[a] ?? 8);
  return {
    nome: name, jogador: str(data.jogador), avatar, raca, classe, subclasse,
    origem: ORIGINS[str(data.nf_origem)] ? str(data.nf_origem) : "",
    era: ERAS[str(data.nf_era)] ? str(data.nf_era) : "",
    eraOutra: str(data.nf_era_outra),
    nacao: NATIONS[str(data.nf_nacao)] ? str(data.nf_nacao) : "",
    faccao: NATIONS[str(data.nf_nacao)]?.faccoes[str(data.nf_faccao)] ? str(data.nf_faccao) : "",
    faccaoOutra: str(data.nf_faccao_outra),
    nivel: Math.max(1, Math.min(20, num(data.nivel, 1))), xp: num(data.xp),
    alinhamento: str(data.alinhamento) || "Neutro", antecedente: str(data.antecedente), idade: str(data.idade), peso: str(data.peso),
    atributos,
    dano: Math.max(0, num(data.hp_max) - num(data.hp)),
    manaGasta: Math.max(0, num(data.mana_max) - num(data.mana)),
    destinoGasto: Math.max(0, num(data.destino_max) - num(data.destino)),
    caBonus: num(data.ca_bonus),
    cicatrizes: ((data.cicatrizes as Row[] | undefined) ?? []).map((r) => ({ name: str(r.name), efeito: str(r.efeito) })),
    inventario: str(data.inventario), magias: str(data.magias), fraquezasExtra: str(data.fraquezas),
    ideais: str(data.ideais), tracos: str(data.tracos), historia: str(data.historia),
  };
}

/**
 * Mudança de nível e/ou de subclasse direto na ficha: devolve os campos de `data` que mudam, por diferença.
 * PV, mana e destino máximos andam pela fórmula do nível (o dano levado continua o mesmo); os efeitos [ca+1], [pv+2]… da
 * subclasse entram e saem; as habilidades automáticas são refeitas (usos gastos e linhas à mão ficam). Números escritos à mão
 * na ficha (PV de ficha importada, CA…) não são refeitos, só ajustados pela diferença.
 */
function mudanca(data: Record<string, unknown>, depois: { nivel?: number; sub?: string }): Record<string, unknown> {
  const classe = str(data.nf_classe);
  const antesNivel = Math.max(1, Math.min(20, num(data.nivel, 1)));
  const novoNivel = Math.max(1, Math.min(20, depois.nivel ?? antesNivel));
  const subs = subclassesOf(classe);
  const antesSub = subs[str(data.nf_subclasse)] ? str(data.nf_subclasse) : "";
  const novaSub = depois.sub !== undefined ? depois.sub : antesSub;
  const fx = (sub: string, nivel: number) => sumEffects(subclassTraits({ classe, subclasse: sub, nivel }));
  const [a, b] = [fx(antesSub, antesNivel), fx(novaSub, novoNivel)];
  const atributos = Object.fromEntries(ATTRS.map((k) => [k, num(data[k], 8)])) as Record<Attr, number>;
  const patch: Record<string, unknown> = {};
  if (novoNivel !== antesNivel) patch.nivel = novoNivel;
  if (novaSub !== antesSub || (depois.sub !== undefined && str(data.nf_subclasse) !== novaSub)) {
    patch.nf_subclasse = novaSub;
    patch.subclasse = subs[novaSub]?.nome ?? "";
  }
  const add = (key: string, delta: number) => {
    if (delta) patch[key] = num(data[key]) + delta;
  };
  add("ca_traits", b.ca - a.ca);
  add("init_traits", b.init - a.init);
  for (const k of ATTRS) add(`save_${k}_extra`, b.res[k] - a.res[k]);
  // máximo e valor atual andam juntos: o dano levado continua o mesmo
  const deltas: [string, number][] = [
    ["hp", hpMax(novoNivel, atributos.con) - hpMax(antesNivel, atributos.con) + b.pv - a.pv],
    ["mana", manaMax(novoNivel, classe, atributos) - manaMax(antesNivel, classe, atributos) + (manaMax(novoNivel, classe, atributos) > 0 ? b.mana - a.mana : 0)],
    ["destino", destinyMax(novoNivel, atributos.sor) - destinyMax(antesNivel, atributos.sor) + b.destino - a.destino],
  ];
  for (const [campo, d] of deltas) {
    if (!d || data[`${campo}_max`] === undefined) continue;
    patch[`${campo}_max`] = Math.max(campo === "hp" ? 1 : 0, num(data[`${campo}_max`]) + d);
    patch[campo] = Math.max(0, num(data[campo]) + d);
  }
  if (CLASSES[classe]) {
    patch.habilidades = mergeAbilities(classAbilities(classe, novoNivel, novaSub, atributos), (data.habilidades as Row[] | undefined) ?? []);
  }
  return patch;
}

/** Escolher (ou trocar) a subclasse na ficha. Erro se o nível ainda não chegou, a classe não tem ou o id não é dela. */
export function subclassPatch(data: Record<string, unknown>, novo: string): Record<string, unknown> {
  const classe = str(data.nf_classe);
  const nivel = Math.max(1, Math.min(20, num(data.nivel, 1)));
  const subs = subclassesOf(classe);
  if (!CLASSES[classe] || !Object.keys(subs).length) throw new Error("Esta classe não tem subclasses.");
  if (nivel < SUBCLASS_LEVEL) throw new Error(`A subclasse só vale a partir do nível ${SUBCLASS_LEVEL}.`);
  if (!subs[novo]) throw new Error("Subclasse inválida para esta classe.");
  if ((subs[str(data.nf_subclasse)] ? str(data.nf_subclasse) : "") === novo) return {};
  return mudanca(data, { sub: novo });
}

/** Subir (ou corrigir) o nível na ficha. Só o que vem do nível muda; os pontos de atributo novos o jogador distribui no Criador. */
export function levelPatch(data: Record<string, unknown>, nivel: number): Record<string, unknown> {
  if (!CLASSES[str(data.nf_classe)]) return { nivel: Math.max(1, Math.min(20, Math.trunc(nivel) || 1)) }; // ficha sem classe do Nightfall: só o número
  return mudanca(data, { nivel: Math.max(1, Math.min(20, Math.trunc(nivel) || 1)) });
}

/** Pontos de atributo que sobram para distribuir (0 se a ficha não tem raça do Nightfall ou gastou além). */
export function pontosLivres(data: Record<string, unknown>): number {
  const raca = RACES[str(data.nf_raca)];
  if (!raca) return 0;
  const gastos = ATTRS.reduce((n, k) => n + num(data[k], raca.base[k]) - raca.base[k], 0);
  return Math.max(0, totalPoints(Math.max(1, Math.min(20, num(data.nivel, 1)))) - gastos);
}
