// Corpo do personagem (o boneco da ficha): seis partes, cada uma inteira, ferida, aleijada, arrancada ou
// substituída por prótese, e o que cada estado faz nos números (CA, iniciativa, acerto, deslocamento).
// Também a tabela de cicatrizes do Nightfall (d20, quanto menor, melhor) e o d20 de local do golpe.
// Ficha, token e combate (servidor) usam as mesmas regras daqui.

export type PartId = "cabeca" | "tronco" | "braco_d" | "braco_e" | "perna_d" | "perna_e";
export type PartState = "ok" | "ferida" | "aleijada" | "perdida" | "protese";
export type Prosthesis = "improvisada" | "mecanica" | "cibernetica" | "magica";
export interface Part { state: PartState; protese?: Prosthesis; nota?: string }
export type Body = Partial<Record<PartId, Part>>;
type Kind = "cabeca" | "tronco" | "braco" | "perna";

export interface PartInfo { id: PartId; label: string; kind: Kind; lost?: string; aim: number; male?: boolean }
/** aim = penalidade no teste de quem mira nessa parte. Tronco não se perde. male: "ferido", "aleijado"… */
export const PARTS: PartInfo[] = [
  { id: "cabeca", label: "Cabeça", kind: "cabeca", lost: "Olho perdido", aim: -4 },
  { id: "tronco", label: "Tronco", kind: "tronco", aim: -1, male: true },
  { id: "braco_d", label: "Braço direito", kind: "braco", lost: "Arrancado", aim: -2, male: true },
  { id: "braco_e", label: "Braço esquerdo", kind: "braco", lost: "Arrancado", aim: -2, male: true },
  { id: "perna_d", label: "Perna direita", kind: "perna", lost: "Arrancada", aim: -2 },
  { id: "perna_e", label: "Perna esquerda", kind: "perna", lost: "Arrancada", aim: -2 },
];
export const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p])) as Record<PartId, PartInfo>;
export const isPart = (v: unknown): v is PartId => typeof v === "string" && Object.hasOwn(PART_BY_ID, v);

export const STATES: PartState[] = ["ok", "ferida", "aleijada", "perdida", "protese"];
const STATE_LABEL: Record<PartState, string> = { ok: "Inteira", ferida: "Ferida", aleijada: "Aleijada", perdida: "Arrancada", protese: "Substituída" };
const STATE_LABEL_M: Record<PartState, string> = { ok: "Inteiro", ferida: "Ferido", aleijada: "Aleijado", perdida: "Arrancado", protese: "Substituído" };
export const stateLabel = (id: PartId, s: PartState) => {
  const p = PART_BY_ID[id];
  return s === "perdida" && p.lost ? p.lost : (p.male ? STATE_LABEL_M : STATE_LABEL)[s];
};
export const canHave = (id: PartId, s: PartState) => s !== "perdida" || !!PART_BY_ID[id].lost;

export const PROSTHESES: [Prosthesis, string][] = [
  ["improvisada", "Improvisada"], ["mecanica", "Mecânica (vapor/diesel)"], ["cibernetica", "Cibernética"], ["magica", "Mágica"],
];

// ─── Efeitos ─────────────────────────────────────────────────────────────────

/** Efeito de uma parte. "arma" = ataques que não são magia; "distância" = ataques à distância (inclusive magia). */
interface PartFx {
  ca?: number; init?: number; atkWeapon?: number; atkRanged?: number;
  disWeapon?: boolean; disRanged?: boolean; speed?: number; halve?: boolean; note: string;
}
type Hurt = Exclude<PartState, "ok" | "protese">;

const FX: Record<Kind, Partial<Record<Hurt, PartFx>> & { protese: Record<Prosthesis, PartFx> }> = {
  cabeca: {
    ferida: { init: -1, note: "Zonzo: −1 na iniciativa." },
    aleijada: { init: -2, disRanged: true, note: "Concussão: −2 na iniciativa e desvantagem em ataques à distância." },
    perdida: { atkRanged: -2, note: "Olho perdido: −2 em ataques à distância." },
    protese: {
      improvisada: { atkRanged: -1, note: "Tapa-olho: −1 em ataques à distância." },
      mecanica: { note: "Lente mecânica: enxerga normal." },
      cibernetica: { atkRanged: 1, note: "Olho cibernético: +1 em ataques à distância." },
      magica: { note: "Olho de cristal: enxerga no escuro até 9 m." },
    },
  },
  tronco: {
    ferida: { ca: -1, note: "Costelas doendo: −1 na CA." },
    aleijada: { ca: -2, init: -1, note: "Costelas quebradas: −2 na CA e −1 na iniciativa; correr ou nadar exige Constituição CD 10." },
    protese: {
      improvisada: { note: "Placas de sucata: sem penalidade." },
      mecanica: { ca: 1, note: "Caixa torácica de aço: +1 na CA." },
      cibernetica: { ca: 1, init: 1, note: "Coração sintético: +1 na CA e na iniciativa." },
      magica: { ca: 1, note: "Pele de pedra: +1 na CA." },
    },
  },
  braco: {
    ferida: { atkWeapon: -1, note: "−1 em ataques com arma." },
    aleijada: { disWeapon: true, note: "Desvantagem em ataques com arma; não segura escudo." },
    perdida: { disWeapon: true, atkWeapon: -1, note: "Sem o braço: desvantagem e −1 em ataques com arma; nada de duas mãos nem escudo." },
    protese: {
      improvisada: { atkWeapon: -1, note: "Gancho: −1 em ataques com arma (o gancho ataca como adaga)." },
      mecanica: { note: "Braço a vapor: normal, e vantagem em testes de Força para agarrar." },
      cibernetica: { atkWeapon: 1, note: "Braço cibernético: +1 em ataques com arma." },
      magica: { note: "Braço de golem: normal; brilha quando conjura." },
    },
  },
  perna: {
    ferida: { speed: -1.5, note: "Mancando: −1,5 m de deslocamento." },
    aleijada: { halve: true, ca: -1, note: "Deslocamento pela metade e −1 na CA." },
    perdida: { halve: true, ca: -2, note: "Sem a perna: deslocamento pela metade (com muleta), −2 na CA; correr exige Destreza CD 10 para não cair." },
    protese: {
      improvisada: { speed: -1.5, note: "Perna de pau: −1,5 m de deslocamento." },
      mecanica: { note: "Perna a pistão: normal, e salta o dobro." },
      cibernetica: { speed: 1.5, note: "Perna cibernética: +1,5 m de deslocamento." },
      magica: { note: "Perna de osso encantado: normal, e não faz barulho." },
    },
  },
};

function partFx(id: PartId, p: Part | undefined): PartFx | null {
  if (!p || p.state === "ok") return null;
  const k = FX[PART_BY_ID[id].kind];
  return p.state === "protese" ? k.protese[p.protese ?? "improvisada"] : k[p.state] ?? null;
}
export const partNote = (id: PartId, p: Part | undefined) => partFx(id, p)?.note ?? "";

/** Soma do corpo (e das marcas [ca+1] / [init-1] escritas nas cicatrizes). */
export interface Fx {
  ca: number; init: number; atkWeapon: number; atkRanged: number;
  disWeapon: string[]; disRanged: string[]; speed: number; halve: number;
  lines: { part?: PartId; text: string }[];
}

const MARK = /\[(ca|init)\s*([+\-−])\s*(\d+)\]/gi;

export function bodyFx(body: unknown, scars?: unknown): Fx {
  const out: Fx = { ca: 0, init: 0, atkWeapon: 0, atkRanged: 0, disWeapon: [], disRanged: [], speed: 0, halve: 0, lines: [] };
  const b = (body && typeof body === "object" ? body : {}) as Body;
  for (const { id, label } of PARTS) {
    const f = partFx(id, b[id]);
    if (!f) continue;
    const name = `${label.toLowerCase()} ${stateLabel(id, b[id]!.state).toLowerCase()}`;
    out.ca += f.ca ?? 0;
    out.init += f.init ?? 0;
    out.atkWeapon += f.atkWeapon ?? 0;
    out.atkRanged += f.atkRanged ?? 0;
    if (f.disWeapon) out.disWeapon.push(name);
    if (f.disRanged) out.disRanged.push(name);
    out.speed += f.speed ?? 0;
    if (f.halve) out.halve++;
    out.lines.push({ part: id, text: f.note });
  }
  for (const s of Array.isArray(scars) ? scars : []) {
    const text = String((s as Record<string, unknown>)?.efeito ?? "");
    for (const [, what, sign, n] of text.matchAll(MARK)) {
      const v = (sign === "+" ? 1 : -1) * Number(n);
      if (what.toLowerCase() === "ca") out.ca += v;
      else out.init += v;
    }
  }
  return out;
}

/** O que vai para os dados da ficha (as fórmulas de CA e iniciativa somam isto). */
export function bodyData(body: unknown, scars?: unknown): { ca_corpo: number; init_corpo: number } {
  const f = bodyFx(body, scars);
  return { ca_corpo: f.ca, init_corpo: f.init };
}

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

/** "9 m" → "4,5 m" com o corpo; null se nada muda ou o texto não tem número. */
export function speedWith(text: unknown, f: Fx): string | null {
  const m = /([\d.,]+)\s*(m|ft|pés|pes)?/i.exec(String(text ?? ""));
  if (!m || (!f.halve && !f.speed)) return null;
  const base = Number(m[1].replace(",", "."));
  const unit = m[2] ?? "m";
  const step = /^m$/i.test(unit) ? 1.5 : 5;
  const scaled = f.halve >= 2 ? step : base / 2 ** f.halve;
  return `${fmt(Math.max(f.halve >= 2 ? step : 0, scaled + (f.speed / 1.5) * step))} ${unit}`;
}

// ─── Golpes no corpo ─────────────────────────────────────────────────────────

const LADDER: PartState[] = ["ok", "ferida", "aleijada", "perdida"];

/**
 * Piora a parte em `steps` degraus (inteira → ferida → aleijada → arrancada). Só chega a arrancada com
 * `lose` (crítico) e se a parte pode ser perdida. Prótese aguenta golpes; só sai se for arrancada.
 */
export function worsen(id: PartId, p: Part | undefined, steps: number, lose: boolean): Part {
  const cur = p ?? { state: "ok" as PartState };
  if (cur.state === "perdida") return cur;
  if (cur.state === "protese") return lose && steps >= 2 && canHave(id, "perdida") ? { state: "perdida", nota: cur.nota } : cur;
  const top = lose && canHave(id, "perdida") ? 3 : 2;
  const next = Math.min(top, LADDER.indexOf(cur.state) + steps);
  return { ...cur, state: LADDER[Math.max(next, LADDER.indexOf(cur.state))] };
}

/** Garante que a parte esteja ao menos neste estado (cicatriz). Prótese só sai se a parte for arrancada. */
export function atLeast(id: PartId, p: Part | undefined, s: PartState): Part {
  const cur = p ?? { state: "ok" as PartState };
  const want = canHave(id, s) ? s : "aleijada";
  if (cur.state === "protese") return want === "perdida" ? { state: "perdida", nota: cur.nota } : cur;
  return LADDER.indexOf(want) > LADDER.indexOf(cur.state) ? { ...cur, state: want } : cur;
}

/** d20 de local do golpe: 1–2 cabeça, 3–8 tronco, 9–11 braço direito, 12–14 braço esquerdo, 15–17 perna direita, 18–20 perna esquerda. */
const LOCATION: [number, PartId][] = [[2, "cabeca"], [8, "tronco"], [11, "braco_d"], [14, "braco_e"], [17, "perna_d"], [20, "perna_e"]];
export const locationOf = (d20: number): PartId => LOCATION.find(([max]) => d20 <= max)?.[1] ?? "tronco";

// ─── Cicatrizes (Nightfall) ──────────────────────────────────────────────────

export interface Scar {
  name: string; efeito: string;
  part?: "cabeca" | "tronco" | "braco" | "perna" | "local"; // braço/perna: lado no d2; local: d20 de local
  state?: PartState;
  destino?: number;
  trauma?: boolean; // rola também um trauma (d3)
}

/**
 * Tabela de cicatrizes, d20, quanto menor, melhor (índice 0 = resultado 1).
 * 1–4 sem sequela ou com vantagem; 5–10 marcas leves; 11–16 parte ferida ou aleijada; 17–19 olho ou membro perdido;
 * 20 membro perdido e trauma. [ca+1] e [init+1] no efeito entram na ficha sozinhos.
 */
export const SCARS: Scar[] = [
  { name: "Renascido", efeito: "Nenhuma sequela. Ganha 1 ponto de Destino agora.", destino: 1 },
  { name: "Visão da própria morte", efeito: "Sabe como vai morrer. Uma vez, pode ignorar uma morte que não seja aquela." },
  { name: "Reflexos de sobrevivente", efeito: "+1 na iniciativa. [init+1]" },
  { name: "Pele endurecida", efeito: "+1 de CA permanente. [ca+1]" },
  { name: "Cabelo branco", efeito: "Só aparência. Mas todo mundo pergunta o que aconteceu." },
  { name: "Toque do além", efeito: "Vê espíritos de vez em quando (nem sempre amigáveis)." },
  { name: "Marca da morte", efeito: "Mortos-vivos te ignoram até você atacá-los." },
  { name: "Cicatriz no rosto", efeito: "Vantagem para intimidar, desvantagem para se disfarçar." },
  { name: "Voz rouca", efeito: "Não grita nem canta; −1 para convencer multidões." },
  { name: "Ódio frio", efeito: "+2 de dano contra quem te derrubou; incapaz de perdoá-lo." },
  { name: "Orelha decepada", efeito: "Desvantagem em testes de ouvir. Cabeça ferida.", part: "cabeca", state: "ferida" },
  { name: "Dedo perdido", efeito: "Braço ferido.", part: "braco", state: "ferida" },
  { name: "Pulmão ferido", efeito: "Prende a respiração por metade do tempo. Tronco ferido.", part: "tronco", state: "ferida" },
  { name: "Perna manca", efeito: "Perna aleijada.", part: "perna", state: "aleijada" },
  { name: "Mão trêmula", efeito: "Braço aleijado; −1 também em magias com gestos.", part: "braco", state: "aleijada" },
  { name: "Costelas mal coladas", efeito: "Tronco aleijado.", part: "tronco", state: "aleijada" },
  { name: "Olho perdido", efeito: "Cabeça: olho perdido.", part: "cabeca", state: "perdida" },
  { name: "Braço arrancado", efeito: "Braço perdido até ganhar uma prótese.", part: "braco", state: "perdida" },
  { name: "Perna arrancada", efeito: "Perna perdida até ganhar uma prótese.", part: "perna", state: "perdida" },
  { name: "Despedaçado", efeito: "Uma parte arrancada (d20 de local; tronco fica aleijado) e um trauma.", part: "local", state: "perdida", trauma: true },
];

export const TRAUMAS: [string, string][] = [
  ["Pesadelos", "Descanso longo exige SAB CD 10, ou recupera só metade da mana."],
  ["Memória quebrada", "Esqueceu algo importante — o mestre escolhe o quê."],
  ["Medo do que te derrubou", "Desvantagem no primeiro ataque contra esse tipo de criatura."],
];

export interface ScarRoll {
  d20: number; scar: Scar; part?: PartId; state?: PartState;
  rows: { name: string; efeito: string }[];
}

/** Resolve um resultado da tabela: lado do membro, local do golpe e trauma vêm de `rng`. */
export function resolveScar(d20: number, rng: (sides: number) => number): ScarRoll {
  const n = Math.min(20, Math.max(1, Math.trunc(d20)));
  const scar = SCARS[n - 1];
  let part: PartId | undefined;
  if (scar.part === "braco") part = rng(2) === 1 ? "braco_d" : "braco_e";
  else if (scar.part === "perna") part = rng(2) === 1 ? "perna_d" : "perna_e";
  else if (scar.part === "local") part = locationOf(rng(20));
  else if (scar.part) part = scar.part;
  const state = part && scar.state ? (canHave(part, scar.state) ? scar.state : "aleijada") : undefined;
  const where = part ? ` (${PART_BY_ID[part].label.toLowerCase()})` : "";
  const rows = [{ name: `${scar.name}${where}`, efeito: scar.efeito }];
  if (scar.trauma) {
    const [name, efeito] = TRAUMAS[Math.min(TRAUMAS.length, Math.max(1, rng(TRAUMAS.length))) - 1];
    rows.push({ name, efeito });
  }
  return { d20: n, scar, part, state, rows };
}
