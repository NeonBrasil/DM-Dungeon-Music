import { test } from "node:test";
import assert from "node:assert/strict";
import { templateOrigin } from "../client/table/board/templates.ts";

const gs = 70;
const tok = (x: number, y: number, size = 1) => ({ kind: "token" as const, x, y, w: gs * size, h: gs * size });

test("molde sai do centro do token, mesmo clicando perto da borda", () => {
  const list = [tok(630, 630)];
  assert.deepEqual(templateOrigin(list, 636, 640, gs, false), [665, 665]);
  assert.deepEqual(templateOrigin(list, 699, 699, gs, false), [665, 665]);
  // token grande (2×2): centro é a aresta da grade, e é isso mesmo
  assert.deepEqual(templateOrigin([tok(140, 140, 2)], 150, 150, gs, false), [210, 210]);
});

test("sem token a origem prende na aresta da grade; Alt usa o ponto livre", () => {
  const list = [tok(630, 630)];
  assert.deepEqual(templateOrigin(list, 1013, 421, gs, false), [980, 420]);
  assert.deepEqual(templateOrigin(list, 636, 640, gs, true), [636, 640]);
  assert.deepEqual(templateOrigin([], 100, 100, gs, false), [70, 70]);
});

test("só tokens contam; com dois sobrepostos vale o de cima", () => {
  const img = { kind: "image" as const, x: 0, y: 0, w: 2100, h: 1400 };
  assert.deepEqual(templateOrigin([img], 36, 40, gs, false), [70, 70]);
  const top = tok(650, 650);
  assert.deepEqual(templateOrigin([tok(630, 630), top], 660, 660, gs, false), [685, 685]);
});
