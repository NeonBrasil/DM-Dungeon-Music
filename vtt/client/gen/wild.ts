// Gerador de mapas de natureza para combate: floresta, pântano, deserto, neve e campina, com clareira,
// trilha, rio, acampamento e ruínas. Tudo é sorteado em células; o desenho usa só tamanhos relativos à célula.
import { chaikin, distToSeg, type Pt } from "./geom.ts";
import { forestName, properName } from "./names.ts";
import { Noise } from "./noise.ts";
import { Rng } from "./rng.ts";
import { addedOf, drawPaint, editedList, finish, type MapEdits, paintedCells, seedOf } from "./edits.ts";
import type { Built, Maker } from "./types.ts";

export type Biome = "floresta" | "pantano" | "deserto" | "neve" | "campina";
export type WildSize = "small" | "medium" | "large";
export interface WildOpts { seed: string; biome: Biome; size: WildSize; road: boolean; water: boolean; camp: boolean; ruins: boolean; name?: string }

export const BIOMES: [Biome, string][] = [["floresta", "Floresta"], ["pantano", "Pântano"], ["deserto", "Deserto"], ["neve", "Tundra / neve"], ["campina", "Campina"]];

interface Pal {
  ground: string; patch: string; clearing: string; leaf: string; leafMid: string; leafLight: string; trunk: string;
  path: string; pathEdge: string; water: string; waterLine: string; bank: string; rock: string; rockDark: string; rockLight: string; grid: string;
}

const PAL: Record<Biome, Pal> = {
  floresta: { ground: "#5c7d3d", patch: "#4f6f33", clearing: "#8aa85a", leaf: "#2b5428", leafMid: "#3c7633", leafLight: "#5da24b", trunk: "#4a3a28", path: "#a88c5d", pathEdge: "#7b653f", water: "#5b9bb8", waterLine: "#a7d6e8", bank: "#3b6f86", rock: "#9b9b94", rockDark: "#5f5f5a", rockLight: "#c3c3bb", grid: "rgba(0,0,0,0.16)" },
  pantano: { ground: "#566038", patch: "#475030", clearing: "#7a8350", leaf: "#34442a", leafMid: "#4b6034", leafLight: "#6d8247", trunk: "#44382a", path: "#6e5d3e", pathEdge: "#4d4029", water: "#4f6f58", waterLine: "#98b998", bank: "#33503d", rock: "#837f72", rockDark: "#54514a", rockLight: "#aaa697", grid: "rgba(0,0,0,0.2)" },
  deserto: { ground: "#d8b676", patch: "#caa65f", clearing: "#ecd29a", leaf: "#3f6b32", leafMid: "#58863f", leafLight: "#7cac55", trunk: "#6b5232", path: "#b9965a", pathEdge: "#8f6f3d", water: "#4f9fb0", waterLine: "#a5dbe3", bank: "#33778a", rock: "#a58259", rockDark: "#6d5435", rockLight: "#cca97d", grid: "rgba(80,50,10,0.18)" },
  neve: { ground: "#e3ebf0", patch: "#cfdce5", clearing: "#f8fbfc", leaf: "#264638", leafMid: "#386250", leafLight: "#52806a", trunk: "#4d4033", path: "#c4cfd6", pathEdge: "#9aa9b3", water: "#bfe0ee", waterLine: "#ffffff", bank: "#7fb2c9", rock: "#8e9aa3", rockDark: "#56626b", rockLight: "#bcc8d0", grid: "rgba(40,70,100,0.2)" },
  campina: { ground: "#8cb257", patch: "#7ea64c", clearing: "#a8cf72", leaf: "#3a7032", leafMid: "#4f8f43", leafLight: "#74b25f", trunk: "#5a4631", path: "#c2a46d", pathEdge: "#977d4b", water: "#6aaed0", waterLine: "#b9e1f1", bank: "#3f84a8", rock: "#a3a39b", rockDark: "#66665f", rockLight: "#cbcbc3", grid: "rgba(0,0,0,0.16)" },
};

type Kind = "tree" | "pine" | "dead" | "cactus" | "palm" | "rock" | "bush" | "reed" | "log" | "tuft" | "flower" | "hay"
  | "tent" | "fire" | "bedroll" | "crate" | "wall" | "column" | "rubble" | "wagon" | "drift" | "dune";
/** Elemento: centro (x, y) em células, tamanho r, ângulo a e semente s dos detalhes aleatórios. */
interface Item { k: Kind; x: number; y: number; r: number; a: number; s: number }
interface Blob { x: number; y: number; rx: number; ry: number; s: number }
interface Ribbon { pts: Pt[]; w: number }
interface Poi { x: number; y: number; name: string; text: string }

interface Wild {
  cols: number; rows: number; biome: Biome; title: string; hook: string;
  patches: Blob[]; clearings: Blob[]; pools: Blob[]; river?: Ribbon; road?: Ribbon;
  bridges: { x: number; y: number; a: number; len: number; w: number }[];
  items: Item[]; pois: Poi[];
}

const dist2 = (p: Pt, line: Pt[]): number => {
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) best = Math.min(best, distToSeg(p, line[i], line[i + 1]));
  return best;
};

/** Caminho sinuoso por pontos de controle (deslocado pelo ruído) e suavizado. */
function winding(noise: Noise, ctrl: Pt[], amp: number, k: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i + 1 < ctrl.length; i++) {
    const a = ctrl[i];
    const b = ctrl[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(len / 2.5));
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const off = amp * noise.get(x * 0.09 + k, y * 0.09 + k);
      pts.push([x + nx * off, y + ny * off]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  return chaikin(pts, 2, false);
}

const NAMES: Record<Exclude<Biome, "floresta">, (r: Rng) => string> = {
  pantano: (r) => r.pick([`Brejo de ${properName(r)}`, "Pântano dos Sussurros", "Charco Negro", `Lamaçal de ${properName(r)}`]),
  deserto: (r) => r.pick([`Dunas de ${properName(r)}`, "Mar de Areia", "Ermo Escaldante", `Oásis de ${properName(r)}`]),
  neve: (r) => r.pick([`Passo de ${properName(r)}`, "Ermo Gelado", "Planície Branca", `Geleira de ${properName(r)}`]),
  campina: (r) => r.pick([`Campos de ${properName(r)}`, "Campina dos Ventos", "Prado Verde", `Várzea de ${properName(r)}`]),
};

const FEATURE: Record<Biome, string[]> = {
  floresta: ["Raízes grossas formam degraus naturais e a luz entra em feixes finos.", "Cogumelos em círculo e ar cheirando a terra molhada.", "Um tronco caído serve de barreira; folhas secas abafam os passos.", "Silêncio estranho: nem os pássaros cantam."],
  pantano: ["Lama até os joelhos; cada passo faz bolhas subirem.", "Névoa baixa esconde o chão firme do que é lodo.", "Mosquitos em nuvens e um cheiro doce de coisa podre.", "Troncos mortos emergem da água parada."],
  deserto: ["Vento quente levanta areia que arranha a pele.", "Pedras escuras guardam a única sombra do lugar.", "Ossos de animais grandes brancos de sol.", "Ondas de calor distorcem tudo à distância."],
  neve: ["Neve fofa até a canela; o frio dói no rosto.", "Gelo fino cobre pedras; os passos fazem estalos.", "Pegadas grandes demais para um homem seguem para dentro do bosque.", "Vento forte apaga tochas e acende arrepios."],
  campina: ["Capim alto balança com o vento e esconde quem se abaixa.", "Pedras soltas e um velho marco de estrada.", "Flores silvestres e abelhas; o lugar parece pacífico demais.", "Um poço seco ao longe e um espantalho torto."],
};
const FOES: Record<Biome, string[]> = {
  floresta: ["lobos famintos", "goblins escondidos nas árvores", "um urso-coruja", "bandidos cobrando pedágio", "aranhas gigantes"],
  pantano: ["crocodilos", "trolls do pântano", "fogos-fátuos atraindo viajantes", "homens-lagarto", "um hidra jovem"],
  deserto: ["escorpiões gigantes", "nômades hostis", "múmias adormecidas", "um verme da areia", "bandoleiros a camelo"],
  neve: ["lobos-do-gelo", "um yeti", "caçadores de peles desconfiados", "mortos-vivos congelados", "uma bruxa do inverno"],
  campina: ["bandidos de estrada", "javalis furiosos", "um bando de orcs saqueadores", "mercenários perdidos", "uma quimera"],
};
const HOOKS: Record<Biome, string[]> = {
  floresta: ["Caçadores sumiram perto da clareira e deixaram só as armadilhas.", "Uma trilha nova corta a mata onde antes não havia caminho."],
  pantano: ["Um barqueiro jura ter visto luzes se movendo sob a água.", "A cheia revelou ruínas antigas no fundo do brejo."],
  deserto: ["Uma caravana não chegou ao oásis e o guia voltou sozinho.", "A tempestade de areia descobriu pedras com inscrições."],
  neve: ["A trilha dos mensageiros foi coberta e ninguém passa há dias.", "Uma fogueira acesa no meio do nada, sem ninguém ao redor."],
  campina: ["O fazendeiro diz que algo tem levado o gado à noite.", "Uma carroça abandonada ainda tem a carga dentro."],
};

/**
 * Segmentos que bloqueiam a vista (iluminação dinâmica): tronco e copa grossa das árvores, pedras grandes, colunas,
 * paredes das ruínas, tendas e carroça. Arbustos, caniços, troncos caídos e a água não bloqueiam.
 * Cada árvore é um losango pequeno (poucos segmentos mantêm o cálculo da visão leve); sobra espaço para ver entre os troncos.
 */
export function blockers(items: Item[]): number[] {
  const out: number[] = [];
  /** Retângulo hw × hh (meia-largura e meia-altura) girado em `a`. */
  const box = (x: number, y: number, hw: number, hh: number, a: number) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = ([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]] as Pt[]).map(([u, v]) => [x + u * c - v * s, y + u * s + v * c] as Pt);
    for (let i = 0; i < 4; i++) out.push(p[i][0], p[i][1], p[(i + 1) % 4][0], p[(i + 1) % 4][1]);
  };
  for (const it of items) {
    switch (it.k) {
      case "tree": box(it.x, it.y, it.r * 0.4, it.r * 0.4, it.a); break;
      case "pine": box(it.x, it.y, it.r * 0.32, it.r * 0.32, it.a); break;
      case "palm": case "cactus": box(it.x, it.y, 0.2, 0.2, it.a); break;
      case "rock": if (it.r >= 0.7) box(it.x, it.y, it.r * 0.75, it.r * 0.75, it.a); break;
      case "column": box(it.x, it.y, it.r, it.r, 0); break;
      case "wall": box(it.x, it.y, it.r, 0.32, it.a); break;
      case "tent": box(it.x, it.y, it.r * 0.75, it.r, it.a); break;
      case "wagon": box(it.x, it.y, it.r * 0.55, it.r, it.a); break;
      case "hay": box(it.x, it.y, it.r * 0.8, it.r * 0.8, it.a); break;
    }
  }
  return out;
}

export function generateWild(o: WildOpts): Wild {
  const rng = new Rng(`${o.seed}:wild:${o.biome}:${o.size}`);
  const noise = new Noise(rng.fork("noise"));
  const [cols, rows] = { small: [36, 28], medium: [52, 38], large: [70, 50] }[o.size];
  const blob = (x: number, y: number, rx: number, ry: number): Blob => ({ x, y, rx, ry, s: rng.int(1, 1e6) });

  // ─── Clareiras: a principal no meio, as outras para acampamento e ruínas ───────────────────────────
  const main = blob(cols / 2 + rng.float(-3, 3), rows / 2 + rng.float(-2, 2), cols * 0.12 + rng.float(0, 2), rows * 0.15 + rng.float(0, 1.5));
  const clearings: Blob[] = [main];
  const spots: Pt[] = rng.shuffle([[cols * 0.2, rows * 0.7], [cols * 0.8, rows * 0.7], [cols * 0.2, rows * 0.45], [cols * 0.82, rows * 0.45]] as Pt[]);
  const takeSpot = (r: number): Blob => {
    const [x, y] = spots.pop() ?? [cols * 0.2, rows * 0.6];
    const c = blob(x + rng.float(-2, 2), y + rng.float(-1.5, 1.5), r, r * 0.85);
    clearings.push(c);
    return c;
  };
  const campC = o.camp ? takeSpot(4.2) : null;
  const ruinC = o.ruins ? takeSpot(5.4) : null;
  const rockC = takeSpot(3.2); // pedras e uma árvore velha: abrigo

  // ─── Trilha e água ────────────────────────────────────────────────────────────────────────────────
  let road: Ribbon | undefined;
  if (o.road) {
    const xs = main.x + rng.float(-9, 9);
    const xe = main.x + rng.float(-11, 11);
    road = { pts: winding(noise, [[xs, rows + 3], [main.x, main.y], [xe, -3]], 3.2, 7), w: rng.float(2.2, 2.8) };
  }
  let river: Ribbon | undefined;
  const pools: Blob[] = [];
  if (o.water && o.biome !== "deserto") {
    const ry = rows * rng.pick([0.15, 0.85]);
    river = { pts: winding(noise, [[-3, ry + rng.float(-1.5, 1.5)], [cols / 2, ry + rng.float(-2, 2)], [cols + 3, ry + rng.float(-1.5, 1.5)]], 2, 21), w: rng.float(3, 4.4) };
  }
  if (o.water && o.biome === "deserto") pools.push(blob(cols * rng.float(0.15, 0.85), rows * rng.pick([0.14, 0.86]), 5, 3.4)); // oásis
  if (o.biome === "pantano") {
    for (let i = 0; i < 8; i++) {
      const p = blob(rng.float(3, cols - 3), rng.float(3, rows - 3), rng.float(2, 5), rng.float(1.5, 3.6));
      const near = clearings.some((c) => Math.hypot((p.x - c.x) / (c.rx + p.rx), (p.y - c.y) / (c.ry + p.ry)) < 1);
      if (!near && (!road || dist2([p.x, p.y], road.pts) > road.w / 2 + p.rx + 0.5)) pools.push(p);
    }
  }

  // ─── Pontes onde a trilha cruza o rio ──────────────────────────────────────────────────────────────
  const bridges: Wild["bridges"] = [];
  if (road && river) {
    const wet = road.pts.filter((p) => dist2(p, river!.pts) < river!.w / 2 + 0.3);
    if (wet.length) {
      const mx = wet.reduce((s, p) => s + p[0], 0) / wet.length;
      const my = wet.reduce((s, p) => s + p[1], 0) / wet.length;
      const i = road.pts.reduce((b, p, k) => (Math.hypot(p[0] - mx, p[1] - my) < Math.hypot(road!.pts[b][0] - mx, road!.pts[b][1] - my) ? k : b), 0);
      const a = road.pts[Math.max(0, i - 1)];
      const b = road.pts[Math.min(road.pts.length - 1, i + 1)];
      bridges.push({ x: mx, y: my, a: Math.atan2(b[1] - a[1], b[0] - a[0]), len: river.w + 2.4, w: road.w + 0.8 });
    }
  }

  // ─── Vegetação e detalhes ─────────────────────────────────────────────────────────────────────────
  const items: Item[] = [];
  const add = (k: Kind, x: number, y: number, r: number) => items.push({ k, x, y, r, a: rng.float(0, Math.PI * 2), s: rng.int(1, 1e6) });
  const inClear = (x: number, y: number, k = 1) => clearings.some((c) => ((x - c.x) / c.rx) ** 2 + ((y - c.y) / c.ry) ** 2 < k * k);
  const onWater = (x: number, y: number, m = 0) =>
    (!!river && dist2([x, y], river.pts) < river.w / 2 + m) || pools.some((p) => ((x - p.x) / (p.rx + m)) ** 2 + ((y - p.y) / (p.ry + m)) ** 2 < 1);
  const onRoad = (x: number, y: number, m = 0) => !!road && dist2([x, y], road.pts) < road.w / 2 + m;
  const open = (x: number, y: number, m = 0.6) => !inClear(x, y, 1 + m / 6) && !onWater(x, y, m) && !onRoad(x, y, m);

  const veg: Record<Biome, { step: number; p: number; kinds: [Kind, number][] }> = {
    floresta: { step: 1.8, p: 0.62, kinds: [["tree", 7], ["pine", 3]] },
    pantano: { step: 2.8, p: 0.5, kinds: [["tree", 5], ["dead", 4]] },
    deserto: { step: 6, p: 0.45, kinds: [["cactus", 1]] },
    neve: { step: 2.3, p: 0.55, kinds: [["pine", 1]] },
    campina: { step: 5.5, p: 0.4, kinds: [["tree", 1]] },
  };
  const V = veg[o.biome];
  for (let gy = 0; gy < rows / V.step; gy++) {
    for (let gx = 0; gx < cols / V.step; gx++) {
      const x = (gx + 0.5 + rng.float(-0.4, 0.4)) * V.step;
      const y = (gy + 0.5 + rng.float(-0.4, 0.4)) * V.step;
      const dens = noise.fbm(x * 0.07 + 3, y * 0.07 + 3, 3);
      if (!open(x, y, 1) || !rng.chance(Math.min(0.95, V.p + dens * 0.8))) continue;
      add(rng.weighted(V.kinds), x, y, o.biome === "deserto" ? rng.float(0.7, 1) : rng.float(0.85, 1.45));
    }
  }
  // arbustos, tufos, flores, pedras
  const flat = new Set<Kind>(["tuft", "flower", "dune", "drift"]); // só estes podem cair dentro das clareiras
  const scatter = (k: Kind, n: number, rMin: number, rMax: number, m = 0.4) => {
    for (let i = 0, got = 0; i < n * 8 && got < n; i++) {
      const x = rng.float(0.5, cols - 0.5);
      const y = rng.float(0.5, rows - 0.5);
      if (onWater(x, y, m) || onRoad(x, y, 0.2) || (!flat.has(k) && inClear(x, y, 0.95))) continue;
      add(k, x, y, rng.float(rMin, rMax));
      got++;
    }
  };
  const A = cols * rows;
  scatter("bush", Math.round(A / (o.biome === "deserto" ? 140 : 45)), 0.35, 0.6);
  scatter("tuft", Math.round(A / 14), 0.25, 0.45);
  scatter("rock", Math.round(A / (o.biome === "deserto" ? 60 : 110)), 0.3, 1.1);
  if (o.biome === "floresta" || o.biome === "campina") scatter("flower", Math.round(A / 10), 0.1, 0.16);
  if (o.biome === "floresta" || o.biome === "pantano") scatter("log", 4, 0.8, 1.4);
  if (o.biome === "campina") scatter("hay", 3, 0.6, 0.85);
  if (o.biome === "deserto") scatter("dune", Math.round(A / 55), 2.2, 4.2, 0);
  if (o.biome === "neve") scatter("drift", Math.round(A / 40), 1, 2.2, 0.3);
  if (o.biome === "pantano" && (river || pools.length)) {
    for (const p of pools) for (let i = 0; i < 6; i++) add("reed", p.x + Math.cos(i * 1.05) * (p.rx + 0.3), p.y + Math.sin(i * 1.05) * (p.ry + 0.3), rng.float(0.35, 0.55));
  }
  if (o.biome === "deserto") for (const p of pools) for (let i = 0; i < 6; i++) add("palm", p.x + Math.cos(i * 1.05 + 0.4) * (p.rx + 0.9), p.y + Math.sin(i * 1.05 + 0.4) * (p.ry + 0.9), rng.float(1, 1.4));

  // ─── Pontos de interesse ───────────────────────────────────────────────────────────────────────────
  const pois: Poi[] = [];
  const deck = rng.fork("poi");
  pois.push({ x: main.x, y: main.y, name: "Clareira", text: `${deck.pick(FEATURE[o.biome])} Bom lugar para um combate: espaço aberto e cobertura nas bordas.` });
  if (campC) {
    add("fire", campC.x, campC.y, 0.55);
    for (let i = 0; i < 4; i++) add("log", campC.x + Math.cos(i * 1.57 + 0.5) * 1.5, campC.y + Math.sin(i * 1.57 + 0.5) * 1.5, 0.55);
    for (let i = 0; i < rng.int(2, 3); i++) add("tent", campC.x + Math.cos(i * 2.1 + 3.4) * 2.7, campC.y + Math.sin(i * 2.1 + 3.4) * 2.2, rng.float(1, 1.25));
    for (let i = 0; i < 3; i++) add("bedroll", campC.x + rng.float(-1.3, 1.3), campC.y + rng.float(1.2, 2.2), 0.6);
    add("crate", campC.x + 2.2, campC.y + 1.2, 0.35);
    add("crate", campC.x + 2.6, campC.y + 1.7, 0.3);
    pois.push({ x: campC.x, y: campC.y, name: "Acampamento", text: `Fogueira ainda morna e ${rng.int(2, 3)} tendas. ${rng.chance(0.5) ? "Ninguém à vista, mas as mochilas estão aqui." : `Dono do lugar: ${deck.pick(FOES[o.biome])}.`}` });
  }
  if (ruinC) {
    const hw = 3.4;
    const hh = 2.6;
    const side = (x0: number, y0: number, x1: number, y1: number) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(2, Math.round(len / 1.7));
      for (let i = 0; i < n; i++) {
        if (rng.chance(0.38)) continue; // trecho caído
        const t = (i + 0.5) / n;
        const it: Item = { k: "wall", x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, r: len / n / 2, a: Math.atan2(y1 - y0, x1 - x0), s: rng.int(1, 1e6) };
        items.push(it);
      }
    };
    side(ruinC.x - hw, ruinC.y - hh, ruinC.x + hw, ruinC.y - hh);
    side(ruinC.x + hw, ruinC.y - hh, ruinC.x + hw, ruinC.y + hh);
    side(ruinC.x + hw, ruinC.y + hh, ruinC.x - hw, ruinC.y + hh);
    side(ruinC.x - hw, ruinC.y + hh, ruinC.x - hw, ruinC.y - hh);
    for (const [dx, dy] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) if (rng.chance(0.75)) add("column", ruinC.x + dx, ruinC.y + dy, 0.4);
    for (let i = 0; i < 5; i++) add("rubble", ruinC.x + rng.float(-hw, hw), ruinC.y + rng.float(-hh, hh), 0.5);
    pois.push({ x: ruinC.x, y: ruinC.y, name: "Ruínas", text: `Paredes caídas de uma construção antiga. ${rng.pick(["Um alçapão de pedra está meio coberto de mato.", "Símbolos gastos nas colunas; algo foi arrancado do centro.", "Servem de esconderijo: pegadas frescas entram e não saem."])}` });
  }
  add("rock", rockC.x, rockC.y, 1.15);
  add("rock", rockC.x + 1.3, rockC.y + 0.5, 0.8);
  add(o.biome === "deserto" ? "palm" : o.biome === "neve" ? "pine" : "tree", rockC.x - 1, rockC.y - 0.6, 1.7);
  pois.push({ x: rockC.x, y: rockC.y, name: "Pedras e árvore velha", text: `Bom ponto de emboscada ou descanso curto. ${rng.chance(0.5) ? `Vigiado por ${deck.pick(FOES[o.biome])}.` : "Um mapa rabiscado foi escondido sob uma pedra."}` });
  if (road && rng.chance(0.4)) {
    const p = road.pts[Math.round(road.pts.length * 0.72)];
    items.push({ k: "wagon", x: p[0], y: p[1], r: 1.5, a: rng.float(-0.4, 0.4) + Math.PI / 2, s: rng.int(1, 1e6) });
    for (let i = 0; i < 4; i++) add("crate", p[0] + rng.float(-2.5, 2.5), p[1] + rng.float(-1.5, 1.5), 0.32);
    pois.push({ x: p[0], y: p[1], name: "Carroça tombada", text: `Rodas quebradas e carga espalhada. ${rng.pick(["Emboscada recente: nenhum corpo à vista.", "Marcas de arrasto levam para a mata.", "O cavalo sumiu; as correias foram cortadas, não rompidas."])}` });
  }
  if (bridges.length) pois.push({ x: bridges[0].x, y: bridges[0].y, name: "Ponte", text: "Passagem estreita sobre a água. Quem segura a ponte segura o caminho." });
  if (river) pois.push({ x: cols / 2, y: river.pts[Math.floor(river.pts.length / 2)][1], name: "Rio", text: "Correnteza moderada; a travessia a nado exige teste de Atletismo." });
  if (pools.length) pois.push({ x: pools[0].x, y: pools[0].y, name: o.biome === "deserto" ? "Oásis" : "Poça funda", text: o.biome === "deserto" ? "Água limpa e palmeiras: tudo que passa pelo deserto acaba aqui." : "Água parada e escura; algo se mexe sob a superfície." });

  const title = o.name || (o.biome === "floresta" ? forestName(rng) : NAMES[o.biome](rng));
  return {
    cols, rows, biome: o.biome, title, hook: rng.pick(HOOKS[o.biome]),
    patches: Array.from({ length: Math.round(A / 90) }, () => blob(rng.float(0, cols), rng.float(0, rows), rng.float(3, 8), rng.float(2, 6))),
    clearings, pools, river, road, bridges, items, pois,
  };
}

// ─── Desenho ─────────────────────────────────────────────────────────────────────────────────────────

function blobPath(ctx: CanvasRenderingContext2D, b: Blob, c: number, grow = 1) {
  const r = new Rng(b.s);
  const p1 = r.float(0, 6.28);
  const p2 = r.float(0, 6.28);
  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const t = (i / 36) * Math.PI * 2;
    const k = (1 + 0.09 * Math.sin(3 * t + p1) + 0.05 * Math.sin(5 * t + p2)) * grow;
    const x = (b.x + Math.cos(t) * b.rx * k) * c;
    const y = (b.y + Math.sin(t) * b.ry * k) * c;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

/** Faixa de largura `w` ao longo de uma linha (para rio e trilha). */
function ribbonPath(ctx: CanvasRenderingContext2D, pts: Pt[], w: number, c: number, wobble = 0, seed = 1) {
  const n = new Noise(new Rng(seed));
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const hw = (w / 2) * (1 + wobble * n.get(i * 0.45, 0.5));
    L.push([(p[0] + nx * hw) * c, (p[1] + ny * hw) * c]);
    R.push([(p[0] - nx * hw) * c, (p[1] - ny * hw) * c]);
  });
  ctx.beginPath();
  L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  R.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
}

const TENTS = ["#b5523b", "#c9a24a", "#6b8fa3", "#8a8a6a"];
const FLOWERS = ["#f2e46d", "#f4f4f4", "#e58fb0", "#b79cf0"];

function drawItem(ctx: CanvasRenderingContext2D, it: Item, c: number, P: Pal, biome: Biome) {
  const x = it.x * c;
  const y = it.y * c;
  const r = it.r * c;
  const R = new Rng(it.s);
  const snow = biome === "neve";
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const circle = (cx: number, cy: number, rad: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  };
  const shadow = (rad: number) => {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(rad * 0.22, rad * 0.3, rad, rad * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  switch (it.k) {
    case "tree": {
      shadow(r);
      ctx.fillStyle = P.leaf;
      circle(0, 0, r);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = R.float(0, 6.28);
        const d = r * R.float(0.35, 0.55);
        ctx.fillStyle = i % 2 ? P.leafMid : P.leaf;
        circle(Math.cos(a) * d, Math.sin(a) * d, r * R.float(0.45, 0.6));
        ctx.fill();
      }
      ctx.fillStyle = P.leafLight;
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 3; i++) {
        circle(-r * R.float(0.15, 0.4), -r * R.float(0.15, 0.4), r * R.float(0.2, 0.3));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = P.leaf;
      ctx.lineWidth = Math.max(1, c * 0.05);
      circle(0, 0, r);
      ctx.stroke();
      break;
    }
    case "pine": {
      shadow(r);
      const star = (rad: number, fill: string) => {
        ctx.beginPath();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2 + it.a;
          const rr = i % 2 ? rad * 0.55 : rad;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      star(r, P.leaf);
      star(r * 0.72, P.leafMid);
      star(r * 0.42, snow ? "#f4f8fa" : P.leafLight);
      if (snow) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        for (let i = 0; i < 4; i++) {
          circle(-r * R.float(0.1, 0.5), -r * R.float(0.1, 0.5), r * R.float(0.18, 0.28));
          ctx.fill();
        }
      }
      break;
    }
    case "dead": {
      ctx.strokeStyle = P.trunk;
      ctx.lineWidth = Math.max(1.5, c * 0.1);
      const branch = (bx: number, by: number, a: number, len: number, depth: number) => {
        const ex = bx + Math.cos(a) * len;
        const ey = by + Math.sin(a) * len;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (depth > 0) {
          branch(ex, ey, a + R.float(0.3, 0.7), len * 0.6, depth - 1);
          branch(ex, ey, a - R.float(0.3, 0.7), len * 0.6, depth - 1);
        }
      };
      for (let i = 0; i < 5; i++) branch(0, 0, (i / 5) * 6.28 + it.a, r * 0.55, 1);
      ctx.fillStyle = P.trunk;
      circle(0, 0, c * 0.14);
      ctx.fill();
      break;
    }
    case "cactus": {
      shadow(r * 0.6);
      ctx.strokeStyle = P.leaf;
      ctx.fillStyle = P.leafMid;
      ctx.lineWidth = Math.max(1, c * 0.05);
      for (let i = 0; i < 3; i++) {
        const a = it.a + i * 2.1;
        ctx.beginPath();
        ctx.roundRect(Math.cos(a) * r * 0.45 - c * 0.12, Math.sin(a) * r * 0.45 - c * 0.12, c * 0.24, c * 0.24, c * 0.1);
        ctx.fill();
        ctx.stroke();
      }
      circle(0, 0, r * 0.38);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = P.leafLight;
      circle(-r * 0.1, -r * 0.1, r * 0.12);
      ctx.fill();
      break;
    }
    case "palm": {
      shadow(r);
      for (let i = 0; i < 9; i++) {
        const a = it.a + (i / 9) * 6.28;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = i % 2 ? P.leafMid : P.leaf;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.55, -r * 0.28, r, 0);
        ctx.quadraticCurveTo(r * 0.55, r * 0.28, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = P.trunk;
      circle(0, 0, r * 0.14);
      ctx.fill();
      break;
    }
    case "bush": {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      circle(r * 0.2, r * 0.25, r);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = snow ? (i % 2 ? "#eef4f7" : P.leafMid) : i % 2 ? P.leafMid : P.leafLight;
        circle(R.float(-0.4, 0.4) * r, R.float(-0.4, 0.4) * r, r * R.float(0.55, 0.8));
        ctx.fill();
      }
      break;
    }
    case "rock": {
      shadow(r);
      const pts: Pt[] = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * 6.28 + it.a;
        const rr = r * R.float(0.78, 1.1);
        return [Math.cos(a) * rr, Math.sin(a) * rr];
      });
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.fillStyle = P.rock;
      ctx.fill();
      ctx.strokeStyle = P.rockDark;
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.stroke();
      ctx.beginPath();
      pts.slice(0, 5).forEach(([px, py], i) => (i ? ctx.lineTo(px * 0.55 - r * 0.12, py * 0.55 - r * 0.12) : ctx.moveTo(px * 0.55 - r * 0.12, py * 0.55 - r * 0.12)));
      ctx.closePath();
      ctx.fillStyle = P.rockLight;
      ctx.globalAlpha = 0.6;
      ctx.fill();
      break;
    }
    case "reed": {
      ctx.strokeStyle = "#7c8d48";
      ctx.lineWidth = Math.max(1, c * 0.05);
      for (let i = 0; i < 7; i++) {
        const a = R.float(0, 6.28);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2);
        ctx.stroke();
      }
      ctx.fillStyle = "#6b4f30";
      circle(0, 0, c * 0.07);
      ctx.fill();
      break;
    }
    case "log": {
      ctx.rotate(it.a);
      ctx.fillStyle = "#7a5a38";
      ctx.strokeStyle = "#4a3520";
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.beginPath();
      ctx.roundRect(-r, -c * 0.2, r * 2, c * 0.4, c * 0.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a07c52";
      circle(r, 0, c * 0.14);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case "tuft": {
      ctx.strokeStyle = biome === "deserto" ? "#a58a4f" : snow ? "#a9bdc6" : P.leaf;
      ctx.lineWidth = Math.max(1, c * 0.04);
      for (let i = 0; i < 3; i++) {
        const a = -1.57 + R.float(-0.6, 0.6);
        ctx.beginPath();
        ctx.moveTo(R.float(-0.15, 0.15) * c, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      break;
    }
    case "flower":
      ctx.fillStyle = R.pick(FLOWERS);
      circle(0, 0, r);
      ctx.fill();
      break;
    case "hay": {
      shadow(r);
      ctx.fillStyle = "#d8b857";
      circle(0, 0, r);
      ctx.fill();
      ctx.strokeStyle = "#a88a35";
      ctx.lineWidth = Math.max(1, c * 0.04);
      for (let k = 1; k <= 3; k++) {
        circle(0, 0, (r * k) / 3.4);
        ctx.stroke();
      }
      break;
    }
    case "dune": {
      ctx.rotate(it.a * 0.2);
      ctx.strokeStyle = "rgba(120,80,20,0.28)";
      ctx.lineWidth = Math.max(1, c * 0.07);
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(0, -r * 0.55, r, 0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,245,210,0.45)";
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, c * 0.12);
      ctx.quadraticCurveTo(0, -r * 0.45, r * 0.8, c * 0.12);
      ctx.stroke();
      break;
    }
    case "drift": {
      ctx.rotate(it.a);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "tent": {
      ctx.rotate(it.a);
      const col = TENTS[it.s % TENTS.length];
      shadow(r);
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-r * 0.75, -r, r * 1.5, r * 2, c * 0.05);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(-r * 0.75, -r, r * 0.75, r * 2);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
      break;
    }
    case "fire": {
      ctx.fillStyle = P.rock;
      ctx.strokeStyle = P.rockDark;
      ctx.lineWidth = Math.max(1, c * 0.04);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.28;
        circle(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, c * 0.15);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = "#3a2a1c";
      ctx.lineWidth = Math.max(2, c * 0.1);
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.4);
      ctx.lineTo(r * 0.7, r * 0.4);
      ctx.moveTo(-r * 0.7, r * 0.4);
      ctx.lineTo(r * 0.7, -r * 0.4);
      ctx.stroke();
      ctx.fillStyle = "#f08a24";
      circle(0, 0, r * 0.45);
      ctx.fill();
      ctx.fillStyle = "#ffd75a";
      circle(0, 0, r * 0.22);
      ctx.fill();
      break;
    }
    case "bedroll": {
      ctx.rotate(it.a);
      ctx.fillStyle = "#7d6b4f";
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = Math.max(1, c * 0.04);
      ctx.beginPath();
      ctx.roundRect(-r * 0.4, -r, r * 0.8, r * 2, c * 0.12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e8dcc2";
      ctx.beginPath();
      ctx.roundRect(-r * 0.3, -r * 0.92, r * 0.6, r * 0.5, c * 0.08);
      ctx.fill();
      break;
    }
    case "crate": {
      ctx.rotate(it.a);
      ctx.fillStyle = "#a07c4c";
      ctx.strokeStyle = "#4a3520";
      ctx.lineWidth = Math.max(1, c * 0.04);
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, r);
      ctx.moveTo(r, -r);
      ctx.lineTo(-r, r);
      ctx.stroke();
      break;
    }
    case "wall": {
      ctx.rotate(it.a);
      shadow(r);
      ctx.fillStyle = P.rock;
      ctx.strokeStyle = P.rockDark;
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.fillRect(-r, -c * 0.32, r * 2, c * 0.64);
      ctx.strokeRect(-r, -c * 0.32, r * 2, c * 0.64);
      ctx.strokeStyle = P.rockLight;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -c * 0.32);
      ctx.lineTo(-r * 0.2, c * 0.32);
      ctx.stroke();
      break;
    }
    case "column": {
      shadow(r);
      ctx.fillStyle = P.rockLight;
      ctx.strokeStyle = P.rockDark;
      ctx.lineWidth = Math.max(1, c * 0.05);
      circle(0, 0, r);
      ctx.fill();
      ctx.stroke();
      circle(0, 0, r * 0.55);
      ctx.stroke();
      break;
    }
    case "rubble": {
      ctx.fillStyle = P.rockDark;
      for (let i = 0; i < 6; i++) {
        const rx = R.float(-0.6, 0.6) * r * 2;
        const ry = R.float(-0.6, 0.6) * r * 2;
        const rr = R.float(0.1, 0.22) * c;
        ctx.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * 6.28 + R.float(0, 0.6);
          ctx.lineTo(rx + Math.cos(a) * rr * R.float(0.7, 1.2), ry + Math.sin(a) * rr * R.float(0.7, 1.2));
        }
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "wagon": {
      ctx.rotate(it.a);
      shadow(r);
      ctx.fillStyle = "#6b4e2e";
      ctx.strokeStyle = "#35261a";
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.fillRect(-r * 0.55, -r, r * 1.1, r * 2);
      ctx.strokeRect(-r * 0.55, -r, r * 1.1, r * 2);
      ctx.fillStyle = "#d9d1b8";
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.1, r * 0.4, r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2a2018";
      for (const [wx, wy] of [[-0.68, -0.6], [0.68, -0.6], [-0.68, 0.6], [0.68, 0.6]]) ctx.fillRect(wx * r - c * 0.06, wy * r - c * 0.24, c * 0.12, c * 0.48);
      break;
    }
  }
  ctx.restore();
}

const TALL = new Set<Kind>(["tree", "pine", "dead", "cactus", "palm", "bush"]);

export function renderWild(w: Wild, cell: number, gm: boolean, e?: MapEdits): HTMLCanvasElement {
  const P = PAL[w.biome];
  const c = cell;
  const cv = document.createElement("canvas");
  cv.width = w.cols * c;
  cv.height = w.rows * c;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, 0, cv.width, cv.height);

  ctx.fillStyle = P.patch;
  ctx.globalAlpha = 0.35;
  for (const b of w.patches) {
    blobPath(ctx, b, c);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // clareiras: piso mais claro com borda suave
  for (const b of w.clearings) {
    ctx.fillStyle = P.clearing;
    ctx.globalAlpha = 0.45;
    blobPath(ctx, b, c, 1.12);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    blobPath(ctx, b, c);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // água: rio e poças com margem escura e marolas
  const waterShape = (draw: () => void, seed: number) => {
    ctx.save();
    ctx.lineJoin = "round";
    draw();
    ctx.strokeStyle = P.bank;
    ctx.lineWidth = c * 0.5;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.water;
    ctx.fill();
    ctx.strokeStyle = P.bank;
    ctx.lineWidth = c * 0.12;
    ctx.stroke();
    ctx.clip();
    const r = new Rng(seed);
    ctx.strokeStyle = P.waterLine;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = Math.max(1, c * 0.06);
    for (let i = 0; i < (w.cols * w.rows) / 12; i++) {
      const x = r.float(0, w.cols) * c;
      const y = r.float(0, w.rows) * c;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + c * 0.4, y - c * 0.18, x + c * 0.9, y);
      ctx.stroke();
    }
    ctx.restore();
  };
  if (w.river) waterShape(() => ribbonPath(ctx, w.river!.pts, w.river!.w, c, 0.18, 77), 11);
  for (const p of w.pools) waterShape(() => blobPath(ctx, p, c), p.s);

  // trilha: terra batida com bordas e sulcos
  if (w.road) {
    ribbonPath(ctx, w.road.pts, w.road.w, c, 0.12, 91);
    ctx.fillStyle = P.path;
    ctx.fill();
    ctx.strokeStyle = P.pathEdge;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = c * 0.12;
    ctx.stroke();
    ctx.globalAlpha = 0.3;
    ctx.setLineDash([c * 0.6, c * 0.5]);
    ctx.lineWidth = c * 0.1;
    for (const off of [-0.25, 0.25]) {
      ctx.beginPath();
      w.road.pts.forEach((p, i) => {
        const a = w.road!.pts[Math.max(0, i - 1)];
        const b = w.road!.pts[Math.min(w.road!.pts.length - 1, i + 1)];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const x = (p[0] - ((b[1] - a[1]) / len) * w.road!.w * off) * c;
        const y = (p[1] + ((b[0] - a[0]) / len) * w.road!.w * off) * c;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  for (const b of w.bridges) {
    ctx.save();
    ctx.translate(b.x * c, b.y * c);
    ctx.rotate(b.a);
    ctx.fillStyle = "#8a6a3f";
    ctx.strokeStyle = "#3d2b17";
    ctx.lineWidth = Math.max(1, c * 0.05);
    ctx.fillRect(-(b.len * c) / 2, -(b.w * c) / 2, b.len * c, b.w * c);
    ctx.beginPath();
    for (let x = -b.len / 2 + 0.4; x < b.len / 2; x += 0.4) {
      ctx.moveTo(x * c, -(b.w * c) / 2);
      ctx.lineTo(x * c, (b.w * c) / 2);
    }
    ctx.stroke();
    ctx.lineWidth = c * 0.12;
    ctx.beginPath();
    ctx.moveTo(-(b.len * c) / 2, -(b.w * c) / 2);
    ctx.lineTo((b.len * c) / 2, -(b.w * c) / 2);
    ctx.moveTo(-(b.len * c) / 2, (b.w * c) / 2);
    ctx.lineTo((b.len * c) / 2, (b.w * c) / 2);
    ctx.stroke();
    ctx.restore();
  }

  // terreno pintado à mão (editor): por baixo dos objetos
  drawPaint(ctx, e, c, paintLook(w.biome));

  if (gm) {
    // grade só na prévia: na mesa quem desenha a grade é a página
    ctx.strokeStyle = P.grid;
    ctx.lineWidth = Math.max(1, c * 0.02);
    ctx.beginPath();
    for (let x = 0; x <= w.cols; x++) { ctx.moveTo(x * c, 0); ctx.lineTo(x * c, w.rows * c); }
    for (let y = 0; y <= w.rows; y++) { ctx.moveTo(0, y * c); ctx.lineTo(w.cols * c, y * c); }
    ctx.stroke();
  }

  const low = w.items.filter((i) => !TALL.has(i.k));
  const high = w.items.filter((i) => TALL.has(i.k)).sort((a, b) => a.y - b.y);
  for (const it of [...low, ...high]) drawItem(ctx, it, c, P, w.biome);

  if (gm) {
    ctx.font = `700 ${c * 0.8}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    w.pois.forEach((p, i) => {
      ctx.lineWidth = c * 0.18;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(String(i + 1), p.x * c, p.y * c);
      ctx.fillStyle = "#ffe08a";
      ctx.fillText(String(i + 1), p.x * c, p.y * c);
    });
  }
  return cv;
}

/** Cores do pincel do editor neste terreno. */
const paintLook = (b: Biome) => {
  const P = PAL[b];
  return { chao: P.ground, grama: P.clearing, terra: P.path, areia: "#d9bf87", neve: "#eef3f6", agua: P.water, rocha: P.rockDark };
};

/** O que o editor pode pôr no mapa (raio inicial em células). */
const PALETTE: { k: Kind; label: string; r: number }[] = [
  { k: "tree", label: "Árvore", r: 1.2 }, { k: "pine", label: "Pinheiro", r: 1.1 }, { k: "dead", label: "Árvore seca", r: 1.1 },
  { k: "palm", label: "Palmeira", r: 1.2 }, { k: "cactus", label: "Cacto", r: 0.85 }, { k: "bush", label: "Arbusto", r: 0.5 },
  { k: "rock", label: "Pedra", r: 0.9 }, { k: "log", label: "Tronco caído", r: 1 }, { k: "reed", label: "Caniço", r: 0.45 },
  { k: "hay", label: "Feno", r: 0.7 }, { k: "tent", label: "Tenda", r: 1.1 }, { k: "fire", label: "Fogueira", r: 0.55 },
  { k: "bedroll", label: "Saco de dormir", r: 0.6 }, { k: "crate", label: "Caixa", r: 0.35 }, { k: "wall", label: "Muro (ruína)", r: 0.9 },
  { k: "column", label: "Coluna", r: 0.4 }, { k: "rubble", label: "Escombros", r: 0.5 }, { k: "wagon", label: "Carroça", r: 1.5 },
];
/** Detalhe rasteiro: não dá para clicar (são centenas) e some debaixo do terreno pintado. */
const FLAT = new Set<Kind>(["tuft", "flower", "dune", "drift"]);

export function makeWild(o: WildOpts): Maker {
  const w = generateWild(o);
  return (e) => builtWild(w, e);
}

export function buildWild(o: WildOpts): Built {
  return makeWild(o)();
}

function builtWild(w0: Wild, e?: MapEdits): Built {
  const items = editedList(w0.items, "i", e, (it) => ({ k: it.k, x: it.x, y: it.y, r: it.r, a: it.a }));
  const pois = editedList(w0.pois, "p", e, (p) => ({ k: "poi", x: p.x, y: p.y, r: 0.7, a: 0, name: p.name }));
  const extra = addedOf(e, PALETTE.map((p) => p.k));
  const painted = new Set(paintedCells(e).map((p) => `${p.x},${p.y}`));
  const w: Wild = !e ? w0 : {
    ...w0,
    title: e.title?.trim() || w0.title,
    items: [
      ...items
        .filter(({ src }) => !(FLAT.has(src.k) && painted.has(`${Math.floor(src.x)},${Math.floor(src.y)}`)))
        .map(({ o: ob, src }) => (ob.x === src.x && ob.y === src.y && ob.r === src.r && ob.a === src.a ? src : { ...src, x: ob.x, y: ob.y, r: ob.r, a: ob.a })),
      ...extra.map((a) => ({ k: a.k as Kind, x: a.x, y: a.y, r: a.r, a: a.a, s: seedOf(a.id) })),
    ],
    pois: pois.map(({ o: ob, src }) => ({ ...src, x: ob.x, y: ob.y, name: ob.name || src.name })),
  };
  const notes = [w.title, "", w.hook, "", ...w.pois.map((p, i) => `${i + 1}. ${p.name}. ${p.text}`)].join("\n");
  const built: Built = {
    title: w.title,
    notes,
    cols: w.cols,
    rows: w.rows,
    grid: true,
    walls: blockers(w.items),
    bg: PAL[w.biome].ground,
    scale: { value: 1.5, unit: "m" },
    render: (cell, gm) => renderWild(w, cell, gm, e),
    gmLabels: w.pois.map((p, i) => ({ x: p.x, y: p.y, text: String(i + 1), color: "#ffd24a" })),
  };
  return finish(built, e, {
    objects: [...items.filter(({ src }) => !FLAT.has(src.k)).map(({ o: ob }) => ob), ...pois.map(({ o: ob }) => ob), ...extra],
    palette: PALETTE,
    materials: ["grama", "terra", "areia", "neve", "agua", "rocha", "chao"],
    rotate: true,
  }, { fill: "#fff6dc", halo: "rgba(0,0,0,0.75)" });
}
