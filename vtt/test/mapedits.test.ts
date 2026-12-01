// Edição à mão de qualquer mapa gerado: objetos movidos/apagados/novos, pintura, paredes, portas, nomes,
// a chave de salvar na campanha e a masmorra guardada. Sem edição, o mapa sai igual ao gerado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyEdits, isEmpty, mapId, type MapEdits, normalizeEdits, rockWalls } from "../client/gen/edits.ts";
import { KINDS } from "../client/gen/kinds.ts";
import { makeWild } from "../client/gen/wild.ts";
import { makeRegion } from "../client/gen/region.ts";
import { makeCity } from "../client/gen/city.ts";
import { makeCave } from "../client/gen/cave.ts";
import { makeShip } from "../client/gen/ship.ts";
import { makeDungeon } from "../client/gen/buildDungeon.ts";
import { packDungeon, removeArea, unpackDungeon } from "../client/gen/dungeonEdit.ts";

const edits = (p: Partial<MapEdits>): MapEdits => ({ ...emptyEdits(), ...p });

test("todo gerador traz o editor (objetos, paleta, pincéis) e sem edição devolve o mesmo mapa", () => {
  for (const k of KINDS) {
    const make = k.make({ ...k.defaults, seed: "ed" });
    const a = make();
    const b = make(emptyEdits());
    assert.ok(a.edit && a.edit.palette.length > 0 && a.edit.materials.length > 0, `${k.id}: sem editor`);
    assert.ok(a.edit.objects.length > 0, `${k.id}: nenhum objeto para mexer`);
    assert.equal(new Set(a.edit.objects.map((o) => o.id)).size, a.edit.objects.length, `${k.id}: id repetido`);
    assert.deepEqual([b.title, b.notes, b.walls, b.doors, b.links], [a.title, a.notes, a.walls, a.doors, a.links], k.id);
  }
});

test("natureza: mover e apagar árvore muda as paredes; objeto novo bloqueia; rocha pintada vira parede; título novo", () => {
  const make = makeWild({ seed: "ed", biome: "floresta", size: "small", road: true, water: true, camp: true, ruins: false });
  const base = make();
  const tree = base.edit!.objects.find((o) => o.k === "tree")!;
  const moved = make(edits({ objs: { [tree.id]: { x: tree.x + 3, y: tree.y } } }));
  assert.notDeepEqual(moved.walls, base.walls);
  assert.equal(moved.walls!.length, base.walls!.length);
  assert.equal(moved.edit!.objects.find((o) => o.id === tree.id)!.x, tree.x + 3);
  const gone = make(edits({ objs: { [tree.id]: { del: true } } }));
  assert.ok(gone.walls!.length < base.walls!.length);
  assert.ok(!gone.edit!.objects.some((o) => o.id === tree.id));
  const added = make(edits({ added: [{ id: "n1", k: "tent", x: 5, y: 5, r: 1.1, a: 0 }] }));
  assert.equal(added.walls!.length, base.walls!.length + 16); // tenda = retângulo de 4 lados
  assert.ok(added.edit!.objects.some((o) => o.id === "n1" && o.added));
  const rock = make(edits({ paint: { "2,2": "rocha", "3,2": "rocha" }, walls: [0, 0, 4, 0], title: "Bosque Novo" }));
  assert.deepEqual(rock.walls!.slice(base.walls!.length), [...rockWalls(new Set(["2,2", "3,2"])), 0, 0, 4, 0]);
  assert.equal(rock.title, "Bosque Novo");
  assert.match(rock.notes!, /^Bosque Novo/);
});

test("rocha pintada: bordas emendadas em linhas retas", () => {
  assert.deepEqual(rockWalls(new Set(["0,0", "1,0"])).sort(), [0, 0, 2, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 0, 2, 1].sort());
});

test("portas desenhadas viram portas da página com o tipo certo", () => {
  const make = makeShip({ seed: "ed", size: "medium", sea: "day" });
  const b = make(edits({ doors: [{ x1: 1, y1: 1, x2: 2, y2: 1, type: "locked" }, { x1: 3, y1: 3, x2: 3, y2: 4, type: "secret" }] }));
  assert.deepEqual(b.doors!.map((d) => [d.locked, d.secret]), [[true, false], [false, true]]);
});

test("navio: apagar canhão e pôr barril mexem na lista do convés; o porão do marcador não muda ao renomear", () => {
  const make = makeShip({ seed: "ed", size: "medium", sea: "day" });
  const base = make();
  const cannons = base.edit!.objects.filter((o) => o.k === "cannon");
  assert.equal(cannons.length, 8);
  assert.ok(cannons.some((c) => Math.abs(c.a - Math.PI) < 1e-9) && cannons.some((c) => c.a === 0)); // uma borda de cada lado
  const b = make(edits({ objs: { [cannons[0].id]: { del: true } }, added: [{ id: "b1", k: "barrel", x: 10, y: 20, r: 0.38, a: 0 }], title: "Gaivota" }));
  assert.equal(b.edit!.objects.filter((o) => o.k === "cannon").length, 7);
  assert.equal(b.title, "Gaivota");
  assert.deepEqual(b.links, base.links);
});

test("região: renomear e mover vila mantém a semente da cidade; vila nova abre cidade própria", () => {
  const make = makeRegion({ seed: "ed", shape: "coast", size: "small", hex: false, style: "parchment" });
  const base = make();
  const town = base.edit!.objects.find((o) => o.k === "town" || o.k === "village")!;
  const link = base.links!.find((l) => l.link.kind === "city" && l.link.label === town.name)!;
  const b = make(edits({ names: { [town.id]: "Pedra Branca" }, objs: { [town.id]: { x: town.x + 2, y: town.y } } }));
  const moved = b.links!.find((l) => l.link.label === "Pedra Branca")!;
  assert.equal(moved.link.seed, link.link.seed);
  assert.equal(moved.link.params.name, "Pedra Branca");
  assert.ok(Math.abs(moved.x - (link.x + 2)) < 1e-9);
  const added = make(edits({ added: [{ id: "v9", k: "village", x: 10, y: 10, r: 0.2, a: 0 }] }));
  const fresh = added.links!.find((l) => l.link.seed === "ed:v9")!;
  assert.equal(fresh.link.kind, "city");
  assert.equal(added.edit!.objects.find((o) => o.id === "v9")!.name, fresh.link.label);
});

test("cidade: mover casa e renomear bairro; o marcador da masmorra não muda com o nome novo da cidade", () => {
  const make = makeCity({ seed: "ed", size: "town", walls: true, citadel: true, river: false, coast: false, style: "parchment" });
  const base = make();
  const house = base.edit!.objects.find((o) => o.k === "house")!;
  const label = base.edit!.objects.find((o) => o.k === "label")!;
  const b = make(edits({ objs: { [house.id]: { x: house.x + 1, a: 0.5 } }, names: { [label.id]: "Bairro Novo" }, title: "Vila Nova" }));
  const h = b.edit!.objects.find((o) => o.id === house.id)!;
  assert.deepEqual([h.x, h.a], [house.x + 1, 0.5]);
  assert.equal(b.edit!.objects.find((o) => o.id === label.id)!.name, "Bairro Novo");
  assert.equal(b.title, "Vila Nova");
  assert.deepEqual(b.links, base.links);
});

test("caverna: pincel de rocha fecha piso de verdade (paredes mudam) e chão abre passagem", () => {
  const make = makeCave({ seed: "ed", size: "small", style: "dark", water: true, open: 3 });
  const base = make();
  assert.ok(base.edit!.nativePaint);
  const paint: MapEdits["paint"] = {};
  for (let x = 0; x < base.cols; x++) for (let y = 0; y < base.rows; y++) paint[`${x},${y}`] = "rocha";
  const solid = make(edits({ paint }));
  assert.deepEqual(solid.walls, []); // tudo rocha: nenhum contorno de piso
  assert.notDeepEqual(make(edits({ paint: { "1,1": "chao", "2,1": "chao" } })).walls, base.walls);
});

test("masmorra: objetos presos à sala certa mesmo depois de apagar outra sala; guardada e reaberta igual", () => {
  const make = makeDungeon({ seed: "ed", size: "medium", theme: "cripta", style: "classic" });
  const base = make();
  const d = base.editable!.dungeon;
  const ai = d.areas.findIndex((a, i) => i > 0 && a.props.length > 0);
  assert.ok(ai > 0, "precisa de uma sala com objeto depois da primeira");
  const prop = base.edit!.objects.find((o) => o.id === `p${d.areas[ai].uid}:0`)!;
  const e = edits({ objs: { [prop.id]: { x: prop.x + 0.5 } } });
  // apaga a primeira área: os índices andam, mas o id (uid) do objeto continua apontando para a mesma sala
  const without = removeArea(d, 0);
  const b = make(e, without);
  assert.equal(b.edit!.objects.find((o) => o.id === prop.id)!.x, prop.x + 0.5);
  const back = unpackDungeon(JSON.parse(JSON.stringify(packDungeon(without))))!;
  assert.deepEqual([...back.cellArea], [...without.cellArea]);
  assert.deepEqual(make(e, back).edit!.objects, b.edit!.objects);
  assert.equal(unpackDungeon({ areas: "x" }), null);
});

test("chave de salvar: mesma para os mesmos parâmetros em qualquer ordem; muda com semente/parâmetro", () => {
  const a = mapId("city", "s1", { size: "town", walls: true, nested: { b: 1, a: 2 } });
  assert.equal(a, mapId("city", "s1", { nested: { a: 2, b: 1 }, walls: true, size: "town" }));
  assert.notEqual(a, mapId("city", "s2", { size: "town", walls: true, nested: { b: 1, a: 2 } }));
  assert.notEqual(a, mapId("city", "s1", { size: "city", walls: true, nested: { b: 1, a: 2 } }));
  assert.match(a, /^[a-z0-9_-]{1,40}$/i);
  assert.ok(isEmpty(normalizeEdits(null)) && isEmpty(normalizeEdits({ objs: "x", walls: 3 })));
  assert.ok(!isEmpty(normalizeEdits({ title: "X" })));
});
