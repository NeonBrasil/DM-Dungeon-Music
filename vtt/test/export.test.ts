// Ficha em texto para baixar: Nightfall no formato em caixa (o importador lê de volta) e os outros modelos por seção.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Character } from "../shared/types.ts";
import { DND5E, NIGHTFALL } from "../client/sheets/templates.ts";
import { sheetText } from "../client/sheets/exportText.ts";
import { isBoxSheet, parseBoxTxt } from "../client/nightfall/importBox.ts";
import { newState, pickRace, toData } from "../client/nightfall/state.ts";

const char = (name: string, template: string, data: Record<string, unknown>): Character =>
  ({ id: "x", name, template, data, controlledBy: ["p1"], shared: false });

test("Nightfall em texto: sai em caixa com os números calculados e volta pelo importador do Diário", () => {
  const s = { ...pickRace(newState(), "elfo"), classe: "ladino", nome: "Malagueta", nivel: 4, xp: 120, alinhamento: "Neutro e Bom", idade: "12", ideais: "Família", historia: "Perdeu a caverna." };
  const data: Record<string, unknown> = {
    ...toData(s),
    hp: 11,
    attacks: [{ name: "Faca psíquica", atk: "@{des_mod} + @{bt}", dmg: "1d6 + @{des_mod}", kind: "psíquico", alcance: "1,5 m" }],
    corpo: { braco_d: { state: "protese", protese: "mecanica", nota: "braço novo" }, perna_e: { state: "aleijada" } },
    cicatrizes: [{ name: "Perna manca (perna esquerda)", efeito: "Perna aleijada." }],
  };
  const text = sheetText(char("Malagueta", "nightfall", data), NIGHTFALL);
  assert.ok(text.startsWith("╔"), text.slice(0, 40));
  assert.match(text, /══════════ COMBATE RÁPIDO ══════════/);
  assert.match(text, /Braço direito: Substituído \(prótese mecânica\) — braço novo/);
  assert.match(text, /Perna esquerda: Aleijada/);
  assert.match(text, /• Perna manca \(perna esquerda\) — Perna aleijada\./);
  assert.doesNotMatch(text, /@\{/); // nada de fórmula crua
  // volta pelo importador: mesmos números
  assert.ok(isBoxSheet(text));
  const back = parseBoxTxt(text);
  assert.deepEqual([back.state.nome, back.state.raca, back.state.classe, back.state.nivel, back.state.xp], ["Malagueta", "elfo", "ladino", 4, 120]);
  assert.deepEqual(back.state.atributos, s.atributos);
  assert.deepEqual(back.hp, { value: 11, max: Number(data.hp_max) });
  const des = Math.floor((s.atributos.des - 10) / 2);
  assert.deepEqual(back.data.attacks, [{ name: "Faca psíquica", atk: String(des + 2), dmg: `1d6+${des}`, kind: "psíquico" }]); // treino +2 no nível 4
  assert.equal(back.state.ideais, "• Família");
  assert.equal(back.subclass, "");
});

test("outros modelos em texto: seção por seção, com acerto, dano e modificadores já calculados", () => {
  const text = sheetText(char("Thorin", "dnd5e", {
    str: 16, dex: 12, pb: 2, ac: 17, hp: 20, hp_max: 24, speed: "7,5 m", athletics_prof: 1,
    attacks: [{ name: "Machado", atk: "@{str_mod} + @{pb}", dmg: "1d8 + @{str_mod}", kind: "cortante", alcance: "1,5 m" }],
    corpo: { tronco: { state: "ferida" } },
  }), DND5E);
  for (const want of [/^THORIN\nD&D 5e/, /══════════ COMBATE ══════════/, /Classe de armadura: 17/, /Pontos de vida: 20\/24/, /FOR 16 \(\+3\)/,
    /• Machado — Acerto: \+5 · Dano: 1d8 \+ 3 · Tipo: cortante · Alcance: 1,5 m/, /Tronco: Ferido/, /● Atletismo \(FOR\): \+5/]) {
    assert.match(text, want);
  }
  assert.doesNotMatch(text, /@\{/);
});
