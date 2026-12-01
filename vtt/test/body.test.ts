// Corpo (boneco) e cicatrizes: efeitos nos números, golpes que pioram a parte e a tabela d20 (quanto menor, melhor).
import { test } from "node:test";
import assert from "node:assert/strict";
import { atLeast, bodyData, bodyFx, locationOf, resolveScar, SCARS, speedWith, worsen } from "../shared/body.ts";
import { bodyAttack } from "../shared/combat.ts";

test("efeitos somam: braço aleijado dá desvantagem com arma; olho perdido, −2 à distância; pernas mudam CA e deslocamento", () => {
  const fx = bodyFx({ braco_d: { state: "aleijada" }, cabeca: { state: "perdida" }, perna_e: { state: "aleijada" }, tronco: { state: "ferida" } });
  assert.deepEqual([fx.ca, fx.init, fx.atkRanged, fx.disWeapon], [-2, 0, -2, ["braço direito aleijado"]]);
  // espada (corpo a corpo) sofre só o braço; arco também o olho; magia à distância só o olho
  assert.deepEqual(bodyAttack(fx, { spell: false, range: { reach: 1.5 } }), { bonus: 0, dis: ["braço direito aleijado"] });
  assert.deepEqual(bodyAttack(fx, { spell: false, range: { normal: 24, long: 96 } }), { bonus: -2, dis: ["braço direito aleijado"] });
  assert.deepEqual(bodyAttack(fx, { spell: true, range: { normal: 36 } }), { bonus: -2, dis: [] });
  assert.equal(speedWith("9 m", fx), "4,5 m");
  assert.equal(speedWith("9 m", bodyFx({ perna_d: { state: "ferida" } })), "7,5 m");
  assert.equal(speedWith("9 m", bodyFx({ perna_d: { state: "perdida" }, perna_e: { state: "perdida" } })), "1,5 m");
  assert.equal(speedWith("30 ft", bodyFx({ perna_d: { state: "aleijada" } })), "15 ft");
  assert.equal(speedWith("9 m", bodyFx({})), null);
  // prótese cibernética ajuda; corpo vazio ou inválido não muda nada
  assert.equal(bodyFx({ braco_e: { state: "protese", protese: "cibernetica" } }).atkWeapon, 1);
  assert.deepEqual(bodyData("lixo", null), { ca_corpo: 0, init_corpo: 0 });
});

test("marcas [ca+1] e [init-1] escritas nas cicatrizes entram na CA e na iniciativa", () => {
  const scars = [{ name: "Pele endurecida", efeito: "+1 de CA permanente. [ca+1]" }, { name: "Lerdo", efeito: "[init−2] e [INIT+1]" }];
  assert.deepEqual(bodyData({ tronco: { state: "ferida" } }, scars), { ca_corpo: 0, init_corpo: -1 });
});

test("golpe piora um degrau; só crítico arranca; tronco nunca sai; prótese aguenta (só crítico mirado a arranca)", () => {
  assert.equal(worsen("braco_d", undefined, 1, false).state, "ferida");
  assert.equal(worsen("braco_d", { state: "aleijada" }, 1, false).state, "aleijada");
  assert.equal(worsen("braco_d", { state: "aleijada" }, 1, true).state, "perdida");
  assert.equal(worsen("braco_d", undefined, 2, true).state, "aleijada");
  assert.equal(worsen("tronco", { state: "aleijada" }, 2, true).state, "aleijada");
  assert.equal(worsen("perna_e", { state: "protese", protese: "mecanica" }, 1, true).state, "protese");
  assert.equal(worsen("perna_e", { state: "protese", protese: "mecanica" }, 2, true).state, "perdida");
  assert.equal(worsen("cabeca", { state: "ferida", nota: "pedrada" }, 1, false).nota, "pedrada");
  // cicatriz: "ao menos" esse estado; não melhora o que já está pior
  assert.equal(atLeast("perna_d", { state: "perdida" }, "aleijada").state, "perdida");
  assert.equal(atLeast("tronco", undefined, "perdida").state, "aleijada");
  assert.equal(atLeast("braco_e", { state: "protese", protese: "magica" }, "ferida").state, "protese");
});

test("local do golpe no d20 e tabela de cicatrizes: quanto menor, melhor", () => {
  assert.deepEqual([1, 2, 3, 8, 9, 12, 15, 18, 20].map(locationOf), ["cabeca", "cabeca", "tronco", "tronco", "braco_d", "braco_e", "perna_d", "perna_e", "perna_e"]);
  assert.equal(SCARS.length, 20);
  // 1–10 sem parte; 11–16 ferida ou aleijada; 17–20 perdida
  SCARS.forEach((s, i) => {
    const n = i + 1;
    if (n <= 10) assert.equal(s.part, undefined, `${n}. ${s.name}`);
    else if (n <= 16) assert.ok(s.state === "ferida" || s.state === "aleijada", `${n}. ${s.name}`);
    else assert.equal(s.state, "perdida", `${n}. ${s.name}`);
  });
  const one = (v: number) => () => v;
  assert.deepEqual(resolveScar(1, one(1)).rows, [{ name: "Renascido", efeito: SCARS[0].efeito }]);
  const leg = resolveScar(14, one(2));
  assert.deepEqual([leg.part, leg.state, leg.rows[0].name], ["perna_e", "aleijada", "Perna manca (perna esquerda)"]);
  // 20: local pelo d20 (5 → tronco, que não sai: fica aleijado) e um trauma
  const worst = resolveScar(20, (sides) => (sides === 20 ? 5 : 1));
  assert.deepEqual([worst.part, worst.state, worst.rows.map((r) => r.name)], ["tronco", "aleijada", ["Despedaçado (tronco)", "Pesadelos"]]);
});
