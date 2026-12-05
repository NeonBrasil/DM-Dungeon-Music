import { test } from "node:test";
import assert from "node:assert/strict";
import { expand, resolver } from "../client/sheets/engine.ts";
import { NIGHTFALL } from "../client/sheets/templates.ts";
import { parse } from "../shared/dice.ts";
import { CLASSES, RACES, hpMax, manaMax, mod, parseTrait, totalPoints, traitLine } from "../client/nightfall/rules.ts";
import { classAbilities, derived, fromData, newState, pickRace, toData, type NfState } from "../client/nightfall/state.ts";
import { parseBoxTxt } from "../client/nightfall/importBox.ts";
import { isOldSheet, parseOldHtml, parseOldTxt } from "../client/nightfall/importOld.ts";
import { NATIONS } from "../client/nightfall/world.ts";

const elfMage = (): NfState => {
  const s = pickRace({ ...newState(), nome: "Lyra Noctis", classe: "mago", nivel: 4 }, "elfo");
  s.atributos = { ...s.atributos, int: 13, des: 12 }; // base INT 10, DES 10 + 5 pontos
  return s;
};

test("contas iguais às do criador antigo", () => {
  // calcularPVMaximo / calcularManaMaximo / pontos do criador antigo
  assert.equal(hpMax(1, 8), 6);
  assert.equal(hpMax(4, 6), 14);
  assert.equal(hpMax(1, 1), 2); // mod(1) = −5
  assert.equal(manaMax(4, "mago", elfMage().atributos), 3 + 1 + 6);
  assert.equal(manaMax(4, "guerreiro", elfMage().atributos), 0);
  assert.equal(totalPoints(1), 4);
  assert.equal(totalPoints(6), 6);
  assert.equal(Object.values(RACES).filter((r) => r.grupo === "originais").length, 19);
});

test("pontos de atributo: gastos a partir da base da raça", () => {
  const d = derived(elfMage());
  assert.equal(d.pontos, 5);
  assert.equal(d.livres, 0);
  assert.equal(d.ca, 11);
  assert.equal(d.bt, 2);
});

test("raças proíbem só classes que existem; trocar raça solta classe proibida", () => {
  for (const [id, r] of Object.entries(RACES)) for (const c of r.proibidas) assert.ok(CLASSES[c], `${id}: ${c}`);
  const s = pickRace({ ...newState(), classe: "guerreiro" }, "elfo");
  assert.equal(s.classe, "");
  assert.deepEqual(s.atributos, RACES.elfo.base);
});

test("Cavalo-Druida só é Cavalo, e Cavalo só para Cavalo-Druida", async () => {
  const { classBan } = await import("../client/nightfall/rules.ts");
  for (const [id, r] of Object.entries(RACES)) for (const c of r.classes ?? []) assert.ok(CLASSES[c], `${id}: ${c}`);
  for (const [id, c] of Object.entries(CLASSES)) for (const r of c.racas ?? []) assert.ok(RACES[r], `${id}: ${r}`);
  assert.equal(classBan("cavalo_druida", "cavalo"), "");
  assert.match(classBan("cavalo_druida", "druida"), /só pode ser Cavalo/);
  assert.match(classBan("humano", "cavalo"), /Só para Cavalo-Druida/);
  assert.match(classBan("orc", "mago"), /Proibido para Orc/);
  assert.equal(classBan("humano", "cozinheiro"), "");
  assert.equal(pickRace({ ...newState(), classe: "ladino" }, "cavalo_druida").classe, "");
  assert.equal(pickRace({ ...newState(), classe: "cavalo" }, "humano").classe, "");
});

test("toda habilidade vira rolagem válida na ficha, em todo nível", () => {
  for (const cid of Object.keys(CLASSES)) {
    for (let n = 1; n <= 20; n++) {
      const data = toData({ ...newState(), classe: cid, nivel: n });
      for (const row of classAbilities(cid, n)) {
        for (const k of ["teste", "dano"] as const) {
          if (!row[k]) continue;
          const expr = expand(NIGHTFALL, data, "@{.x}", { x: row[k] });
          assert.doesNotThrow(() => parse(expr), `${cid} nv${n} ${row.name}: ${row[k]} → ${expr}`);
        }
      }
    }
  }
});

test("ficha: atributo-chave, treino e resistências da classe", () => {
  const data = toData(elfMage());
  const { resolve } = resolver(NIGHTFALL, data);
  assert.equal(resolve("int_mod"), 1);
  assert.equal(resolve("atq_hab"), 2 + 1);
  assert.equal(resolve("cd"), 8 + 3);
  assert.equal(resolve("save_int"), 1 + 2);
  assert.equal(resolve("save_for"), mod(5) - 1); // "Fisicamente fraco [res.for-1]"
  assert.equal(resolve("ca"), 11);
  assert.equal(data.hp_max, 14);
  assert.equal(data.raca, "Elfo");
  assert.equal((data.habilidades as unknown[]).length, 3);
});

test("ida e volta: criador → ficha → criador", () => {
  const s = {
    ...elfMage(), dano: 4, manaGasta: 3, cicatrizes: [{ name: "Olho perdido", efeito: "x" }], historia: "Nasceu numa torre.",
    origem: "chegado", era: "outra", eraOutra: "Japão feudal",
  };
  const back = fromData(s.nome, undefined, toData(s));
  for (const k of ["raca", "classe", "nivel", "atributos", "dano", "manaGasta", "cicatrizes", "historia", "origem", "era", "eraOutra"] as const) {
    assert.deepEqual(back[k], s[k], k);
  }
  assert.equal(toData(s).origem, "Chegado · Japão feudal");
});

test("marcadores de efeito nos traços", () => {
  assert.deepEqual(parseTrait("Casco natural (armadura grátis) [ca+2]"), { text: "Casco natural (armadura grátis)", effect: { ca: 2 } });
  assert.deepEqual(parseTrait("Resistência mental [res.int+1] [res.sab+1]").effect, { res: { int: 1, sab: 1 } });
  assert.equal(traitLine("Reflexos [init+1] [ca+1]"), "Reflexos — CA +1, Iniciativa +1");
  assert.equal(traitLine("Só texto"), "Só texto");
  // nenhum traço com marcador quebrado (sobrando "[" no texto)
  for (const t of Object.values(RACES).flatMap((r) => [...r.vantagens, ...r.fraquezas])) assert.ok(!parseTrait(t).text.includes("["), t);
});

test("vantagens e fraquezas mexem na ficha: Tortle (CA +2, iniciativa −1)", () => {
  const s = pickRace({ ...newState(), classe: "guerreiro" }, "tortle");
  const data = toData(s);
  const { resolve } = resolver(NIGHTFALL, data);
  assert.equal(resolve("ca"), 10 + mod(3) + 2);
  assert.equal(resolve("init"), mod(3) - 1);
  assert.match(String(data.tracos_raca), /Casco natural \(armadura grátis\) — CA \+2/);
});

test("origem e era: chegado da Grande Guerra, nativo da Terra Oca", () => {
  const base = pickRace({ ...newState(), classe: "guerreiro" }, "humano");
  const war = derived({ ...base, origem: "chegado", era: "guerras" });
  assert.equal(war.hpMax, hpMax(1, 8) + 3);               // Veterano de trincheira
  assert.equal(war.destinoMax, 1 + 1);                    // O tempo te deve uma
  assert.equal(war.fx.res.sab, -2);                       // desorientado + trauma
  const data = toData({ ...base, origem: "chegado", era: "guerras" });
  assert.equal(resolver(NIGHTFALL, data).resolve("save_sab"), mod(8) - 2);
  assert.equal(data.origem, "Chegado · Grandes Guerras");
  assert.match(String(data.tracos_origem), /\+ Veterano de trincheira — PV \+3/);
  const deep = toData({ ...base, origem: "inferior" });
  const r = resolver(NIGHTFALL, deep).resolve;
  assert.equal(r("save_sab"), mod(8) + 1);                // já encarou o impossível
  assert.equal(r("save_car"), mod(8) - 1);                // "coisa lá de baixo"
  // era só vale para chegados
  assert.equal(derived({ ...base, origem: "superior", era: "guerras" }).hpMax, hpMax(1, 8) + 2);
});

test("nação e facção vão para a ficha e voltam para o criador", () => {
  const s = { ...pickRace(newState(), "humano"), origem: "superior", nacao: "verdanth", faccao: "invect" };
  const data = toData(s);
  assert.equal(data.nacao, "Verdanth");
  assert.equal(data.faccao, "Invect");
  const back = fromData("x", undefined, data);
  assert.equal(back.nacao, "verdanth");
  assert.equal(back.faccao, "invect");
  // nação da Terra Inferior sem facções
  assert.equal(toData({ ...s, origem: "inferior", nacao: "avarnheim", faccao: "" }).nacao, "Avarnheim");
  // Grokkar: centenas de bandos, a facção é escrita à mão (e volta para o criador)
  const grok = toData({ ...s, nacao: "grokkar", faccao: "", faccaoOutra: "  Dentes de Ferro " });
  assert.equal(grok.faccao, "Dentes de Ferro");
  assert.equal(fromData("x", undefined, grok).faccaoOutra, "  Dentes de Ferro ");
  // em nação com lista fechada o texto solto não vale
  assert.equal(toData({ ...s, faccao: "", faccaoOutra: "Qualquer" }).faccao, "");
  assert.equal(NATIONS.nexum.terra, "inferior");
  // toda nação aparece dentro do mapa
  for (const [id, n] of Object.entries(NATIONS)) assert.ok(n.pos.every((v) => v > 0 && v < 100), id);
});

test("subir de nível mantém dano, ataques e habilidades escritas à mão", () => {
  const s = { ...elfMage(), dano: 4 };
  const prev = toData(s);
  prev.attacks = [{ name: "Cajado", atk: "@{for_mod} + @{bt}", dmg: "1d6" }];
  prev.habilidades = [...(prev.habilidades as Record<string, unknown>[]), { name: "Truque da avó", custo: "", efeito: "", teste: "", dano: "" }];
  const next = toData({ ...fromData(s.nome, undefined, prev), nivel: 5 }, prev);
  const habs = next.habilidades as Record<string, unknown>[];
  assert.equal(next.hp_max, 17);
  assert.equal(next.hp, 13);
  assert.deepEqual(next.attacks, prev.attacks);
  assert.ok(habs.some((h) => String(h.name).startsWith("Bola de Fogo")));
  assert.ok(habs.some((h) => h.name === "Truque da avó"));
  assert.equal(habs.filter((h) => String(h.name).startsWith("Conjuração Arcana")).length, 1);
});

// ─── Fichas do criador antigo (mesmo formato que ele gerava) ────────────────

const OLD_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Ficha de Personagem - Lyra Noctis</title>
</head>
<body>
  <h1>🎲 FICHA DE PERSONAGEM - D&D 5e 🎲</h1>

  <div class="section">
    <h2>📋 Informações Básicas</h2>
    <div class="info-grid">
      <div class="info-item"><strong>Nome:</strong> Lyra Noctis</div>
      <div class="info-item"><strong>Jogador:</strong> Ana</div>
      <div class="info-item"><strong>Raça:</strong> Elfo</div>
      <div class="info-item"><strong>Classe:</strong> Mago</div>
      <div class="info-item"><strong>Nível:</strong> 4</div>
      <div class="info-item"><strong>XP:</strong> 3000 / 6,500</div>
      <div class="info-item"><strong>Alinhamento:</strong> Caótico e Bom</div>
      <div class="info-item"><strong>Antecedência:</strong> Sábio</div>
      <div class="info-item"><strong>Idade:</strong> 120 anos</div>
      <div class="info-item"><strong>Peso:</strong> ___</div>
    </div>
  </div>

  <div class="section atributos">
    <h2>⚔️ Estatísticas de Combate</h2>
    <div class="info-grid">
      <div class="info-item"><strong>PV:</strong> 10 / 14</div>
      <div class="info-item"><strong>CA:</strong> 11</div>
      <div class="info-item"><strong>Mana:</strong> 7 / 10</div>
    </div>
  </div>

  <div class="section vantagens">
    <h2>✅ Vantagens Raciais</h2>
    <ul>
      <li class="advantage">Visão no escuro</li><li class="advantage">Imune a sono mágico</li>
    </ul>
  </div>

  <div class="section atributos">
    <h2>💪 Atributos e Modificadores</h2>
    <div class="attributes">
      ${[["Força", 5], ["Destreza", 12], ["Constituição", 6], ["Inteligência", 13], ["Sabedoria", 9], ["Carisma", 8], ["Sorte", 7]].map(([n, v]) => `<div class="attribute">
          <strong>${n}:</strong>
          <span>${v} (${mod(Number(v)) >= 0 ? "+" : ""}${mod(Number(v))})</span>
        </div>`).join("")}
    </div>
  </div>

  <div class="section">
    <h2>🎒 Inventário</h2>
    <p>Cajado
Grimório</p>
  </div>

  <div class="section magias">
    <h2>✨ Magias e Habilidades</h2>
    <p>Mísseis Mágicos</p>
      <p style="margin-top: 12px;"><strong>Habilidades de Classe:</strong> Conjuração Arcana, Arcane Recovery, Ritual Casting</p>
  </div>

  <div class="section fraquezas">
    <h2>⚠️ Fraquezas</h2>
      <p><strong>Fraquezas Raciais:</strong></p>
      <ul>
        <li class="weakness">Fisicamente fraco</li>
      </ul>
      <p style="margin-top: 12px;"><strong>Fraquezas Adicionais:</strong></p>
      <p>Medo de altura</p>
  </div>

  <div class="section personalidade">
    <h2>🎭 Personalidade</h2>
      <p><strong>Ideais:</strong></p>
      <p>Conhecimento acima de tudo</p>
      <p style="margin-top: 12px;"><strong>Traços de Personalidade:</strong></p>
      <p>Fala sozinho</p>
  </div>

  <div class="section">
    <h2>📜 História do Personagem</h2>
    <p>Nasceu numa torre.

Fugiu.</p>
  </div>

  <div class="footer">
    Ficha gerada em 01/11/2026 às 20:00:00
  </div>
</body>
</html>`;

const OLD_TXT = `FICHA DE PERSONAGEM - D&D 5e
═══════════════════════════════════════════════════════════════════

INFORMAÇÕES BÁSICAS

Nome do Personagem: Lyra Noctis
Jogador: Ana
Raça: Elfo
Classe: Mago
Nível: 4     XP Atual: 3000     XP para Próximo Nível: 6500

Alinhamento: Caótico e Bom
Antecedência: Sábio
Idade: 120     Peso: ___

═══════════════════════════════════════════════════════════════════

ESTATÍSTICAS DE COMBATE

PV: 10 / 14     CA: 11     Mana: 7 / 10

═══════════════════════════════════════════════════════════════════

VANTAGENS RACIAIS

✓ Visão no escuro

═══════════════════════════════════════════════════════════════════

ATRIBUTOS E MODIFICADORES

Força            5  (-3)
Destreza        12  (+1)
Constituição     6  (-2)
Inteligência    13  (+1)
Sabedoria        9  (-1)
Carisma          8  (-1)
Sorte            7  (-2)

Pontos Investidos: 5/4

═══════════════════════════════════════════════════════════════════

INVENTÁRIO

Cajado
Grimório

═══════════════════════════════════════════════════════════════════

MAGIAS E HABILIDADES

Mísseis Mágicos

Habilidades de Classe: Conjuração Arcana, Arcane Recovery, Ritual Casting

═══════════════════════════════════════════════════════════════════

FRAQUEZAS

Fraquezas Raciais:
• Fisicamente fraco

Fraquezas Adicionais:
Medo de altura

═══════════════════════════════════════════════════════════════════

PERSONALIDADE

Ideais:
Conhecimento acima de tudo

Traços de Personalidade:
Fala sozinho

═══════════════════════════════════════════════════════════════════

HISTÓRIA DO PERSONAGEM

Nasceu numa torre.

Fugiu.

═══════════════════════════════════════════════════════════════════

Ficha gerada em 01/11/2026`;

for (const [kind, parseFn, text] of [["html", parseOldHtml, OLD_HTML], ["txt", parseOldTxt, OLD_TXT.replace(/\n/g, "\r\n")]] as const) {
  test(`importa ficha antiga (${kind})`, () => {
    assert.ok(isOldSheet(text));
    const s = parseFn(text);
    assert.equal(s.nome, "Lyra Noctis");
    assert.equal(s.jogador, "Ana");
    assert.equal(s.raca, "elfo");
    assert.equal(s.classe, "mago");
    assert.equal(s.nivel, 4);
    assert.equal(s.xp, 3000);
    assert.equal(s.alinhamento, "Caótico e Bom");
    assert.equal(s.antecedente, "Sábio");
    assert.equal(s.idade, "120");
    assert.equal(s.peso, "");
    assert.deepEqual(s.atributos, { for: 5, des: 12, con: 6, int: 13, sab: 9, car: 8, sor: 7 });
    assert.equal(s.inventario, "Cajado\nGrimório");
    assert.equal(s.magias, "Mísseis Mágicos");
    assert.equal(s.fraquezasExtra, "Medo de altura");
    assert.equal(s.ideais, "Conhecimento acima de tudo");
    assert.equal(s.tracos, "Fala sozinho");
    assert.equal(s.historia, "Nasceu numa torre.\n\nFugiu.");
    // os números da ficha antiga continuam os mesmos
    const d = derived(s);
    assert.equal(d.hp, 10);
    assert.equal(d.hpMax, 14);
    assert.equal(d.mana, 7);
    assert.equal(d.manaMax, 10);
    assert.equal(d.ca, 11);
    assert.equal(d.livres, 0);
  });
}

test("ficha antiga vazia não traz os textos de preenchimento", () => {
  const txt = OLD_TXT.replace("Lyra Noctis", "___________________").replace("Cajado\nGrimório", "Nenhum item no inventário.")
    .replace("Medo de altura", "Nenhuma").replace("Fala sozinho", "Não definido.").replace("Nasceu numa torre.\n\nFugiu.", "A história ainda será escrita...");
  const s = parseOldTxt(txt);
  assert.equal(s.nome, "");
  assert.equal(s.inventario, "");
  assert.equal(s.fraquezasExtra, "");
  assert.equal(s.tracos, "");
  assert.equal(s.historia, "");
  assert.equal(isOldSheet("<html>outra coisa</html>"), false);
});

test("ficha em texto com seções ══ TÍTULO ══ (ex.: Malagueta): números da ficha, ataques e textos", async () => {
  const { isBoxSheet, parseBoxTxt } = await import("../client/nightfall/importBox.ts");
  const txt = [
    "╔════════════╗", "║   MALAGUETA   ║", "║ Ladino 4 • Soulknife • Kobold ║", "╚════════════╝", "",
    "══════════ COMBATE RÁPIDO ══════════", "", "CA: 15", "PV: 12/17", "Iniciativa: +4", "",
    "Psychic Blade", "Ataque: +6 (+7 em grupo)", "Dano: 1d6+4 (Psíquico)", "", "Pistola", "Ataque: +4", "Dano: 1d9", "",
    "══════════ SOULKNIFE ══════════", "", "Psionic Power", "Atual: 4d6", "",
    "══════════ ATRIBUTOS ══════════", "", "FOR  3 + 4 Braço novo =  7  (-2) ", "DES 16 +2 Braço novo = 18  (+4)", "CON  7 (-2)", "SOR 10 (+0)", "",
    "══════════ PERÍCIAS ══════════", "", "Furtividade      +8", "",
    "══════════ PERSONAGEM ══════════", "", "Nome: Malagueta", "Raça: Kobold", "Classe: Ladino (Soulknife)", "Nível: 4", "XP: 0", "",
    "Alinhamento", "", "Neutro e Bom", "", "Antecedência", "", "Ladrão de Pimentas", "", "Idade", "12 anos", "",
    "══════════ FRAQUEZAS ══════════", "", "• Extremamente fraco", "• Odiado por dragões", "", "Traumas", "", "• Cavernas instáveis.", "",
    "══════════ PERSONALIDADE ══════════", "", "Ideais", "", "• Família", "", "Traços", "", "• Ama lugares escuros.", "",
    "══════════ HISTÓRIA ══════════", "", "Separado dos irmãos.",
  ].join("\r\n");
  assert.ok(isBoxSheet(txt));
  assert.ok(!isBoxSheet("qualquer texto"));
  const { state: s, data, hp, subclass } = parseBoxTxt(txt);
  assert.deepEqual([s.nome, s.raca, s.classe, subclass, s.nivel, s.alinhamento, s.antecedente, s.idade], ["Malagueta", "kobold", "ladino", "Soulknife", 4, "Neutro e Bom", "Ladrão de Pimentas", "12"]);
  assert.deepEqual([s.atributos.for, s.atributos.des, s.atributos.con, s.atributos.sor], [7, 18, 7, 10]);
  assert.equal(derived(s).ca, 15); // DES 18 dá 14; o +1 da armadura vira bônus
  assert.deepEqual(hp, { value: 12, max: 17 });
  assert.deepEqual(data.attacks, [
    { name: "Psychic Blade", atk: "6", dmg: "1d6+4", kind: "psíquico" },
    { name: "Pistola", atk: "4", dmg: "1d9", kind: "" },
  ]);
  assert.equal(s.fraquezasExtra, "Traumas\n\n• Cavernas instáveis."); // as da raça vêm das regras
  assert.deepEqual([s.ideais, s.tracos, s.historia], ["• Família", "• Ama lugares escuros.", "Separado dos irmãos."]);
  assert.match(s.magias, /^── SOULKNIFE ──\nPsionic Power/);
  assert.match(String(data.notes), /Perícias: Furtividade \+8/);
  assert.match(String(data.notes), /Atributos com bônus: FOR 3 \+ 4 Braço novo = 7 · DES 16 \+2 Braço novo = 18/);
});

test("seção ITENS do criador web: arma vira ataque com fórmula, poção vira consumível, resto vai pro inventário", async () => {
  const { parseBoxTxt } = await import("../client/nightfall/importBox.ts");
  const txt = [
    "╔══╗", "║ KAEL ║", "║ Guerreiro, nível 4 · Orc ║", "╚══╝", "",
    "══════════ PERSONAGEM ══════════", "", "Nome: Kael", "Raça: Orc", "Classe: Guerreiro", "Nível: 4",
    "Origem: Chegado · Velho Oeste", "Nação: Verdanth", "Facção: Invect", "",
    "══════════ ORIGEM ══════════", "", "Chegado · Velho Oeste", "+ Saque rápido — Iniciativa +2", "",
    "══════════ ATRIBUTOS ══════════", "", "FOR 14 (+2)", "",
    "══════════ EQUIPAMENTOS ══════════", "", "Kit da era: Gládio", "",
    "══════════ ITENS ══════════", "",
    "• Machado grande +1 · Tipo: arma · Atributo: FOR · Bônus: +1 · Dano: 1d12 cortante · Alcance: 1,5 m · Raridade: incomum",
    "• Arco curto · Tipo: arma · Atributo: DES · Dano: 1d6 perfurante · Alcance: 24/96 m · Qtd: 20",
    "• Poção de cura · Tipo: consumível · Qtd: 2 · Efeito: 2d4+2 · Recupera: PV · Uso: Ação bônus",
    "• Cota de malha · Tipo: armadura · CA: 16",
  ].join("\n");
  const { state: s, data } = parseBoxTxt(txt);
  assert.deepEqual(data.attacks, [
    { name: "Machado grande +1", atk: "@{for_mod} + @{bt} + 1", dmg: "1d12 + @{for_mod} + 1", kind: "cortante", alcance: "1,5 m" },
    { name: "Arco curto", atk: "@{des_mod} + @{bt}", dmg: "1d6 + @{des_mod}", kind: "perfurante", alcance: "24/96 m", qtd: 20 },
  ]);
  assert.deepEqual(data.consumiveis, [{ name: "Poção de cura", qtd: 2, efeito: "2d4+2", recurso: "PV", uso: "Ação bônus" }]);
  assert.equal(s.inventario, "Kit da era: Gládio\n\n• Cota de malha · Tipo: armadura · CA: 16");
  assert.doesNotMatch(String(data.notes), /ITENS|ORIGEM/);
  assert.deepEqual([s.origem, s.era, s.nacao, s.faccao], ["chegado", "faroeste", "verdanth", "invect"]);
  assert.equal(parseBoxTxt(txt.replace("Velho Oeste", "Japão Feudal")).state.eraOutra, "Japão Feudal");
});

// ─── Subclasses (a partir do nível 3) ───────────────────────────────────────

test("toda classe tem de 3 a 5 subclasses com 4 evoluções (3, 6, 10, 14)", async () => {
  const { SUBCLASSES } = await import("../client/nightfall/subclasses.ts");
  assert.deepEqual(Object.keys(SUBCLASSES).sort(), Object.keys(CLASSES).sort());
  for (const [cid, subs] of Object.entries(SUBCLASSES)) {
    const n = Object.keys(subs).length;
    assert.ok(n >= 3 && n <= 5, `${cid}: ${n} subclasses`);
    for (const [sid, sc] of Object.entries(subs)) {
      assert.deepEqual(sc.habilidades.map((h) => h.nivel), [3, 6, 10, 14], `${cid}/${sid}`);
      assert.ok(sc.resumo && sc.habilidades.every((h) => h.nome && h.efeito), `${cid}/${sid} incompleta`);
      for (const f of sc.habilidades.flatMap((h) => [h.teste, h.dano])) if (typeof f === "string") assert.doesNotThrow(() => parse(f.replace(/@\{\w+\}/g, "1").replace("máx", "1")), `${cid}/${sid}: ${f}`);
    }
  }
});

test("Cavalo tem uma subclasse de cura e uma de Cavalo de Troia", async () => {
  const { subclassesOf } = await import("../client/nightfall/subclasses.ts");
  assert.ok(subclassesOf("cavalo").cavalo_unicornio && subclassesOf("cavalo").cavalo_de_troia);
});

test("subclasse: evoluções por nível, só a partir do nível 3", () => {
  const base = pickRace({ ...newState(), nome: "Lótus", classe: "monge", subclasse: "caminho_da_misericordia" }, "humano");
  const names = (n: number) => (toData({ ...base, nivel: n }).habilidades as { name: string }[]).filter((h) => /Misericórdia|Mercy/.test(h.name)).length;
  assert.deepEqual([2, 3, 6, 10, 14].map(names), [0, 1, 2, 3, 4]);
  assert.equal(toData({ ...base, nivel: 2 }).subclasse, "");
  const d = toData({ ...base, nivel: 3 });
  assert.equal(d.subclasse, "Caminho da Misericórdia");
  assert.equal(fromData("Lótus", undefined, d).subclasse, "caminho_da_misericordia");
  assert.equal(classAbilities("monge", 3, "nenhuma").length, classAbilities("monge", 3).length);
});

test("subclasse de outra classe é ignorada; trocar de classe a solta", () => {
  assert.equal(toData({ ...newState(), classe: "guerreiro", subclasse: "soulknife", nivel: 5 }).subclasse, "");
  assert.equal(pickRace({ ...newState(), classe: "ladino", subclasse: "soulknife" }, "elfo").subclasse, "soulknife");
  assert.equal(pickRace({ ...newState(), classe: "guerreiro", subclasse: "campeao" }, "elfo").subclasse, "");
});

test("subclasse: linha escrita à mão com o mesmo nome fica no lugar da automática; as outras linhas não somem", () => {
  const s = { ...pickRace({ ...newState(), classe: "monge", subclasse: "caminho_da_misericordia", nivel: 3 }, "humano") };
  const manual = [{ name: "Mão da Cura", efeito: "texto do jogador" }, { name: "Foco do Monge", efeito: "x" }];
  const rows = toData(s, { habilidades: manual }).habilidades as { name: string; auto?: boolean }[];
  assert.equal(rows.filter((r) => /Mão da Cura/.test(r.name)).length, 1);
  assert.ok(rows.some((r) => r.name === "Foco do Monge") && !rows.some((r) => /Implements of Mercy/.test(r.name)));
  // sem linha parecida, a automática entra
  assert.ok((toData(s, { habilidades: [{ name: "Foco do Monge" }] }).habilidades as { name: string }[]).some((r) => /Implements of Mercy/.test(r.name)));
});

test("subclasse: 'Soulknife' no texto vira a subclasse do Ladino; exportar e importar mantém", async () => {
  const { findSubclass } = await import("../client/nightfall/state.ts");
  assert.equal(findSubclass("ladino", "Soulknife"), "soulknife");
  assert.equal(findSubclass("monge", "Monge - Caminho da Misericórdia"), "caminho_da_misericordia");
  assert.equal(findSubclass("ladino", "Caminho da Misericórdia"), "");
  const { state } = parseBoxTxt([
    "══════════ ATRIBUTOS ══════════", "", "DES 14", "", "══════════ PERSONAGEM ══════════", "", "Nome: X", "Classe: Ladino", "Subclasse: Soulknife", "Nível: 4",
  ].join("\n"));
  assert.deepEqual([state.classe, state.subclasse], ["ladino", "soulknife"]);
});

test("subclasse: marcadores [ca+2] etc. entram nas contas e somem do texto", () => {
  const base = pickRace({ ...newState(), classe: "inventor", subclasse: "armeiro" }, "humano");
  assert.equal(derived({ ...base, nivel: 3 }).fx.ca, 2);
  assert.equal(derived({ ...base, nivel: 2 }).fx.ca, 0); // sem subclasse antes do 3
  const d = toData({ ...base, nivel: 3 });
  assert.equal(d.ca_traits, 2);
  const row = (d.habilidades as { name: string; efeito: string }[]).find((h) => /Armadura Mecânica/.test(h.name))!;
  assert.match(row.efeito, /CA \+2/);
  assert.doesNotMatch(row.efeito, /\[ca/);
  const dr = derived({ ...pickRace({ ...newState(), classe: "guerreiro", subclasse: "campeao" }, "humano"), nivel: 10 });
  assert.equal(dr.fx.ca, 1);
});

test("usos das habilidades: lê o custo, devolve no descanso certo e não volta ao salvar", async () => {
  const { parseUses, restRows } = await import("../client/nightfall/usos.ts");
  const at = { for: 8, des: 8, con: 8, int: 8, sab: 16, car: 8, sor: 8 };
  assert.deepEqual(parseUses("1/descanso"), { max: 1, rec: "curto" });
  assert.deepEqual(parseUses("3/dia"), { max: 3, rec: "longo" });
  assert.deepEqual(parseUses("1/sessão"), { max: 1, rec: "sessao" });
  assert.deepEqual(parseUses("reação, mod. SAB/descanso", at), { max: 3, rec: "curto" });
  assert.deepEqual(parseUses("4 dados/descanso"), { max: 4, rec: "curto" });
  assert.equal(parseUses("4d6/descanso"), null);
  assert.equal(parseUses("passiva"), null);
  assert.equal(parseUses("1 Ki"), null);
  const s = pickRace({ ...newState(), classe: "guerreiro", nivel: 5 }, "humano");
  const rows = toData(s).habilidades as { name: string; usos?: number; usos_max?: number; rec?: string }[];
  const fol = rows.find((r) => /Retomar Fôlego/.test(r.name))!;
  assert.deepEqual([fol.usos, fol.usos_max, fol.rec], [1, 1, "curto"]);
  const spent = rows.map((r) => (r === fol ? { ...r, usos: 0 } : r));
  const saved = toData(s, { habilidades: spent }).habilidades as typeof rows;
  assert.equal(saved.find((r) => /Retomar Fôlego/.test(r.name))!.usos, 0); // salvar no criador não devolve o uso
  assert.equal(restRows(spent, "curto").find((r) => /Retomar Fôlego/.test(String(r.name)))!.usos, 1);
  const longas = [{ name: "x", usos: 0, usos_max: 2, rec: "longo" }, { name: "y", usos: 0, usos_max: 1, rec: "sessao" }];
  assert.deepEqual(restRows(longas, "curto").map((r) => r.usos), [0, 0]);
  assert.deepEqual(restRows(longas, "longo").map((r) => r.usos), [2, 0]);
  assert.deepEqual(restRows(longas, "sessao").map((r) => r.usos), [2, 1]);
});

test("avisos: XP para subir de nível e subclasse por escolher", async () => {
  const { avisosDe } = await import("../client/nightfall/avisos.ts");
  assert.deepEqual(avisosDe({ nivel: 1, xp: 0, nf_classe: "mago" }), []);
  assert.match(avisosDe({ nivel: 2, xp: 900, nf_classe: "mago" })[0], /nível 3/);
  assert.match(avisosDe({ nivel: 3, xp: 0, nf_classe: "guerreiro" })[0], /escolha a subclasse de Guerreiro/);
  assert.deepEqual(avisosDe({ nivel: 3, xp: 0, nf_classe: "guerreiro", nf_subclasse: "campeao" }), []);
  assert.deepEqual(avisosDe({ nivel: 2, xp: 0, nf_classe: "guerreiro" }), []);
});

test("subclasse na ficha: escolher e trocar mexem só nas evoluções e nos efeitos, e respeitam nível e classe", async () => {
  const { subclassPatch } = await import("../client/nightfall/state.ts");
  const base = { nf_classe: "inventor", nivel: 3, des: 12, hp: 8, hp_max: 10, ca_traits: 1, habilidades: [{ name: "Anotação minha", efeito: "x" }] };
  const names = (p: Record<string, unknown>) => (p.habilidades as { name: string }[]).map((h) => h.name);
  // primeira escolha
  const p1 = subclassPatch(base, "armeiro");
  assert.deepEqual([p1.nf_subclasse, p1.subclasse, p1.ca_traits], ["armeiro", "Armeiro", 3]); // +2 da armadura mecânica sobre o 1 que já tinha
  assert.ok(names(p1).some((n) => /Armadura Mecânica/.test(n)) && names(p1).includes("Anotação minha"));
  assert.equal(p1.hp_max, undefined); // PV escrito à mão não é refeito
  // trocar: as evoluções e o efeito da antiga saem
  const meio = { ...base, ...p1 };
  const p2 = subclassPatch(meio, "artilheiro");
  assert.equal(p2.ca_traits, 1);
  assert.ok(!names(p2).some((n) => /Armadura Mecânica/.test(n)) && names(p2).some((n) => /Canhão de Bolso/.test(n)) && names(p2).includes("Anotação minha"));
  assert.deepEqual(subclassPatch(meio, "armeiro"), {}); // a mesma: nada muda
  // PV: máximo e atual sobem juntos
  const bar = subclassPatch({ nf_classe: "barbaro", nivel: 3, hp: 7, hp_max: 12 }, "caminho_da_arvore_do_mundo");
  assert.deepEqual([bar.hp_max, bar.hp], [15, 10]);
  // nível, classe e id inválido
  assert.throws(() => subclassPatch({ ...base, nivel: 2 }, "armeiro"), /a partir do nível 3/);
  assert.throws(() => subclassPatch(base, "campeao"), /inválida/);
  assert.throws(() => subclassPatch({ nf_classe: "", nivel: 5 }, "campeao"), /não tem subclasses/);
  // linha à mão que já descreve a evolução fica no lugar
  const lotus = subclassPatch({ nf_classe: "monge", nivel: 3, sab: 14, habilidades: [{ name: "Mão da Cura", efeito: "texto do jogador" }] }, "caminho_da_misericordia");
  assert.equal(names(lotus).filter((n) => /Mão da Cura/.test(n)).length, 1);
  assert.equal((lotus.habilidades as { efeito?: string }[]).find((h) => h.efeito === "texto do jogador")?.efeito, "texto do jogador");
});

test("nível dinâmico: o XP dá o nível e subir refaz PV, mana, habilidades e efeitos por diferença", async () => {
  const { levelPatch, pontosLivres } = await import("../client/nightfall/state.ts");
  const { nivelPorXp, ganhosDoNivel, textoSubida } = await import("../client/nightfall/niveis.ts");
  assert.deepEqual([0, 299, 300, 899, 900, 2700, 355000, 9e9].map(nivelPorXp), [1, 1, 2, 2, 3, 4, 20, 20]);
  // ganhos de cada nível
  assert.deepEqual(ganhosDoNivel(1, "guerreiro"), ["Nível inicial"]);
  assert.ok(ganhosDoNivel(3, "guerreiro").includes("escolha da subclasse") && ganhosDoNivel(3, "guerreiro").includes("+1 ponto de atributo"));
  assert.ok(ganhosDoNivel(5, "guerreiro").some((g) => /Ataque Extra/.test(g)) && ganhosDoNivel(5, "guerreiro").includes("+1 destino") && ganhosDoNivel(5, "guerreiro").includes("treino +3"));
  assert.ok(ganhosDoNivel(6, "mago").includes("+2 mana") && !ganhosDoNivel(6, "guerreiro").includes("+2 mana"));
  assert.ok(ganhosDoNivel(6, "guerreiro").includes("evolução da subclasse"));
  // subir de 4 para 5: +3 PV, habilidade nova do nível 5, nada de efeito da subclasse
  const g = { nf_classe: "guerreiro", nf_subclasse: "campeao", nivel: 4, con: 10, sor: 8, for: 8, des: 8, int: 8, sab: 8, car: 8, hp: 9, hp_max: 12, destino: 1, destino_max: 1, habilidades: [{ name: "Minha nota", efeito: "x" }] };
  const p = levelPatch(g, 5);
  assert.deepEqual([p.nivel, p.hp_max, p.hp, p.destino_max, p.destino], [5, 15, 12, 2, 2]); // PV de ficha escrita à mão (12) só soma a diferença
  const nomes = (p.habilidades as { name: string }[]).map((h) => h.name);
  assert.ok(nomes.some((n) => /Ataque Extra/.test(n)) && nomes.includes("Minha nota"));
  assert.match(textoSubida("Bob", g, p), /Bob subiu para o nível 5: \+3 PV, \d+ habilidades? novas?/);
  // efeito da subclasse que chega no nível 10 e sai se o nível volta (Campeão: Estilo de Luta Adicional, CA +1)
  const nove = { ...g, nivel: 9, ca_traits: 0 };
  assert.equal(levelPatch(nove, 10).ca_traits, 1);
  assert.equal(levelPatch({ ...nove, nivel: 10, ca_traits: 1 }, 9).ca_traits, 0);
  // mago ganha mana por nível; classe sem mana não mexe
  const m = { nf_classe: "mago", nivel: 2, int: 12, mana: 3, mana_max: 5, con: 10, sor: 8 };
  assert.deepEqual([levelPatch(m, 3).mana_max, levelPatch(m, 3).mana], [7, 5]);
  assert.equal(levelPatch(g, 5).mana_max, undefined);
  // sem classe do Nightfall: só o número do nível
  assert.deepEqual(levelPatch({ nivel: 1 }, 3), { nivel: 3 });
  // o mesmo nível não muda nada de conta
  assert.equal(levelPatch(g, 4).hp_max, undefined);
  // pontos de atributo livres: ganha 1 a cada 3 níveis
  const base = pickRace({ ...newState(), classe: "guerreiro", nivel: 2 }, "humano");
  const d2 = toData({ ...base, atributos: { ...base.atributos, for: 12 } });
  assert.equal(pontosLivres({ ...d2, nf_raca: "humano" }), 0); // 4 pontos gastos de 4
  assert.equal(pontosLivres({ ...d2, nf_raca: "humano", nivel: 3 }), 1); // nível 3 dá mais 1
  assert.equal(pontosLivres({ ...d2, nf_raca: "" }), 0);
});
