// Importa fichas Nightfall em texto com seções "══════════ TÍTULO ══════════" (ex.: ficha-Malagueta-Level-4.txt).
// Rótulos com o valor na mesma linha ("CA: 15") ou na próxima linha com texto ("Alinhamento\n\nNeutro e Bom").
// Os números escritos na ficha (PV, CA, ataques) valem mais que as fórmulas; o resto do texto vai para os campos de texto.
import { ATTRS, CLASSES, ERAS, ORIGINS, RACES, findByName, nameKey, parseTrait, type Attr } from "./rules.ts";
import { derived, findSubclass, newState, type NfState } from "./state.ts";
import { subclassesOf } from "./subclasses.ts";
import { NATIONS } from "./world.ts";

type Row = Record<string, unknown>;

const HEAD = /^═{3,}\s*(.+?)\s*═{3,}$/;

/** Corpo de cada seção pelo título (sem acento, minúsculo) e o cabeçalho antes da primeira seção. */
function split(text: string): { head: string; sections: Map<string, { title: string; body: string }> } {
  const sections = new Map<string, { title: string; body: string }>();
  let head = "";
  let cur: string | null = null;
  let buf: string[] = [];
  const flush = () => {
    const body = buf.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    if (cur === null) head = body;
    else sections.set(nameKey(cur), { title: cur, body });
  };
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const m = HEAD.exec(line.trim());
    if (!m) {
      buf.push(line.trimEnd());
      continue;
    }
    flush();
    cur = m[1];
    buf = [];
  }
  flush();
  return { head, sections };
}

export function isBoxSheet(text: string): boolean {
  const { sections } = split(text);
  return sections.has("personagem") && sections.has("atributos");
}

const lines = (body: string) => body.split("\n").map((l) => l.trim());
const keyOf = (line: string) => nameKey(line.includes(":") ? line.slice(0, line.indexOf(":")) : line);

/** Valor do rótulo: "Nome: Malagueta" ou "Idade" seguido de "12 anos". */
function label(body: string, ...names: string[]): string {
  const ls = lines(body);
  const want = names.map(nameKey);
  for (let i = 0; i < ls.length; i++) {
    if (!ls[i] || !want.includes(keyOf(ls[i]))) continue;
    const same = ls[i].includes(":") ? ls[i].slice(ls[i].indexOf(":") + 1).trim() : "";
    return same || (ls.slice(i + 1).find(Boolean) ?? "");
  }
  return "";
}

/** Linhas depois do rótulo até o próximo rótulo da lista (ex.: "Ideais" até "Traços"). */
function block(body: string, name: string, stops: string[] = []): string {
  const ls = lines(body);
  const i = ls.findIndex((l) => keyOf(l) === nameKey(name));
  if (i < 0) return "";
  const end = ls.findIndex((l, k) => k > i && stops.some((s) => keyOf(l) === nameKey(s)));
  return ls.slice(i + 1, end < 0 ? undefined : end).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export interface BoxImport {
  state: NfState;
  data: Row;                              // campos que o criador não conhece: ataques, anotações…
  hp?: { value: number; max: number };    // PV escrito na ficha (pode diferir da fórmula)
  subclass: string;
}

export function parseBoxTxt(text: string): BoxImport {
  const { head, sections } = split(text);
  const sec = (...titles: string[]) => titles.map((t) => sections.get(nameKey(t))?.body).find((b) => b !== undefined) ?? "";
  const used = new Set<string>();
  const take = (...titles: string[]) => {
    for (const t of titles) used.add(nameKey(t));
    return sec(...titles);
  };
  const s = newState();

  // personagem
  const pers = take("personagem");
  const headLines = lines(head.replace(/[╔╗╚╝║═]/g, "")).filter(Boolean);
  s.nome = label(pers, "nome") || headLines[0] || "";
  s.jogador = label(pers, "jogador");
  const classe = label(pers, "classe") || (headLines[1] ?? "").split("•")[0].replace(/\d+/g, "");
  const subclass = label(pers, "subclasse") || /\(([^)]+)\)/.exec(classe)?.[1]?.trim() || ((headLines[1] ?? "").split("•")[1] ?? "").trim();
  s.classe = findByName(CLASSES, classe.replace(/\(.*\)/, ""));
  s.subclasse = findSubclass(s.classe, subclass);
  s.raca = findByName(RACES, label(pers, "raca") || (headLines[1] ?? "").split("•")[2] || "");
  s.nivel = Math.max(1, Math.min(20, parseInt(label(pers, "nivel")) || parseInt((headLines[1] ?? "").replace(/^\D+/, "")) || 1));
  s.xp = parseInt(label(pers, "xp").replace(/\D/g, "")) || 0;
  s.alinhamento = label(pers, "alinhamento") || "Neutro";
  s.antecedente = label(pers, "antecedencia", "antecedente");
  s.idade = label(pers, "idade").replace(/\s*anos$/i, "");
  s.peso = label(pers, "peso");
  // origem como o criador escreve: "Chegado · Velho Oeste" / "Nativo da Terra Superior"; antes da CA, que conta os traços dela
  const [origem, era = ""] = label(pers, "origem").split("·").map((x) => x.trim());
  s.origem = nameKey(origem) === "chegado" ? "chegado" : findByName(ORIGINS, origem);
  if (s.origem === "chegado") {
    s.era = findByName(ERAS, era);
    if (!s.era && era) [s.era, s.eraOutra] = ["outra", era];
  }
  s.nacao = findByName(NATIONS, label(pers, "nacao"));
  const faccao = label(pers, "faccao");
  const nation = NATIONS[s.nacao];
  if (nation && faccao) {
    s.faccao = findByName(nation.faccoes, faccao);
    if (!s.faccao && nation.faccaoLivre) s.faccaoOutra = faccao;
  }
  if (s.origem) take("origem"); // os traços da origem saem das regras, não vão para Anotações

  // atributos: "FOR  3 + 4 Braço novo =  7  (-2)" vale o total (7); o bônus fica anotado
  const bonus: string[] = [];
  for (const line of lines(take("atributos"))) {
    const m = /^(FOR|DES|CON|INT|SAB|CAR|SOR)\b\s*(.*)$/i.exec(line);
    if (!m) continue;
    const v = /=\s*(\d+)/.exec(m[2])?.[1] ?? /\d+/.exec(m[2])?.[0];
    if (v && ATTRS.includes(m[1].toLowerCase() as Attr)) s.atributos[m[1].toLowerCase() as Attr] = Number(v);
    if (m[2].includes("=")) bonus.push(`${m[1].toUpperCase()} ${m[2].replace(/\s*\([+-]?\d+\)\s*$/, "").replace(/\s+/g, " ").trim()}`);
  }

  // combate: CA vira bônus de armadura; PV como está; ataques com acerto e dano
  const combat = take("combate rapido", "combate");
  const ca = parseInt(label(combat, "ca"));
  if (Number.isFinite(ca)) s.caBonus = ca - derived(s).ca;
  const pv = /(\d+)\s*\/\s*(\d+)/.exec(label(combat, "pv"));
  const attacks: Row[] = [];
  for (const m of combat.matchAll(/^([^\n:]+)\n\s*Ataque:\s*([+-]?\d+)[^\n]*\n\s*Dano:\s*([^\n(]+?)\s*(?:\(([^)\n]+)\))?\s*$/gm)) {
    attacks.push({ name: m[1].trim(), atk: String(Number(m[2])), dmg: m[3].replace(/\s+/g, ""), kind: (m[4] ?? "").trim().toLowerCase() });
  }

  s.inventario = take("equipamentos", "equipamento", "inventario");
  // "Dinheiro: 120 PO" vira o campo de dinheiro da ficha (e sai do texto do inventário)
  const po = /^Dinheiro:\s*(\d+)\s*PO\s*$/im.exec(s.inventario);
  if (po) s.inventario = s.inventario.replace(po[0], "").replace(/^\n+/, "").trim();

  // ITENS (criador web): "• Nome · Tipo: arma · Atributo: DES · Bônus: +1 · Dano: 1d8 cortante · Alcance: 1,5 m · Qtd: 20".
  // Arma vira ataque com fórmula (acompanha nível e atributo), consumível vira linha de Consumir, o resto vai para o inventário.
  const consumiveis: Row[] = [];
  const bag: string[] = [];
  for (const line of lines(take("itens"))) {
    const item = line.replace(/^[•\-*]\s*/, "");
    const [name, ...parts] = item.split(" · ").map((p) => p.trim());
    if (!name) continue;
    const f: Record<string, string> = {};
    for (const p of parts) if (p.includes(":")) f[nameKey(p.slice(0, p.indexOf(":")))] = p.slice(p.indexOf(":") + 1).trim();
    const tipo = nameKey(f.tipo ?? "");
    const qtd = parseInt(f.qtd ?? "");
    if (tipo === "arma") {
      const a = ATTRS.find((k) => k === nameKey(f.atributo ?? "")) ?? "for";
      const n = parseInt(f.bonus ?? "") || 0;
      const plus = n ? ` ${n > 0 ? "+" : "-"} ${Math.abs(n)}` : "";
      const [dice, ...kind] = (f.dano ?? "1d4").split(" ");
      attacks.push({ name, atk: `@{${a}_mod} + @{bt}${plus}`, dmg: `${dice} + @{${a}_mod}${plus}`, kind: kind.join(" "), alcance: f.alcance ?? "1,5 m", ...(qtd ? { qtd } : {}) });
    } else if (tipo === "consumivel") {
      consumiveis.push({ name, qtd: qtd || 1, efeito: f.efeito ?? "", recurso: f.recupera ?? "PV", uso: f.uso ?? "Turno inteiro" });
    } else bag.push(`• ${item}`);
  }
  if (bag.length) s.inventario = [s.inventario, bag.join("\n")].filter(Boolean).join("\n\n");
  // fraquezas da raça já vêm das regras; o resto (traumas, maldições…) fica
  const raceWeak = (RACES[s.raca]?.fraquezas ?? []).map((w) => nameKey(parseTrait(w).text));
  s.fraquezasExtra = lines(take("fraquezas"))
    .filter((l) => !(/^[•\-*]/.test(l) && raceWeak.some((w) => w.startsWith(nameKey(l)) || nameKey(l).startsWith(w))))
    .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const persona = take("personalidade");
  s.ideais = block(persona, "ideais", ["tracos", "traços de personalidade"]);
  s.tracos = block(persona, "tracos", ["ideais"]) || block(persona, "traços de personalidade", ["ideais"]);
  s.historia = take("historia", "historia do personagem");
  const tracosRaca = take("traits raciais", "tracos raciais", "vantagens raciais");
  const pericias = lines(take("pericias")).filter(Boolean).map((l) => l.replace(/\s{2,}/g, " ")).join(", ");

  // o que as regras refazem sozinhas não vira texto repetido: resistências e habilidades que são só as da classe
  take("resistencias");
  const own = [...(CLASSES[s.classe]?.habilidades ?? []), ...Object.values(subclassesOf(s.classe)).flatMap((sc) => sc.habilidades)];
  const habs = lines(sec("habilidades de classe")).filter((l) => l.startsWith("•"));
  if (habs.length && habs.every((l) => own.some((h) => nameKey(l).startsWith(nameKey(h.nome))))) take("habilidades de classe");
  // seções de classe/subclasse/poderes vão para "Magias e anotações de poder"; o resto, para Anotações
  const power: string[] = [];
  const other: string[] = [];
  const powerTitle = new RegExp(`habilidad|magia|poder|talento|${subclass ? nameKey(subclass) : "\\b\\B"}`, "i");
  for (const [k, { title, body }] of sections) {
    if (used.has(k) || !body) continue;
    (powerTitle.test(k) ? power : other).push(`── ${title} ──\n${body}`);
  }
  s.magias = power.join("\n\n");
  const notes = [
    subclass && `Subclasse: ${subclass}`,
    pericias && `Perícias: ${pericias}`,
    bonus.length > 0 && `Atributos com bônus: ${bonus.join(" · ")}`,
    combat && `── Combate rápido (ficha original) ──\n${combat}`,
    ...other,
  ].filter(Boolean).join("\n\n");

  return {
    state: s,
    data: { attacks, notes, ...(consumiveis.length ? { consumiveis } : {}), ...(po ? { po: Number(po[1]) } : {}),...(RACES[s.raca] ? {} : { tracos_raca: tracosRaca }) },
    hp: pv ? { value: Number(pv[1]), max: Number(pv[2]) } : undefined,
    subclass,
  };
}
