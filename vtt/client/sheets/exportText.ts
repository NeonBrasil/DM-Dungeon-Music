// Ficha em texto (.txt) para ler fora da mesa. Nightfall sai no formato das fichas em caixa
// (como ficha-Malagueta-Level-4.txt), que o botão de importar do Diário lê de volta; os outros modelos
// saem seção por seção, com as fórmulas já calculadas.
import { PARTS, PROSTHESES, stateLabel, type Body } from "../../shared/body.ts";
import { expand, resolver, type Row } from "../../shared/sheet.ts";
import type { Character, SheetField, SheetTemplate } from "../../shared/types.ts";

const RULE = "══════════";
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v)).trim();
const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
const section = (title: string, body: string) => (body.trim() ? `${RULE} ${title.toUpperCase()} ${RULE}\n\n${body.trim()}\n` : "");
const join = (...parts: string[]) => parts.filter((p) => p.trim()).join("\n");
const bullets = (text: unknown) => str(text).split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (/^[•\-*✓✗+−]/.test(l) ? l : `• ${l}`)).join("\n");

/** Fórmula da ficha em número: "@{str_mod} + @{pb}" → "+5"; com dado, "1d8 + @{str_mod}" → "1d8 + 3". */
function shown(t: SheetTemplate, data: Record<string, unknown>, v: unknown, row?: Row, bonus = false): string {
  const s = str(v);
  if (!s.includes("@{")) return bonus && /^[+-]?\d+$/.test(s) ? signed(Number(s)) : s;
  const e = expand(t, data, s, row).replace(/\((-?\d+(?:\.\d+)?)\)/g, "$1").replace(/\+\s*-\s*/g, "- ");
  if (/\d*d\d+/i.test(e)) return e;
  const n = resolver(t, data, row).safeEval(s);
  return bonus ? signed(n) : String(n);
}

function bodyLines(body: unknown): string {
  const b = (body && typeof body === "object" ? body : {}) as Body;
  return PARTS.filter((p) => b[p.id] && b[p.id]!.state !== "ok").map((p) => {
    const part = b[p.id]!;
    const kind = PROSTHESES.find(([k]) => k === part.protese)?.[1].replace(/\s*\(.*\)/, "").toLowerCase() ?? "improvisada";
    const pro = part.state === "protese" ? ` (prótese ${kind})` : "";
    return `${p.label}: ${stateLabel(p.id, part.state)}${pro}${part.nota ? ` — ${part.nota}` : ""}`;
  }).join("\n");
}

const rowsOf = (data: Record<string, unknown>, id: string) => (Array.isArray(data[id]) ? (data[id] as Row[]) : []);

/** Consumíveis: "• Poção de cura (x2) — 2d4+2 PV · Turno inteiro". */
const consumables = (data: Record<string, unknown>) => rowsOf(data, "consumiveis").map((r) =>
  `• ${str(r.name) || "Item"}${str(r.qtd) ? ` (x${str(r.qtd)})` : ""}${str(r.efeito) ? ` — ${str(r.efeito)} ${str(r.recurso) || "PV"}` : ""}${str(r.uso) ? ` · ${str(r.uso)}` : ""}`).join("\n");

// ─── Nightfall ───────────────────────────────────────────────────────────────

function nightfallText(ch: Character, t: SheetTemplate): string {
  const d = ch.data;
  const r = resolver(t, d);
  const n = (id: string) => r.resolve(id);
  const nivel = n("nivel") || 1;
  // segunda linha sem "•": o importador lê "Classe N • Subclasse • Raça" ali
  const head = [ch.name.toUpperCase(), [str(d.classe) && `${str(d.classe)}, nível ${nivel}`, str(d.raca)].filter(Boolean).join(" · ")].filter(Boolean);
  const w = Math.max(38, ...head.map((x) => x.length + 4));
  const box = [`╔${"═".repeat(w)}╗`, ...head.map((x) => `║  ${x.padEnd(w - 2)}║`), `╚${"═".repeat(w)}╝`].join("\n");

  // como a ficha mostra: sem máximo gravado, vale o valor inicial do campo
  const pair = (cur: string, max: string) => `${n(cur)}/${d[max] !== undefined ? n(max) : n(cur)}`;
  const attacks = rowsOf(d, "attacks").map((a) => join(
    str(a.name).replace(/:/g, " ") || "Ataque",
    str(a.atk) ? `Ataque: ${shown(t, d, a.atk, a, true)}` : "",
    str(a.dmg) ? `Dano: ${shown(t, d, a.dmg, a)}${str(a.kind) ? ` (${str(a.kind)})` : ""}` : "",
    str(a.alcance) ? `Alcance: ${str(a.alcance)}${str(a.qtd) ? ` · Qtd: ${str(a.qtd)}` : ""}` : "",
  )).join("\n\n");
  const combat = join(
    `CA: ${n("ca")}`,
    `PV: ${pair("hp", "hp_max")}`,
    n("mana_max") > 0 ? `Mana: ${pair("mana", "mana_max")}` : "",
    `Destino: ${pair("destino", "destino_max")}`,
    `Iniciativa: ${signed(n("init"))}`,
    `Movimento: ${str(d.deslocamento) || "9 m"}`,
    `Bônus de treino: ${signed(n("bt"))} · Ataque de habilidade: ${signed(n("atq_hab"))} · CD ${n("cd")}`,
    str(d.morte) && str(d.morte) !== "✓ 0 / ✗ 0" ? `Testes contra a morte: ${str(d.morte)}` : "",
    attacks ? `\n${attacks}` : "",
  );

  const attrs = t.sections.flatMap((s) => s.fields).filter((f) => f.type === "attribute")
    .map((f) => `${(f.label ?? f.id ?? "").padEnd(4)}${String(n(f.id!)).padStart(2)} (${signed(n(`${f.id}_mod`))})`).join("\n");
  const saves = t.sections.flatMap((s) => s.fields).filter((f) => f.type === "skill" && f.id?.startsWith("save_"))
    .map((f) => `${(f.label ?? "").padEnd(14)} ${signed(n(f.id!))}`).join("\n");
  const habs = rowsOf(d, "habilidades").map((h) => join(
    `• ${str(h.name)}${str(h.custo) ? ` (${str(h.custo)})` : ""}${Number(h.usos_max) > 0 ? ` [usos ${Number(h.usos) || 0}/${Number(h.usos_max)}]` : ""}`,
    str(h.efeito) && `  ${str(h.efeito)}`,
    [str(h.teste) && `Teste: ${shown(t, d, h.teste, h)}`, str(h.dano) && `Dano/cura: ${shown(t, d, h.dano, h)}`].filter(Boolean).map((x) => `  ${x}`).join(" · "),
  )).join("\n");
  const scars = rowsOf(d, "cicatrizes").map((c) => `• ${str(c.name)}${str(c.efeito) ? ` — ${str(c.efeito)}` : ""}`).join("\n");
  const persona = join(str(d.ideais) && `Ideais\n\n${bullets(d.ideais)}`, str(d.tracos) && `\nTraços\n\n${bullets(d.tracos)}`);
  const person = join(
    `Nome: ${ch.name}`,
    str(d.jogador) && `Jogador: ${str(d.jogador)}`,
    str(d.raca) && `Raça: ${str(d.raca)}`,
    str(d.classe) && `Classe: ${str(d.classe)}`,
    str(d.subclasse) && `Subclasse: ${str(d.subclasse)}`,
    `Nível: ${nivel}`,
    `XP: ${n("xp")}`,
    str(d.origem) && `Origem: ${str(d.origem)}`,
    str(d.nacao) && `Nação: ${str(d.nacao)}`,
    str(d.faccao) && `Facção: ${str(d.faccao)}`,
    `Alinhamento: ${str(d.alinhamento) || "Neutro"}`,
    str(d.antecedente) && `Antecedente: ${str(d.antecedente)}`,
    str(d.idade) && `Idade: ${str(d.idade)}`,
    str(d.peso) && `Peso: ${str(d.peso)}`,
  );

  return [
    `${box}\n`,
    section("Combate rápido", combat),
    section("Atributos", attrs),
    section("Resistências", saves),
    section("Habilidades de classe", habs),
    section("Corpo e cicatrizes", join(bodyLines(d.corpo), scars && `${bodyLines(d.corpo) ? "\n" : ""}${scars}`)),
    section("Traits raciais", bullets(d.tracos_raca)),
    section("Fraquezas", join(bullets(d.fraquezas_raca), str(d.fraquezas))),
    section("Origem", str(d.tracos_origem)),
    section("Equipamentos", join(Number(d.po) ? `Dinheiro: ${Number(d.po)} PO` : "", str(d.inventario))),
    section("Consumíveis", consumables(d)),
    section("Despensa", rowsOf(d, "ingredientes").map((r) => `• ${str(r.name)} · Qtd: ${Number(r.qtd) || 0}`).join("\n")),
    section("Receitas conhecidas", rowsOf(d, "receitas").map((r) => `• ${str(r.name)}`).join("\n")),
    section("Peças da oficina", rowsOf(d, "pecas").map((r) => `• ${str(r.name)} · Qtd: ${Number(r.qtd ?? 1) || 0}`).join("\n")),
    section("Posses", rowsOf(d, "posses").map((r) => `• ${str(r.name)}${str(r.tipo) ? ` · ${str(r.tipo)}` : ""}${str(r.local) ? ` · ${str(r.local)}` : ""}`).join("\n")),
    section("Magias e anotações de poder", str(d.magias)),
    section("Personagem", person),
    section("Personalidade", persona),
    section("História", str(d.historia)),
    section("Anotações", str(d.notes)),
  ].filter(Boolean).join("\n");
}

// ─── Qualquer outro modelo ───────────────────────────────────────────────────

function fieldText(f: SheetField, t: SheetTemplate, d: Record<string, unknown>): string {
  const r = resolver(t, d);
  const id = f.id ?? "";
  const label = f.label ?? id;
  const v = d[id] ?? f.default;
  switch (f.type) {
    case "text": case "number": return str(v) ? `${label}: ${shown(t, d, v)}` : "";
    case "checkbox": return v ? `✓ ${label}` : "";
    case "textarea": return str(v) ? `${label}\n${str(v)}\n` : "";
    case "resource": return `${label}: ${r.resolve(id)}/${r.resolve(`${id}_max`)}`;
    case "computed": return `${label}: ${f.roll ? signed(r.resolve(id)) : r.resolve(id)}`;
    case "attribute":
      return f.check === "op" ? `${label} ${str(v) || 0}` : `${label.padEnd(4)}${String(r.resolve(id)).padStart(2)} (${signed(r.resolve(`${id}_mod`))})`;
    case "skill": {
      if (f.check === "coc" || f.check === "op") return `${label}: ${str(v) || 0}${f.check === "op" ? ` (treino ${str(d[`${id}_train`]) || 0})` : ""}`;
      const prof = Number(d[`${id}_prof`] ?? 0);
      return `${prof === 2 ? "◆" : prof === 1 ? "●" : "○"} ${label}${f.ability ? ` (${f.ability})` : ""}: ${signed(r.resolve(id))}`;
    }
    case "body": return bodyLines(v);
    case "list": {
      const cols = (f.columns ?? []).filter((c) => c.type !== "roll" && c.id);
      return rowsOf(d, id).map((row) => {
        const [first, ...rest] = cols;
        const name = first ? shown(t, d, row[first.id!], row) : "";
        const more = rest.filter((c) => str(row[c.id!])).map((c) => `${c.label}: ${c.type === "checkbox" ? (row[c.id!] ? "sim" : "não") : shown(t, d, row[c.id!], row, c.id === "atk")}`);
        return `• ${name || "—"}${more.length ? ` — ${more.join(" · ")}` : ""}`;
      }).join("\n");
    }
    default: return ""; // botões de rolagem
  }
}

function genericText(ch: Character, t: SheetTemplate): string {
  const title = `${ch.name.toUpperCase()}\n${t.name}\n`;
  const body = t.sections.map((s) => section(s.title, s.fields.map((f) => fieldText(f, t, ch.data)).filter(Boolean).join("\n"))).filter(Boolean);
  return [title, ...body].join("\n");
}

/** Texto da ficha para baixar. */
export function sheetText(ch: Character, t: SheetTemplate): string {
  return (t.id === "nightfall" ? nightfallText(ch, t) : genericText(ch, t)).replace(/\n{3,}/g, "\n\n");
}
