// Coloca um mapa gerado na mesa: imagem na camada do mapa, rótulos do mestre, névoa e notas.
import { newId } from "../../shared/util.ts";
import type { Page, WorldLink } from "../../shared/types.ts";
import { api, game, uploadFile } from "../game.ts";
import { blankPage } from "../table/TopBar.tsx";
import { ui } from "../table/ui.ts";
import type { SendOptions } from "./GeneratorStudio.tsx";
import type { Built } from "./types.ts";

const GS = 70;
const MAX_PX = 7000;

/** Desenha o mapa (sem números nem segredos) e manda a imagem para a campanha. */
async function uploadMap(b: Built): Promise<string> {
  const cell = Math.min(GS, Math.floor(MAX_PX / Math.max(b.cols, b.rows)));
  const cv = b.render(cell, false);
  const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, "image/png"));
  if (!blob) throw new Error("falha ao gerar a imagem");
  const slug = b.title.normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase().slice(0, 40) || "mapa";
  return uploadFile(blob, `${slug}.png`);
}

const doorsOf = (b: Built, gs: number) => b.doors?.map((d) => ({
  id: newId(8), x1: d.x1 * gs, y1: d.y1 * gs, x2: d.x2 * gs, y2: d.y2 * gs, open: !!d.open, locked: d.locked, secret: d.secret, seeThrough: d.seeThrough, seal: d.seal,
}));

/**
 * Página que veio do gerador, depois de editar o mapa: troca a imagem do mapa, as paredes, as portas e as salas
 * da névoa. Tokens, desenhos, rótulos e notas ficam; a névoa revelada fica se o tamanho não mudou.
 */
export async function updatePage(b: Built, pageId: string, source: WorldLink) {
  const s = game.get();
  const page = s.colls.pages[pageId];
  if (!page) throw new Error("A página não existe mais.");
  const url = await uploadMap(b);
  const gs = page.gridSize || GS;
  const resized = page.cols !== b.cols || page.rows !== b.rows;
  api.update("pages", pageId, {
    cols: b.cols, rows: b.rows,
    walls: b.walls?.map((v) => Math.round(v * gs * 10) / 10) ?? null,
    doors: doorsOf(b, gs) ?? null,
    rooms: b.rooms ?? null,
    source,
    ...(resized ? { fog: "" } : {}),
    ...(b.walls && !page.light ? { light: { on: false, global: false, explore: true } } : {}),
  });
  // a imagem do mapa: a que o gerador pôs no canto (camada do mapa); sem ela, uma nova
  const img = Object.values(s.colls.graphics).find((g) => g.pageId === pageId && g.layer === "map" && g.kind === "image" && g.x === 0 && g.y === 0);
  if (img) api.update("graphics", img.id, { src: url, w: b.cols * gs, h: b.rows * gs, name: b.title });
  else {
    api.create("graphics", {
      id: newId(), pageId, layer: "map", z: 0, kind: "image", x: 0, y: 0, w: b.cols * gs, h: b.rows * gs, src: url, name: b.title, controlledBy: [], locked: true,
    });
  }
  ui.set({ viewPageId: pageId, generator: null, genPreset: null, genPage: null });
}

export async function sendToTable(b: Built, o: SendOptions) {
  const url = await uploadMap(b);

  const pages = Object.values(game.get().colls.pages);
  const order = pages.reduce((m, p) => Math.max(m, p.order), 0) + 1;
  const page: Page = {
    ...blankPage(b.title, order),
    cols: b.cols,
    rows: b.rows,
    gridSize: GS,
    grid: b.grid ? "square" : "none",
    bg: b.bg,
    scale: b.scale.value,
    unit: b.scale.unit,
    fogOn: o.fog && !!b.rooms,
    fog: "",
    walls: b.walls?.map((v) => Math.round(v * GS * 10) / 10),
    doors: doorsOf(b, GS),
    light: b.walls ? { on: o.light, global: false, explore: true } : undefined,
    rooms: b.rooms,
    source: o.source,
  };
  api.create("pages", page);
  api.create("graphics", {
    id: newId(), pageId: page.id, layer: "map", z: 0, kind: "image",
    x: 0, y: 0, w: b.cols * GS, h: b.rows * GS, src: url, name: b.title, controlledBy: [], locked: true,
  });
  let z = 0;
  for (const l of b.gmLabels ?? []) {
    const size = (l.size ?? 0.6) * GS;
    api.create("graphics", {
      id: newId(), pageId: page.id, layer: "gm", z: z++, kind: "text", text: l.text, color: l.color,
      x: l.x * GS - size, y: l.y * GS - size / 2, w: size * 2, h: size, controlledBy: [],
    });
  }
  // marcadores do mestre que abrem o lugar (ou levam à página dele, se já existir)
  const markH = Math.max(0.9, Math.max(b.cols, b.rows) / 70); // mapas grandes: letra maior (lê no zoom de página inteira)
  for (const l of o.marks ? b.links ?? [] : []) {
    const h = GS * markH;
    const w = Math.max(h, l.link.label.length * h * 0.62);
    api.create("graphics", {
      id: newId(), pageId: page.id, layer: "gm", z: z++, kind: "text", text: l.link.label, color: "#ffd24a",
      x: l.x * GS - w / 2, y: (l.y + 0.6) * GS, w, h, controlledBy: [], link: l.link,
    });
  }
  if (b.notes) api.create("handouts", { id: newId(), name: b.title, text: b.notes, shared: false });
  ui.set({ viewPageId: page.id, generator: null, genPreset: null, layer: "tokens", tool: o.fog && b.rooms ? "fog" : "select", fogShape: "room", fogMode: "reveal" });
}
