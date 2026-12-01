// Criador web do Nightfall: limites de bagagem, itens que a raça não usa, CA pelos itens
// e a ficha em texto voltando pelo importador do Diário com os mesmos números.
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../criador-web/nightfall/itens.ts";
import { applyKit, armorClass, attacks, canAdd, limits, newUid, sheetText, type Catalog, type WebState } from "../criador-web/nightfall/logic.ts";
import { parseBoxTxt } from "../client/nightfall/importBox.ts";
import { derived, newState, pickRace, toData } from "../client/nightfall/state.ts";

const CAT: Catalog = Object.fromEntries(catalog().map((i) => [i.id, i]));
const base = (raca: string, more: Partial<WebState> = {}): WebState => ({ ...pickRace(newState(), raca), itens: [], ...more });

test("catálogo: ids únicos, armas com dano, mágicos com raridade e nível", () => {
  const all = catalog();
  assert.equal(new Set(all.map((i) => i.id)).size, all.length);
  for (const i of all) {
    if (i.cat === "arma") assert.match(i.dano ?? "", /^\d+(d\d+)?$/, i.id);
    if (i.cat === "magico") assert.ok(i.raridade && i.nivel && i.nivel >= 4, i.id);
  }
});

test("limites: mágico só a partir do 4, um a mais a cada faixa; anão e ratoide mudam espaços", () => {
  assert.equal(limits(base("humano", { nivel: 3 })).magico, 0);
  assert.equal(limits(base("humano", { nivel: 4 })).magico, 1);
  assert.equal(limits(base("humano", { nivel: 16 })).magico, 4);
  assert.equal(limits(base("anao", { nivel: 4 })).magico, 0);
  assert.equal(limits(base("anao", { nivel: 4 })).arma, 4);
  assert.equal(limits(base("ratoide")).equip, 8);
  assert.match(canAdd(base("humano", { nivel: 3 }), CAT["mag-manto-protecao"], CAT), /nível 4/);
  assert.match(canAdd(base("humano", { nivel: 4 }), CAT["mag-arma2"], CAT), /nível 8/);
  // arma +1 precisa de uma arma na bagagem
  assert.match(canAdd(base("humano", { nivel: 4 }), CAT["mag-arma1"], CAT), /Precisa de uma arma/);
  const full = base("humano", { itens: ["dagger", "club", "mace"].map((id) => ({ uid: newUid(), id, qtd: 1 })) });
  assert.match(canAdd(full, CAT["longsword"], CAT), /Limite de 3/);
});

test("raça barra item: Cavalo-Druida sem mãos, Tortle sem armadura, Fada sem arma pesada", () => {
  assert.match(canAdd(base("cavalo_druida"), CAT["longsword"], CAT), /não tem mãos/);
  assert.equal(canAdd(base("cavalo_druida"), CAT["leather-armor"], CAT), "");
  assert.match(canAdd(base("tortle"), CAT["leather-armor"], CAT), /casco/);
  assert.match(canAdd(base("fada"), CAT["greatsword"], CAT), /Fada/);
  // kit da era sem o que a raça não usa: cavalo no Velho Oeste fica sem revólver
  assert.equal(applyKit(base("cavalo_druida", { origem: "chegado", era: "faroeste" }), CAT).itens.length, 0);
  assert.equal(applyKit(base("humano", { origem: "chegado", era: "faroeste" }), CAT).itens[0].nome, "Revólver de seis tiros");
});

test("armadura por nível, casco do Tortle, Frigideira e item da nação", () => {
  assert.equal(CAT["chain-mail"].nivel, 4);
  assert.equal(CAT["plate-armor"].nivel, 8);
  assert.equal(CAT["scale-mail"].nivel, 1);
  assert.match(canAdd(base("humano"), CAT["plate-armor"], CAT), /nível 8/);
  // Tortle: casco 12 sem DES + 2 do traço; com escudo, 16
  const tortle = base("tortle");
  assert.equal(armorClass(tortle, CAT).total, 14);
  assert.equal(armorClass({ ...tortle, itens: [{ uid: "e", id: "shield", qtd: 1 }] }, CAT).total, 16);
  // Frigideira: +1 sem escudo; com escudo vale só o escudo
  const coz = base("humano", { classe: "cozinheiro" });
  assert.equal(armorClass(coz, CAT).total, armorClass(base("humano"), CAT).total + 1);
  assert.equal(armorClass({ ...coz, itens: [{ uid: "e", id: "shield", qtd: 1 }] }, CAT).total, armorClass(base("humano"), CAT).total + 2);
  // item da nação: de graça, fora do limite; cavalo sem mãos fica sem o machado
  const viking = applyKit(base("humano", { origem: "superior", nacao: "frostclan" }), CAT);
  assert.deepEqual(viking.itens.map((b) => [b.id, b.fonte]), [["nac-frostclan", "Frostclan"]]);
  assert.equal(canAdd(viking, CAT["dagger"], CAT), "");
  assert.equal(applyKit(base("cavalo_druida", { origem: "superior", nacao: "frostclan" }), CAT).itens.length, 0);
  // Cozinheiro: Comida de Verdade = 3 marmitas de 1d12+4 PV, de graça; trocar de classe tira
  const cozinha = applyKit(base("humano", { classe: "cozinheiro" }), CAT);
  assert.deepEqual(cozinha.itens.map((b) => [b.id, b.qtd, b.fonte]), [["cls-marmita", 3, "Cozinheiro dos Ermos"]]);
  assert.equal(canAdd(cozinha, CAT["mesa-cura-pequena"], CAT), "");
  assert.equal(applyKit({ ...cozinha, classe: "guerreiro" }, CAT).itens.length, 0);
  const coz2 = parseBoxTxt(sheetText({ ...cozinha, nome: "Chef" }, CAT));
  assert.deepEqual(coz2.data.consumiveis, [{ name: "Marmita do cozinheiro", qtd: 3, efeito: "1d12+4", recurso: "PV", uso: "Turno inteiro" }]);
  // munição só pelo mestre: não existe item de munição avulsa
  assert.ok(!catalog().some((i) => /muni|balas|cartucho|célula de energia/i.test(i.nome) && i.cat === "equip"));
});

test("culinária: dados batem com as nações, preço regional e receitas", async () => {
  const { INGREDIENTES, MERCADOS, RECEITAS, RESTAURANTES, custoReceita, precoEm } = await import("../shared/culinaria.ts");
  const { NATIONS } = await import("../client/nightfall/world.ts");
  for (const id of [...Object.keys(MERCADOS), ...Object.keys(RESTAURANTES)]) assert.ok(NATIONS[id], id);
  for (const r of Object.values(RECEITAS)) for (const ing of Object.keys(r.ingredientes)) assert.ok(INGREDIENTES[ing], ing);
  assert.equal(RECEITAS.feijoada.cura, "20");
  assert.equal(RECEITAS.feijoada.turnos, 3);
  assert.equal(custoReceita("", "feijoada"), 89);           // preço base
  assert.equal(precoEm("luxoris", "feijao"), 24);           // tudo ×3
  assert.equal(precoEm("grokkar", "carne_seca"), 10);       // ×0,8 e carne pela metade
  assert.equal(precoEm("scorched_wastes", "couve"), null);  // em falta
  assert.equal(custoReceita("scorched_wastes", "feijoada"), null);
});

test("mercado e cozinha no criador: dinheiro por nível, compra, feijoada pronta e ida pro VTT", async () => {
  const { comprar, cozinhar, dinheiro, motivoCompra, motivoCozinhar } = await import("../criador-web/nightfall/logic.ts");
  let s = base("humano", { classe: "cozinheiro", origem: "superior", nacao: "grokkar", nivel: 1 });
  assert.equal(dinheiro(s).resta, 50);
  assert.match(motivoCozinhar(s, "feijoada"), /Faltam: Feijão preto/);
  for (const ing of ["feijao", "carne_seca", "linguica", "porco", "farinha", "couve", "laranja", "temperos"]) s = comprar(s, CAT[`ing-${ing}`]);
  assert.equal(dinheiro(s).gasto, 44); // em Grokkar a feijoada sai por 44 PO
  assert.equal(motivoCozinhar(s, "feijoada"), "");
  assert.match(motivoCozinhar({ ...s, classe: "guerreiro" }, "feijoada"), /Só o Cozinheiro/);
  s = cozinhar(s, "feijoada");
  assert.deepEqual(s.itens.map((b) => [b.id, b.qtd, b.feito]), [["rec-feijoada", 4, true]]);
  assert.equal(dinheiro(s).gasto, 44); // cozinhar não devolve nem cobra de novo
  // prato de restaurante: só na nação do restaurante, e conta como consumível
  assert.equal(motivoCompra(s, CAT["rest-grokkar-0"], CAT), "");
  assert.match(motivoCompra(s, CAT["rest-luxoris-0"], CAT), /Só no restaurante de Luxoris/);
  assert.match(motivoCompra(s, CAT["ing-carne_seca"], CAT), /Falta dinheiro \(10 PO\)/); // sobraram 6 PO
  // ida e volta: dinheiro vira o campo PO, porções viram consumíveis
  const back = parseBoxTxt(sheetText({ ...s, nome: "Chef" }, CAT));
  assert.equal(back.data.po, 6);
  assert.deepEqual(back.data.consumiveis, [{ name: "Feijoada (porção)", qtd: 4, efeito: "20", recurso: "PV", uso: "Turno inteiro" }]);
  assert.doesNotMatch(back.state.inventario, /Dinheiro/);
});

test("ficha web → .txt → importador: raça, origem, CA, ataques com fórmula e poções batem", () => {
  let s = base("orc", { nome: "Gorran", classe: "pistoleiro", origem: "chegado", era: "faroeste", nacao: "shattered_sands", nivel: 4 });
  s.atributos = { ...s.atributos, des: s.atributos.des + 3, con: s.atributos.con + 1, sor: s.atributos.sor + 1 };
  s = applyKit(s, CAT);
  const rev = s.itens[0];
  s.itens.push({ uid: newUid(), id: "leather-armor", qtd: 1 }, { uid: newUid(), id: "shield", qtd: 1 },
    { uid: newUid(), id: "mesa-cura-pequena", qtd: 2 }, { uid: newUid(), id: "mag-arma1", qtd: 1, alvo: rev.uid });
  const ac = armorClass(s, CAT);
  assert.equal(ac.total, 11 + 0 + 2); // couro 11 + DES 11 (+0) + escudo
  const [atk] = attacks(s, CAT);
  assert.equal(atk.nome, "Revólver de seis tiros +1");
  assert.equal(atk.acerto, 0 + 2 + 1);

  const back = parseBoxTxt(sheetText(s, CAT));
  const b = back.state;
  assert.deepEqual([b.nome, b.raca, b.classe, b.nivel, b.origem, b.era, b.nacao], ["Gorran", "orc", "pistoleiro", 4, "chegado", "faroeste", "shattered_sands"]);
  assert.deepEqual(b.atributos, s.atributos);
  assert.equal(derived(b).ca, ac.total); // a CA dos itens vira bônus de armadura
  assert.deepEqual(back.data.attacks, [
    { name: "Revólver de seis tiros +1", atk: "@{des_mod} + @{bt} + 1", dmg: "2d8 + @{des_mod} + 1", kind: "perfurante", alcance: "12/36 m", qtd: 20 },
    { name: "Revólver de cano curto", atk: "@{des_mod} + @{bt}", dmg: "1d10 + @{des_mod}", kind: "perfurante", alcance: "9/27 m", qtd: 12 }, // item da nação
  ]);
  assert.deepEqual(back.data.consumiveis, [{ name: "Poção de cura pequena", qtd: 2, efeito: "2d4+2", recurso: "PV", uso: "Turno inteiro" }]);
  assert.match(b.inventario, /Arma \+1 \(em Revólver de seis tiros\)/);
  assert.match(b.inventario, /Kit da era \(Velho Oeste\): Laço/);
  assert.equal(b.magias, ""); // habilidades da classe não viram texto repetido
  assert.doesNotMatch(String(back.data.notes), /RESISTÊNCIAS|HABILIDADES|ORIGEM|ITENS/);
  // e a ficha do VTT sai com o PV da fórmula
  assert.equal(toData(b, back.data).hp_max, derived(s).hpMax);
});
