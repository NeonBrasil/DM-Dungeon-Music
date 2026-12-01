import { test } from "node:test";
import assert from "node:assert/strict";
import { BUILDING_TYPES, generateBuilding, type BuildingSize } from "../client/gen/building.ts";
import { doorSides } from "../client/gen/dungeonEdit.ts";

const SIZES: BuildingSize[] = ["small", "medium", "large"];

test("interiores: todo cômodo é alcançável pela rua e as portas separam duas áreas", () => {
  for (const [type] of BUILDING_TYPES) {
    for (const size of SIZES) {
      for (let i = 0; i < 25; i++) {
        const d = generateBuilding({ seed: `t${i}`, type, size, style: "classic" });
        const tag = `${type}/${size}/t${i}`;
        d.areas.forEach((a, k) => assert.equal(a.id, k, tag));
        for (const a of d.areas) for (const [x, y] of a.cells) assert.equal(d.cellArea[y * d.cols + x], a.id, tag);
        for (const dr of d.doors) {
          const [[ax, ay], [bx, by]] = doorSides(dr);
          assert.equal(d.cellArea[ay * d.cols + ax], dr.a, `${tag} porta lado a`);
          assert.equal(d.cellArea[by * d.cols + bx], dr.b, `${tag} porta lado b`);
          assert.ok(dr.a >= 0 && dr.b >= 0 && dr.a !== dr.b, tag);
        }
        // alcançável a partir da entrada (id 0), contando portas secretas
        const seen = new Set([0]);
        for (let q = [0], k = 0; k < q.length; k++) {
          for (const dr of d.doors) {
            const o = dr.a === q[k] ? dr.b : dr.b === q[k] ? dr.a : -1;
            if (o >= 0 && !seen.has(o)) (seen.add(o), q.push(o));
          }
        }
        assert.equal(seen.size, d.areas.length, `${tag}: cômodos soltos`);
        // numeração 1..n sem repetir
        assert.deepEqual(d.areas.map((a) => a.num).sort((p, q) => p - q), d.areas.map((_, k) => k + 1), tag);
        assert.equal(d.areas[0].num, 1, tag);
        // objetos dentro do cômodo e longe das portas
        for (const a of d.areas) {
          for (const p of a.props) {
            assert.ok(p.x - p.w / 2 >= a.x - 0.03 && p.x + p.w / 2 <= a.x + a.w + 0.03 && p.y - p.h / 2 >= a.y - 0.03 && p.y + p.h / 2 <= a.y + a.h + 0.03, `${tag}: ${p.kind} fora de "${a.name}"`);
          }
        }
        for (const dr of d.doors) {
          const [dx, dy] = dr.horiz ? [0, 1] : [1, 0];
          for (const k of [-2, -1, 0, 1]) {
            const cx = dr.x + dx * k;
            const cy = dr.y + dy * k;
            const id = d.cellArea[cy * d.cols + cx];
            if (id < 0) continue;
            for (const p of d.areas[id].props) {
              if (p.kind === "rug") continue; // tapete pode passar por baixo
              const hit = cx < p.x + p.w / 2 - 0.02 && cx + 1 > p.x - p.w / 2 + 0.02 && cy < p.y + p.h / 2 - 0.02 && cy + 1 > p.y - p.h / 2 + 0.02;
              assert.ok(!hit, `${tag}: ${p.kind} cobre a porta de "${d.areas[id].name}"`);
            }
          }
        }
      }
    }
  }
});

test("interiores: mesma semente, mesma planta; nome vindo do mapa de cima vale", () => {
  const a = generateBuilding({ seed: "x", type: "taverna", size: "medium", style: "classic" });
  const b = generateBuilding({ seed: "x", type: "taverna", size: "medium", style: "dark" });
  assert.deepEqual(a.areas.map((r) => [r.x, r.y, r.w, r.h, r.props.length]), b.areas.map((r) => [r.x, r.y, r.w, r.h, r.props.length]));
  assert.equal(generateBuilding({ seed: "x", type: "casa", size: "small", style: "classic", name: "Forte Cinzento" }).title, "Forte Cinzento");
});
