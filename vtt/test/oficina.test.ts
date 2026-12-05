// Culinária, oficina do ferreiro, lugares e compras rodando na sala: o servidor rola, gasta e escreve na ficha.
import { test } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import type { WebSocket } from "ws";
import { Room } from "../server/room.ts";
import type { CampaignFile } from "../server/store.ts";
import type { S2C } from "../shared/protocol.ts";
import type { Colls } from "../shared/types.ts";
import { COLL_NAMES } from "../shared/types.ts";
import { PECAS, PROJETOS, faltam, forjar, guardarPeca, guardarPlano, pecaId, pecasDe, planoId, projetosConhecidos } from "../shared/oficina.ts";
import { INGREDIENTES, RECEITAS, UTENSILIOS, cozinhar, despensaDe, gastarDespensa, guardarIngrediente, guardarPrato, guardarUtensilio, precoEm, utensiliosDe } from "../shared/culinaria.ts";
import { LUGARES, aplicarCompra, estoqueDe, estoqueNaNacao, guardarNaLista, itemNaNacao, precoNaNacao, sortearLugares } from "../shared/lugares.ts";
import { NATIONS } from "../client/nightfall/world.ts";

class FakeWs extends EventEmitter {
  readyState = 1;
  sent: S2C[] = [];
  send(data: string) { this.sent.push(JSON.parse(data)); }
  close() { this.readyState = 3; this.emit("close"); }
  msg(obj: unknown) { this.emit("message", Buffer.from(JSON.stringify(obj))); }
  errors() { return this.sent.filter((m) => m.t === "error").map((m) => (m as { msg: string }).msg); }
}

function setup(data: Record<string, unknown>) {
  const colls = Object.fromEntries(COLL_NAMES.map((n) => [n, {}])) as unknown as Colls;
  colls.settings.main = { id: "main", name: "T", playerPageId: "p1", diagonal: "dnd", turns: { entries: [], current: 0, round: 1, open: false } } as never;
  colls.players.ana = { id: "ana", name: "Ana", color: "#f00" };
  colls.players.bia = { id: "bia", name: "Bia", color: "#0f0" };
  colls.characters.ch = { id: "ch", name: "Vento", template: "nightfall", data: { sab: 14, nivel: 3, attacks: [], consumiveis: [], ...data }, controlledBy: ["ana"], shared: false };
  const camp: CampaignFile = { id: "c1", createdAt: 0, invite: "x", secrets: { ana: "s1", bia: "s2" }, colls };
  const room = new Room(camp, () => {});
  const ana = new FakeWs();
  const bia = new FakeWs();
  room.join(ana as unknown as WebSocket, "player", "ana");
  room.join(bia as unknown as WebSocket, "player", "bia");
  const turns = (open: boolean, round = 1) => {
    camp.colls.settings.main.turns = { entries: [{ id: "t1", name: "Vento", value: 10 }], current: 0, round, open };
  };
  return { camp, ana, bia, ch: colls.characters.ch, turns };
}

const pipe = [{ name: "Pipe (cano)", qtd: 1 }, { name: "Gatilho", qtd: 2 }, { name: "Empunhadura", qtd: 1 }, { name: "Sistema de disparo avançado", qtd: 1 }];

// ─── Oficina ─────────────────────────────────────────────────────────────────

test("oficina: reconhece as peças pelo nome, forja a Pipe Gun (todo mundo sabe) e gasta uma de cada", () => {
  assert.equal(pecaId("Gatilho"), "gatilho");
  assert.equal(pecaId("pipe"), "pipe");
  assert.equal(pecaId("Sistema de disparo avançado"), "disparo");
  assert.equal(pecaId("Martelo"), "");
  assert.deepEqual(faltam(pipe.slice(0, 2), "pipe_gun"), [`1× ${PECAS.empunhadura.nome}`, `1× ${PECAS.disparo.nome}`]);
  assert.throws(() => forjar(pipe.slice(0, 3), [], "pipe_gun"), /Faltam peças.*Sistema de disparo/);
  const { pecas, arma } = forjar(pipe, [], "pipe_gun"); // sem plano nenhum: a Pipe Gun é de todos
  assert.deepEqual(pecasDe(pecas), { gatilho: 1 }); // sobrou 1 gatilho
  assert.deepEqual([arma!.name, arma!.alcance, arma!.qtd], ["Pipe Gun", "12/36 m", 6]);
  assert.deepEqual(pecasDe(guardarPeca(guardarPeca([], "pipe"), "pipe")), { pipe: 2 });
});

test("oficina: os outros projetos pedem plano de criação, exclusivo de nação, e gastam a quantidade certa de peças", () => {
  const rev = [{ name: "Pipe (cano)", qtd: 1 }, { name: "Tambor de revólver", qtd: 1 }, { name: "Gatilho", qtd: 1 }, { name: "Empunhadura", qtd: 1 }, { name: "Sistema de disparo avançado", qtd: 1 }];
  assert.throws(() => forjar(rev, [], "revolver"), /não tem o plano de criação.*shattered_sands/);
  assert.deepEqual(projetosConhecidos([]), ["pipe_gun"]);
  assert.deepEqual(projetosConhecidos([{ name: "Plano: Revólver de Seis Tiros" }]), ["pipe_gun", "revolver"]);
  assert.equal(planoId("Plano: Revólver de Seis Tiros"), "revolver");
  assert.equal(planoId("revolver"), "revolver");
  assert.equal(planoId("Plano: Bomba Atômica"), "");
  const plano = guardarPlano([], "revolver");
  assert.throws(() => guardarPlano(plano, "revolver"), /já tem o plano/);
  const r = forjar(rev, plano, "revolver");
  assert.deepEqual(r.pecas, []);
  assert.equal(r.arma!.name, "Revólver");
  // quantidades: escopeta pede 2 gatilhos; peitoral vira item e não arma
  const esc = [{ name: "Cano duplo", qtd: 1 }, { name: "Gatilho", qtd: 1 }, { name: "Empunhadura", qtd: 1 }, { name: "Sistema de disparo avançado", qtd: 1 }, { name: "Coronha de madeira", qtd: 1 }];
  assert.deepEqual(faltam(esc, "escopeta"), [`1× ${PECAS.gatilho.nome}`]);
  const peit = forjar([{ name: "Placa de aço", qtd: 4 }, { name: "Correias de couro", qtd: 2 }], guardarPlano([], "peitoral"), "peitoral");
  assert.deepEqual(pecasDe(peit.pecas), { placa_aco: 1 });
  assert.ok(peit.item && !peit.arma);
});

test("oficina: toda peça de projeto existe, todo plano tem nação e preço, e há ao menos 10 projetos", () => {
  assert.ok(Object.keys(PROJETOS).length >= 10);
  for (const [id, p] of Object.entries(PROJETOS)) {
    assert.ok(p.arma || p.item, id);
    for (const pid of Object.keys(p.pecas)) assert.ok(PECAS[pid], `${id}: ${pid}`);
    if (id !== "pipe_gun") assert.ok(p.so?.length && p.planoPreco, `${id} sem nação ou preço de plano`);
    for (const n of p.so ?? []) assert.ok(NATIONS[n], `${id}: ${n}`);
  }
  // toda peça exclusiva de nação é vendida só lá
  for (const [id, p] of Object.entries(PECAS)) for (const n of p.so ?? []) assert.ok(estoqueNaNacao("ferreiro", n).some((e) => e.id === `peca_${id}`), `${id} em ${n}`);
});

test("sala: o jogador forja a Pipe Gun e ela vira ataque com munição; só fora de combate", () => {
  const { ana, bia, ch, turns } = setup({ pecas: pipe.map((p) => ({ ...p })) });
  bia.msg({ t: "forge", characterId: "ch", projeto: "pipe_gun" });
  assert.match(bia.errors()[0], /não é sua/);
  turns(true);
  ana.msg({ t: "forge", characterId: "ch", projeto: "pipe_gun" });
  assert.match(ana.errors()[0], /no meio da luta/);
  assert.equal((ch.data.attacks as unknown[]).length, 0);
  turns(false);
  ana.msg({ t: "forge", characterId: "ch", projeto: "pipe_gun" });
  assert.equal(ana.errors().length, 1);
  const atk = ch.data.attacks as { name: string; qtd: number }[];
  assert.deepEqual([atk.length, atk[0].name, atk[0].qtd], [1, "Pipe Gun", 6]);
  ana.msg({ t: "forge", characterId: "ch", projeto: "pipe_gun" }); // sem peças
  assert.match(ana.errors()[1], /Faltam peças/);
  ana.msg({ t: "forge", characterId: "ch", projeto: "revolver" }); // sem plano
  assert.match(ana.errors()[2], /plano de criação/);
});

test("sala: com plano e peças, o escudo vai para o inventário", () => {
  const { ana, ch } = setup({ inventario: "Mapa", pecas: [{ name: "Placa de aço", qtd: 2 }, { name: "Mola de aço", qtd: 2 }, { name: "Correias de couro", qtd: 1 }], planos: [{ name: "Plano: Escudo de Pistão" }] });
  ana.msg({ t: "forge", characterId: "ch", projeto: "escudo_pistao" });
  assert.deepEqual(ana.errors(), []);
  assert.match(String(ch.data.inventario), /^Mapa\n• Escudo de Pistão — \+2 de CA/);
  assert.deepEqual(pecasDe(ch.data.pecas), {});
});

// ─── Culinária ───────────────────────────────────────────────────────────────

test("despensa e utensílios: soma, tira e recusa o que não tem", () => {
  const rows = guardarIngrediente(guardarIngrediente([], "arroz", 2), "feijao");
  assert.deepEqual(despensaDe(rows), { arroz: 2, feijao: 1 });
  assert.deepEqual(despensaDe(gastarDespensa(rows, { arroz: 1, feijao: 1 })), { arroz: 1 });
  assert.throws(() => gastarDespensa(rows, { arroz: 3 }), /só tem 2/);
  assert.deepEqual(despensaDe([{ name: "Feijão preto (saco)", qtd: 2 }, { name: "Feijão preto (saco)", qtd: 1 }]), { feijao: 3 });
  assert.deepEqual(utensiliosDe(guardarUtensilio(guardarUtensilio([], "panela"), "faca")), ["panela", "faca"]);
  assert.deepEqual(utensiliosDe([{ name: "Panela de ferro", qtd: 0 }]), []);
  const p = cozinhar({ itens: { arroz: 1, feijao: 1, ovos: 1 }, receita: "marmita", cozinheiro: false, bonus: 0, sabe: ["marmita"], utensilios: ["panela"], d20: 15 });
  assert.deepEqual(guardarPrato(guardarPrato([], p), p), [{ name: "Marmita (porção)", qtd: 6, efeito: "1d12+4", recurso: "PV", uso: "Turno inteiro" }]);
});

test("sala: cozinhar fora de combate gasta a despensa, põe as porções e o Cozinheiro nunca sai ruim", () => {
  const { ana, bia, ch } = setup({
    ingredientes: [{ name: "Arroz (saco)", qtd: 2 }, { name: "Feijão preto (saco)", qtd: 1 }, { name: "Ovos (dúzia)", qtd: 1 }],
    receitas: [{ name: "Marmita" }], utensilios: [{ name: "Panela de ferro", qtd: 1 }],
  });
  bia.msg({ t: "cook", characterId: "ch", itens: { arroz: 1 } });
  assert.match(bia.errors()[0], /não é sua/);
  ana.msg({ t: "cook", characterId: "ch", itens: { arroz: 3 } });
  assert.match(ana.errors()[0], /só tem 2/);
  ana.msg({ t: "cook", characterId: "ch", itens: { arroz: 1, feijao: 1, ovos: 1 }, receita: "feijoada" });
  assert.match(ana.errors()[1], /só o Cozinheiro/);
  assert.deepEqual(despensaDe(ch.data.ingredientes), { arroz: 2, feijao: 1, ovos: 1 }); // nada foi gasto nos erros
  ana.msg({ t: "cook", characterId: "ch", itens: { arroz: 1, feijao: 1, ovos: 1 }, receita: "marmita" });
  assert.equal(ana.errors().length, 2);
  assert.deepEqual(despensaDe(ch.data.ingredientes), { arroz: 1 });
  const cons = ch.data.consumiveis as { name: string; qtd: number }[];
  assert.deepEqual([cons.length, /^Marmita/.test(cons[0].name), cons[0].qtd >= 3], [1, true, true]);
  assert.equal(ch.data.cozinhando, undefined); // fora de combate sai na hora

  const chef = setup({ nf_classe: "cozinheiro", utensilios: [{ name: "Panela de ferro", qtd: 1 }] });
  for (let i = 0; i < 20; i++) {
    chef.ch.data.ingredientes = [{ name: "Batatas", qtd: 3 }, { name: "Cebolas", qtd: 3 }];
    chef.ch.data.consumiveis = [];
    chef.ana.msg({ t: "cook", characterId: "ch", itens: { batata: 3, cebola: 3 } });
    assert.ok(!(chef.ch.data.consumiveis as { efeito: string }[]).some((r) => r.efeito === "0"));
  }
  assert.deepEqual(chef.ana.errors(), []);
});

test("sala: cozinhar em combate leva rodadas: põe no fogo na sua vez e só serve quando passou o tempo", () => {
  const dados = {
    nf_classe: "cozinheiro", ingredientes: [{ name: "Feijão preto (saco)", qtd: 1 }, { name: "Carne seca", qtd: 1 }, { name: "Linguiça defumada", qtd: 1 }, { name: "Costela e pertences de porco", qtd: 1 },
      { name: "Farinha de mandioca", qtd: 1 }, { name: "Couve", qtd: 1 }, { name: "Laranjas", qtd: 1 }, { name: "Temperos (alho, cebola, louro)", qtd: 1 }],
    utensilios: [{ name: "Panela de ferro", qtd: 1 }],
  };
  const g = setup(dados);
  const feijoada = { t: "cook", characterId: "ch", itens: { feijao: 1, carne_seca: 1, linguica: 1, porco: 1, farinha: 1, couve: 1, laranja: 1, temperos: 1 }, receita: "feijoada" };
  g.turns(true, 2);
  g.bia.msg(feijoada);
  assert.match(g.bia.errors()[0], /não é sua/);
  // feijoada de verdade: Cozinheiro, 3 rodadas − 1 = 2
  g.ana.msg(feijoada);
  const fogo = g.ch.data.cozinhando as { nome: string; rodadas: number; pronto: number };
  assert.deepEqual([fogo.nome, fogo.rodadas, fogo.pronto], ["Feijoada", 2, 4]);
  assert.deepEqual(despensaDe(g.ch.data.ingredientes), {}); // ingredientes gastos ao pôr no fogo
  assert.equal((g.ch.data.consumiveis as unknown[]).length, 0);
  assert.equal(g.camp.colls.settings.main.turns.spent?.what, "cozinhando Feijoada"); // gastou o turno
  g.ana.msg(feijoada);
  assert.match(g.ana.errors().at(-1)!, /já tem um prato no fogo/);
  g.ana.msg({ t: "serve", characterId: "ch" });
  assert.match(g.ana.errors().at(-1)!, /ainda não está pronto: faltam 2 rodadas/);
  g.turns(true, 3);
  g.ch.data.cozinhando = fogo; // (turns() recria o estado; o prato continua no fogo)
  g.ana.msg({ t: "serve", characterId: "ch" });
  assert.match(g.ana.errors().at(-1)!, /faltam 1 rodada\b/);
  g.turns(true, 4);
  g.ana.msg({ t: "serve", characterId: "ch" });
  const cons = g.ch.data.consumiveis as { name: string; qtd: number }[];
  assert.deepEqual([cons.length, /^Feijoada/.test(cons[0]?.name), g.ch.data.cozinhando], [1, true, undefined]);
  // em combate, só na sua vez
  const h = setup({ ...dados, nf_classe: "cozinheiro" });
  h.camp.colls.settings.main.turns = { entries: [{ id: "x", name: "Outro", value: 12 }, { id: "t1", name: "Vento", value: 10 }], current: 0, round: 1, open: true };
  h.ana.msg(feijoada);
  assert.match(h.ana.errors()[0], /Não é a vez de Vento.*gasta o turno/);
  assert.equal(h.ch.data.cozinhando, undefined);
  assert.deepEqual(despensaDe(h.ch.data.ingredientes).feijao, 1);
  // terminou o combate: serve na hora; recomeçou a contagem de rodadas: também
  const k = setup(dados);
  k.ch.data.cozinhando = { itens: { arroz: 1 }, nome: "Marmita", receita: undefined, inicio: 6, pronto: 8, rodadas: 2 };
  k.ch.data.ingredientes = [];
  k.turns(true, 1); // rodada menor que a do início
  k.ana.msg({ t: "serve", characterId: "ch" });
  assert.deepEqual(k.ana.errors(), []);
  assert.equal(k.ch.data.cozinhando, undefined);
});

test("sala: panela de pressão e mistura sem receita em combate", () => {
  const g = setup({ ingredientes: [{ name: "Batatas", qtd: 3 }, { name: "Cebolas", qtd: 3 }], utensilios: [{ name: "Panela de pressão", qtd: 1 }] });
  g.turns(true, 1);
  g.ana.msg({ t: "cook", characterId: "ch", itens: { batata: 3, cebola: 3 } });
  const fogo = g.ch.data.cozinhando as { nome: string; rodadas: number };
  assert.deepEqual([fogo.nome, fogo.rodadas], ["uma mistura", 1]); // genérico 2 − panela de pressão 1
});

// ─── Lugares e compras ───────────────────────────────────────────────────────

test("lugares: sorteio dá 2 a 4 lojas diferentes que vendem algo na nação", () => {
  for (const nacao of ["verdanth", "luxoris", "scorched_wastes", ""]) {
    for (let i = 0; i < 100; i++) {
      const ids = sortearLugares(Math.random, nacao);
      assert.ok(ids.length >= 2 && ids.length <= 4, String(ids.length));
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(ids.every((id) => estoqueNaNacao(id, nacao).length > 0));
    }
  }
  assert.deepEqual(sortearLugares(() => 0, "verdanth"), sortearLugares(() => 0, "verdanth"));
  const seen = new Set<string>();
  for (const [lid, l] of Object.entries(LUGARES)) for (const e of l.estoque) {
    assert.ok(e.preco > 0 && e.nome && e.desc, `${lid}/${e.id}`);
    assert.ok(!seen.has(`${lid}/${e.id}`), `repetido ${lid}/${e.id}`);
    seen.add(`${lid}/${e.id}`);
    for (const n of e.so ?? []) assert.ok(NATIONS[n], `${lid}/${e.id}: nação ${n}`);
  }
  assert.ok(Object.keys(LUGARES).length >= 15);
  for (const k of ["armeiro", "casa_polvora", "ferreiro", "projetista", "imobiliaria", "garagem", "casa_panelas", "mestre_cozinha", "feira", "emporio"]) assert.ok(LUGARES[k], k);
});

test("lugares: exclusivos de nação só existem na nação deles (itens, planos, utensílios, receitas e ingredientes)", () => {
  const ids = (l: string, n: string) => estoqueNaNacao(l, n).map((e) => e.id);
  assert.ok(ids("armeiro", "verdanth").includes("katana") && !ids("armeiro", "luxoris").includes("katana"));
  assert.ok(ids("projetista", "shattered_sands").includes("plano_revolver") && !ids("projetista", "verdanth").includes("plano_revolver"));
  assert.deepEqual(ids("projetista", "verdanth"), []); // nação sem plano nenhum: a loja nem abre
  assert.ok(ids("casa_panelas", "stonehide").includes("uten_forno_basalto") && !ids("casa_panelas", "verdanth").includes("uten_forno_basalto"));
  assert.ok(ids("mestre_cozinha", "tidemark").includes("rec_caldo_abissal") && !ids("mestre_cozinha", "verdanth").includes("rec_caldo_abissal"));
  assert.ok(ids("emporio", "luxoris").includes("ing_trufa") && !ids("emporio", "verdanth").includes("ing_trufa"));
  assert.equal(precoEm("verdanth", "trufa"), null); // exclusivo: nem entra na lista de preços de outra nação
  assert.ok(precoEm("luxoris", "trufa")! >= 120);
  assert.equal(itemNaNacao("armeiro", "katana", "luxoris"), undefined);
  assert.ok(itemNaNacao("armeiro", "adaga", "luxoris"));
  assert.ok(ids("ferreiro", "shattered_sands").includes("peca_tambor") && !ids("ferreiro", "ironox").includes("peca_tambor"));
  // item comum de ferreiro vende em qualquer nação
  assert.ok(ids("ferreiro", "verdanth").includes("peca_gatilho"));
  // toda receita regional é vendida onde diz e toda nação listada existe
  for (const [id, r] of Object.entries(RECEITAS)) if (r.regional) for (const n of r.so!) assert.ok(ids("mestre_cozinha", n).includes(`rec_${id}`), `${id} em ${n}`);
  for (const [id, u] of Object.entries(UTENSILIOS)) for (const n of u.so ?? []) assert.ok(ids("casa_panelas", n).includes(`uten_${id}`));
  for (const [id, i] of Object.entries(INGREDIENTES)) if (i.so && i.qual !== "ruim") for (const n of i.so) assert.ok([...ids("emporio", n), ...ids("feira", n)].includes(`ing_${id}`), `${id} em ${n}`);
});

test("lugares: preço muda de nação para nação e ingrediente em falta não se vende", () => {
  const casa = estoqueDe("imobiliaria", "casa_pedra")!;
  assert.equal(precoNaNacao(casa, "verdanth"), 1200);
  assert.equal(precoNaNacao(casa, "luxoris"), 3600); // ×3
  assert.equal(precoNaNacao(casa, "grokkar"), 960); // ×0,8
  const peixe = estoqueDe("feira", "ing_peixe")!;
  assert.equal(precoNaNacao(peixe, "scorched_wastes"), null);
  assert.ok(precoNaNacao(peixe, "pirate_haven")! < precoNaNacao(peixe, "verdanth")!); // barato no porto
});

test("lugares: cada tipo de compra cai no lugar certo da ficha", () => {
  const d: Record<string, unknown> = { po: 500, attacks: [{ name: "Pistola de pederneira", qtd: 2 }], inventario: "Mapa" };
  const c = (l: string, id: string, n = "verdanth") => aplicarCompra(d, estoqueDe(l, id)!, n, n);
  assert.equal((c("armeiro", "rapieira").attacks as { name: string }[]).length, 2);
  assert.equal((c("casa_polvora", "polvora").attacks as { qtd: number }[])[0].qtd, 12);
  assert.throws(() => c("ferreiro", "cartucho_pipe"), /não tem Pipe Gun/);
  assert.deepEqual(c("boticario", "cura_peq").consumiveis, [{ name: "Poção de cura pequena", qtd: 1, efeito: "2d4+2", recurso: "PV", uso: "Turno inteiro" }]);
  assert.deepEqual(despensaDe(c("emporio", "ing_arroz").ingredientes), { arroz: 1 });
  assert.deepEqual(pecasDe(c("ferreiro", "peca_gatilho").pecas), { gatilho: 1 });
  assert.deepEqual(utensiliosDe(c("casa_panelas", "uten_panela").utensilios), ["panela"]);
  assert.deepEqual(projetosConhecidos(c("projetista", "plano_revolver", "shattered_sands").planos), ["pipe_gun", "revolver"]);
  assert.deepEqual(c("mestre_cozinha", "rec_omelete").receitas, [{ name: "Omelete" }]);
  assert.throws(() => aplicarCompra({ receitas: [{ name: "Marmita" }] }, estoqueDe("mestre_cozinha", "rec_marmita")!, "verdanth", "Verdanth"), /já conhece/);
  assert.equal(c("ferramentas", "corda").inventario, "Mapa\n• Corda de cânhamo (15 m)");
  assert.deepEqual(c("garagem", "carroca").posses, [{ name: "Carroça com mula", tipo: "veículo", nacao: "verdanth", local: "verdanth", valor: 80 }]);
  // compêndio: dar peça, plano, utensílio e receita pelo catálogo
  assert.deepEqual(pecasDe(guardarNaLista({}, "pecas", "tambor")), { tambor: 1 });
  assert.deepEqual(projetosConhecidos(guardarNaLista({}, "planos", "granadas")), ["pipe_gun", "granadas"]);
  assert.throws(() => guardarNaLista({ planos: guardarPlano([], "granadas") }, "planos", "granadas"), /já tem/);
});

test("sala: comprar tira o PO do preço da nação; exclusivo de outra nação, sem dinheiro e loja fechada não mudam nada", () => {
  const { camp, ana, bia, ch } = setup({ po: 1300 });
  camp.colls.pages.p1 = { id: "p1", name: "A", order: 0, regiao: "luxoris", lugares: ["imobiliaria", "armeiro", "projetista"] } as never;
  const buy = (who: FakeWs, lugar: string, item: string) => who.msg({ t: "buy", characterId: "ch", pageId: "p1", lugar, item });
  buy(bia, "imobiliaria", "casebre");
  assert.match(bia.errors()[0], /não é sua/);
  buy(ana, "garagem", "carroca"); // loja não sorteada
  assert.match(ana.errors()[0], /não está aberta/);
  buy(ana, "imobiliaria", "casa_pedra"); // 1200 × 3 = 3600 > 1300
  assert.match(ana.errors()[1], /custa 3600 PO/);
  buy(ana, "armeiro", "katana"); // só em Verdanth
  assert.match(ana.errors()[2], /só se vende em outra nação/);
  buy(ana, "projetista", "plano_revolver"); // só em Shattered Sands
  assert.match(ana.errors()[3], /só se vende em outra nação/);
  assert.equal(ch.data.po, 1300);
  buy(ana, "imobiliaria", "casebre"); // 300 × 3 = 900
  assert.equal(ana.errors().length, 4);
  assert.equal(ch.data.po, 400);
  buy(ana, "imobiliaria", "cobertura"); // exclusivo de Luxoris: 30000 × 3, caro demais
  assert.match(ana.errors()[4], /custa 90000 PO/);
  buy(ana, "armeiro", "rapieira"); // 25 × 3 = 75
  assert.equal(ch.data.po, 325);
  camp.colls.pages.p1.regiao = undefined;
  buy(ana, "armeiro", "adaga");
  assert.match(ana.errors()[5], /não tem região/);
  // plano comprado na nação certa libera a forja
  camp.colls.pages.p1 = { id: "p1", name: "A", order: 0, regiao: "shattered_sands", lugares: ["projetista"] } as never;
  ch.data.po = 600;
  buy(ana, "projetista", "plano_revolver"); // 350 × 1
  assert.equal(ana.errors().length, 6);
  assert.equal(ch.data.po, 250);
  assert.deepEqual(projetosConhecidos(ch.data.planos), ["pipe_gun", "revolver"]);
});
