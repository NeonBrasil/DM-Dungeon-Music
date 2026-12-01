// Catálogo do criador web (roda no build, em Node): armas e armaduras do SRD com nome em português,
// armas da mesa (dnd-items.ts: pólvora, vapor, diesel, cyber), poções da mesa, equipamento geral e itens mágicos
// adaptados ao Nightfall. Os mágicos só mexem no que a ficha acompanha (acerto, dano, CA); o resto é texto.
import { readFileSync } from "node:fs";
import type { Item } from "../../shared/compendium.ts";
import { DND_ITEMS } from "../../server/compendium/dnd-items.ts";
import { DND_POTIONS } from "../../server/compendium/potions.ts";
import { INGREDIENTES, RECEITAS, RESTAURANTES, TIPO_NOME } from "../../shared/culinaria.ts";
import type { CItem, Raridade } from "./types.ts";

const SRD: Item[] = JSON.parse(readFileSync(new URL("../../server/compendium/items-dnd.json", import.meta.url), "utf8"));

const PT: Record<string, string> = {
  club: "Clava", dagger: "Adaga", greatclub: "Clava grande", handaxe: "Machadinha", javelin: "Azagaia", "light-hammer": "Martelo leve",
  mace: "Maça", quarterstaff: "Bordão", sickle: "Foice curta", spear: "Lança", "crossbow-light": "Besta leve", dart: "Dardo",
  shortbow: "Arco curto", sling: "Funda", battleaxe: "Machado de batalha", flail: "Mangual", glaive: "Glaive", greataxe: "Machado grande",
  greatsword: "Espada grande", halberd: "Alabarda", lance: "Lança de montaria", longsword: "Espada longa", maul: "Marreta",
  morningstar: "Maça-estrela", pike: "Pique", rapier: "Rapieira", scimitar: "Cimitarra", shortsword: "Espada curta", trident: "Tridente",
  "war-pick": "Picareta de guerra", warhammer: "Martelo de guerra", whip: "Chicote", blowgun: "Zarabatana", "crossbow-hand": "Besta de mão",
  "crossbow-heavy": "Besta pesada", longbow: "Arco longo",
  "padded-armor": "Armadura acolchoada", "leather-armor": "Armadura de couro", "studded-leather-armor": "Couro batido", "hide-armor": "Gibão de peles",
  "chain-shirt": "Camisão de malha", "scale-mail": "Brunea", breastplate: "Peitoral", "half-plate-armor": "Meia-armadura", "ring-mail": "Cota de anéis",
  "chain-mail": "Cota de malha", "splint-armor": "Cota de talas", "plate-armor": "Armadura de placas", shield: "Escudo",
};

const avg = (dano: string) => {
  const m = /(\d+)d(\d+)/.exec(dano);
  return m ? (Number(m[1]) * (Number(m[2]) + 1)) / 2 : Number(dano) || 1;
};
const price = (cost = "") => Number(cost.replace(/\./g, "").match(/\d+/)?.[0] ?? 0) * (/PO/.test(cost) ? 1 : 0.1);

/** Arma forte ou cara só aparece mais tarde: até 7 de dano médio no nível 1, até 9 no 4, o resto no 8. */
function weaponLevel(it: Item): number {
  const a = avg(it.dmg ?? "");
  let n = a <= 7 ? 1 : a <= 9 ? 4 : 8;
  if (/rajada/.test(it.props ?? "")) n = 8;
  const p = price(it.cost);
  if (p >= 3000) n = Math.max(n, 8);
  else if (p >= 1000) n = Math.max(n, 4);
  return n;
}

function weapon(it: Item, nome: string): CItem {
  const props = it.props ?? "";
  const dist = /distância (\d+(?:,\d+)?\/\d+(?:,\d+)? m)/.exec(props)?.[1];
  return {
    id: it.id, nome, cat: "arma", sub: it.sub, desc: it.desc, nivel: weaponLevel(it),
    dano: it.dmg, tipo: it.dmgType, props,
    atrib: /acuidade/.test(props) ? "fin" : it.abil === "dex" ? "des" : "for",
    alcance: dist ?? (/\balcance\b/.test(props) ? "3 m" : "1,5 m"),
    municao: /munição/.test(props), pesada: /pesada/.test(props), duasMaos: /duas mãos/.test(props),
  };
}

function armor(it: Item): CItem {
  const nome = PT[it.id] ?? it.name;
  if (it.id === "shield") return { id: it.id, nome, cat: "escudo", sub: "Escudo", ca: 2, props: "+2 de CA" };
  const ac = it.ac ?? "10";
  const peso = /leve/.test(it.sub ?? "") ? "leve" : /média/.test(it.sub ?? "") ? "media" : "pesada";
  const ca = Number(/\d+/.exec(ac)?.[0] ?? 10);
  return {
    // os ataques do Nightfall são baixos: CA 15 ou mais (meia-armadura, cota de malha, talas) só no 4; placas no 8
    id: it.id, nome, cat: "armadura", sub: it.sub, peso, ca, nivel: ca >= 18 ? 8 : ca >= 15 ? 4 : 1,
    desMax: !/Des/.test(ac) ? null : /máx\. 2/.test(ac) ? 2 : 99, props: [ac, it.props].filter(Boolean).join(" · "),
  };
}

const RARE_LEVEL: Record<Raridade, number> = { comum: 1, incomum: 4, rara: 8, "muito rara": 12, "lendária": 16 };
const potionRarity = (r = "") => r.toLowerCase() as Raridade;

const gear = (id: string, nome: string, desc: string, raridade?: Raridade): CItem => ({ id: `eq-${id}`, nome, cat: "equip", desc, raridade });

const EQUIP: CItem[] = [
  gear("corda", "Corda de cânhamo (15 m)", "Aguenta até 3 pessoas."),
  gear("tochas", "Tochas (5)", "Cada uma queima 1 hora e ilumina 6 m."),
  gear("lanterna", "Lanterna coberta", "Ilumina 9 m em cone; 1 frasco de óleo dura 6 horas."),
  gear("lanterna-eletrica", "Lanterna elétrica", "Pilhas para 10 horas. Ninguém em Nightfall sabe fabricar pilha nova."),
  gear("oleo", "Óleo (3 frascos)", "Combustível, ou fogo de 5 de dano quando aceso no chão."),
  gear("pe-de-cabra", "Pé de cabra", "Vantagem em testes de FOR para forçar portas e baús."),
  gear("ladrao", "Ferramentas de ladrão", "Gazuas, lima e espelhinho para fechaduras e armadilhas."),
  gear("curandeiro", "Kit de curandeiro (10 usos)", "Estabiliza alguém a 0 PV sem teste."),
  gear("racoes", "Rações (5 dias)", "Carne seca, biscoito duro e o que mais der."),
  gear("cantil", "Cantil", "2 litros."),
  gear("gancho", "Gancho de escalada", "Para usar com corda."),
  gear("dormir", "Saco de dormir e cobertor", ""),
  gear("barraca", "Barraca para dois", ""),
  gear("algemas", "Algemas", "Prendem uma criatura Pequena ou Média (CD 20 para escapar)."),
  gear("corrente", "Corrente (3 m)", ""),
  gear("isqueiro", "Isqueiro e pederneira", "Acende fogo em 1 ação."),
  gear("luneta", "Luneta", "Vê coisas distantes como se estivessem a um décimo da distância."),
  gear("bussola", "Bússola", "Em Nightfall ela gira devagar de vez em quando. Ninguém sabe por quê."),
  gear("radio", "Rádio portátil", "Fala com outro rádio a até 2 km."),
  gear("mascara-gas", "Máscara de gás", "Vantagem contra gases e esporos por 1 hora por filtro (3 filtros)."),
  gear("geiger", "Contador Geiger", "Estala perto de radiação."),
  gear("disfarce", "Kit de disfarce", "Maquiagem, perucas e roupas para mudar de cara."),
  gear("herbalismo", "Kit de herbalismo", "Prepara antídotos e remédios simples."),
  gear("ferreiro", "Ferramentas de mecânico", "Chaves, solda fria e arame para consertos."),
  gear("instrumento", "Instrumento musical", "Escolha qual: violão, gaita, tambor, alaúde…"),
  gear("baralho", "Baralho marcado", "Vantagem para trapacear no jogo, se ninguém perceber."),
  gear("livro", "Diário e lápis", ""),
  gear("mochila", "Mochila extra", "Para carregar o que sobra."),
  // comuns mágicos: bugigangas, contam como equipamento
  gear("isqueiro-eterno", "Isqueiro que nunca apaga", "Chama que não se apaga com vento nem chuva.", "comum"),
  gear("radio-eras", "Rádio que pega outras épocas", "Às vezes sintoniza transmissões de outros tempos. O mestre decide o que toca.", "comum"),
  gear("moeda", "Moeda que sempre cai cara", "Sempre. Ninguém aceita apostar contra você duas vezes.", "comum"),
  gear("vela-fria", "Vela de luz fria", "Ilumina 3 m, não esquenta e não queima.", "comum"),
  gear("relogio-errado", "Relógio que marca a hora de casa", "Mostra a hora do lugar e da época de onde você veio.", "comum"),
];

const magic = (id: string, nome: string, raridade: Raridade, desc: string, more: Partial<CItem> = {}): CItem =>
  ({ id: `mag-${id}`, nome, cat: "magico", raridade, desc, ...more });
const ARM: ("media" | "pesada")[] = ["media", "pesada"];

const MAGIC: CItem[] = [
  // incomum (nível 4)
  magic("arma1", "Arma +1", "incomum", "Encanta uma arma sua: +1 no acerto e no dano.", { alvo: "arma", bonus: 1 }),
  magic("escudo1", "Escudo +1", "incomum", "Encanta seu escudo: +1 de CA.", { alvo: "escudo", bonus: 1 }),
  magic("mithral", "Armadura de mithral", "incomum", "Sua armadura média ou pesada vira mithral: sem desvantagem em furtividade e sem força mínima.", { alvo: "armadura", alvoPeso: ARM }),
  magic("adamante", "Armadura de adamante", "incomum", "Sua armadura média ou pesada vira adamante: acerto crítico contra você vira acerto normal.", { alvo: "armadura", alvoPeso: ARM }),
  magic("manto-protecao", "Manto de proteção", "incomum", "+1 de CA enquanto veste.", { caBonus: 1 }),
  magic("botas-elficas", "Botas élficas", "incomum", "Seus passos não fazem som: vantagem em furtividade para andar escondido."),
  magic("capa-elfica", "Capa élfica", "incomum", "Com o capuz, quem tenta te ver tem desvantagem."),
  magic("bolsa", "Bolsa sem fundo", "incomum", "Cabe 250 kg dentro, mas pesa sempre 7 kg."),
  magic("oculos-noite", "Óculos da noite", "incomum", "Visão no escuro a 18 m."),
  magic("botas-aladas", "Botas aladas", "incomum", "Voo igual ao deslocamento, até 4 horas por dia."),
  magic("corda-escalada", "Corda de escalada", "incomum", "18 m de corda que se amarra e se move sozinha com uma palavra."),
  magic("varinha-misseis", "Varinha de mísseis mágicos", "incomum", "7 cargas (recupera 1d6+1 ao amanhecer): 3 dardos que nunca erram, 1d4+1 de dano cada.", { mao: true }),
  magic("garrafa-fumaca", "Garrafa fumegante", "incomum", "Solta uma nuvem de fumaça de 18 m: tudo ali fica muito obscurecido."),
  magic("pedra-sorte", "Pedra da sorte", "incomum", "Uma vez por dia, rerrola um d20 seu."),
  magic("manoplas-ogro", "Manoplas de força de ogro", "incomum", "Vantagem em testes de FOR para agarrar, empurrar e levantar.", { mao: true }),
  magic("implante-ocular", "Implante ocular militar", "incomum", "Zoom de 10×, visão no escuro a 18 m e visão térmica por 1 minuto, 1x por descanso."),
  // rara (nível 8)
  magic("arma2", "Arma +2", "rara", "Encanta uma arma sua: +2 no acerto e no dano.", { alvo: "arma", bonus: 2 }),
  magic("armadura1", "Armadura +1", "rara", "Encanta sua armadura: +1 de CA.", { alvo: "armadura", bonus: 1 }),
  magic("escudo2", "Escudo +2", "rara", "Encanta seu escudo: +2 de CA.", { alvo: "escudo", bonus: 2 }),
  magic("anel-protecao", "Anel de proteção", "rara", "+1 de CA enquanto usa.", { caBonus: 1, mao: true }),
  magic("braceletes", "Braceletes de defesa", "rara", "+2 de CA sem armadura e sem escudo.", { caBonus: 2, semArmadura: true }),
  magic("lingua-fogo", "Língua de fogo", "rara", "Encanta uma arma corpo a corpo: em chamas, causa +2d6 de fogo e ilumina 12 m.", { alvo: "arma", alvoSo: "corpo", extra: "+2d6 fogo (acesa)" }),
  magic("matadora-dragoes", "Matadora de dragões", "rara", "Encanta uma arma: +1 no acerto e no dano, e +3d6 contra dragões.", { alvo: "arma", bonus: 1, extra: "+3d6 contra dragões" }),
  magic("botas-velocidade", "Botas da velocidade", "rara", "Bater os calcanhares dobra o deslocamento por 10 minutos, 1x por descanso longo."),
  magic("capa-deslocamento", "Capa do deslocamento", "rara", "Sua imagem tremula: o primeiro ataque contra você em cada turno tem desvantagem."),
  magic("amuleto-saude", "Amuleto da saúde", "rara", "Vantagem em resistências de CON e imune a doenças comuns."),
  magic("varinha-fogo", "Varinha de bolas de fogo", "rara", "7 cargas: bola de fogo de 6 m (8d6, resistência de DES para metade).", { mao: true }),
  magic("bussola-tempo", "Bússola do tempo", "rara", "Aponta para a fenda temporal mais próxima a até 1 km. Achar a fenda é fácil; sobreviver a ela, não."),
  magic("coracao-reator", "Coração de reator", "rara", "1x por descanso: pulso de radiação de 3 m ao seu redor (3d10, resistência de CON). Você brilha por uma hora."),
  // muito rara (nível 12)
  magic("arma3", "Arma +3", "muito rara", "Encanta uma arma sua: +3 no acerto e no dano.", { alvo: "arma", bonus: 3 }),
  magic("armadura2", "Armadura +2", "muito rara", "Encanta sua armadura: +2 de CA.", { alvo: "armadura", bonus: 2 }),
  magic("escudo3", "Escudo +3", "muito rara", "Encanta seu escudo: +3 de CA.", { alvo: "escudo", bonus: 3 }),
  magic("lamina-afiada", "Lâmina afiada", "muito rara", "Encanta uma arma cortante: +2 no acerto e no dano; no 20 natural, decepa um membro (o mestre escolhe qual).", { alvo: "arma", alvoSo: "cortante", bonus: 2, extra: "20 natural decepa um membro" }),
  magic("tapete", "Tapete voador", "muito rara", "Voa a 24 m carregando até 4 pessoas."),
  magic("cinto-gigante", "Cinto de força de gigante", "muito rara", "Vantagem em todo teste e resistência de FOR; levanta e arremessa como um gigante."),
  magic("cajado-poder", "Cajado do poder", "muito rara", "20 cargas: raio de força, bola de fogo, muralha de força. Quebrá-lo explode tudo a 9 m.", { mao: true }),
  magic("exo-diesel", "Exoesqueleto a diesel Mk II", "muito rara", "Placas e pistões por cima da roupa: vantagem em FOR e queda de qualquer altura sem dano. Bebe 1 litro de diesel por hora."),
  // lendária (nível 16)
  magic("armadura3", "Armadura +3", "lendária", "Encanta sua armadura: +3 de CA.", { alvo: "armadura", bonus: 3 }),
  magic("vorpal", "Lâmina vorpal", "lendária", "Encanta uma espada: +3 no acerto e no dano; no 20 natural, decepa a cabeça de quem tiver uma.", { alvo: "arma", alvoSo: "espada", bonus: 3, extra: "20 natural decepa a cabeça" }),
  magic("anel-invisibilidade", "Anel da invisibilidade", "lendária", "Fica invisível à vontade até atacar ou lançar algo.", { mao: true }),
  magic("martelo-trovao", "Martelo dos trovões", "lendária", "Encanta um martelo: +1 no acerto e no dano; arremessado, volta e explode em trovão (resistência de CON ou atordoado).", { alvo: "arma", alvoSo: "martelo", bonus: 1, extra: "+2d6 trovão arremessado" }),
  magic("relogio-parado", "Relógio que parou", "lendária", "1x por semana, o tempo de Nightfall para: você age sozinho por uma rodada inteira."),
];

// Item que cada nação dá a quem nasceu ou vive nela (de graça, fora dos limites, como o kit da era).
// Portus Velo e Caldiron ficam sem até o mestre dizer o que elas dão.
const nat = (nacao: string, it: Omit<CItem, "id" | "origem">): CItem => ({ id: `nac-${nacao}`, origem: nacao, ...it });
const arma = (dano: string, tipo: string, atrib: CItem["atrib"], props: string, alcance = "1,5 m") =>
  ({ cat: "arma" as const, dano, tipo, atrib, props, alcance, pesada: /pesada/.test(props), duasMaos: /duas mãos/.test(props), municao: /munição/.test(props) });
const consumivel = (efeito: string, uso: string, qtdInicial: number) => ({ cat: "consumivel" as const, efeito, recurso: "PV", uso, qtdInicial });

const NATION_ITEMS: CItem[] = [
  // Terra Superior
  nat("verdanth", { nome: "Passe dos trens de Verdanth", cat: "equip", desc: "Viaja de graça em qualquer trem de Verdanth, com cabine própria." }),
  nat("frostclan", { nome: "Machado de Midgard", ...arma("1d8", "cortante", "for", "versátil (1d10)"), desc: "Forjado no gelo de Midgard: o cabo nunca congela." }),
  nat("sylvari", { nome: "Capa de folhas de Sylvari", cat: "equip", desc: "Vantagem para se esconder em florestas." }),
  nat("drakthor", { nome: "Clava rebitada de Drakthor", ...arma("1d10", "contundente", "for", "duas mãos, pesada"), desc: "Madeira de gigante com chapas de aço de Ironox." }),
  nat("tidemark", { nome: "Guelra de garrafa", cat: "equip", desc: "Biopunk da Nação Nova: respira debaixo d'água por 1 hora por dia." }),
  nat("stonehide", { nome: "Martelo de pedra rúnica", ...arma("1d8", "contundente", "for", "versátil (1d10)"), desc: "As criaturas de pedra reconhecem as runas e conversam com quem o carrega." }),
  nat("grokkar", { nome: "Grogue de guerra de Grokkar", ...consumivel("1d8", "Ação bônus", 2), desc: "Queima a garganta e fecha cortes. Orcs bebem antes de saquear." }),
  nat("kragmir", { nome: "Chicote de brasa de Kragmir", ...arma("1d6", "fogo", "fin", "acuidade, alcance", "3 m"), desc: "Couro infernal que nunca para de queimar." }),
  nat("azraq", { nome: "Besta de mão de Azraq", ...arma("1d6", "perfurante", "des", "munição (distância 9/36 m), leve", "9/36 m"), qtdInicial: 10, desc: "Virotes negros, contados um a um." }),
  nat("umbrae", { nome: "Selo de mercenário de Umbrae", cat: "equip", desc: "Magos de Umbrae te tratam como colega e cobram metade pelos serviços." }),
  nat("mossfen", { nome: "Unguento de musgo de Mossfen", ...consumivel("2d4", "Turno inteiro", 2), desc: "Pasta verde dos clãs da floresta." }),
  nat("bulgor", { nome: "Escopeta serrada de Bulgor", ...arma("2d6", "perfurante", "des", "munição (distância 4,5/9 m), duas mãos, barulhenta", "4,5/9 m"), qtdInicial: 8, desc: "Arma de cobrador do crime. Funciona até em quem já morreu." }),
  nat("velmor", { nome: "Seda de aranha de Velmor", cat: "equip", desc: "30 m de seda que aguenta uma carroça. As aranhas de Velmor reconhecem o cheiro e te deixam passar." }),
  nat("shattered_sands", { nome: "Revólver de cano curto", ...arma("1d10", "perfurante", "des", "munição (distância 9/27 m), recarga 6, barulhenta", "9/27 m"), qtdInicial: 12, desc: "Nas Shattered Sands ninguém anda desarmado." }),
  nat("scorched_wastes", { nome: "Pílulas de iodo (5)", cat: "equip", desc: "Cada uma dá vantagem contra radiação por 1 hora." }),
  nat("luxoris", { nome: "Cartão de crédito de Luxoris", cat: "equip", desc: "Compra quase tudo em Luxoris. Fora de lá, vale 100 PO e uma boa história." }),
  nat("aurelian", { nome: "Pilum aureliano", ...arma("1d6", "perfurante", "for", "arremesso (distância 9/36 m)"), desc: "Lança de arremesso das legiões do Império." }),
  nat("ironox", { nome: "Drone de vigia de Ironox", cat: "equip", desc: "Voa e enxerga por você a até 30 m, 1 hora por dia. Ironox sabe onde ele está." }),
  nat("pirate_haven", { nome: "Mapa riscado do vulcão", cat: "equip", desc: "Rotas seguras dentro do vulcão de Pirate Haven, até a passagem para a Terra Inferior." }),
  // Terra Inferior
  nat("nhal_zareth", { nome: "Célula de pavor", cat: "equip", desc: "Liga uma máquina por 1 hora com o medo de quem estiver perto. Ninguém gosta de ficar perto." }),
  nat("eclipsia", { nome: "Relógio astronômico de bolso", cat: "equip", desc: "1x por dia, rerrola a sua iniciativa. Às vezes marca a hora de coisas que ainda não aconteceram." }),
  nat("vantheum", { nome: "Implante tradutor neural", cat: "equip", desc: "Entende qualquer língua falada. A IA de Vantheum escuta junto." }),
  nat("morthaine", { nome: "Kit de cirurgião de Morthaine", ...consumivel("2d6+2", "Turno inteiro", 2), desc: "Bisturis, fios e um frasco que é melhor não perguntar o que é." }),
  nat("avarnheim", { nome: "Vela de vigília de Avarnheim", cat: "equip", desc: "Enquanto acesa, mortos-vivos menores não entram na luz dela (3 m). Dura uma noite." }),
  nat("xorath", { nome: "Enxerto de carne viva", ...consumivel("1d10", "Ação bônus", 1), desc: "Cola na ferida e cresce por cima. Às vezes cresce um pouco demais." }),
  nat("othrys", { nome: "Chave de lugar nenhum", cat: "equip", desc: "1x por semana, abre qualquer porta para outra porta que você já viu. Algo do outro lado sempre nota." }),
  nat("nexum", { nome: "Garra hidráulica de Nexum", ...arma("1d8", "contundente", "for", "leve"), desc: "Presa ao antebraço: não pode ser desarmada." }),
  nat("eldrath", { nome: "Totem de osso de Eldrath", cat: "equip", desc: "Os espíritos avisam: 1x por dia, você não pode ser pego de surpresa." }),
];

// Itens que a classe dá (de graça, fora dos limites). Cozinheiro: Comida de Verdade.
const CLASS_ITEMS: CItem[] = [
  { id: "cls-marmita", classe: "cozinheiro", nome: "Marmita do cozinheiro", cat: "consumivel", efeito: "1d12+4", recurso: "PV", uso: "Turno inteiro", qtdInicial: 3,
    desc: "Comida de Verdade: cura 1d12 + 4 PV. O cozinheiro refaz as 3 no descanso longo." },
];

// Culinária: ingredientes (mercado da nação), pratos dos restaurantes e porções que o Cozinheiro faz.
const CULINARIA: CItem[] = [
  ...Object.entries(INGREDIENTES).map(([id, i]): CItem => ({ id: `ing-${id}`, nome: i.nome, cat: "ingrediente", sub: TIPO_NOME[i.tipo], desc: i.desc, ing: id })),
  ...Object.entries(RESTAURANTES).flatMap(([nacao, r]) => r.pratos.map((p, k): CItem => ({
    id: `rest-${nacao}-${k}`, nome: p.nome, cat: "consumivel", sub: r.nome, desc: p.desc, efeito: p.cura, recurso: "PV", uso: "Turno inteiro", preco: p.preco, restaurante: nacao,
  }))),
  ...Object.entries(RECEITAS).map(([id, r]): CItem => ({
    id: `rec-${id}`, nome: `${r.nome} (porção)`, cat: "consumivel", desc: `${r.desc}${r.extra ? ` Quem come também ganha ${r.extra.replace(/^e /, "")}.` : ""}`,
    efeito: r.cura, recurso: "PV", uso: "Turno inteiro", receita: id,
  })),
];

export function catalog(): CItem[] {
  const srdWeapons = SRD.filter((i) => i.cat === "Armas" && i.dmg && PT[i.id]).map((i) => weapon(i, PT[i.id]));
  const mesaWeapons = DND_ITEMS.filter((i) => i.cat === "Armas" && i.dmg).map((i) => weapon(i, i.name));
  const armors = SRD.filter((i) => i.cat === "Armaduras" && PT[i.id]).map(armor);
  const potions = DND_POTIONS.map((p): CItem => {
    const raridade = potionRarity(p.rarity);
    return { id: p.id, nome: p.name, cat: "consumivel", raridade, nivel: RARE_LEVEL[raridade] ?? 1, desc: p.desc, efeito: p.use!.expr, recurso: p.use!.res, uso: p.use!.turn };
  });
  const magics = MAGIC.map((m) => ({ ...m, nivel: RARE_LEVEL[m.raridade!] }));
  // munição avulsa não entra: a arma chega com a dela e só o mestre dá mais
  return [...srdWeapons, ...mesaWeapons, ...armors, ...potions, ...EQUIP, ...magics, ...NATION_ITEMS, ...CLASS_ITEMS, ...CULINARIA];
}
