import { test } from "node:test";
import assert from "node:assert/strict";
import { blockers, buildWild, generateWild } from "../client/gen/wild.ts";
import { buildShip } from "../client/gen/ship.ts";
import { buildHold, generateHold } from "../client/gen/shipHold.ts";
import { crossesWall, visibilityPolygon, type Seg } from "../shared/vision.ts";

const segsOf = (w: number[]): Seg[] => {
  const out: Seg[] = [];
  for (let i = 0; i < w.length; i += 4) out.push([w[i], w[i + 1], w[i + 2], w[i + 3]]);
  return out;
};
const polyArea = (p: number[]) => {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(a) / 2;
};

test("natureza: árvores, pedras grandes e ruínas viram paredes para a iluminação", () => {
  const o = { seed: "arv", biome: "floresta" as const, size: "medium" as const, road: true, water: true, camp: true, ruins: true };
  const w = generateWild(o);
  const walls = blockers(w.items);
  assert.ok(walls.length > 0 && walls.length % 4 === 0);
  assert.deepEqual(buildWild(o).walls, walls); // mesma semente, mesmas paredes
  const trees = w.items.filter((i) => i.k === "tree" || i.k === "pine").length;
  assert.ok(walls.length / 4 >= trees * 4, "cada árvore tem 4 segmentos");
  // quem está no meio da clareira vê mais longe do que quem está colado numa árvore
  const segs = segsOf(walls);
  const bounds = { x0: 0, y0: 0, x1: w.cols, y1: w.rows };
  const c = w.clearings[0];
  const open = polyArea(visibilityPolygon(c.x, c.y, segs, bounds, 0));
  const t = w.items.find((i) => i.k === "tree" && Math.hypot(i.x - c.x, i.y - c.y) > c.rx + 4)!;
  const wood = polyArea(visibilityPolygon(t.x + 1.3, t.y + 1.3, segs, bounds, 0));
  assert.ok(open > wood * 1.5, `clareira ${Math.round(open)} × mata ${Math.round(wood)}`);
  // o tronco barra o caminho pelo meio; as árvores só ficam fora da trilha
  assert.ok(crossesWall(t.x - 3, t.y, t.x + 3, t.y, segs));
  for (const i of w.items.filter((i) => i.k === "tree")) assert.ok(i.x > -3 && i.x < w.cols + 3);
  // arbusto, tufo e flor não bloqueiam
  assert.equal(blockers([{ k: "bush", x: 5, y: 5, r: 1, a: 0, s: 1 }, { k: "tuft", x: 5, y: 5, r: 1, a: 0, s: 1 }, { k: "flower", x: 5, y: 5, r: 1, a: 0, s: 1 }]).length, 0);
});

test("porão: compartimentos fechados por anteparas com porta, objetos dentro do casco, escada sob as escotilhas", () => {
  for (const size of ["small", "medium", "large"] as const) {
    for (const sea of ["day", "storm", "night"] as const) {
      const h = generateHold({ seed: `p-${size}`, size, sea, level: "hold" });
      const segs = segsOf(h.walls);
      assert.ok(h.rooms.length >= 3);
      assert.equal(h.doors.length, h.rooms.length - 1);
      // numeração 1..n da proa à popa, sem buracos entre compartimentos
      h.rooms.forEach((r, i) => {
        assert.equal(r.num, i + 1);
        if (i) assert.ok(Math.abs(r.y0 - h.rooms[i - 1].y1) < 1e-9);
      });
      // cada porta fica no meio de uma antepara: passar pelo vão não cruza parede, passar ao lado cruza
      for (const d of h.doors) {
        assert.ok(!crossesWall(d.x, d.y - 1, d.x, d.y + 1, segs), `porta em ${d.x},${d.y} fechada por parede`);
        assert.ok(crossesWall(d.x + 1.2, d.y - 1, d.x + 1.2, d.y + 1, segs) || crossesWall(d.x - 1.2, d.y - 1, d.x - 1.2, d.y + 1, segs));
      }
      // da proa à popa só se passa pelas portas: uma linha reta do primeiro ao último compartimento esbarra no casco ou nas anteparas
      const first = h.rooms[0];
      const last = h.rooms[h.rooms.length - 1];
      assert.ok(crossesWall(h.x0 + 2, (first.y0 + first.y1) / 2, h.x0 + 2, (last.y0 + last.y1) / 2, segs));
      for (const it of h.items) {
        assert.ok(it.x > 0 && it.y > 0 && it.x < h.cols && it.y < h.rows, `${it.k} fora do mapa`);
        for (const d of h.doors) if (it.k !== "puddle" && it.k !== "lantern" && it.k !== "bones" && it.k !== "chain") assert.ok(Math.hypot(it.x - d.x, it.y - d.y) > 0.9, `${it.k} em cima da porta`);
      }
      assert.ok(h.items.some((i) => i.k === "ladder"), "escada para o convés");
    }
  }
});

test("navio: as escotilhas do convés levam ao porão do mesmo navio", () => {
  const deck = buildShip({ seed: "liga", size: "medium", sea: "day" });
  const link = deck.links![0].link;
  assert.equal(link.kind, "ship");
  assert.equal(link.params.level, "hold");
  assert.equal(link.seed, "liga");
  const hold = buildHold({ seed: link.seed, size: link.params.size as "medium", sea: link.params.sea as "day", name: link.params.name as string, level: "hold" });
  assert.equal(hold.title, `Porão: ${deck.title}`);
  assert.ok(hold.walls!.length > 0 && hold.doors!.length > 0 && hold.rooms!.length === hold.gmLabels!.length);
  // sem nome vindo do mapa de cima, o porão usa o mesmo nome sorteado do convés
  assert.equal(buildHold({ seed: "liga", size: "medium", sea: "day", level: "hold" }).title, `Porão: ${deck.title}`);
});
