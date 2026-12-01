// Regras do criador web que não existem no VTT: bagagem com limite, itens que a raça não pode usar,
// CA e ataques calculados pelos itens, epíteto e a ficha em texto (formato em caixa que o Diário do VTT importa).
import { ATTRS, ATTR_ABBR, ATTR_NAME, CLASSES, ERAS, ORIGINS, RACES, mod, traitLine, type Attr } from "../../client/nightfall/rules.ts";
import { classAbilities, derived, originLabel, type NfState } from "../../client/nightfall/state.ts";
import { NATIONS, factionName } from "../../client/nightfall/world.ts";
import { INGREDIENTES, RECEITAS, precoEm } from "../../shared/culinaria.ts";
import type { CItem, Raridade } from "./types.ts";

export interface Bag {
  uid: string; id: string; qtd: number; alvo?: string; kit?: boolean; nome?: string; fonte?: string;
  pago?: number;   // PO gastos neste item (ingrediente e prato de restaurante; a porção cozinhada herda dos ingredientes)
  feito?: boolean; // porção que o Cozinheiro fez: não conta no limite de consumíveis
}

/** Com quanto o item chega: munição e doses vêm do catálogo (munição sem número = 20); o resto, 1. */
export const startQty = (it: CItem) => it.qtdInicial ?? (it.municao ? 20 : 1);
export interface WebState extends NfState { itens: Bag[] }
export type Catalog = Record<string, CItem>;

export const sign = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

// ─── Limites ────────────────────────────────────────────────────────────────

/** Raridade mágica por nível: nada antes do 4; depois um espaço a mais a cada faixa. */
export const TIERS: [Raridade, number][] = [["incomum", 4], ["rara", 8], ["muito rara", 12], ["lendária", 16]];
const SMALL = ["kobold", "halfling", "gnomo", "goblin", "ratoide", "pato"];
const EXTRA_EQUIP: Record<string, number> = { kenku: 1, goblin: 1, ratoide: 2 };

export type Slot = "arma" | "armadura" | "escudo" | "consumivel" | "equip" | "magico";
export const SLOT_NAME: Record<Slot, string> = { arma: "Armas", armadura: "Armadura", escudo: "Escudo", consumivel: "Consumíveis", equip: "Equipamento", magico: "Mágicos" };

export interface Limits extends Record<Slot, number> { topo?: Raridade }

export function limits(s: NfState): Limits {
  const tiers = TIERS.filter(([, n]) => s.nivel >= n);
  return {
    arma: 3 + (s.raca === "anao" ? 1 : 0),
    armadura: 1,
    escudo: 1,
    consumivel: 3 + Math.floor((s.nivel - 1) / 4),
    equip: 6 + (EXTRA_EQUIP[s.raca] ?? 0),
    magico: Math.max(0, tiers.length - (s.raca === "anao" ? 1 : 0)),
    topo: tiers.at(-1)?.[0],
  };
}

/** Regras de item de cada raça, para mostrar na escolha da raça. */
export function raceItemNotes(raca: string): string[] {
  const out: string[] = [];
  if (raca === "cavalo_druida") out.push("Sem mãos: não pega arma, escudo, anel, varinha nem cajado. Armadura vira barda.");
  if (raca === "tortle") out.push("Já tem casco: não veste armadura (escudo pode). O casco vale CA 12 fixa, sem DES, mais o +2 do traço.");
  if (raca === "mimic") out.push("Muda de forma: armadura não serve.");
  if (raca === "fada") out.push("Pequena demais: nada de arma pesada ou de duas mãos, e só armadura leve.");
  if (raca === "centauro") out.push("Ninguém faz armadura pesada para centauro.");
  if (SMALL.includes(raca)) out.push("Raça pequena: arma pesada dá desvantagem nos ataques.");
  if (raca === "anao") out.push("Especialista em forja: +1 espaço de arma. Não confia em magia: −1 espaço de item mágico.");
  if (raca === "kenku" || raca === "goblin") out.push("Cleptomaníaco: +1 espaço de equipamento.");
  if (raca === "ratoide") out.push("Acumulador: +2 espaços de equipamento.");
  return out;
}

/** Motivo de o item não poder ficar com o personagem ("" = pode). O kit da era ignora o nível. */
export function itemBan(s: NfState, it: CItem, ignoreLevel = false): string {
  const r = s.raca;
  if (r === "cavalo_druida" && (it.cat === "arma" || it.cat === "escudo" || it.mao)) return "Cavalo-Druida não tem mãos";
  if (r === "tortle" && it.cat === "armadura") return "Tortle já tem casco: não veste armadura";
  if (r === "mimic" && it.cat === "armadura") return "Mimic muda de forma: armadura não serve";
  if (r === "fada" && it.cat === "arma" && (it.pesada || it.duasMaos)) return "Fada não aguenta arma pesada ou de duas mãos";
  if (r === "fada" && it.cat === "armadura" && it.peso !== "leve") return "Fada só aguenta armadura leve";
  if (r === "centauro" && it.cat === "armadura" && it.peso === "pesada") return "Não existe armadura pesada para centauro";
  if (!ignoreLevel && (it.nivel ?? 1) > s.nivel) return `Libera no nível ${it.nivel}`;
  return "";
}

/** Aviso que não impede: o item pode ficar, mas tem um custo. */
export function itemWarn(s: NfState, it: CItem): string {
  if (SMALL.includes(s.raca) && it.cat === "arma" && it.pesada) return "Raça pequena: desvantagem com arma pesada";
  if (s.classe === "monge" && it.cat === "armadura") return "Monge de armadura perde a Defesa sem Armadura";
  if (it.recurso === "Mana" && !CLASSES[s.classe]?.mana) return "Sua classe não usa mana";
  const forMin = Number(/For (\d+)/.exec(it.props ?? "")?.[1] ?? 0);
  if (forMin && s.atributos.for < forMin) return `Pede FOR ${forMin}: sem isso, −3 m de deslocamento`;
  return "";
}

const slotOf = (it: CItem): Slot => it.cat as Slot;

export function used(s: WebState, cat: Catalog): Record<Slot, number> {
  const u: Record<Slot, number> = { arma: 0, armadura: 0, escudo: 0, consumivel: 0, equip: 0, magico: 0 };
  for (const b of s.itens) {
    const it = cat[b.id];
    if (!it) continue;
    // kit da era e item da nação vêm de graça; só armadura e escudo contam (ninguém veste dois)
    if (b.kit && it.cat !== "armadura" && it.cat !== "escudo") continue;
    // ingrediente é limitado pelo dinheiro; comida que o Cozinheiro fez não ocupa espaço de consumível
    if (it.cat === "ingrediente" || b.feito) continue;
    if (it.cat === "consumivel") u.consumivel += b.qtd;
    else u[slotOf(it)]++;
  }
  return u;
}

const enchanted = (s: WebState, uid: string) => s.itens.some((m) => m.alvo === uid);

/** Itens da bagagem que aceitam o encanto (cada item aceita um só). */
export function targets(s: WebState, it: CItem, cat: Catalog): Bag[] {
  if (!it.alvo) return [];
  return s.itens.filter((b) => {
    const t = cat[b.id];
    if (!t || t.cat !== it.alvo || enchanted(s, b.uid)) return false;
    if (it.alvoPeso && !it.alvoPeso.includes(t.peso!)) return false;
    const nome = b.nome ?? t.nome;
    if (it.alvoSo === "corpo") return !(t.alcance ?? "").includes("/");
    if (it.alvoSo === "espada") return /espada|katana|cimitarra|rapieira|sabre|gládio|lâmina/i.test(nome);
    if (it.alvoSo === "martelo") return /martelo|marreta/i.test(nome);
    if (it.alvoSo === "cortante") return t.tipo === "cortante";
    return true;
  });
}

/** Motivo de não poder pegar o item agora ("" = pode). */
export function canAdd(s: WebState, it: CItem, cat: Catalog): string {
  const ban = itemBan(s, it);
  if (ban) return ban;
  const L = limits(s);
  const U = used(s, cat);
  const slot = slotOf(it);
  if (it.cat === "magico") {
    if (!L.magico) return s.nivel < 4 ? "Itens mágicos a partir do nível 4" : "Anão não confia em magia: espaço mágico só no nível 8";
    if (U.magico >= L.magico) return `Limite de ${L.magico} ${L.magico > 1 ? "itens mágicos" : "item mágico"} no nível ${s.nivel}`;
    const top = s.itens.filter((b) => cat[b.id]?.cat === "magico" && cat[b.id]?.raridade === L.topo).length;
    if (L.magico > 1 && it.raridade === L.topo && top >= 1) return `Só 1 item ${L.topo} por vez`;
    if (it.alvo && !targets(s, it, cat).length) return `Precisa de ${it.alvo === "arma" ? "uma arma" : it.alvo === "armadura" ? "uma armadura" : "um escudo"} que aceite o encanto`;
    if (!it.alvo && s.itens.some((b) => b.id === it.id)) return "Já está na bagagem";
    return "";
  }
  if (U[slot] >= L[slot]) {
    if (slot === "armadura" || slot === "escudo") return `Já tem ${slot === "armadura" ? "armadura" : "escudo"}: tire o outro antes`;
    return `Limite de ${L[slot]} em ${SLOT_NAME[slot].toLowerCase()} no nível ${s.nivel}`;
  }
  if (it.cat === "equip" && s.itens.some((b) => b.id === it.id)) return "Já está na bagagem";
  return "";
}

/** Problemas da bagagem atual (depois de trocar raça ou baixar o nível). */
export function bagProblems(s: WebState, cat: Catalog): string[] {
  const out: string[] = [];
  for (const b of s.itens) {
    const it = cat[b.id];
    if (!it) continue;
    const ban = itemBan(s, it, b.kit);
    if (ban) out.push(`${b.nome ?? it.nome}: ${ban}`);
  }
  const L = limits(s);
  const U = used(s, cat);
  for (const k of Object.keys(U) as Slot[]) if (U[k] > L[k]) out.push(`${SLOT_NAME[k]}: ${U[k]} de ${L[k]} (tire ${U[k] - L[k]})`);
  const $ = dinheiro(s);
  if ($.resta < 0) out.push(`Dinheiro: gastou ${-$.resta} PO a mais do que tem no nível ${s.nivel} (tire algo do Mercado)`);
  const twoHands = s.itens.some((b) => cat[b.id]?.duasMaos);
  if (twoHands && s.itens.some((b) => cat[b.id]?.cat === "escudo")) out.push("Arma de duas mãos e escudo não se usam juntos (vale a que estiver na mão)");
  return out;
}

// ─── Dinheiro, mercado e cozinha ────────────────────────────────────────────

/** Dinheiro inicial: 50 PO no nível 1 e mais 50 por nível. Só se gasta no Mercado (comida e ingredientes). */
export const dinheiroInicial = (nivel: number) => 50 + 50 * (Math.max(1, nivel) - 1);

export function dinheiro(s: WebState): { inicial: number; gasto: number; resta: number } {
  const inicial = dinheiroInicial(s.nivel);
  const gasto = Math.round(s.itens.reduce((n, b) => n + (b.pago ?? 0), 0));
  return { inicial, gasto, resta: inicial - gasto };
}

/** Preço agora: ingrediente pelo mercado da nação onde está; prato pelo cardápio. null = não se acha. */
export function precoAgora(s: NfState, it: CItem): number | null {
  if (it.ing) return precoEm(s.nacao, it.ing);
  return it.preco ?? null;
}

/** Motivo de não poder comprar no Mercado ("" = pode). */
export function motivoCompra(s: WebState, it: CItem, cat: Catalog): string {
  const p = precoAgora(s, it);
  if (it.restaurante && it.restaurante !== s.nacao) return `Só no restaurante de ${NATIONS[it.restaurante]?.nome ?? "outra nação"}`;
  if (p === null) return `Em falta em ${NATIONS[s.nacao]?.nome ?? "lugar nenhum"}`;
  if (p > dinheiro(s).resta) return `Falta dinheiro (${p} PO)`;
  if (it.cat === "consumivel" && used(s, cat).consumivel >= limits(s).consumivel) return `Limite de ${limits(s).consumivel} consumíveis no nível ${s.nivel}`;
  return "";
}

/** Compra uma unidade (ingredientes iguais se juntam numa linha só). */
export function comprar(s: WebState, it: CItem): WebState {
  const p = precoAgora(s, it) ?? 0;
  const have = s.itens.find((b) => b.id === it.id && !b.kit && !b.feito);
  if (have) return { ...s, itens: s.itens.map((b) => (b === have ? { ...b, qtd: b.qtd + 1, pago: (b.pago ?? 0) + p } : b)) };
  return { ...s, itens: [...s.itens, { uid: newUid(), id: it.id, qtd: 1, pago: p }] };
}

const haveQty = (s: WebState, ingId: string) => s.itens.filter((b) => b.id === `ing-${ingId}`).reduce((n, b) => n + b.qtd, 0);

/** O que falta para a receita: lista de [ingrediente, quantos faltam]. */
export function faltaPara(s: WebState, receita: string): [string, number][] {
  return Object.entries(RECEITAS[receita]?.ingredientes ?? {}).map(([ing, n]): [string, number] => [ing, n - haveQty(s, ing)]).filter(([, f]) => f > 0);
}

export function motivoCozinhar(s: WebState, receita: string): string {
  if (s.classe !== "cozinheiro") return "Só o Cozinheiro dos Ermos cozinha";
  const f = faltaPara(s, receita);
  return f.length ? `Faltam: ${f.map(([ing, n]) => `${n > 1 ? `${n}× ` : ""}${INGREDIENTES[ing].nome}`).join(", ")}` : "";
}

/** Gasta os ingredientes e põe as porções na bagagem (o valor pago passa dos ingredientes para a comida). */
export function cozinhar(s: WebState, receita: string): WebState {
  const r = RECEITAS[receita];
  if (!r || motivoCozinhar(s, receita)) return s;
  let pago = 0;
  let itens = s.itens.map((b) => ({ ...b }));
  for (const [ing, n] of Object.entries(r.ingredientes)) {
    let need = n;
    for (const b of itens.filter((x) => x.id === `ing-${ing}`)) {
      const use = Math.min(need, b.qtd);
      const each = (b.pago ?? 0) / b.qtd;
      b.qtd -= use;
      b.pago = (b.pago ?? 0) - each * use;
      pago += each * use;
      need -= use;
    }
  }
  itens = itens.filter((b) => b.qtd > 0);
  itens.push({ uid: newUid(), id: `rec-${receita}`, qtd: r.porcoes, feito: true, pago });
  return { ...s, itens };
}

// ─── Kit da era ─────────────────────────────────────────────────────────────

/** Peças do kit da era que viram item de verdade (com dano ou CA). O resto do kit fica escrito no inventário. */
export const KIT: Record<string, [string, string][]> = {
  antiguidade: [["Gládio", "shortsword"], ["Escudo (scutum)", "shield"]],
  medieval: [["Espada longa", "longsword"], ["Cota de malha", "chain-mail"]],
  velas: [["Sabre", "scimitar"], ["Pistola de pederneira", "mesa-pistola-pederneira"]],
  vapor: [["Bengala-espada", "rapier"]],
  faroeste: [["Revólver de seis tiros", "mesa-revolver"]],
  guerras: [["Fuzil de ferrolho", "mesa-rifle-ferrolho"], ["Baioneta", "dagger"]],
  atomica: [["Pistola de raios (ou quase)", "mesa-pistola-vapor"]],
  cyber: [["Pistola smart", "mesa-pistola-automatica"]],
  zumbi: [["Taco com pregos", "morningstar"]],
  ermos: [["Rifle improvisado", "mesa-mosquete"], ["Armadura de sucata", "hide-armor"]],
};

let seq = 0;
export const newUid = () => `i${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Refaz o kit: tira o anterior (e encantos nele) e põe o da era (chegados), o item da nação e o da classe, sem o que a raça não pode usar. */
export function applyKit(s: WebState, cat: Catalog): WebState {
  const old = new Set(s.itens.filter((b) => b.kit).map((b) => b.uid));
  const itens = s.itens.filter((b) => !b.kit && !(b.alvo && old.has(b.alvo)));
  const add = (it: CItem | undefined, fonte: string, nome?: string) => {
    if (it && !itemBan(s, it, true)) itens.push({ uid: newUid(), id: it.id, qtd: startQty(it), kit: true, fonte, ...(nome ? { nome } : {}) });
  };
  if (s.origem === "chegado") for (const [nome, id] of KIT[s.era] ?? []) add(cat[id], `kit da era (${ERAS[s.era].nome})`, nome);
  if (NATIONS[s.nacao]) add(Object.values(cat).find((i) => i.origem === s.nacao), NATIONS[s.nacao].nome);
  if (CLASSES[s.classe]) for (const it of Object.values(cat).filter((i) => i.classe === s.classe)) add(it, CLASSES[s.classe].nome);
  return { ...s, itens };
}

/** Item que a nação dá (ou undefined se ela ainda não tem um). */
export const nationItem = (nacao: string, cat: Catalog) => (nacao ? Object.values(cat).find((i) => i.origem === nacao) : undefined);

/** Peças do kit que não viraram item: vão escritas no inventário. */
export function kitText(s: NfState): string {
  if (s.origem !== "chegado" || !ERAS[s.era]?.equipamento.length) return "";
  const mapped = new Set((KIT[s.era] ?? []).map(([n]) => n));
  const rest = ERAS[s.era].equipamento.filter((n) => !mapped.has(n));
  return rest.length ? `Kit da era (${ERAS[s.era].nome}): ${rest.join(", ")}` : "";
}

// ─── Números da ficha ───────────────────────────────────────────────────────

const bagItem = (s: WebState, cat: Catalog, c: CItem["cat"]) => s.itens.find((b) => cat[b.id]?.cat === c);
const enchantsOf = (s: WebState, cat: Catalog, uid: string) => s.itens.filter((m) => m.alvo === uid).map((m) => cat[m.id]).filter(Boolean);

export function armorClass(s: WebState, cat: Catalog): { total: number; parts: string[] } {
  const des = mod(s.atributos.des);
  const parts: string[] = [];
  let total: number;
  const arm = bagItem(s, cat, "armadura");
  const shield = bagItem(s, cat, "escudo");
  if (arm) {
    const it = cat[arm.id];
    const d = it.desMax === null || it.desMax === undefined ? 0 : Math.min(des, it.desMax);
    const ench = enchantsOf(s, cat, arm.uid).reduce((n, e) => n + (e.bonus ?? 0), 0);
    total = (it.ca ?? 10) + d + ench;
    parts.push(`${arm.nome ?? it.nome} ${it.ca}${it.desMax === null ? "" : ` + DES ${sign(d)}`}${ench ? ` ${sign(ench)}` : ""}`);
  } else if (s.raca === "tortle") {
    // o casco é a armadura: CA fixa, sem a DES (que no Tortle é muito baixa); o +2 do traço soma depois
    total = 12;
    parts.push("Casco 12 (sem DES)");
  } else {
    total = 10 + des;
    parts.push(`10 + DES ${sign(des)}`);
  }
  if (shield) {
    const ench = enchantsOf(s, cat, shield.uid).reduce((n, e) => n + (e.bonus ?? 0), 0);
    total += 2 + ench;
    parts.push(`Escudo ${sign(2 + ench)}`);
  } else if (s.classe === "cozinheiro") {
    // Frigideira de Ferro: serve de escudo enquanto segura (com escudo de verdade, vale só o escudo)
    total += 1;
    parts.push("Frigideira +1");
  }
  for (const b of s.itens) {
    const it = cat[b.id];
    if (!it?.caBonus || (it.semArmadura && (arm || shield))) continue;
    total += it.caBonus;
    parts.push(`${it.nome} ${sign(it.caBonus)}`);
  }
  // passivas de classe que pedem "anote em Bônus de armadura": aqui já entram na conta
  for (const h of CLASSES[s.classe]?.habilidades ?? []) {
    if (h.nivel > s.nivel) continue;
    const n = Number(/\+(\d) de CA \(anote em Bônus/.exec(h.efeito)?.[1] ?? 0);
    if (n) {
      total += n;
      parts.push(`${h.nome} ${sign(n)}`);
    }
  }
  if (s.classe === "monge" && !arm && !shield && mod(s.atributos.sab) > 0) {
    total += mod(s.atributos.sab);
    parts.push(`Defesa sem Armadura ${sign(mod(s.atributos.sab))}`);
  }
  const fx = derived(s).fx.ca;
  if (fx) {
    total += fx;
    parts.push(`Traços ${sign(fx)}`);
  }
  return { total, parts };
}

export interface Attack { uid: string; nome: string; atrib: Attr; bonus: number; dano: string; tipo: string; alcance: string; qtd?: number; acerto: number; total: string }

export function attacks(s: WebState, cat: Catalog): Attack[] {
  const bt = derived(s).bt;
  return s.itens.filter((b) => cat[b.id]?.cat === "arma").map((b) => {
    const it = cat[b.id];
    const ench = enchantsOf(s, cat, b.uid);
    const bonus = ench.reduce((n, e) => n + (e.bonus ?? 0), 0);
    const named = ench.filter((e) => !/^Arma \+\d$/.test(e.nome)).map((e) => e.nome);
    const extra = ench.map((e) => e.extra).filter(Boolean).join(", ");
    const atrib: Attr = it.atrib === "fin" ? (mod(s.atributos.des) >= mod(s.atributos.for) ? "des" : "for") : it.atrib === "des" ? "des" : "for";
    const m = mod(s.atributos[atrib]) + bonus;
    return {
      uid: b.uid,
      nome: `${b.nome ?? it.nome}${bonus ? ` +${bonus}` : ""}${named.length ? ` (${named.join(", ")})` : ""}`,
      atrib, bonus, dano: it.dano ?? "1", tipo: [it.tipo, extra].filter(Boolean).join(", "), alcance: it.alcance ?? "1,5 m",
      qtd: it.municao ? b.qtd : undefined,
      acerto: mod(s.atributos[atrib]) + bt + bonus,
      total: m ? `${it.dano}${sign(m)}` : String(it.dano),
    };
  });
}

/** Fórmula da habilidade com os números do personagem: "1d20 + @{atq_hab}" → "1d20 + 4". */
export function shownFormula(expr: string, s: NfState): string {
  if (!expr) return "";
  const d = derived(s);
  const chave = CLASSES[s.classe]?.chave ?? "int";
  const vars: Record<string, number> = { bt: d.bt, nivel: s.nivel, conj_mod: mod(s.atributos[chave]), atq_hab: d.bt + mod(s.atributos[chave]) };
  for (const a of ATTRS) vars[`${a}_mod`] = mod(s.atributos[a]);
  let e = expr.replace(/@\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? 0));
  e = e.replace(/(-?\d+)\s*\*\s*(-?\d+)/g, (_, a: string, b: string) => String(Number(a) * Number(b)));
  const dice: string[] = [];
  let n = 0;
  for (const [, sg, term] of e.matchAll(/([+-]?)\s*(\d*d\d+(?:k[hl]\d+)?|\d+)/g)) {
    if (term.includes("d")) dice.push(term);
    else n += (sg === "-" ? -1 : 1) * Number(term);
  }
  if (!dice.length) return String(n);
  return `${dice.join(" + ")}${n ? ` ${n > 0 ? "+" : "−"} ${Math.abs(n)}` : ""}`;
}

/** Preposição de cada era no epíteto: "que veio do Velho Oeste". */
const ERA_DE: Record<string, string> = {
  antiguidade: "da", medieval: "da", velas: "da", vapor: "da", faroeste: "do", guerras: "das", atomica: "da", cyber: "do", zumbi: "do", ermos: "dos",
};

export function epiteto(s: WebState, cat: Catalog): string {
  const r = RACES[s.raca]?.nome;
  const c = CLASSES[s.classe]?.nome;
  if (!r || !c) return "";
  let tail = "";
  if (s.origem === "chegado") {
    const era = s.era === "outra" ? s.eraOutra.trim() : ERAS[s.era]?.nome;
    tail = era ? ` que veio ${ERA_DE[s.era] ?? "de"} ${era}` : " que caiu de outro tempo";
  } else if (NATIONS[s.nacao]) tail = ` de ${NATIONS[s.nacao].nome}`;
  else if (s.origem === "inferior") tail = " da Terra Oca";
  else if (s.origem === "superior") tail = " da Terra Superior";
  const lend = s.itens.map((b) => cat[b.id]).find((it) => it?.raridade === "lendária");
  return `${r} ${c}${tail}${lend ? `, portador de ${lend.nome}` : ""}`;
}

// ─── Ficha em texto (o Diário do VTT importa) ───────────────────────────────

const RULE = "══════════";
const section = (title: string, body: string) => (body.trim() ? `${RULE} ${title.toUpperCase()} ${RULE}\n\n${body.trim()}\n` : "");
const join = (...parts: (string | false | undefined)[]) => parts.filter((p): p is string => !!p && !!p.trim()).join("\n");
const bullets = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (/^[•\-*✓✗+−]/.test(l) ? l : `• ${l}`)).join("\n");

/** Linha "• Nome · Tipo: … · Chave: valor" da seção ITENS (o importador lê Tipo, Atributo, Bônus, Dano, Alcance, Qtd, Efeito, Recupera, Uso). */
function itemLines(s: WebState, cat: Catalog): string {
  const atk = new Map(attacks(s, cat).map((a) => [a.uid, a]));
  const out: string[] = [];
  for (const b of s.itens) {
    const it = cat[b.id];
    if (!it) continue;
    const tag = b.kit ? ` · Origem: ${b.fonte ?? "kit"}` : "";
    const rar = it.raridade ? ` · Raridade: ${it.raridade}` : "";
    if (it.cat === "arma") {
      const a = atk.get(b.uid)!;
      out.push(`• ${a.nome} · Tipo: arma · Atributo: ${ATTR_ABBR[a.atrib]}${a.bonus ? ` · Bônus: +${a.bonus}` : ""} · Dano: ${a.dano}${a.tipo ? ` ${a.tipo}` : ""} · Alcance: ${a.alcance}${a.qtd ? ` · Qtd: ${a.qtd}` : ""} · Acerto: ${sign(a.acerto)} · Total: ${a.total}${tag}`);
    } else if (it.cat === "consumivel") {
      out.push(`• ${it.nome} · Tipo: consumível · Qtd: ${b.qtd} · Efeito: ${it.efeito} · Recupera: ${it.recurso} · Uso: ${it.uso}${rar}${tag}`);
    } else if (it.cat === "armadura" || it.cat === "escudo") {
      out.push(`• ${b.nome ?? it.nome} · Tipo: ${it.cat} · ${it.props}${tag}`);
    } else if (it.cat === "magico") {
      const alvo = b.alvo ? s.itens.find((x) => x.uid === b.alvo) : undefined;
      const em = alvo ? ` (em ${alvo.nome ?? cat[alvo.id]?.nome})` : "";
      out.push(`• ${it.nome}${em} · Tipo: mágico${rar} · Efeito: ${it.desc}`);
    } else {
      out.push(`• ${it.nome}${b.qtd > 1 ? ` (x${b.qtd})` : ""} · Tipo: ${it.cat === "ingrediente" ? "ingrediente" : "equipamento"}${rar}${it.desc ? ` · ${it.desc}` : ""}${tag}`);
    }
  }
  return out.join("\n");
}

export function sheetText(s: WebState, cat: Catalog): string {
  const d = derived(s);
  const race = RACES[s.raca];
  const cls = CLASSES[s.classe];
  const nome = s.nome.trim() || "Sem nome";
  const head = [nome.toUpperCase(), [cls && `${cls.nome}, nível ${s.nivel}`, race?.nome].filter(Boolean).join(" · ")].filter(Boolean);
  const w = Math.max(38, ...head.map((x) => x.length + 4));
  const box = [`╔${"═".repeat(w)}╗`, ...head.map((x) => `║  ${x.padEnd(w - 2)}║`), `╚${"═".repeat(w)}╝`].join("\n");
  const ac = armorClass(s, cat);
  const chave = cls?.chave ?? "int";
  const atqHab = d.bt + mod(s.atributos[chave]);

  const combat = join(
    `CA: ${ac.total}`,
    `PV: ${d.hpMax}/${d.hpMax}`,
    d.manaMax > 0 && `Mana: ${d.manaMax}/${d.manaMax}`,
    `Destino: ${d.destinoMax}/${d.destinoMax}`,
    `Iniciativa: ${sign(d.init)}`,
    `Movimento: ${race?.desloc ?? "9 m"}`,
    `Bônus de treino: ${sign(d.bt)} · Ataque de habilidade: ${sign(atqHab)} · CD ${8 + atqHab}`,
    `Conta da CA: ${ac.parts.join(" · ")}`,
  );
  const attrs = ATTRS.map((a) => `${ATTR_ABBR[a].padEnd(4)}${String(s.atributos[a]).padStart(2)} (${sign(mod(s.atributos[a]))})`).join("\n");
  const saves = ATTRS.map((a) => `${ATTR_NAME[a].padEnd(14)} ${sign(mod(s.atributos[a]) + (cls?.resist.includes(a) ? d.bt : 0) + d.fx.res[a])}`).join("\n");
  const habs = classAbilities(s.classe, s.nivel).map((h) => join(
    `• ${h.name}${h.custo ? ` (${h.custo})` : ""}`,
    h.efeito ? `  ${h.efeito}` : "",
    [h.teste && `Teste: ${shownFormula(String(h.teste), s)}`, h.dano && `Dano/cura: ${shownFormula(String(h.dano), s)}`].filter(Boolean).map((x) => `  ${x}`).join(" · "),
  )).join("\n");
  const origem = originLabel(s);
  const originTraits: string[] = [];
  if (origem) {
    for (const src of [ORIGINS[s.origem], s.origem === "chegado" ? ERAS[s.era] : undefined]) {
      for (const v of src?.vantagens ?? []) originTraits.push(`+ ${traitLine(v)}`);
      for (const v of src?.fraquezas ?? []) originTraits.push(`− ${traitLine(v)}`);
    }
  }
  const person = join(
    `Nome: ${nome}`,
    s.jogador && `Jogador: ${s.jogador}`,
    race && `Raça: ${race.nome}`,
    cls && `Classe: ${cls.nome}`,
    `Nível: ${s.nivel}`,
    `XP: ${s.xp}`,
    origem && `Origem: ${origem}`,
    NATIONS[s.nacao] && `Nação: ${NATIONS[s.nacao].nome}`,
    factionName(s.nacao, s.faccao, s.faccaoOutra) && `Facção: ${factionName(s.nacao, s.faccao, s.faccaoOutra)}`,
    `Alinhamento: ${s.alinhamento || "Neutro"}`,
    s.antecedente && `Antecedente: ${s.antecedente}`,
    s.idade && `Idade: ${s.idade}`,
    s.peso && `Peso: ${s.peso}`,
    epiteto(s, cat) && `Epíteto: ${epiteto(s, cat)}`,
  );
  const persona = join(s.ideais.trim() && `Ideais\n\n${bullets(s.ideais)}`, s.tracos.trim() && `\nTraços\n\n${bullets(s.tracos)}`);

  return [
    `${box}\n`,
    section("Combate rápido", combat),
    section("Atributos", attrs),
    section("Resistências", saves),
    section("Habilidades de classe", habs),
    section("Traits raciais", race ? race.vantagens.map((v) => `• ${traitLine(v)}`).join("\n") : ""),
    section("Fraquezas", join(race ? race.fraquezas.map((v) => `• ${traitLine(v)}`).join("\n") : "", s.fraquezasExtra)),
    section("Origem", join(origem, ...originTraits)),
    section("Equipamentos", join(`Dinheiro: ${Math.max(0, dinheiro(s).resta)} PO`, kitText(s), s.inventario)),
    section("Itens", itemLines(s, cat)),
    section("Personagem", person),
    section("Personalidade", persona),
    section("História", s.historia),
  ].filter(Boolean).join("\n");
}
