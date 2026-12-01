// Gerador de navio (convés visto de cima, proa para cima): veleiro, caravela e galeão, com mastros, canhões,
// escotilhas, cabine do capitão e leme, no mar aberto. Serve de mapa de batalha para abordagens.
import { Rng } from "./rng.ts";
import { addedOf, drawPaint, editedList, finish, type MapEdits } from "./edits.ts";
import type { Built, Maker } from "./types.ts";

export type ShipSize = "small" | "medium" | "large";
/** level: "deck" (convés, padrão) ou "hold" (porão, em shipHold.ts). */
export interface ShipOpts { seed: string; size: ShipSize; sea: "day" | "storm" | "night"; name?: string; level?: "deck" | "hold" }

export const DIMS: Record<ShipSize, { len: number; beam: number; masts: number[]; cannons: number; label: string }> = {
  small: { len: 22, beam: 7, masts: [0.46], cannons: 2, label: "Veleiro" },
  medium: { len: 32, beam: 10, masts: [0.32, 0.56], cannons: 4, label: "Caravela" },
  large: { len: 44, beam: 13, masts: [0.27, 0.46, 0.65], cannons: 6, label: "Galeão" },
};

export const SEA: Record<ShipOpts["sea"], { water: string; deep: string; foam: string; wave: string; label: string }> = {
  day: { water: "#3f87a6", deep: "#2f6f8c", foam: "#e9f6fb", wave: "rgba(255,255,255,0.35)", label: "Mar calmo" },
  storm: { water: "#3b5360", deep: "#2a3c47", foam: "#d6e2e8", wave: "rgba(255,255,255,0.45)", label: "Tempestade" },
  night: { water: "#1f3550", deep: "#142640", foam: "#a9c3d6", wave: "rgba(190,220,255,0.25)", label: "Noite" },
};

const NAMES_M = ["Corvo Marinho", "Lobo do Mar", "Tridente", "Albatroz", "Leviatã", "Mastim das Ondas", "Esturjão"];
const NAMES_F = ["Gaivota Negra", "Sereia Cinzenta", "Fortuna Perdida", "Tormenta", "Vingança do Rei", "Estrela Quebrada", "Maré Alta"];

const CREW = ["marujos desconfiados", "piratas em plena abordagem", "soldados de uma guarda real", "contrabandistas nervosos", "uma tripulação de mortos-vivos", "mercadores armados até os dentes"];
const CARGO = ["barris de rum e pólvora", "seda e especiarias", "armas de um reino distante", "prisioneiros acorrentados no porão", "um baú trancado que ninguém quer abrir", "ouro marcado com um brasão proibido"];
const HOOKS = [
  "O navio não responde aos sinais e mantém o rumo sozinho.",
  "Foi avistado à deriva, com as velas rasgadas e o diário de bordo faltando.",
  "O capitão oferece passagem barata a quem não fizer perguntas.",
  "Uma tempestade o empurrou para águas que não constam em nenhum mapa.",
];

export interface Ship { opts: ShipOpts; cols: number; rows: number; title: string; hook: string; cargo: string; notes: string[]; spots: { x: number; y: number }[] }

export const MX = 6;  // margem de mar nas laterais
export const MY = 5;  // e na proa/popa

/** Onde ficam as escotilhas (t da proa à popa): entre os dois primeiros mastros, ou atrás do único mastro. */
export const cargoAt = (masts: number[]) => (masts.length > 1 ? (masts[0] + masts[1]) / 2 : 0.62);

/** Meia-largura do casco (em células) a t ∈ [0, 1] da proa à popa. */
export const halfWidth = (beam: number, t: number) => {
  const bow = Math.pow(Math.sin(Math.min(1, t / 0.4) * (Math.PI / 2)), 0.75);
  const stern = t > 0.82 ? Math.sqrt(Math.max(0, 1 - ((t - 0.82) / 0.18) ** 2 * 0.55)) : 1;
  return (beam / 2) * bow * stern;
};

export function generateShip(o: ShipOpts): Ship {
  const rng = new Rng(`${o.seed}:ship:${o.size}`);
  const D = DIMS[o.size];
  const cols = D.beam + MX * 2;
  const rows = D.len + MY * 2;
  const fem = rng.chance(0.5);
  const title = o.name || `${D.label} ${rng.pick(fem ? NAMES_F : NAMES_M)}`;
  const x0 = cols / 2;
  const at = (t: number) => MY + t * D.len;
  // onde ficam os números 1–5 das notas: proa, convés, escotilhas, cabine e leme
  const spots = [
    { x: x0, y: at(0.13) }, { x: x0 + 3, y: at(D.masts[0] + 0.08) }, { x: x0, y: at(cargoAt(D.masts)) }, { x: x0, y: at(0.88) }, { x: x0 + 1.7, y: at(0.745) },
  ];
  const cargo = rng.pick(CARGO);
  const notes = [
    "1. Castelo de proa. Plataforma elevada com a âncora e um vigia. Quem sobe ganha cobertura meia (parapeito).",
    `2. Convés principal. Mastros, cordame e ${D.cannons * 2} canhões nas laterais. Cordas penduradas permitem balançar até a outra borda (teste de Acrobacia).`,
    `3. Escotilhas. Descem ao porão: ${cargo}.`,
    `4. Cabine do capitão. Mapas, diário de bordo e um cofre atrás da cama. Porta trancada por dentro durante a luta.`,
    "5. Leme. Quem controla a roda controla o rumo; arrancá-lo da mão do timoneiro pode virar o navio.",
  ];
  return {
    opts: o, cols, rows, title, hook: `${rng.pick(HOOKS)} A bordo: ${rng.pick(CREW)}. ${SEA[o.sea].label}: ${o.sea === "storm" ? "o convés balança e molhado vira terreno difícil." : o.sea === "night" ? "pouca luz; lanternas só nos mastros e na cabine." : "mar manso, visibilidade boa."}`,
    cargo, notes, spots,
  };
}

// ─── Objetos do convés (editáveis) ───────────────────────────────────────────

type DeckKind = "anchor" | "hatch" | "crate" | "barrel" | "boat" | "cannon" | "wheel";
/** Objeto do convés: centro em células, raio r e ângulo a (canhão: 0 = borda direita, π = esquerda). */
export interface DeckItem { k: DeckKind; x: number; y: number; r: number; a: number }
/** Raio e ângulo de cada tipo como o gerador desenha (fora disso, o desenho é girado/escalado). */
const DECK_R: Record<DeckKind, number> = { anchor: 0.35, hatch: 1.1, crate: 0.35, barrel: 0.38, boat: 2, cannon: 0.55, wheel: 0.95 };

/**
 * Onde o gerador põe cada objeto. As caixas e barris saem do mesmo sorteio do desenho, então a sequência de
 * sorteios antes delas (mar, ondas e tábuas) é refeita aqui na mesma ordem.
 */
export function deckItems(s: Ship): DeckItem[] {
  const D = DIMS[s.opts.size];
  const x0 = s.cols / 2;
  const at = (t: number) => MY + t * D.len;
  const innerW = (t: number) => Math.max(1, halfWidth(D.beam, t) - 0.5);
  const R = new Rng(`${s.opts.seed}:draw:${s.opts.size}`);
  for (let i = 0; i < 14; i++) for (let k = 0; k < 5; k++) R.float();
  const waves = s.opts.sea === "storm" ? 3.2 : 2;
  for (let i = 0; i < (s.cols * s.rows) / waves; i++) for (let k = 0; k < 3; k++) R.float();
  for (let i = 0; i < D.len * D.beam * 0.5; i++) for (let k = 0; k < 2; k++) R.float();

  const it = (k: DeckKind, x: number, y: number, a = 0): DeckItem => ({ k, x, y, r: DECK_R[k], a });
  const out: DeckItem[] = [it("anchor", x0 - 1.2, (at(0.07) + at(0.2)) / 2), it("hatch", x0, at(cargoAt(D.masts)))];
  const cargoT = cargoAt(D.masts);
  for (let i = 0; i < 3 + D.masts.length; i++) {
    const side = i % 2 ? 1 : -1;
    const x = x0 + side * R.float(1.8, 2.6);
    const y = at(cargoT) + R.float(-1.4, 1.4);
    out.push(it(i % 2 ? "crate" : "barrel", x, y));
  }
  if (s.opts.size !== "small") out.push(it("boat", x0 + D.beam / 2 - 1.9, at(0.7)));
  const first = Math.max(D.masts[0] - 0.08, 0.24);
  const last = Math.min(0.76, D.masts[D.masts.length - 1] + 0.14);
  for (let i = 0; i < D.cannons; i++) {
    const t = D.cannons > 1 ? first + ((last - first) * i) / (D.cannons - 1) : (first + last) / 2;
    for (const side of [-1, 1]) out.push(it("cannon", x0 + side * (innerW(t) - 0.15 - 0.45), at(t), side < 0 ? Math.PI : 0));
  }
  out.push(it("wheel", x0, at(0.745)));
  return out;
}

const DECK_PAINT = (sea: Ship["opts"]["sea"]) => ({ madeira: "#b88f5a", chao: "#9a7547", agua: SEA[sea].water, rocha: "#2a1b0f" });

export function renderShip(s: Ship, cell: number, gm: boolean, deck: DeckItem[] = deckItems(s), e?: MapEdits): HTMLCanvasElement {
  const c = cell;
  const D = DIMS[s.opts.size];
  const W = SEA[s.opts.sea];
  const cv = document.createElement("canvas");
  cv.width = s.cols * c;
  cv.height = s.rows * c;
  const ctx = cv.getContext("2d")!;
  const x0 = s.cols / 2;
  const at = (t: number) => MY + t * D.len;
  const R = new Rng(`${s.opts.seed}:draw:${s.opts.size}`);

  // ─── mar ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = W.water;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = W.deep;
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(R.float(0, s.cols) * c, R.float(0, s.rows) * c, R.float(3, 8) * c, R.float(2, 5) * c, R.float(0, 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = W.wave;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1, c * 0.07);
  const waves = s.opts.sea === "storm" ? 3.2 : 2;
  for (let i = 0; i < (s.cols * s.rows) / waves; i++) {
    const x = R.float(0, s.cols) * c;
    const y = R.float(0, s.rows) * c;
    const w = R.float(0.8, 1.8) * c;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - c * 0.3, x + w, y);
    ctx.stroke();
  }

  // contorno do casco (inset = espessura da amurada)
  const hullPath = (inset: number, t0 = 0, t1 = 1) => {
    ctx.beginPath();
    const steps = 60;
    const L: [number, number][] = [];
    const Rr: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const t = t0 + ((t1 - t0) * i) / steps;
      const hw = Math.max(0, halfWidth(D.beam, t) - inset);
      L.push([(x0 - hw) * c, at(t) * c]);
      Rr.push([(x0 + hw) * c, at(t) * c]);
    }
    L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    Rr.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
  };

  // espuma e esteira
  ctx.save();
  hullPath(-0.5);
  ctx.strokeStyle = W.foam;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = c * 0.7;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = W.foam;
  ctx.globalAlpha = 0.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo((x0 + side * (D.beam / 2 - 1)) * c, at(0.94) * c);
    ctx.quadraticCurveTo((x0 + side * (D.beam / 2 + 1.5)) * c, at(1.06) * c, (x0 + side * (D.beam / 2 + 3)) * c, at(1.18) * c);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // sombra, casco e convés
  hullPath(-0.25);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fill();
  hullPath(0);
  ctx.fillStyle = "#4a3220";
  ctx.fill();
  ctx.strokeStyle = "#2a1b0f";
  ctx.lineWidth = c * 0.12;
  ctx.stroke();
  hullPath(0.5, 0.03);
  ctx.fillStyle = "#b88f5a";
  ctx.fill();
  ctx.save();
  ctx.clip();
  // tábuas ao longo do navio
  ctx.strokeStyle = "rgba(90,60,30,0.55)";
  ctx.lineWidth = Math.max(1, c * 0.04);
  ctx.beginPath();
  for (let x = Math.floor(x0 - D.beam / 2); x <= x0 + D.beam / 2; x += 0.5) {
    ctx.moveTo(x * c, 0);
    ctx.lineTo(x * c, s.rows * c);
  }
  for (let i = 0; i < D.len * D.beam * 0.5; i++) {
    const x = R.float(x0 - D.beam / 2, x0 + D.beam / 2);
    const y = R.float(MY, MY + D.len);
    ctx.moveTo(Math.floor(x * 2) * 0.5 * c, y * c);
    ctx.lineTo(Math.floor(x * 2) * 0.5 * c + 0.5 * c, y * c);
  }
  ctx.stroke();

  const box = (x: number, y: number, w: number, h: number, fill: string, r = 0.06) => {
    ctx.beginPath();
    ctx.roundRect((x - w / 2) * c, (y - h / 2) * c, w * c, h * c, r * c);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "#2a1b0f";
    ctx.lineWidth = Math.max(1, c * 0.05);
    ctx.stroke();
  };
  const disc = (x: number, y: number, r: number, fill: string, stroke = "#2a1b0f") => {
    ctx.beginPath();
    ctx.arc(x * c, y * c, r * c, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, c * 0.05);
    ctx.stroke();
  };
  const innerW = (t: number) => Math.max(1, halfWidth(D.beam, t) - 0.5);

  // castelo de proa: plataforma elevada com degraus
  const fy0 = at(0.07);
  const fy1 = at(0.2);
  ctx.beginPath();
  for (let t = 0.07; t <= 0.2001; t += 0.01) ctx.lineTo((x0 - innerW(t) + 0.15) * c, at(t) * c);
  for (let t = 0.2; t >= 0.0699; t -= 0.01) ctx.lineTo((x0 + innerW(t) - 0.15) * c, at(t) * c);
  ctx.closePath();
  ctx.fillStyle = "#9a7547";
  ctx.fill();
  ctx.strokeStyle = "#2a1b0f";
  ctx.lineWidth = Math.max(1, c * 0.07);
  ctx.stroke();
  ctx.beginPath();
  for (let i = 1; i <= 3; i++) {
    ctx.moveTo((x0 - 1) * c, (fy1 + i * 0.3) * c);
    ctx.lineTo((x0 + 1) * c, (fy1 + i * 0.3) * c);
  }
  ctx.stroke();

  // convés pintado à mão (editor), por baixo dos objetos
  drawPaint(ctx, e, c, DECK_PAINT(s.opts.sea));

  /** Desenha no lugar e tamanho do gerador; movido, girado ou escalado, com uma transformação em volta do centro. */
  const placed = (it: DeckItem, a0: number, draw: () => void) => {
    const k = it.r / DECK_R[it.k];
    const da = it.a - a0;
    if (Math.abs(k - 1) < 1e-9 && Math.abs(da) < 1e-9) return draw();
    ctx.save();
    ctx.translate(it.x * c, it.y * c);
    ctx.rotate(da);
    ctx.scale(k, k);
    ctx.translate(-it.x * c, -it.y * c);
    draw();
    ctx.restore();
  };
  const drawDeck = (it: DeckItem) => {
    const { x, y } = it;
    switch (it.k) {
      case "anchor": return placed(it, 0, () => disc(x, y, 0.35, "#5d5d5d")); // âncora (rolo do cabo)
      case "hatch": return placed(it, 0, () => {
        // escotilha com grade
        box(x, y, 2.2, 2.2, "#7c5b34");
        ctx.beginPath();
        for (let k = -0.8; k <= 0.8; k += 0.4) {
          ctx.moveTo((x + k) * c, (y - 1) * c);
          ctx.lineTo((x + k) * c, (y + 1) * c);
          ctx.moveTo((x - 1) * c, (y + k) * c);
          ctx.lineTo((x + 1) * c, (y + k) * c);
        }
        ctx.stroke();
      });
      case "crate": return placed(it, 0, () => box(x, y, 0.7, 0.7, "#8a6a3f", 0.03));
      case "barrel": return placed(it, 0, () => disc(x, y, 0.38, "#7a5a38"));
      case "boat": return placed(it, 0, () => {
        // bote salva-vidas
        ctx.save();
        ctx.translate(x * c, y * c);
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.75 * c, 2 * c, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#8d6a3d";
        ctx.fill();
        ctx.strokeStyle = "#2a1b0f";
        ctx.lineWidth = Math.max(1, c * 0.05);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.45 * c, 1.6 * c, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      case "cannon": {
        // canhão na borda: carreta, cano e boca (virado para a borda mais próxima do ângulo)
        const left = Math.abs(((it.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) < 1e-9;
        const side = left ? -1 : 1;
        return placed(it, left ? it.a : 0, () => {
          box(x, y, 1.1, 0.7, "#6b4e2e", 0.04);
          box(x - side * 0.1, y, 0.95, 0.38, "#2b2b2e", 0.15);
          disc(x - side * 0.55, y, 0.2, "#1d1d20");
        });
      }
      case "wheel": return placed(it, 0, () => {
        // leme: roda à frente da cabine
        disc(x, y, 0.75, "#6b4e2e");
        disc(x, y, 0.2, "#2a1b0f");
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.moveTo(x * c + Math.cos(a) * 0.2 * c, y * c + Math.sin(a) * 0.2 * c);
          ctx.lineTo(x * c + Math.cos(a) * 0.95 * c, y * c + Math.sin(a) * 0.95 * c);
        }
        ctx.stroke();
      });
    }
  };
  // âncora, escotilha, caixas, barris, bote e canhões (o leme vem depois da cabine)
  for (const it of deck) if (it.k !== "wheel") drawDeck(it);
  ctx.restore();

  // amurada: borda do convés em tom escuro, com cunhos
  hullPath(0.5, 0.03);
  ctx.strokeStyle = "#3e2a18";
  ctx.lineWidth = c * 0.18;
  ctx.lineJoin = "round";
  ctx.stroke();

  // cabine do capitão (castelo de popa)
  const cy0 = at(0.78);
  const cy1 = at(0.97);
  ctx.save();
  ctx.beginPath();
  ctx.rect((x0 - innerW(0.86) + 0.4) * c, cy0 * c, (innerW(0.86) * 2 - 0.8) * c, (cy1 - cy0) * c);
  ctx.fillStyle = "#7a5632";
  ctx.fill();
  ctx.strokeStyle = "#2a1b0f";
  ctx.lineWidth = Math.max(1, c * 0.09);
  ctx.stroke();
  ctx.clip();
  ctx.strokeStyle = "rgba(40,25,10,0.5)";
  ctx.lineWidth = Math.max(1, c * 0.04);
  ctx.beginPath();
  for (let y = cy0; y < cy1; y += 0.5) {
    ctx.moveTo((x0 - D.beam) * c, y * c);
    ctx.lineTo((x0 + D.beam) * c, y * c);
  }
  ctx.stroke();
  ctx.restore();
  // porta na frente da cabine e janelas na popa
  box(x0, cy0, 1.1, 0.3, "#3d2a18", 0.03);
  for (const dx of [-1.8, 0, 1.8]) box(x0 + dx, cy1 - 0.1, 0.9, 0.2, "#f0d78a", 0.03);
  for (const it of deck) if (it.k === "wheel") drawDeck(it);

  // mastros: vergas e velas recolhidas, cordame até as bordas
  for (const t of D.masts) {
    const my = at(t);
    const reach = innerW(t) + 0.4;
    ctx.strokeStyle = "rgba(40,30,20,0.55)";
    ctx.lineWidth = Math.max(1, c * 0.03);
    ctx.beginPath();
    for (const side of [-1, 1]) for (const dy of [-1.6, 0, 1.6]) {
      ctx.moveTo(x0 * c, my * c);
      ctx.lineTo((x0 + side * (reach - 0.2)) * c, (my + dy) * c);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect((x0 - reach * 0.92) * c, (my - 0.55) * c, reach * 1.84 * c, 1.1 * c, 0.3 * c);
    ctx.fillStyle = "rgba(244,236,214,0.8)";
    ctx.fill();
    ctx.strokeStyle = "#8a7a58";
    ctx.lineWidth = Math.max(1, c * 0.05);
    ctx.stroke();
    ctx.strokeStyle = "#3b2a18";
    ctx.lineWidth = Math.max(2, c * 0.14);
    ctx.beginPath();
    ctx.moveTo((x0 - reach) * c, my * c);
    ctx.lineTo((x0 + reach) * c, my * c);
    ctx.stroke();
    disc(x0, my, 0.55, "#5a3d24");
    disc(x0, my, 0.22, "#3b2a18");
  }
  // gurupés na proa
  ctx.strokeStyle = "#3b2a18";
  ctx.lineWidth = Math.max(2, c * 0.16);
  ctx.beginPath();
  ctx.moveTo(x0 * c, at(0.02) * c);
  ctx.lineTo(x0 * c, (at(0) - 2.4) * c);
  ctx.stroke();

  if (gm) {
    // grade só na prévia: na mesa quem desenha a grade é a página
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = Math.max(1, c * 0.02);
    ctx.beginPath();
    for (let x = 0; x <= s.cols; x++) { ctx.moveTo(x * c, 0); ctx.lineTo(x * c, s.rows * c); }
    for (let y = 0; y <= s.rows; y++) { ctx.moveTo(0, y * c); ctx.lineTo(s.cols * c, y * c); }
    ctx.stroke();
    ctx.font = `700 ${c * 0.8}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    s.spots.forEach((p, i) => {
      ctx.lineWidth = c * 0.18;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(String(i + 1), p.x * c, p.y * c);
      ctx.fillStyle = "#ffe08a";
      ctx.fillText(String(i + 1), p.x * c, p.y * c);
    });
  }
  return cv;
}

const DECK_PALETTE: { k: DeckKind; label: string; r: number }[] = [
  { k: "cannon", label: "Canhão", r: DECK_R.cannon }, { k: "barrel", label: "Barril", r: DECK_R.barrel }, { k: "crate", label: "Caixa", r: DECK_R.crate },
  { k: "hatch", label: "Escotilha", r: DECK_R.hatch }, { k: "boat", label: "Bote", r: DECK_R.boat }, { k: "anchor", label: "Rolo de cabo", r: DECK_R.anchor },
  { k: "wheel", label: "Leme", r: DECK_R.wheel },
];

export function makeShip(o: ShipOpts): Maker {
  const s = generateShip(o);
  const deck = deckItems(s);
  return (e) => builtShip(s, deck, o, e);
}

export function buildShip(o: ShipOpts): Built {
  return makeShip(o)();
}

function builtShip(s: Ship, deck0: DeckItem[], o: ShipOpts, e?: MapEdits): Built {
  const items = editedList(deck0, "d", e, (it) => ({ k: it.k, x: it.x, y: it.y, r: it.r, a: it.a }));
  const extra = addedOf(e, DECK_PALETTE.map((p) => p.k));
  const deck = !e ? deck0 : [
    ...items.map(({ o: ob, src }) => (ob.x === src.x && ob.y === src.y && ob.r === src.r && ob.a === src.a ? src : { ...src, x: ob.x, y: ob.y, r: ob.r, a: ob.a })),
    ...extra.map((a) => ({ k: a.k as DeckKind, x: a.x, y: a.y, r: a.r, a: a.a })),
  ];
  const title = e?.title?.trim() || s.title;
  const built: Built = {
    title,
    notes: [title, "", s.hook, "", ...s.notes].join("\n"),
    cols: s.cols,
    rows: s.rows,
    grid: true,
    bg: SEA[o.sea].water,
    scale: { value: 1.5, unit: "m" },
    render: (cell, gm) => renderShip(s, cell, gm, deck, e),
    gmLabels: s.spots.map((p, i) => ({ x: p.x, y: p.y, text: String(i + 1), color: "#ffd24a" })),
    // as escotilhas levam ao porão do mesmo navio (mundo interligado: marcador dourado na camada do mestre)
    // o nome no marcador é o gerado: renomear o convés não troca o porão já editado
    links: [{ x: s.spots[2].x, y: s.spots[2].y + 1.2, link: { kind: "ship", seed: o.seed, label: "Porão", params: { size: o.size, sea: o.sea, level: "hold", name: s.title } } }],
  };
  return finish(built, e, {
    objects: [...items.map(({ o: ob }) => ob), ...extra],
    palette: DECK_PALETTE,
    materials: ["madeira", "chao", "agua", "rocha"],
    rotate: true,
  }, { fill: "#fff1cf", halo: "rgba(0,0,0,0.8)" });
}
