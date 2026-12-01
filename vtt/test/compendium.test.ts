// Compêndio do mestre: nomes aceitos pela rota e consistência dos dados (escritos à mão ou do SRD).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse } from "../shared/dice.ts";
import type { Item, Monster } from "../shared/compendium.ts";
import { compendium } from "../server/compendium/index.ts";
import { avg } from "../server/compendium/author.ts";

const load = <T>(name: string) => JSON.parse(compendium(name)!) as T[];
const mod = (v: number) => Math.floor((v - 10) / 2);

test("rota: só os quatro nomes conhecidos", () => {
  for (const n of ["bestiary-dnd", "bestiary-sw", "items-dnd", "items-sw"]) assert.ok(load(n).length > 0, n);
  for (const n of ["__proto__", "constructor", "hasOwnProperty", "spells", ""]) assert.equal(compendium(n), null, n);
});

test("média de dano como nos livros", () => {
  assert.equal(avg("2d6+3"), 10);
  assert.equal(avg("1d8+1d6"), 8);
  assert.equal(avg("1d4-1"), 1);
  assert.equal(avg("4d10"), 22);
});

test("bestiário Star Wars: ids únicos, dados válidos, bônus de ataque coerente", () => {
  const sw = load<Monster>("bestiary-sw");
  const dnd = new Set(load<Monster>("bestiary-dnd").map((m) => m.id));
  const ids = new Set<string>();
  for (const m of sw) {
    assert.ok(m.id.startsWith("sw-") && !ids.has(m.id) && !dnd.has(m.id), `id ${m.id}`);
    ids.add(m.id);
    assert.ok(m.group && m.xp > 0 && m.hp > 0 && m.token > 0, `campos de ${m.name}`);
    assert.equal(m.abil.length, 6, m.name);
    for (const a of m.actions) {
      if (a.dmg) assert.doesNotThrow(() => parse(a.dmg!), `${m.name}: ${a.name} (${a.dmg})`);
      // acerto = proficiência + modificador de algum atributo
      if (a.atk !== undefined) assert.ok(m.abil.some((v) => m.pb + mod(v) === a.atk), `${m.name}: ${a.name} +${a.atk}`);
    }
  }
});

test("itens: ids únicos; armas têm dano válido", () => {
  for (const name of ["items-dnd", "items-sw"]) {
    const items = load<Item>(name);
    assert.equal(new Set(items.map((i) => i.id)).size, items.length, name);
    for (const i of items) {
      assert.ok(i.name && i.cat, `${name}: ${i.id}`);
      if (i.abil) assert.ok(i.dmg, `${name}: ${i.id} sem dano`);
      if (i.dmg) assert.doesNotThrow(() => parse(i.dmg!), `${name}: ${i.id} (${i.dmg})`);
    }
  }
});

test("bestiário D&D: ataque com dano escrito no texto também tem o dano na ação", () => {
  for (const m of load<Monster>("bestiary-dnd")) {
    for (const a of m.actions) {
      if (a.atk === undefined) continue;
      const written = /Hit:[^.]*?\b\d+ \((\d+d\d+(?: ?[+-] ?\d+)?)\)/.exec(a.desc)?.[1].replace(/ /g, "");
      if (written) assert.ok(a.dmg, `${m.name}: ${a.name} tem "${written}" no texto e nenhum dano`);
      if (a.dmg) assert.doesNotThrow(() => parse(a.dmg!), `${m.name}: ${a.name} (${a.dmg})`);
    }
  }
  const spear = load<Monster>("bestiary-dnd").find((m) => m.id === "guard")!.actions.find((a) => a.name === "Spear")!;
  assert.equal(spear.dmg, "1d6+1");
});

test("armas mágicas D&D: toda arma do SRD tem arma-base, dados válidos e vira linha de ataque", async () => {
  const { baseWeapons, weaponChoices, weaponRows } = await import("../shared/compendium.ts");
  const items = load<Item>("items-dnd");
  const bases = baseWeapons(items);
  const magic = items.filter((i) => i.cat === "Itens mágicos" && /^Weapon/.test(i.sub ?? ""));
  assert.equal(magic.length, 33);
  for (const it of magic) {
    assert.ok(it.magic, `${it.name} sem dados de arma mágica`);
    const choices = weaponChoices(it, items);
    assert.ok(choices.length > 0, `${it.name} sem arma-base`);
    for (const b of choices) {
      const rows = weaponRows(it, b);
      assert.ok(rows.length >= 1);
      for (const r of rows) {
        assert.ok(r.name && r.dmg, `${it.name}: linha vazia`);
        assert.doesNotThrow(() => parse(r.dmg.replace(/@\{[^}]+\}/g, "1")), `${it.name}/${b.name}: ${r.dmg}`);
        assert.match(r.alcance, /\d/, `${it.name}: alcance`);
      }
    }
  }
  assert.ok(bases.length >= 36);
  const by = (id: string) => items.find((i) => i.id === id)!;
  // Flame Tongue: espada comum + linha "em chamas" com 2d6 de fogo
  const ft = weaponRows(by("magic-flame-tongue"), bases.find((b) => b.id === "longsword")!);
  assert.equal(ft[0].dmg, "1d8 + @{str_mod}");
  assert.equal(ft[1].dmg, "1d8 + 2d6 + @{str_mod}");
  assert.match(ft[1].kind, /cortante \+ fogo/);
  // +3: acerto e dano; arma de distância usa Destreza e o alcance da arma
  const bow = weaponRows(by("magic-weapon-3"), bases.find((b) => b.id === "longbow")!)[0];
  assert.equal(bow.atk, "@{dex_mod} + @{pb} + 3");
  assert.equal(bow.dmg, "1d8 + 3 + @{dex_mod}");
  assert.equal(bow.alcance, "45/180 m");
  // Sun Blade: radiante no lugar do tipo da arma; Javelin: o relâmpago é um efeito sem acerto
  assert.equal(weaponRows(by("magic-sun-blade"), bases.find((b) => b.id === "longsword")!)[0].kind, "radiante");
  const jav = weaponRows(by("magic-javelin-of-lightning"), bases.find((b) => b.id === "javelin")!);
  assert.equal(jav[1].atk, "");
  assert.equal(jav[1].dmg, "4d6");
  // arma comum continua dando a mesma linha de antes
  const dagger = weaponRows(by("dagger"), by("dagger"))[0];
  assert.deepEqual([dagger.name, dagger.atk, dagger.dmg, dagger.kind], ["Dagger", "@{dex_mod} + @{pb}", "1d4 + @{dex_mod}", "perfurante"]);
});

test("criaturas desta mesa (D&D) e ataques a mais: ids, pastas e acerto = proficiência + atributo", async () => {
  const { EXTRA_ATTACKS } = await import("../server/compendium/extra-attacks.ts");
  const dnd = load<Monster>("bestiary-dnd");
  const sw = load<Monster>("bestiary-sw");
  const coherent = (m: Monster, a: Monster["actions"][number]) => {
    if (a.dmg) assert.doesNotThrow(() => parse(a.dmg!), `${m.name}: ${a.name} (${a.dmg})`);
    if (a.atk !== undefined) assert.ok(m.abil.some((v) => m.pb + mod(v) === a.atk), `${m.name}: ${a.name} +${a.atk}`);
  };
  const mesa = dnd.filter((m) => m.id.startsWith("mesa-"));
  assert.ok(mesa.length >= 35, `só ${mesa.length} criaturas da mesa`);
  assert.equal(new Set(dnd.map((m) => m.id)).size, dnd.length, "id repetido no bestiário D&D");
  for (const m of mesa) {
    assert.ok(["NPCs por nível", "Sombrio e punk", "Clássicas extras"].includes(m.group!), `pasta de ${m.name}`);
    assert.ok(m.xp > 0 && m.hp > 0 && m.token > 0 && m.abil.length === 6, `campos de ${m.name}`);
    m.actions.forEach((a) => coherent(m, a));
  }
  assert.ok(dnd.filter((m) => m.group === "SRD 5.1").length >= 334);
  // toda criatura com ataque a mais existe e as linhas novas também são coerentes
  for (const [sys, list] of [["dnd", dnd], ["sw", sw]] as const) {
    for (const [id, adds] of Object.entries(EXTRA_ATTACKS[sys])) {
      const m = list.find((x) => x.id === id);
      assert.ok(m, `${sys}: ${id} não existe`);
      const fresh = m!.actions.slice(-adds.length);
      fresh.forEach((a) => coherent(m!, a));
      assert.equal(new Set(m!.actions.map((a) => a.name)).size, m!.actions.length, `${m!.name}: ação repetida`);
    }
  }
  // exemplo: guarda do SRD (Des 12, proficiência +2) ganha besta leve +3, 1d8+1
  const guard = dnd.find((m) => m.id === "guard")!.actions.at(-1)!;
  assert.deepEqual([guard.name, guard.atk, guard.dmg], ["Besta leve", 3, "1d8+1"]);
});

test("ataques naturais, poderes e armas novas viram linha de ataque; poder com salvaguarda não rola acerto", async () => {
  const { weaponChoices, weaponRows } = await import("../shared/compendium.ts");
  const { damageType, parseSave } = await import("../shared/combat.ts");
  for (const name of ["items-dnd", "items-sw"]) {
    const items = load<Item>(name);
    const fresh = items.filter((i) => /^(mesa|sw)-/.test(i.id) && i.abil);
    assert.ok(fresh.length >= 25, `${name}: só ${fresh.length}`);
    for (const it of fresh) {
      const [base] = weaponChoices(it, items);
      assert.ok(base, `${it.name} não vira ataque`);
      const [row] = weaponRows(it, base);
      assert.match(row.alcance, /\d/, `${it.name}: alcance`);
      assert.ok(damageType(row.kind), `${it.name}: tipo "${row.kind}" não reconhecido pelo combate`);
      if (it.save) {
        assert.equal(row.atk, "", `${it.name}: salvaguarda não tem acerto`);
        assert.equal(row.dmg, it.dmg);
        assert.ok(parseSave(row.kind).save, `${it.name}: combate não acha a salvaguarda em "${row.kind}"`);
        assert.equal(parseSave(row.kind).half, !!it.save.half, `${it.name}: metade`);
      } else {
        assert.equal(row.atk, `@{${it.abil}_mod} + @{pb}`);
      }
    }
  }
  const dnd = load<Item>("items-dnd");
  const fire = weaponRows(dnd.find((i) => i.id === "mesa-sopro-fogo")!, dnd.find((i) => i.id === "mesa-sopro-fogo")!)[0];
  assert.deepEqual([fire.atk, fire.dmg, fire.alcance], ["", "2d6", "4,5 m"]);
  assert.equal(parseSave(fire.kind).save, "des");
  const rev = dnd.find((i) => i.id === "mesa-revolver")!;
  assert.deepEqual(weaponRows(rev, rev).map((r) => [r.dmg, r.alcance]), [["2d8 + @{dex_mod}", "12/36 m"]]);
});

test("Dar como ataque em ficha Nightfall: atributo em português e bônus de treino no lugar da proficiência", async () => {
  const { rowForTemplate, weaponRows } = await import("../shared/compendium.ts");
  const { sheetActions } = await import("../shared/combat.ts");
  const { NIGHTFALL } = await import("../client/sheets/templates.ts");
  const items = load<Item>("items-dnd");
  const claws = items.find((i) => i.id === "mesa-garras")!;
  const [row] = weaponRows(claws, claws).map(({ dice: _, ...r }) => rowForTemplate(r, "nightfall"));
  assert.deepEqual([row.atk, row.dmg], ["@{for_mod} + @{bt}", "1d4 + @{for_mod}"]);
  const [a] = sheetActions(NIGHTFALL, { for: 14, nivel: 1, attacks: [row] });
  assert.deepEqual([a.test, a.dmg], [{ kind: "d20", expr: "1d20 + (2 + 2)" }, "(1d4 + 2)"]);
  // outras fichas recebem a linha como estava; sabedoria e carisma também trocam de nome
  assert.equal(rowForTemplate(row, "dnd5e"), row);
  assert.equal(rowForTemplate({ atk: "@{wis_mod} + @{pb}", dmg: "1d8 + @{cha_mod}" }, "nightfall").dmg, "1d8 + @{car_mod}");
});
