// Porão do navio (abaixo do convés, proa para cima): compartimentos separados por anteparas com porta, casco curvo
// com cavernas, escada para o convés, carga, paiol de pólvora, cozinha, cela e alojamento. Vem com paredes e portas
// para a iluminação dinâmica e com cada compartimento revelável por clique. Liga-se ao convés pelas escotilhas.
import type { Rect } from "../../shared/types.ts";
import { cargoAt, generateShip, DIMS, MX, MY, halfWidth, type ShipOpts, type ShipSize } from "./ship.ts";
import { Rng } from "./rng.ts";
import { addedOf, drawPaint, editedList, finish, type MapEdits, seedOf } from "./edits.ts";
import type { Built, Maker } from "./types.ts";

type RoomKind = "proa" | "cozinha" | "carga" | "paiol" | "cela" | "alojamento";

/** Compartimentos da proa à popa e a parte do comprimento de cada um. */
const PLAN: Record<ShipSize, [RoomKind, number][]> = {
  small: [["proa", 0.24], ["carga", 0.48], ["alojamento", 0.28]],
  medium: [["proa", 0.16], ["cozinha", 0.14], ["carga", 0.36], ["paiol", 0.12], ["alojamento", 0.22]],
  large: [["proa", 0.12], ["cozinha", 0.12], ["carga", 0.3], ["paiol", 0.1], ["cela", 0.1], ["alojamento", 0.26]],
};

const ROOM: Record<RoomKind, { name: string; texts: string[] }> = {
  proa: { name: "Paiol de proa", texts: ["Cabos, correntes da âncora e velas de reserva enroladas; o chão balança mais aqui.", "Cheiro de alcatrão e corda molhada; algo se mexe entre os rolos de vela.", "A água entra pelas juntas do casco a cada onda."] },
  cozinha: { name: "Cozinha e despensa", texts: ["Fogão de ferro ainda quente, barris de água e carne salgada pendurada.", "Panelas balançam nos ganchos; o cozinheiro esconde uma garrafa atrás do fogão.", "Barris de biscoito duro e um gato ruivo que ninguém lembra de ter embarcado."] },
  carga: { name: "Porão de carga", texts: ["Caixotes e barris amarrados com cordas; a escada sobe até as escotilhas.", "O espaço central está livre para a tripulação içar a carga: bom lugar para lutar.", "Pilhas de mercadoria criam corredores estreitos e muita cobertura."] },
  paiol: { name: "Paiol de pólvora", texts: ["Barris de pólvora empilhados; uma faísca aqui afunda o navio. Porta trancada pelo imediato.", "Lanterna fechada em vidro grosso e chão molhado para evitar fagulhas.", "Alguém arrombou a tranca recentemente."] },
  cela: { name: "Cela", texts: ["Duas jaulas de ferro e correntes presas ao casco; ossos de refeições antigas.", "Um prisioneiro silencioso fixa os olhos em quem entra; as chaves ficam com o imediato.", "Marcas de unhas na madeira contam os dias."] },
  alojamento: { name: "Alojamento da tripulação", texts: ["Redes penduradas em duas fileiras, baús aos pés de cada rede e uma mesa baixa.", "Dados e cartas largados no meio de uma partida; ninguém está dormindo ainda.", "Cheiro de rum e meias molhadas; uma escada leva à cabine do capitão."] },
};

const PAL = { bg: "#15100c", hull: "#3a2716", hullLine: "#24170c", floor: "#957349", plank: "rgba(60,38,16,0.5)", wall: "#2a1b0f", wood: "#7a5a38", woodDark: "#4a3520", rope: "#c9b27a", water: "rgba(70,110,130,0.5)", grid: "rgba(255,255,255,0.12)" };

type Kind = "crate" | "barrel" | "powder" | "sack" | "coil" | "bundle" | "chain" | "stove" | "table" | "hammock" | "chest" | "ladder" | "mast" | "cage" | "lantern" | "bones" | "puddle";
interface Item { k: Kind; x: number; y: number; r: number; a: number; s: number }
interface Compartment { kind: RoomKind; y0: number; y1: number; num: number; text: string }
interface DoorDef { x: number; y: number; locked: boolean; open: boolean }

export interface Hold {
  opts: ShipOpts; cols: number; rows: number; title: string; hook: string;
  rooms: Compartment[]; doors: DoorDef[]; items: Item[]; walls: number[]; x0: number; len: number; beam: number;
}

const T0 = 0.04;
const T1 = 0.96;
const at = (len: number, t: number) => MY + t * len;
/** Meia-largura do piso (a madeira do casco ocupa 0,55 célula). */
const floorHalf = (beam: number, t: number) => Math.max(0.4, halfWidth(beam, t) - 0.55);

export function generateHold(o: ShipOpts): Hold {
  const D = DIMS[o.size];
  const deck = generateShip({ ...o, level: "deck" }); // nome e carga iguais aos do convés
  const rng = new Rng(`${o.seed}:hold:${o.size}`);
  const x0 = (D.beam + MX * 2) / 2;
  const cols = D.beam + MX * 2;
  const rows = D.len + MY * 2;
  const iw = (y: number) => floorHalf(D.beam, (y - MY) / D.len);

  // ─── compartimentos e anteparas ───────────────────────────────────────────────────────────────────
  const plan = PLAN[o.size];
  const total = plan.reduce((s, [, w]) => s + w, 0);
  let t = T0;
  const rooms: Compartment[] = plan.map(([kind, w], i) => {
    const y0 = at(D.len, t);
    t += ((T1 - T0) * w) / total;
    return { kind, y0, y1: at(D.len, t), num: i + 1, text: rng.pick(ROOM[kind].texts) };
  });
  rooms[rooms.length - 1].y1 = at(D.len, T1);
  rooms.forEach((r, i) => { if (i) r.y0 = rooms[i - 1].y1; });

  const doors: DoorDef[] = [];
  const walls: number[] = [];
  const seg = (x1: number, y1: number, x2: number, y2: number) => walls.push(x1, y1, x2, y2);
  // casco: contorno do piso, fechado na proa e na popa
  const steps = 64;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const tt = T0 + ((T1 - T0) * i) / steps;
    const y = at(D.len, tt);
    left.push([x0 - iw(y), y]);
    right.push([x0 + iw(y), y]);
  }
  for (let i = 0; i < steps; i++) {
    seg(...left[i], ...left[i + 1]);
    seg(...right[i], ...right[i + 1]);
  }
  seg(...left[0], ...right[0]);
  seg(...left[steps], ...right[steps]);
  // anteparas: parede de bordo a bordo com uma porta de 1 célula
  for (let i = 1; i < rooms.length; i++) {
    const y = rooms[i].y0;
    const dx = x0 + rng.float(-1.2, 1.2);
    const w = iw(y);
    const kind = rooms[i].kind;
    doors.push({ x: dx, y, locked: kind === "paiol" || kind === "cela", open: kind === "carga" || kind === "alojamento" });
    seg(x0 - w, y, dx - 0.5, y);
    seg(dx + 0.5, y, x0 + w, y);
  }

  // ─── objetos: só dentro do piso e longe das portas ─────────────────────────────────────────────────
  const items: Item[] = [];
  const used: { x: number; y: number; r: number }[] = doors.map((d) => ({ x: d.x, y: d.y, r: 1.15 }));
  const fits = (x: number, y: number, r: number, room: Compartment) =>
    y - r > room.y0 + 0.25 && y + r < room.y1 - 0.25 && Math.abs(x - x0) + r < iw(y) - 0.1 && !used.some((u) => Math.hypot(u.x - x, u.y - y) < u.r + r - 0.05);
  const put = (room: Compartment, k: Kind, x: number, y: number, r: number, solid = true): boolean => {
    if (!fits(x, y, r, room)) return false;
    items.push({ k, x, y, r, a: rng.float(0, Math.PI * 2), s: rng.int(1, 1e6) });
    if (solid) used.push({ x, y, r });
    return true;
  };
  const scatter = (room: Compartment, k: Kind, n: number, r: number, solid = true) => {
    for (let i = 0, got = 0; i < n * 14 && got < n; i++) {
      const y = rng.float(room.y0 + r, room.y1 - r);
      if (put(room, k, x0 + rng.float(-1, 1) * (iw(y) - r), y, r, solid)) got++;
    }
  };
  /** Fileira encostada no casco (side -1 esquerda, 1 direita), de `from` até `to`, a cada `step`. */
  const along = (room: Compartment, k: Kind, side: -1 | 1, step: number, r: number, from = room.y0 + 0.6, to = room.y1 - 0.6) => {
    for (let y = from + r; y < to - r; y += step) put(room, k, x0 + side * (iw(y) - r - 0.15), y, r);
  };

  // os mastros atravessam o porão: entram primeiro, o resto se acomoda em volta
  for (const m of D.masts) {
    const y = at(D.len, m);
    const room = rooms.find((r) => y > r.y0 + 0.9 && y < r.y1 - 0.9);
    if (room) put(room, "mast", x0, y, 0.55);
  }

  for (const room of rooms) {
    const mid = (room.y0 + room.y1) / 2;
    const len = room.y1 - room.y0;
    switch (room.kind) {
      case "proa":
        scatter(room, "coil", 4, 0.55);
        scatter(room, "bundle", 3, 0.8);
        scatter(room, "chain", 3, 0.6, false);
        along(room, "barrel", rng.chance(0.5) ? -1 : 1, 1.2, 0.4);
        scatter(room, "puddle", 2, 1.1, false);
        break;
      case "cozinha":
        put(room, "stove", x0 + iw(room.y0 + 1.6) - 1.2, room.y0 + 1.6, 1);
        put(room, "table", x0 - 1.4, mid + 0.4, 1.1);
        along(room, "barrel", -1, 1, 0.45, room.y0 + 0.6, room.y1);
        scatter(room, "sack", 3, 0.5);
        scatter(room, "crate", 2, 0.45);
        break;
      case "carga": {
        // escada logo abaixo das escotilhas do convés (mesma posição ao longo do navio)
        const hatch = at(D.len, cargoAt(D.masts));
        [0, 1.6, -1.6, 3.2, -3.2].some((dy) => put(room, "ladder", x0, hatch + dy, 1.15));
        for (const side of [-1, 1] as const) {
          along(room, "crate", side, 1.15, 0.55);
          for (let y = room.y0 + 1.2; y < room.y1 - 1; y += 2.6) put(room, "barrel", x0 + side * (iw(y) - 1.65), y, 0.42);
        }
        scatter(room, "sack", Math.round(len / 2), 0.5);
        scatter(room, "crate", Math.round(len / 3), 0.5);
        scatter(room, "puddle", 3, 1.2, false);
        break;
      }
      case "paiol":
        // duas fileiras de barris em cada bordo; o corredor do meio fica livre
        for (const side of [-1, 1] as const) for (let k = 0; k < 2; k++) for (let y = room.y0 + 0.8; y < room.y1 - 0.5; y += 0.95) put(room, "powder", x0 + side * (iw(y) - 0.6 - k * 0.9), y, 0.4);
        put(room, "lantern", x0, room.y0 + 0.6, 0.25, false);
        break;
      case "cela":
        for (const side of [-1, 1] as const) put(room, "cage", x0 + side * (iw(mid) - 1.35), mid, 1.05);
        scatter(room, "bones", 3, 0.4, false);
        scatter(room, "chain", 2, 0.5, false);
        break;
      case "alojamento":
        for (const side of [-1, 1] as const) {
          for (let y = room.y0 + 1; y < room.y1 - 0.8; y += 1.15) {
            put(room, "hammock", x0 + side * (iw(y) - 1.0), y, 0.5);
            put(room, "chest", x0 + side * (iw(y) - 2.45), y, 0.36);
          }
        }
        put(room, "table", x0, mid, 0.7);
        put(room, "lantern", x0, room.y1 - 0.7, 0.25, false);
        break;
    }
  }
  return {
    opts: o, cols, rows, title: `Porão: ${deck.title}`,
    hook: `No porão: ${deck.cargo}. A escada do porão de carga sobe para as escotilhas do convés; a luz mal chega aqui embaixo. ${o.sea === "storm" ? "Na tempestade, tudo que não está amarrado desliza pelo chão." : "O casco range a cada onda."}`,
    rooms, doors, items, walls, x0, len: D.len, beam: D.beam,
  };
}

// ─── Desenho ─────────────────────────────────────────────────────────────────────────────────────────

function drawItem(ctx: CanvasRenderingContext2D, it: Item, c: number) {
  const r = it.r * c;
  const R = new Rng(it.s);
  ctx.save();
  ctx.translate(it.x * c, it.y * c);
  ctx.lineWidth = Math.max(1, c * 0.05);
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineCap = "round";
  const circle = (rad: number) => {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
  };
  const shadow = (rad: number) => {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(rad * 0.2, rad * 0.25, rad, rad * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  switch (it.k) {
    case "puddle":
      ctx.fillStyle = PAL.water;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.6, it.a, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(190,225,240,0.6)";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.6, r * 0.35, it.a, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case "crate":
      ctx.rotate(it.a);
      shadow(r);
      ctx.fillStyle = "#a07c4c";
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, r);
      ctx.moveTo(r, -r);
      ctx.lineTo(-r, r);
      ctx.stroke();
      break;
    case "barrel":
    case "powder":
      shadow(r);
      ctx.fillStyle = it.k === "powder" ? "#4a3b2e" : "#8a6338";
      circle(r);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = it.k === "powder" ? "#b0402f" : "#3a2a18";
      circle(r * 0.72);
      ctx.stroke();
      ctx.strokeStyle = PAL.woodDark;
      circle(r * 0.34);
      ctx.stroke();
      break;
    case "sack":
      ctx.rotate(it.a);
      shadow(r);
      ctx.fillStyle = "#c8b48a";
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 0.2);
      ctx.lineTo(r * 0.85, 0);
      ctx.lineTo(r * 0.45, r * 0.2);
      ctx.stroke();
      break;
    case "coil":
      ctx.strokeStyle = PAL.rope;
      ctx.lineWidth = Math.max(2, c * 0.09);
      for (let k = 1; k <= 3; k++) {
        circle((r * k) / 3);
        ctx.stroke();
      }
      break;
    case "bundle":
      ctx.rotate(it.a);
      shadow(r);
      ctx.fillStyle = "#e6dcc0";
      ctx.beginPath();
      ctx.roundRect(-r * 0.35, -r, r * 0.7, r * 2, r * 0.3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PAL.rope;
      for (const t of [-0.55, 0, 0.55]) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, t * r);
        ctx.lineTo(r * 0.35, t * r);
        ctx.stroke();
      }
      break;
    case "chain":
      ctx.strokeStyle = "#5c5e63";
      ctx.lineWidth = Math.max(1.5, c * 0.07);
      for (let k = 0; k < 7; k++) {
        ctx.beginPath();
        ctx.ellipse(R.float(-r, r), R.float(-r, r), c * 0.1, c * 0.06, R.float(0, 3), 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case "stove":
      ctx.fillStyle = "#3b3b3f";
      ctx.fillRect(-r, -r * 0.8, r * 2, r * 1.6);
      ctx.strokeStyle = "#111";
      ctx.strokeRect(-r, -r * 0.8, r * 2, r * 1.6);
      ctx.fillStyle = "#d9562a";
      circle(r * 0.35);
      ctx.fill();
      ctx.fillStyle = "#ffb04a";
      circle(r * 0.16);
      ctx.fill();
      break;
    case "table":
      shadow(r);
      ctx.fillStyle = PAL.wood;
      ctx.beginPath();
      ctx.roundRect(-r, -r * 0.6, r * 2, r * 1.2, c * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6b4d2e";
      for (const sx of [-0.6, 0.6]) for (const sy of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(sx * r, sy * r * 0.95, c * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    case "hammock": {
      // atravessada no navio, presa ao casco por cabos nas duas pontas
      ctx.strokeStyle = PAL.rope;
      ctx.lineWidth = Math.max(1, c * 0.035);
      ctx.beginPath();
      ctx.moveTo(-r * 1.9, 0);
      ctx.lineTo(-r * 1.2, 0);
      ctx.moveTo(r * 1.9, 0);
      ctx.lineTo(r * 1.2, 0);
      ctx.stroke();
      ctx.fillStyle = "#d5c79d";
      ctx.strokeStyle = PAL.woodDark;
      ctx.lineWidth = Math.max(1, c * 0.05);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#efe6cc";
      ctx.beginPath();
      ctx.ellipse(-r * 0.7, 0, r * 0.3, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "chest":
      shadow(r);
      ctx.fillStyle = "#7a5530";
      ctx.fillRect(-r, -r * 0.7, r * 2, r * 1.4);
      ctx.strokeRect(-r, -r * 0.7, r * 2, r * 1.4);
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.15);
      ctx.lineTo(r, -r * 0.15);
      ctx.stroke();
      ctx.fillStyle = "#d9b04a";
      ctx.fillRect(-r * 0.12, -r * 0.3, r * 0.24, r * 0.3);
      break;
    case "ladder": {
      // escada de mão sob a escotilha: luz do convés cai em cima
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
      g.addColorStop(0, "rgba(255,240,190,0.55)");
      g.addColorStop(1, "rgba(255,240,190,0)");
      ctx.fillStyle = g;
      circle(r * 1.5);
      ctx.fill();
      ctx.fillStyle = "#6b4d2e";
      ctx.fillRect(-r * 0.55, -r, r * 1.1, r * 2);
      ctx.strokeRect(-r * 0.55, -r, r * 1.1, r * 2);
      ctx.fillStyle = "#c9a06a";
      ctx.fillRect(-r * 0.4, -r, r * 0.12, r * 2);
      ctx.fillRect(r * 0.28, -r, r * 0.12, r * 2);
      ctx.beginPath();
      for (let y = -r * 0.85; y <= r * 0.9; y += r * 0.3) {
        ctx.moveTo(-r * 0.4, y);
        ctx.lineTo(r * 0.4, y);
      }
      ctx.stroke();
      break;
    }
    case "mast":
      ctx.fillStyle = "#5a3d24";
      circle(r);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3b2a18";
      circle(r * 0.45);
      ctx.fill();
      ctx.strokeStyle = PAL.rope;
      circle(r * 0.8);
      ctx.stroke();
      break;
    case "cage":
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = "#2f3033";
      ctx.lineWidth = Math.max(1.5, c * 0.06);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.beginPath();
      for (let k = 1; k < 5; k++) {
        ctx.moveTo(-r + (k * r * 2) / 5, -r);
        ctx.lineTo(-r + (k * r * 2) / 5, r);
      }
      ctx.stroke();
      break;
    case "lantern": {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, c * 2.2);
      g.addColorStop(0, "rgba(255,200,90,0.5)");
      g.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = g;
      circle(c * 2.2);
      ctx.fill();
      ctx.fillStyle = "#ffd36a";
      circle(r);
      ctx.fill();
      ctx.strokeStyle = "#3a2a18";
      ctx.stroke();
      break;
    }
    case "bones":
      ctx.strokeStyle = "#e6dfcb";
      ctx.lineWidth = Math.max(1.5, c * 0.06);
      for (let k = 0; k < 3; k++) {
        const a = R.float(0, Math.PI);
        const ox = R.float(-r, r);
        const oy = R.float(-r, r);
        ctx.beginPath();
        ctx.moveTo(ox - Math.cos(a) * r * 0.6, oy - Math.sin(a) * r * 0.6);
        ctx.lineTo(ox + Math.cos(a) * r * 0.6, oy + Math.sin(a) * r * 0.6);
        ctx.stroke();
      }
      break;
  }
  ctx.restore();
}

export function renderHold(h: Hold, cell: number, gm: boolean, e?: MapEdits): HTMLCanvasElement {
  const c = cell;
  const D = DIMS[h.opts.size];
  const cv = document.createElement("canvas");
  cv.width = h.cols * c;
  cv.height = h.rows * c;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, cv.width, cv.height);

  const hull = (inset: number) => {
    ctx.beginPath();
    const n = 64;
    const L: [number, number][] = [];
    const Rt: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const t = T0 + ((T1 - T0) * i) / n;
      const hw = Math.max(0, halfWidth(D.beam, t) - inset);
      L.push([(h.x0 - hw) * c, at(h.len, t) * c]);
      Rt.push([(h.x0 + hw) * c, at(h.len, t) * c]);
    }
    L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    Rt.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
  };

  // madeira do casco, com cavernas (as costelas) ao longo da borda
  hull(0);
  ctx.fillStyle = PAL.hull;
  ctx.fill();
  ctx.strokeStyle = PAL.hullLine;
  ctx.lineWidth = c * 0.12;
  ctx.stroke();
  const R = new Rng(`${h.opts.seed}:holddraw`);
  ctx.strokeStyle = "#241609";
  ctx.lineWidth = Math.max(1, c * 0.07);
  for (let t = T0 + 0.01; t < T1; t += 0.035) {
    const hw = halfWidth(D.beam, t);
    const y = at(h.len, t) * c;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo((h.x0 + side * hw) * c, y);
      ctx.lineTo((h.x0 + side * (hw - 0.55)) * c, y);
      ctx.stroke();
    }
  }

  // piso de tábuas atravessadas
  hull(0.55);
  ctx.fillStyle = PAL.floor;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = PAL.plank;
  ctx.lineWidth = Math.max(1, c * 0.04);
  ctx.beginPath();
  for (let y = MY; y < MY + h.len; y += 0.5) {
    ctx.moveTo(0, y * c);
    ctx.lineTo(h.cols * c, y * c);
  }
  for (let i = 0; i < h.len * h.beam; i++) {
    const x = Math.floor(R.float(h.x0 - h.beam / 2, h.x0 + h.beam / 2) * 2) / 2;
    const y = Math.floor(R.float(MY, MY + h.len) * 2) / 2;
    ctx.moveTo(x * c, y * c);
    ctx.lineTo(x * c, (y + 0.5) * c);
  }
  ctx.stroke();
  // piso pintado à mão (editor)
  drawPaint(ctx, e, c, PAINT);
  // sombra suave junto ao casco
  hull(0.55);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = c * 0.8;
  ctx.stroke();

  for (const it of h.items.filter((i) => i.k === "puddle")) drawItem(ctx, it, c);
  ctx.restore();

  // anteparas e contorno do piso
  ctx.strokeStyle = PAL.wall;
  ctx.lineWidth = c * 0.22;
  ctx.lineCap = "square";
  ctx.beginPath();
  for (let i = 0; i < h.walls.length; i += 4) {
    ctx.moveTo(h.walls[i] * c, h.walls[i + 1] * c);
    ctx.lineTo(h.walls[i + 2] * c, h.walls[i + 3] * c);
  }
  ctx.stroke();
  // portas: folha de tábuas no vão
  for (const d of h.doors) {
    ctx.fillStyle = d.locked ? "#6a3030" : PAL.wood;
    ctx.strokeStyle = PAL.wall;
    ctx.lineWidth = Math.max(1, c * 0.06);
    ctx.beginPath();
    ctx.roundRect((d.x - 0.5) * c, d.y * c - c * 0.14, c, c * 0.28, c * 0.05);
    ctx.fill();
    ctx.stroke();
    if (d.locked) {
      ctx.fillStyle = "#d9b04a";
      ctx.fillRect(d.x * c - c * 0.06, d.y * c - c * 0.06, c * 0.12, c * 0.12);
    }
  }

  for (const it of h.items.filter((i) => i.k !== "puddle")) drawItem(ctx, it, c);

  if (gm) {
    ctx.strokeStyle = PAL.grid;
    ctx.lineWidth = Math.max(1, c * 0.02);
    ctx.beginPath();
    for (let x = 0; x <= h.cols; x++) { ctx.moveTo(x * c, 0); ctx.lineTo(x * c, h.rows * c); }
    for (let y = 0; y <= h.rows; y++) { ctx.moveTo(0, y * c); ctx.lineTo(h.cols * c, y * c); }
    ctx.stroke();
    ctx.font = `700 ${c * 0.8}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const r of h.rooms) {
      const [x, y] = labelSpot(h, r);
      ctx.lineWidth = c * 0.18;
      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.strokeText(String(r.num), x * c, y * c);
      ctx.fillStyle = "#ffe08a";
      ctx.fillText(String(r.num), x * c, y * c);
    }
  }
  return cv;
}

/** Onde escrever o número do compartimento: no meio, deslocado para o lado se houver móvel ali. */
function labelSpot(h: Hold, r: Compartment): [number, number] {
  const y = (r.y0 + r.y1) / 2;
  const busy = h.items.some((i) => i.k !== "puddle" && Math.hypot(i.x - h.x0, i.y - y) < i.r + 0.7);
  return [h.x0 + (busy ? 1.6 : 0), y];
}

const PAINT = { madeira: PAL.floor, chao: "#6f5737", agua: "#46707f", rocha: PAL.wall, areia: "#c8ab78" };

const PALETTE: { k: Kind; label: string; r: number }[] = [
  { k: "crate", label: "Caixa", r: 0.4 }, { k: "barrel", label: "Barril", r: 0.38 }, { k: "powder", label: "Barril de pólvora", r: 0.38 },
  { k: "sack", label: "Saco", r: 0.35 }, { k: "coil", label: "Rolo de corda", r: 0.4 }, { k: "bundle", label: "Fardo", r: 0.5 },
  { k: "chain", label: "Corrente", r: 0.5 }, { k: "stove", label: "Fogão", r: 0.6 }, { k: "table", label: "Mesa", r: 0.7 },
  { k: "hammock", label: "Rede", r: 0.9 }, { k: "chest", label: "Baú", r: 0.45 }, { k: "ladder", label: "Escada", r: 0.6 },
  { k: "cage", label: "Jaula", r: 0.8 }, { k: "lantern", label: "Lanterna", r: 0.25 }, { k: "bones", label: "Ossos", r: 0.4 },
  { k: "puddle", label: "Poça", r: 0.7 },
];

export function makeHold(o: ShipOpts): Maker {
  const h = generateHold(o);
  return (e) => builtHold(h, o, e);
}

export function buildHold(o: ShipOpts): Built {
  return makeHold(o)();
}

function builtHold(h0: Hold, o: ShipOpts, e?: MapEdits): Built {
  const items = editedList(h0.items, "i", e, (it) => ({ k: it.k, x: it.x, y: it.y, r: it.r, a: it.a }));
  const extra = addedOf(e, PALETTE.map((p) => p.k));
  const h: Hold = !e ? h0 : {
    ...h0,
    title: e.title?.trim() || h0.title,
    items: [
      ...items.map(({ o: ob, src }) => (ob.x === src.x && ob.y === src.y && ob.r === src.r && ob.a === src.a ? src : { ...src, x: ob.x, y: ob.y, r: ob.r, a: ob.a })),
      ...extra.map((a) => ({ k: a.k as Kind, x: a.x, y: a.y, r: a.r, a: a.a, s: seedOf(a.id) })),
    ],
  };
  const notes = [h.title, "", h.hook, "", ...h.rooms.map((r) => `${r.num}. ${ROOM[r.kind].name}. ${r.text}`)].join("\n");
  const rooms: Rect[][] = h.rooms.map((r) => {
    // compartimento revelável por clique: uma faixa de células por linha, dentro do piso
    const out: Rect[] = [];
    for (let y = Math.ceil(r.y0); y + 1 <= r.y1 + 1e-6; y++) {
      const w = Math.min(floorHalf(DIMS[o.size].beam, (y - MY) / h.len), floorHalf(DIMS[o.size].beam, (y + 1 - MY) / h.len));
      const x = Math.ceil(h.x0 - w);
      const width = Math.floor(h.x0 + w) - x;
      if (width > 0) out.push({ x, y, w: width, h: 1 });
    }
    return out;
  });
  const built: Built = {
    title: h.title,
    notes,
    cols: h.cols,
    rows: h.rows,
    grid: true,
    bg: PAL.bg,
    scale: { value: 1.5, unit: "m" },
    render: (cell, gm) => renderHold(h, cell, gm, e),
    rooms,
    gmLabels: h.rooms.map((r) => {
      const [x, y] = labelSpot(h, r);
      return { x, y, text: String(r.num), color: "#ffd24a" };
    }),
    walls: h.walls,
    doors: h.doors.map((d) => ({ x1: d.x - 0.5, y1: d.y, x2: d.x + 0.5, y2: d.y, open: d.open, locked: d.locked })),
  };
  return finish(built, e, {
    objects: [...items.map(({ o: ob }) => ob), ...extra],
    palette: PALETTE,
    materials: ["madeira", "chao", "agua", "areia", "rocha"],
    rotate: true,
  }, { fill: "#fff1cf", halo: "rgba(0,0,0,0.8)" });
}
