// Lugares de Nightfall onde se compra: armeiro, casa de pólvora, ferreiro, boticário, empório, imobiliária, garagem…
// O mestre sorteia 2–4 deles para a cidade da página (Page.lugares); cada nação cobra o seu preço (shared/culinaria.ts).
// Comprar tira PO da ficha e põe o item onde ele vive: ataques, consumíveis, despensa, peças, posses (casas e veículos) ou inventário.

import { INGREDIENTES, RECEITAS, UTENSILIOS, guardarIngrediente, guardarReceita, guardarUtensilio, mercadoDe, precoEm } from "./culinaria.ts";
import { PECAS, PROJETOS, guardarPeca, guardarPlano } from "./oficina.ts";

type Linha = Record<string, unknown>;

export type Dest =
  | { k: "arma"; row: { name: string; atk: string; dmg: string; kind: string; alcance: string; qtd?: number } }
  | { k: "municao"; para: string; qtd: number }
  | { k: "consumivel"; efeito: string; recurso: string; uso: string }
  | { k: "ingrediente"; id: string }
  | { k: "receita"; id: string }
  | { k: "utensilio"; id: string }
  | { k: "plano"; id: string }
  | { k: "peca"; id: string }
  | { k: "posse"; tipo: "casa" | "veiculo" | "navio" }
  | { k: "item" };

/** `so`: só se vende nestas nações (exclusivo); sem `so`, vende em todas. */
export interface Estoque { id: string; nome: string; preco: number; desc: string; dest: Dest; so?: string[] }
export interface Lugar { nome: string; icone: string; desc: string; estoque: Estoque[] }

const E = (id: string, nome: string, preco: number, dest: Dest, desc: string, so?: string[]): Estoque => ({ id, nome, preco, dest, desc, ...(so ? { so } : {}) });
const arma = (id: string, nome: string, preco: number, abil: "for" | "des", dano: string, tipo: string, alcance: string, desc: string, qtd?: number, so?: string[]): Estoque =>
  E(id, nome, preco, { k: "arma", row: { name: nome, atk: `@{${abil}_mod} + @{bt}`, dmg: `${dano} + @{${abil}_mod}`, kind: tipo, alcance, ...(qtd ? { qtd } : {}) } }, desc, so);
const pocao = (id: string, nome: string, preco: number, efeito: string, desc: string, recurso = "PV", uso = "Turno inteiro", so?: string[]): Estoque =>
  E(id, nome, preco, { k: "consumivel", efeito, recurso, uso }, desc, so);
const posse = (id: string, nome: string, preco: number, tipo: "casa" | "veiculo" | "navio", desc: string, so?: string[]): Estoque => E(id, nome, preco, { k: "posse", tipo }, desc, so);
const item = (id: string, nome: string, preco: number, desc: string, so?: string[]): Estoque => E(id, nome, preco, { k: "item" }, desc, so);

const ING_SECOS = new Set(["grao", "tempero", "bebida", "laticinio", "raro"]);
const ING_FRESCOS = new Set(["carne", "peixe", "verdura"]);
/** Ingredientes que uma loja vende: os do tipo certo, sem os ruins (esses só no mercado negro). */
const ingredientes = (tipos: Set<string>) =>
  Object.entries(INGREDIENTES).filter(([, i]) => tipos.has(i.tipo) && i.qual !== "ruim").map(([id, i]) => E(`ing_${id}`, i.nome, i.preco, { k: "ingrediente", id }, i.desc, i.so));

export const LUGARES: Record<string, Lugar> = {
  armeiro: {
    nome: "Armeiro", icone: "⚔️", desc: "Lâminas, hastes e arcos pendurados do teto ao chão.",
    estoque: [
      arma("adaga", "Adaga", 2, "des", "1d4", "perfurante", "1,5 m", "Leve, escondível e arremessável."),
      arma("rapieira", "Rapieira", 25, "des", "1d8", "perfurante", "1,5 m", "Fina e rápida: a escolha de duelistas e piratas."),
      arma("espada_longa", "Espada longa", 15, "for", "1d8", "cortante", "1,5 m", "Aço honesto, versátil."),
      arma("machado_guerra", "Machado de guerra", 20, "for", "1d10", "cortante", "1,5 m", "Pesado, para quem prefere resolver de uma vez."),
      arma("lanca", "Lança", 5, "for", "1d6", "perfurante", "3 m", "Alcance e simplicidade."),
      arma("arco_curto", "Arco curto", 25, "des", "1d6", "perfurante", "24/96 m", "Leve e silencioso. Vem com 20 flechas.", 20),
      arma("arco_longo", "Arco longo", 50, "des", "1d8", "perfurante", "45/180 m", "Exige braço forte. Vem com 20 flechas.", 20),
      arma("besta_leve", "Besta leve", 30, "des", "1d8", "perfurante", "24/96 m", "Mira estável, recarga lenta. Vem com 20 virotes.", 20),
      // exclusivos de nação
      arma("katana", "Katana", 120, "des", "1d10", "cortante", "1,5 m", "Aço dobrado mil vezes pelos samurais da Slash.", undefined, ["verdanth"]),
      arma("machado_gelo", "Machado de gelo", 60, "for", "1d12", "cortante", "1,5 m", "Forjado em Frostclan: lâmina azulada que não congela na mão.", undefined, ["frostclan"]),
      arma("arco_elfico", "Arco élfico", 180, "des", "1d10", "perfurante", "60/240 m", "Madeira viva e corda de cabelo de dríade. Vem com 20 flechas.", 20, ["sylvari"]),
      arma("gladio", "Gládio legionário", 40, "for", "1d8", "perfurante", "1,5 m", "Curto, de estocada, regulamentar do Império.", undefined, ["aurelian"]),
      arma("cimitarra_obsidiana", "Cimitarra de obsidiana", 150, "des", "1d8", "cortante", "1,5 m", "Vidro vulcânico: corta qualquer coisa e quebra com um olhar.", undefined, ["azraq"]),
      arma("martelo_gigante", "Martelo de gigante", 90, "for", "2d6", "contundente", "1,5 m", "Pesadíssimo. Só serve para quem aguenta carregar.", undefined, ["drakthor"]),
      arma("foice_sombria", "Foice sombria", 160, "for", "1d10", "necrótico", "3 m", "Lâmina negra de Kragmir: demônios sussurram nela.", undefined, ["kragmir"]),
      arma("maca_basalto", "Maça de basalto", 70, "for", "1d10", "contundente", "1,5 m", "Uma pedra de montanha presa a um cabo.", undefined, ["stonehide"]),
      arma("cutelo_abordagem", "Cutelo de abordagem", 30, "des", "1d8", "cortante", "1,5 m", "Largo, curto e perfeito para cortar corda e gente.", undefined, ["pirate_haven", "tidemark"]),
    ],
  },
  casa_polvora: {
    nome: "Casa de Pólvora", icone: "💥", desc: "Cheira a enxofre. O dono tem poucos dedos.",
    estoque: [
      arma("pistola", "Pistola de pederneira", 150, "des", "1d10", "perfurante", "9/27 m", "Barulhenta e confiável (às vezes). Vem com 10 cargas.", 10),
      arma("mosquete", "Mosquete", 250, "des", "1d12", "perfurante", "24/72 m", "Longo, pesado e devastador. Vem com 8 cargas.", 8),
      arma("bacamarte", "Bacamarte", 180, "des", "2d6", "perfurante", "6/18 m", "Cano aberto como um sino: dispara chumbo em leque. Vem com 6 cargas.", 6),
      E("polvora", "Cargas de pólvora (10)", 20, { k: "municao", para: "Pistola", qtd: 10 }, "Dez cargas para a pistola de pederneira."),
      E("polvora_mosq", "Cargas de mosquete (8)", 25, { k: "municao", para: "Mosquete", qtd: 8 }, "Oito cargas para o mosquete."),
      E("polvora_rev", "Balas de revólver (12)", 30, { k: "municao", para: "Revólver", qtd: 12 }, "Doze balas para o revólver.", ["shattered_sands"]),
      E("polvora_rifle", "Cartuchos de rifle (5)", 40, { k: "municao", para: "Rifle", qtd: 5 }, "Cinco cartuchos longos para o rifle.", ["ironox", "eclipsia"]),
      E("polvora_esc", "Cartuchos de escopeta (4)", 28, { k: "municao", para: "Escopeta", qtd: 4 }, "Quatro cartuchos de chumbo grosso.", ["shattered_sands", "grokkar"]),
      E("carga_ex", "Carga explosiva", PECAS.carga.preco, { k: "peca", id: "carga" }, PECAS.carga.desc),
    ],
  },
  ferreiro: {
    nome: "Forja do Ferreiro", icone: "🔨", desc: "O martelo nunca para. Aqui se compram as peças para montar armas e armaduras.",
    estoque: [
      ...Object.entries(PECAS).filter(([id]) => id !== "carga").map(([id, p]) => E(`peca_${id}`, p.nome, p.preco, { k: "peca", id }, p.desc, p.so)),
      E("cartucho_pipe", "Cartuchos de Pipe Gun (6)", 12, { k: "municao", para: "Pipe Gun", qtd: 6 }, "Seis cargas de pólvora e chumbo para a Pipe Gun."),
      item("martelo", "Martelo de ferreiro", 8, "Bom para forjar e melhor para convencer."),
    ],
  },
  projetista: {
    nome: "Mestre de Projetos", icone: "📐", desc: "Um velho de óculos grossos e mesa cheia de plantas. Cada plano é uma ideia que alguém pagou caro para ter.",
    estoque: Object.entries(PROJETOS).filter(([, p]) => p.so).map(([id, p]) => E(`plano_${id}`, `Plano: ${p.nome}`, p.planoPreco ?? 300, { k: "plano", id }, `${p.desc} Exige: ${Object.entries(p.pecas).map(([pid, n]) => `${n}× ${PECAS[pid].nome}`).join(", ")}.`, p.so)),
  },
  armadureiro: {
    nome: "Armadureiro", icone: "🛡️", desc: "Couraças em bonecos de madeira que parecem observar você.",
    estoque: [
      item("couro", "Armadura de couro batido", 10, "CA 12 + DES. Leve e silenciosa. Anote em Bônus de armadura."),
      item("couro_cravejado", "Couro cravejado", 45, "CA 12 + DES com cravos de ferro. Anote em Bônus de armadura."),
      item("cota_malha", "Cota de malha", 75, "CA 16 (sem DES). Pesada. Anote em Bônus de armadura."),
      item("escudo", "Escudo de madeira", 10, "+2 de CA enquanto empunhado. Anote em Bônus de armadura."),
      item("elmo", "Elmo de ferro", 12, "+1 de CA. Protege a cabeça (e o orgulho)."),
      item("couraca_gigante", "Couraça de couro de gigante", 140, "CA 14 + DES (máx. +2). Grossa como um escudo. Anote em Bônus de armadura.", ["drakthor"]),
      item("couraca_basalto", "Couraça de basalto", 260, "CA 17 (sem DES), resistência a fogo. Pedra polida e encaixada. Anote em Bônus de armadura.", ["stonehide"]),
      item("lorica", "Lorica segmentata", 90, "CA 16 (sem DES). A armadura clássica do legionário. Anote em Bônus de armadura.", ["aurelian"]),
      item("gibao_peles", "Gibão de peles de lobo", 55, "CA 13 + DES. Quente e resistente ao frio. Anote em Bônus de armadura.", ["frostclan"]),
      item("manto_elfico", "Manto élfico", 200, "CA 12 + DES e vantagem em Furtividade em florestas. Anote em Bônus de armadura.", ["sylvari", "mossfen"]),
    ],
  },
  boticario: {
    nome: "Boticário", icone: "🧪", desc: "Frascos de todas as cores, e um cheiro que dá para ver.",
    estoque: [
      pocao("cura_peq", "Poção de cura pequena", 25, "2d4+2", "Gole rápido, gosto de ferro."),
      pocao("cura_med", "Poção de cura média", 60, "4d4+4", "Quente e doce, como mel de febre."),
      pocao("cura_grande", "Poção de cura grande", 150, "8d4+8", "Fecha feridas feias. Vem em frasco lacrado."),
      pocao("tonico", "Tônico de cura pequeno", 12, "5", "Tomado como ação bônus.", "PV", "Ação bônus"),
      pocao("mana", "Tônico de mana", 50, "1d6+2", "Formiguinhas no cérebro. Devolve mana.", "mana"),
      item("antidoto", "Antídoto", 30, "Anula um veneno comum (vale como ação)."),
      pocao("hidromel_guerra", "Hidromel de guerra", 45, "1d8+4", "Quente na garganta e nos músculos.", "PV", "Ação bônus", ["frostclan"]),
      pocao("nectar_sylvari", "Néctar de Sylvari", 90, "2d6+4", "Reanima a mana como luz de manhã.", "mana", "Turno inteiro", ["sylvari"]),
      pocao("soro_vantheum", "Soro regenerador", 220, "3d8+8", "Células de laboratório que fecham feridas sozinhas.", "PV", "Turno inteiro", ["vantheum"]),
      pocao("seiva_eldrath", "Seiva sagrada", 100, "4d4+4", "Colhida com cantos de ancestrais.", "PV", "Turno inteiro", ["eldrath"]),
      pocao("pilula_morthaine", "Pílula de Morthaine", 120, "3d6+3", "Receitada por médicos e proibida por quase todo mundo.", "PV", "Ação bônus", ["morthaine"]),
    ],
  },
  emporio: {
    nome: "Empório do Cozinheiro", icone: "🥘", desc: "Cestos, sacos e frascos: grãos, temperos, bebidas e laticínios de todos os cantos.",
    estoque: ingredientes(ING_SECOS),
  },
  feira: {
    nome: "Feira Livre", icone: "🥬", desc: "Barracas de carne, peixe, legumes e frutas. O que chega fresco hoje vai embora hoje.",
    estoque: ingredientes(ING_FRESCOS),
  },
  mestre_cozinha: {
    nome: "Mestre de Cozinha", icone: "📖", desc: "Uma cozinheira idosa com um caderno amarelado que ninguém copia de graça.",
    estoque: Object.entries(RECEITAS).filter(([, r]) => !r.grande || r.regional).map(([id, r]) =>
      E(`rec_${id}`, `Receita: ${r.nome}`, r.regional ? (r.grande ? 300 : 180) : 60, { k: "receita", id }, `${r.desc} Rende ${r.porcoes} porções (${r.cura} PV cada), ${r.turnos} rodada${r.turnos > 1 ? "s" : ""} em combate${r.tecnica ? `, técnica: ${r.tecnica}` : ""}.${r.regional ? " Segredo da região." : ""}`, r.so)),
  },
  casa_panelas: {
    nome: "Casa de Panelas", icone: "🍳", desc: "Panelas penduradas até o teto e um balcão que cheira a cebola frita.",
    estoque: Object.entries(UTENSILIOS).map(([id, u]) => E(`uten_${id}`, u.nome, u.preco, { k: "utensilio", id }, u.desc, u.so)),
  },
  imobiliaria: {
    nome: "Imobiliária", icone: "🏠", desc: "Um corretor sorridente com uma pasta de chaves enferrujadas.",
    estoque: [
      posse("casebre", "Casebre de pau a pique", 300, "casa", "Um cômodo, um telhado e um vizinho curioso. Dá para dormir sem pagar estalagem."),
      posse("casa_pedra", "Casa de pedra", 1200, "casa", "Dois cômodos, lareira e porão. Cabe o grupo todo, se ninguém roncar."),
      posse("sobrado", "Sobrado na praça", 3500, "casa", "Três andares, sacada e cofre embutido."),
      posse("torre", "Torre de vigia", 8000, "casa", "Alta, fria e com vista. Ideal para quem não gosta de visita."),
      posse("mansao", "Mansão", 20000, "casa", "Salão de festas, adega e criados. O corretor treme ao dizer o preço."),
      posse("villa", "Villa romana", 6000, "casa", "Pátio com fonte, termas e mosaicos. Escravos não inclusos (o Império ofereceria, mas aqui não).", ["aurelian"]),
      posse("casa_viva", "Casa viva", 2500, "casa", "Paredes que respiram e se curam. Cresce um quarto novo por semana.", ["xorath"]),
      posse("casa_suspensa", "Casa suspensa", 4000, "casa", "Flutua sem explicação. O corretor jura que é seguro.", ["othrys"]),
      posse("capsula", "Cápsula residencial", 3000, "casa", "Um cubículo perfeito, com ar filtrado e atendimento por voz.", ["vantheum", "nexum"]),
      posse("cobertura", "Cobertura dourada", 30000, "casa", "Piscina na laje, elevador privativo e vista para o dinheiro.", ["luxoris"]),
      posse("cabana_cratera", "Cabana na cratera", 900, "casa", "Madeira de naufrágio, rede e vista para o vulcão. Quente à noite.", ["pirate_haven"]),
      posse("salao_hidromel", "Salão de hidromel", 3500, "casa", "Mesas compridas, lareira de dois metros e escudos na parede.", ["frostclan"]),
      posse("casa_arvore", "Casa na árvore", 2200, "casa", "Sete metros de altura, escada de corda e uma dríade vizinha.", ["sylvari", "mossfen"]),
      posse("oca", "Oca ancestral", 700, "casa", "Palha, fogo central e proteção dos antepassados.", ["eldrath"]),
    ],
  },
  garagem: {
    nome: "Garagem de Veículos", icone: "🚗", desc: "Motores roncando, vapor saindo, cavalos relinchando. Tudo à venda.",
    estoque: [
      posse("carroca", "Carroça com mula", 80, "veiculo", "Lenta, barata e carrega o grupo inteiro com a bagagem."),
      posse("cavalo", "Cavalo de viagem", 120, "veiculo", "Deslocamento 18 m. Leal e comilão."),
      posse("moto_diesel", "Moto a diesel", 600, "veiculo", "Ronca, solta fumaça preta e anda o dobro de um cavalo."),
      posse("triciclo", "Triciclo a vapor", 450, "veiculo", "Esquenta devagar e explode se esquecer a água."),
      posse("carro_sucata", "Carro de sucata", 900, "veiculo", "Cinco lugares, nenhuma porta igual. Funciona, mais ou menos."),
      posse("balao", "Balão de ar quente", 2500, "veiculo", "Voa, mas só vai aonde o vento deixar."),
      posse("diligencia", "Diligência", 400, "veiculo", "Quatro cavalos, um cocheiro e muitas janelas para a bala passar.", ["shattered_sands"]),
      posse("treno_lobos", "Trenó de lobos", 450, "veiculo", "Seis lobos que obedecem a um assobio.", ["frostclan"]),
      posse("tanque_leve", "Tanque leve", 8000, "veiculo", "Esteiras, canhão pequeno e um orgulho enorme de Ironox.", ["ironox"]),
      posse("mecha", "Mecha de passeio", 6000, "veiculo", "Dois metros de aço que andam como gente. Nexum jura que é seguro.", ["nexum"]),
      posse("drone", "Drone de transporte", 3500, "veiculo", "Carrega 2 pessoas e uma conversa muito chata.", ["vantheum"]),
      posse("montaria_viva", "Montaria viva", 1800, "veiculo", "Meio cavalo, meio planta. Se ferir, cura sozinha.", ["xorath", "eldrath"]),
    ],
  },
  estaleiro: {
    nome: "Estaleiro", icone: "⛵", desc: "Cascos pela metade, cordas por toda parte e um papagaio que xinga.",
    estoque: [
      posse("bote", "Bote a remo", 120, "navio", "Cabe 4. Perfeito para fugir de noite."),
      posse("veleiro", "Veleiro pequeno", 2800, "navio", "Cabine, vela e um mastro que range."),
      posse("galeao", "Galeão de guerra", 15000, "navio", "Canhões, tripulação (a contratar) e muita dor de cabeça."),
      posse("navio_pirata", "Navio pirata", 9000, "navio", "Bandeira negra, casco ágil e uma tripulação que já vem com os problemas.", ["pirate_haven"]),
      posse("drakkar", "Drakkar viking", 7000, "navio", "Longo, fundo e imbatível em gelo e tempestade.", ["frostclan"]),
      posse("trirreme", "Trirreme imperial", 8000, "navio", "Três ordens de remos e um aríete de bronze.", ["aurelian"]),
      posse("barco_lanterna", "Barco-lanterna", 3500, "navio", "Navega à noite guiado por águas-vivas luminosas.", ["tidemark"]),
    ],
  },
  ferramentas: {
    nome: "Loja de Ferramentas", icone: "🧰", desc: "Do prego ao pé de cabra, e uma lanterna que pisca sozinha.",
    estoque: [
      item("ferr_ladrao", "Ferramentas de ladrão", 25, "Gazuas, lima e espelhinho para fechaduras e armadilhas."),
      item("corda", "Corda de cânhamo (15 m)", 2, "Aguenta até 3 pessoas."),
      item("lanterna", "Lanterna a óleo", 5, "Ilumina 9 m; dura 6 horas por frasco."),
      item("pe_cabra", "Pé de cabra", 2, "Vantagem em testes de força para abrir portas e caixotes."),
      item("mochila", "Mochila reforçada", 5, "Carrega o dobro sem reclamar."),
      item("luneta", "Luneta", 100, "Vê coisas distantes como se estivessem a um décimo da distância."),
      item("lanterna_fungo", "Lanterna de fungo", 40, "Ilumina 18 m para sempre, enquanto o fungo estiver vivo.", ["stonehide", "azraq", "eldrath"]),
      item("bussola_eclipsia", "Bússola de Eclipsia", 150, "Aponta sempre para o seu destino... ou para o lugar onde você devia estar.", ["eclipsia"]),
      item("gancho_mao", "Gancho de abordagem", 6, "Presa a uma corda, prende em muro, mastro ou inimigo.", ["pirate_haven", "tidemark"]),
    ],
  },
  mercado_negro: {
    nome: "Mercado Negro", icone: "🕶️", desc: "Ninguém pergunta o seu nome. Ninguém diz o dele.",
    estoque: [
      E("ovo_dragao", "Ovo de dragonete", 90, { k: "ingrediente", id: "ovo_dragao" }, INGREDIENTES.ovo_dragao.desc),
      E("cogumelo", "Cogumelos da Terra Oca", 30, { k: "ingrediente", id: "cogumelo" }, INGREDIENTES.cogumelo.desc),
      E("lama", "Lama do poço", 2, { k: "ingrediente", id: "lama" }, "Para quem quer estragar o jantar de alguém."),
      E("cogumelo_roxo", "Cogumelo roxo suspeito", 5, { k: "ingrediente", id: "cogumelo_roxo" }, INGREDIENTES.cogumelo_roxo.desc),
      item("veneno", "Frasco de veneno de víbora", 70, "Para a lâmina, não para o chá. O efeito é o mestre quem decide."),
      item("mapa", "Mapa do tesouro (provavelmente falso)", 40, "Rabiscado numa pele. O X está no lugar errado ou no certo, ninguém sabe."),
      item("dado_viciado", "Dados viciados", 10, "Vantagem em jogos, se ninguém perceber."),
    ],
  },
};

/** O que o lugar vende nesta nação: o estoque comum mais os exclusivos dela. Sem nação, só o comum. */
export const estoqueNaNacao = (lugar: string, nacao: string): Estoque[] =>
  (LUGARES[lugar]?.estoque ?? []).filter((e) => !e.so || (!!nacao && e.so.includes(nacao)));

/** Sorteia de 2 a 4 lugares diferentes que tenham o que vender na nação (rng devolve um número em [0, 1)). */
export function sortearLugares(rng: () => number = Math.random, nacao = ""): string[] {
  const ids = Object.keys(LUGARES).filter((id) => estoqueNaNacao(id, nacao).length > 0);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, 2 + Math.floor(rng() * 3));
}

/** Preço do item na nação (PO). null = não se acha lá (ingrediente em falta). */
export function precoNaNacao(e: Estoque, nacao: string): number | null {
  if (e.dest.k === "ingrediente") {
    // preço da nação para o ingrediente, vezes o quanto esta loja cobra a mais que o preço base (mercado negro)
    const p = precoEm(nacao, e.dest.id);
    return p === null ? null : Math.max(1, Math.round(p * (e.preco / INGREDIENTES[e.dest.id].preco)));
  }
  return Math.max(1, Math.round(e.preco * mercadoDe(nacao).mult));
}

export const estoqueDe = (lugar: string, id: string): Estoque | undefined => LUGARES[lugar]?.estoque.find((e) => e.id === id);

/** Item de um lugar, só se a nação o vende (exclusivos de outra nação não existem lá). */
export const itemNaNacao = (lugar: string, id: string, nacao: string): Estoque | undefined => estoqueNaNacao(lugar, nacao).find((e) => e.id === id);

/**
 * Efeito da compra nos dados da ficha. Devolve só os campos que mudam (ou lança Error se não dá, ex.: munição sem a arma).
 * `nacaoNome` entra na linha de posse (casa/veículo) para a ficha saber onde ela fica.
 */
export function aplicarCompra(data: Record<string, unknown>, e: Estoque, nacao: string, nacaoNome: string): Linha {
  const list = (k: string) => (Array.isArray(data[k]) ? (data[k] as Linha[]).map((r) => ({ ...r })) : []);
  const d = e.dest;
  switch (d.k) {
    case "arma": return { attacks: [...list("attacks"), { ...d.row }] };
    case "municao": {
      const rows = list("attacks");
      const at = rows.findIndex((r) => String(r.name ?? "").toLowerCase().includes(d.para.toLowerCase()));
      if (at < 0) throw new Error(`Você não tem ${d.para} na lista de ataques.`);
      rows[at].qtd = (Number(rows[at].qtd) || 0) + d.qtd;
      return { attacks: rows };
    }
    case "consumivel": {
      const rows = list("consumiveis");
      const at = rows.findIndex((r) => r.name === e.nome);
      if (at >= 0) rows[at].qtd = (Number(rows[at].qtd) || 0) + 1;
      else rows.push({ name: e.nome, qtd: 1, efeito: d.efeito, recurso: d.recurso, uso: d.uso });
      return { consumiveis: rows };
    }
    case "ingrediente": return { ingredientes: guardarIngrediente(data.ingredientes, d.id) };
    case "peca": return { pecas: guardarPeca(data.pecas, d.id) };
    case "receita": return { receitas: guardarReceita(data.receitas, d.id) };
    case "utensilio": return { utensilios: guardarUtensilio(data.utensilios, d.id) };
    case "plano": return { planos: guardarPlano(data.planos, d.id) };
    case "posse": return { posses: [...list("posses"), { name: e.nome, tipo: d.tipo === "casa" ? "casa" : d.tipo === "navio" ? "navio" : "veículo", nacao, local: nacaoNome, valor: e.preco }] };
    case "item": {
      const prev = String(data.inventario ?? "").trimEnd();
      const line = `• ${e.nome}`;
      return { inventario: prev ? `${prev}\n${line}` : line };
    }
  }
}

/** Põe o item (por id do catálogo) na lista da ficha: usado pelo compêndio do mestre. Lança Error se já tem (plano, receita). */
export function guardarNaLista(data: Record<string, unknown>, lista: "pecas" | "ingredientes" | "utensilios" | "planos" | "receitas", ref: string): Linha[] {
  switch (lista) {
    case "pecas": return guardarPeca(data.pecas, ref);
    case "ingredientes": return guardarIngrediente(data.ingredientes, ref);
    case "utensilios": return guardarUtensilio(data.utensilios, ref);
    case "planos": return guardarPlano(data.planos, ref);
    case "receitas": return guardarReceita(data.receitas, ref);
  }
}
