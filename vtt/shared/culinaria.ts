// Cozinha de Nightfall: ingredientes, receitas do Cozinheiro dos Ermos, preço de cada nação e restaurantes.
// Usado pelo criador do VTT (mapa das nações), pelo compêndio do mestre e pelo criador web.
// Preços em PO. Comida grande é cara de propósito: cura muito, para o grupo todo.

import { BASE_CAP, INGREDIENTES_EXTRA, RECEITAS_REGIONAIS, SABORES, TECNICA_NOME, UTENSILIOS, type Sabor, type Tecnica } from "./culinaria-dados.ts";
export { BASE_CAP, SABORES, SABOR_NOME, UTENSILIOS, TECNICA_NOME, type Sabor, type Tecnica, type Utensilio } from "./culinaria-dados.ts";

export type Tipo = "carne" | "peixe" | "grao" | "verdura" | "tempero" | "bebida" | "raro" | "laticinio" | "lixo";
export const TIPO_NOME: Record<Tipo, string> = {
  carne: "carnes", peixe: "peixes", grao: "grãos e farinhas", verdura: "verduras e frutas", tempero: "temperos", bebida: "bebidas", raro: "ingredientes raros",
  laticinio: "laticínios", lixo: "coisas que ninguém devia pôr na panela",
};

/** Como o ingrediente age na panela de quem não tem receita: bom ajuda, ruim estraga; "sempre" decide sozinho o resultado. */
export type Qual = "bom" | "neutro" | "ruim";
export interface Ingrediente { nome: string; tipo: Tipo; preco: number; desc: string; qual?: Qual; sempre?: boolean; so?: string[] }

export const INGREDIENTES: Record<string, Ingrediente> = {
  feijao: { nome: "Feijão preto (saco)", tipo: "grao", preco: 8, desc: "Dá para uma panela grande." },
  arroz: { nome: "Arroz (saco)", tipo: "grao", preco: 5, desc: "Base de qualquer marmita." },
  farinha: { nome: "Farinha de mandioca", tipo: "grao", preco: 4, desc: "Para farofa e para engrossar caldo." },
  carne_seca: { nome: "Carne seca", tipo: "carne", preco: 25, desc: "Salgada e curada; dura meses na mochila." },
  linguica: { nome: "Linguiça defumada", tipo: "carne", preco: 20, desc: "Defumada no fogo de lenha." },
  porco: { nome: "Costela e pertences de porco", tipo: "carne", preco: 20, desc: "Orelha, pé, costela: nada se perde." },
  carne_fera: { nome: "Carne de fera", tipo: "carne", preco: 15, desc: "Javali, cervo ou o que o caçador trouxer." },
  ovos: { nome: "Ovos (dúzia)", tipo: "carne", preco: 3, desc: "Frágeis. Muito frágeis." },
  peixe: { nome: "Peixe fresco", tipo: "peixe", preco: 12, desc: "Fresco hoje; amanhã, nem tanto." },
  couve: { nome: "Couve", tipo: "verdura", preco: 3, desc: "Cortada fininha." },
  laranja: { nome: "Laranjas", tipo: "verdura", preco: 3, desc: "Para acompanhar (e cortar a gordura)." },
  batata: { nome: "Batatas", tipo: "verdura", preco: 3, desc: "Cresce em qualquer canto de Nightfall." },
  leite_coco: { nome: "Leite de coco", tipo: "verdura", preco: 8, desc: "Vem de longe; chega em potes de barro." },
  temperos: { nome: "Temperos (alho, cebola, louro)", tipo: "tempero", preco: 6, desc: "O que separa comida de ração." },
  pimenta: { nome: "Pimenta malagueta", tipo: "tempero", preco: 5, desc: "Pequena e perigosa." },
  dende: { nome: "Azeite de dendê", tipo: "tempero", preco: 10, desc: "Laranja, forte e caro." },
  cachaca: { nome: "Cachaça", tipo: "bebida", preco: 10, desc: "Para marinar a carne. E o cozinheiro." },
  vinho: { nome: "Vinho", tipo: "bebida", preco: 12, desc: "Para o ensopado. Sobra um gole." },
  cogumelo: { nome: "Cogumelos da Terra Oca", tipo: "raro", preco: 18, desc: "Brilham de leve no escuro; crescem só lá embaixo." },
  cebola: { nome: "Cebolas", tipo: "verdura", preco: 2, desc: "Fazem o cozinheiro chorar e o caldo agradecer." },
  tomate: { nome: "Tomates", tipo: "verdura", preco: 3, desc: "Maduros, de preferência." },
  cenoura: { nome: "Cenouras", tipo: "verdura", preco: 2, desc: "Crocantes, laranjas e baratas." },
  alho: { nome: "Alho (cabeça)", tipo: "tempero", preco: 4, desc: "Afasta vampiro e comida sem graça.", qual: "bom" },
  sal: { nome: "Sal grosso", tipo: "tempero", preco: 2, desc: "Pouco ajuda; muito atrapalha." },
  ervas: { nome: "Ervas finas", tipo: "tempero", preco: 12, desc: "Um maço que perfuma a cozinha inteira. Nada fica ruim com isto.", qual: "bom", sempre: true },
  mel: { nome: "Mel de abelha silvestre", tipo: "raro", preco: 15, desc: "Doce, dourado e perigosamente bom.", qual: "bom", sempre: true },
  queijo: { nome: "Queijo curado", tipo: "laticinio", preco: 10, desc: "Forte, amarelo e firme.", qual: "bom" },
  manteiga: { nome: "Manteiga", tipo: "laticinio", preco: 6, desc: "Melhora tudo que toca.", qual: "bom" },
  leite: { nome: "Leite fresco", tipo: "laticinio", preco: 4, desc: "Fresco hoje. Amanhã, coalhada." },
  pao: { nome: "Pão dormido", tipo: "grao", preco: 2, desc: "Duro, mas serve de base." },
  caldo_osso: { nome: "Caldo de osso", tipo: "carne", preco: 7, desc: "Gordura, colágeno e saudade.", qual: "bom" },
  ovo_dragao: { nome: "Ovo de dragonete", tipo: "raro", preco: 60, desc: "Quente por dentro. Uma gema que vale um jantar de rei.", qual: "bom", sempre: true },
  carne_estragada: { nome: "Carne passada", tipo: "carne", preco: 2, desc: "O cheiro avisa. Mas tem gente que não escuta.", qual: "ruim" },
  peixe_podre: { nome: "Peixe de três dias", tipo: "peixe", preco: 1, desc: "Aquele cheiro. Aquele cheiro.", qual: "ruim", sempre: true },
  cogumelo_roxo: { nome: "Cogumelo roxo suspeito", tipo: "lixo", preco: 1, desc: "Ninguém sabe o que é. Quem soube não voltou.", qual: "ruim", sempre: true },
  bota_velha: { nome: "Bota velha", tipo: "lixo", preco: 1, desc: "Couro curtido por mil caminhadas. Por que está na panela?", qual: "ruim", sempre: true },
  lama: { nome: "Lama do poço", tipo: "lixo", preco: 1, desc: "Marrom, grudenta e cheia de vida.", qual: "ruim", sempre: true },
  sabao: { nome: "Barra de sabão", tipo: "lixo", preco: 1, desc: "Limpa tudo, até o paladar.", qual: "ruim", sempre: true },
  gosma: { nome: "Gosma de slime", tipo: "lixo", preco: 3, desc: "Verde e viva. Às vezes dá liga, às vezes dá cólica." },
  graveto: { nome: "Gravetos", tipo: "lixo", preco: 1, desc: "Madeira. Sim, na panela.", qual: "ruim" },
};

/** Qualidade do ingrediente na panela (neutro se não diz). */
export const qualidade = (id: string): { qual: Qual; sempre: boolean } => ({ qual: INGREDIENTES[id]?.qual ?? "neutro", sempre: !!INGREDIENTES[id]?.sempre });

/** Em quais ingredientes dos de carne, ovos e leite o servidor diz "bom": estes não têm marca à parte. */
const BONS_ANTIGOS = ["carne_seca", "linguica", "leite_coco", "temperos", "dende", "vinho"];
for (const id of BONS_ANTIGOS) INGREDIENTES[id].qual = "bom";
INGREDIENTES.temperos.sempre = true;
Object.assign(INGREDIENTES, INGREDIENTES_EXTRA);

export interface Receita {
  nome: string;
  grande: boolean;         // comida grande: só o Cozinheiro faz, leva 3 turnos, cura valor fixo
  turnos: number;
  porcoes: number;
  cura: string;            // por porção: número fixo (garantido) ou dado
  extra?: string;
  ingredientes: Record<string, number>;
  desc: string;
  tecnica?: Tecnica;       // ferver, fritar ou assar: sem o utensílio certo o total cai (PENA_TECNICA)
  regional?: boolean;      // segredo de uma nação: nem o Cozinheiro sabe de graça; aprende-se comprando a receita lá
  so?: string[];           // nações que vendem esta receita
}

export const RECEITAS: Record<string, Receita> = {
  feijoada: {
    nome: "Feijoada", grande: true, turnos: 3, porcoes: 4, cura: "20",
    ingredientes: { feijao: 1, carne_seca: 1, linguica: 1, porco: 1, farinha: 1, couve: 1, laranja: 1, temperos: 1 },
    desc: "Panela de ferro, fogo baixo e paciência. Cada porção cura 20 PV, garantido.",
  },
  moqueca: {
    nome: "Moqueca", grande: true, turnos: 3, porcoes: 4, cura: "15", extra: "e vantagem em resistências de CON por 1 hora",
    ingredientes: { peixe: 2, leite_coco: 1, dende: 1, pimenta: 1, temperos: 1, arroz: 1 },
    desc: "Peixe no leite de coco e no dendê, servido com arroz.",
  },
  churrasco: {
    nome: "Churrasco de fera", grande: true, turnos: 3, porcoes: 4, cura: "15", extra: "e vantagem em testes de FOR por 1 hora",
    ingredientes: { carne_fera: 2, temperos: 1, farinha: 1, cachaca: 1 },
    desc: "Carne marinada na cachaça, brasa e farofa.",
  },
  ensopado: {
    nome: "Ensopado da Terra Oca", grande: true, turnos: 3, porcoes: 4, cura: "12", extra: "e visão no escuro (18 m) por 1 hora",
    ingredientes: { cogumelo: 2, batata: 1, temperos: 1, vinho: 1 },
    desc: "Cogumelos que brilham, batata e vinho. Quem come enxerga no escuro.",
  },
  omelete: {
    nome: "Omelete", grande: false, turnos: 1, porcoes: 2, cura: "1d8+2",
    ingredientes: { ovos: 2, temperos: 1 },
    desc: "Ovo batido na frigideira com tempero. Simples e rápido.",
  },
  sopa: {
    nome: "Sopa de legumes", grande: false, turnos: 1, porcoes: 3, cura: "1d6+3",
    ingredientes: { batata: 1, cenoura: 1, cebola: 1, temperos: 1 },
    desc: "Legumes picados e fervidos. Esquenta por dentro.",
  },
  farofa: {
    nome: "Farofa de linguiça", grande: false, turnos: 1, porcoes: 2, cura: "1d8+3",
    ingredientes: { farinha: 1, ovos: 1, linguica: 1 },
    desc: "Farinha torrada na gordura, com ovo e linguiça.",
  },
  peixe_assado: {
    nome: "Peixe assado", grande: false, turnos: 1, porcoes: 2, cura: "1d10+2",
    ingredientes: { peixe: 1, laranja: 1, temperos: 1 },
    desc: "Peixe na brasa com laranja por cima.",
  },
  assado_fera: {
    nome: "Assado de fera", grande: false, turnos: 2, porcoes: 2, cura: "2d6+2",
    ingredientes: { carne_fera: 1, batata: 1, vinho: 1, ervas: 1 },
    desc: "Carne de caça assada devagar com batata, vinho e ervas.",
  },
  pao_queijo: {
    nome: "Pão de queijo", grande: false, turnos: 1, porcoes: 3, cura: "1d6+3",
    ingredientes: { farinha: 1, queijo: 1, ovos: 1 },
    desc: "Bolinhas quentes que somem da mesa em segundos.",
  },
  marmita: {
    nome: "Marmita", grande: false, turnos: 1, porcoes: 3, cura: "1d12+4",
    ingredientes: { arroz: 1, feijao: 1, ovos: 1 },
    desc: "Comida de Verdade: arroz, feijão e ovo. Uma panela rende 3.",
  },
};

// técnica de cada receita comum (as regionais já trazem a sua) e as receitas regionais
const TECNICAS: Record<string, Tecnica> = {
  feijoada: "ferver", moqueca: "ferver", churrasco: "assar", ensopado: "ferver", omelete: "fritar", sopa: "ferver", farofa: "fritar",
  peixe_assado: "assar", assado_fera: "assar", pao_queijo: "assar", marmita: "ferver",
};
for (const [id, tec] of Object.entries(TECNICAS)) RECEITAS[id].tecnica = tec;
Object.assign(RECEITAS, RECEITAS_REGIONAIS);

export interface Mercado { mult: number; barato?: Tipo[]; caro?: Tipo[]; falta?: Tipo[]; nota: string }

/** Preço de cada nação: multiplicador geral, o que sai pela metade, o que custa o dobro e o que nem se acha. */
export const MERCADOS: Record<string, Mercado> = {
  verdanth: { mult: 1, nota: "Preço de referência: os trens trazem de tudo." },
  frostclan: { mult: 1.2, barato: ["carne"], caro: ["verdura"], nota: "Caça farta, horta nenhuma." },
  sylvari: { mult: 1.3, barato: ["verdura"], caro: ["carne"], nota: "Os elfos vendem fruta barata e olham feio para quem compra carne." },
  drakthor: { mult: 0.9, barato: ["carne"], caro: ["tempero"], nota: "Orcs e gigantes comem carne. Tempero é frescura." },
  tidemark: { mult: 1, barato: ["peixe"], caro: ["grao"], nota: "Porto cheio de peixe; grão vem de barco." },
  stonehide: { mult: 1.3, barato: ["raro"], caro: ["verdura"], nota: "Nada cresce na pedra, mas há cogumelos nas cavernas." },
  grokkar: { mult: 0.8, barato: ["carne", "bebida"], nota: "Quase tudo é produto de saque. Não pergunte de quem." },
  kragmir: { mult: 1.5, barato: ["tempero"], caro: ["verdura"], nota: "A pimenta daqui queima até demônio." },
  azraq: { mult: 1.2, barato: ["raro"], caro: ["verdura"], nota: "Os elfos negros cultivam cogumelos no escuro." },
  umbrae: { mult: 1.3, nota: "Tudo caro: os magos mercenários pagam qualquer preço." },
  mossfen: { mult: 0.9, barato: ["verdura"], caro: ["bebida"], nota: "A floresta dá raiz e fruta; bebida vem de fora." },
  bulgor: { mult: 1.4, barato: ["bebida"], caro: ["carne"], nota: "Bebida sobra. Carne de procedência confiável, não." },
  velmor: { mult: 1.2, nota: "As aranhas do mago não deixam ninguém roubar as hortas." },
  shattered_sands: { mult: 1, barato: ["carne"], caro: ["peixe", "verdura"], nota: "Carne seca em todo saloon; verdura é miragem." },
  scorched_wastes: { mult: 2, falta: ["peixe", "verdura"], nota: "Deserto radioativo: comida limpa custa o dobro e algumas coisas nem existem." },
  luxoris: { mult: 3, nota: "Nação trilionária: tudo custa o triplo, até o sal." },
  aurelian: { mult: 1, barato: ["grao", "bebida"], nota: "Trigo e vinho do Império, baratos e fartos." },
  ironox: { mult: 1.1, caro: ["bebida", "tempero"], nota: "Comida racionada pelo Estado. Tempero é luxo." },
  pirate_haven: { mult: 1, barato: ["peixe", "bebida"], nota: "Peixe e rum para quem tiver moeda." },
  nhal_zareth: { mult: 1.5, nota: "Comida cara para manter o povo com medo." },
  eclipsia: { mult: 1, nota: "Preço justo e pontual, calculado ao centavo." },
  vantheum: { mult: 1.4, caro: ["carne", "verdura"], nota: "Quase tudo é sintético; comida de verdade é luxo." },
  morthaine: { mult: 1.3, caro: ["carne"], nota: "Carne passa por quarentena antes de chegar ao mercado." },
  avarnheim: { mult: 1, barato: ["bebida"], nota: "Vinho tinto barato. Bem tinto." },
  xorath: { mult: 0.8, barato: ["carne"], nota: "A carne cresce de novo. Literalmente." },
  othrys: { mult: 2, nota: "O preço muda enquanto você olha. Este é o de agora." },
  nexum: { mult: 1.2, nota: "Comida mecanizada e um pouco cara." },
  eldrath: { mult: 0.8, barato: ["carne", "verdura"], nota: "A natureza dá; os sacerdotes cobram pouco." },
};

const PADRAO: Mercado = { mult: 1, nota: "Sem informação desta nação: preço padrão." };
export const mercadoDe = (nacao: string): Mercado => MERCADOS[nacao] ?? PADRAO;

/** Preço do ingrediente na nação (sem nação = preço base). null = não se acha lá. */
export function precoEm(nacao: string, ing: string): number | null {
  const i = INGREDIENTES[ing];
  if (!i) return null;
  if (nacao && i.so && !i.so.includes(nacao)) return null; // exclusivo de outra nação
  const m = mercadoDe(nacao);
  if (m.falta?.includes(i.tipo)) return null;
  const f = m.barato?.includes(i.tipo) ? 0.5 : m.caro?.includes(i.tipo) ? 2 : 1;
  return Math.max(1, Math.round(i.preco * m.mult * f));
}

/** Custo da receita na nação (null se falta algum ingrediente lá). */
export function custoReceita(nacao: string, receita: string): number | null {
  let total = 0;
  for (const [ing, n] of Object.entries(RECEITAS[receita]?.ingredientes ?? {})) {
    const p = precoEm(nacao, ing);
    if (p === null) return null;
    total += p * n;
  }
  return total;
}

export interface Prato { nome: string; preco: number; cura: string; desc: string }
export interface Restaurante { nome: string; desc: string; pratos: Prato[] }

/** Um restaurante por nação. Os pratos curam e são comidos no turno inteiro. */
export const RESTAURANTES: Record<string, Restaurante> = {
  verdanth: { nome: "Vagão-Restaurante Expresso", desc: "Um vagão parado para sempre na estação central.", pratos: [
    { nome: "Torta de carne do maquinista", preco: 8, cura: "1d8+2", desc: "Massa grossa, recheio farto." },
    { nome: "Sopa de estação", preco: 3, cura: "1d4+1", desc: "Rala, quente e rápida." }] },
  frostclan: { nome: "Salão do Hidromel", desc: "Mesas compridas, escudos na parede e cantoria viking.", pratos: [
    { nome: "Costela de lobo assada", preco: 10, cura: "2d6", desc: "Servida no espeto." },
    { nome: "Hidromel quente", preco: 4, cura: "1d4", desc: "Esquenta por dentro: sem penalidade de frio por 1 hora." }] },
  sylvari: { nome: "Folha Dourada", desc: "Elfos servem pratos minúsculos em louça de cristal.", pratos: [
    { nome: "Néctar élfico", preco: 20, cura: "2d4+4", desc: "Doce e leve. Magos juram que clareia a mente." },
    { nome: "Salada do bosque", preco: 6, cura: "1d6", desc: "Folhas que você não sabe o nome." }] },
  drakthor: { nome: "Panela do Gigante", desc: "Porções do tamanho de um orc.", pratos: [
    { nome: "Panelão de javali", preco: 9, cura: "2d6+1", desc: "Dá para dois. Ou um orc." },
    { nome: "Osso para roer", preco: 1, cura: "1d4", desc: "Ainda tem carne grudada." }] },
  tidemark: { nome: "A Âncora Afundada", desc: "Metade do salão fica debaixo d'água, do lado da Nação Velha.", pratos: [
    { nome: "Caldo abissal", preco: 12, cura: "2d6", desc: "Peixe das profundezas. Algumas partes brilham." },
    { nome: "Algas da Nação Nova", preco: 5, cura: "1d6", desc: "Biopunk: respira debaixo d'água por 10 minutos." }] },
  stonehide: { nome: "Forno de Basalto", desc: "Tudo assado sobre pedra vulcânica quente.", pratos: [
    { nome: "Cogumelo de caverna na brasa", preco: 8, cura: "1d8+2", desc: "Crocante por fora." },
    { nome: "Pão de pedra", preco: 2, cura: "1d4", desc: "O nome não é força de expressão." }] },
  grokkar: { nome: "Saque & Cozido", desc: "Come quem chega primeiro. Briga inclusa.", pratos: [
    { nome: "Cozido de saque", preco: 3, cura: "1d10", desc: "O que tiver na panela hoje." },
    { nome: "Grogue", preco: 2, cura: "1d4", desc: "Arde no nariz." }] },
  kragmir: { nome: "Fornalha da Senhora", desc: "Demônios servem; a dona observa do alto.", pratos: [
    { nome: "Carne que é melhor não perguntar", preco: 10, cura: "2d6", desc: "Macia. Suspeitamente macia." },
    { nome: "Pimenta infernal", preco: 6, cura: "1d8", desc: "Fogo na boca por uma hora." }] },
  azraq: { nome: "Mesa Sem Luz", desc: "Come-se no escuro total, por tradição.", pratos: [
    { nome: "Cogumelos negros", preco: 9, cura: "1d8+2", desc: "Têm gosto de terra e de segredo." },
    { nome: "Vinho de aranha", preco: 12, cura: "1d6", desc: "Resistência a veneno por 1 hora." }] },
  umbrae: { nome: "Caldeirão do Mercenário", desc: "Magos comem calculando quanto vão cobrar amanhã.", pratos: [
    { nome: "Sopa arcana", preco: 15, cura: "1d6", desc: "Formiga na língua; magos sentem a mana voltar um pouco." },
    { nome: "Pão de feitiço", preco: 4, cura: "1d4", desc: "Fica quente sozinho." }] },
  mossfen: { nome: "Clareira do Musgo", desc: "Mesa de tronco no meio da floresta, de um clã diferente por noite.", pratos: [
    { nome: "Ensopado de raízes", preco: 4, cura: "1d8", desc: "Terra, ervas e paciência." },
    { nome: "Chá de musgo", preco: 2, cura: "1d4", desc: "Amargo e calmante." }] },
  bulgor: { nome: "O Último Prato", desc: "A comida é boa. Os clientes, nem tanto.", pratos: [
    { nome: "Carne de procedência duvidosa", preco: 3, cura: "1d10", desc: "Resistência de CON CD 10 ou fica enjoado por 1 hora." },
    { nome: "Caldo de osso", preco: 2, cura: "1d6", desc: "De qual bicho, ninguém sabe." }] },
  velmor: { nome: "Teia & Talher", desc: "As aranhas do mago trazem os pratos. Com cuidado.", pratos: [
    { nome: "Ovos de aranha cozidos", preco: 7, cura: "1d8+1", desc: "Estouram na boca." },
    { nome: "Seda doce", preco: 5, cura: "1d6", desc: "Algodão-doce de teia." }] },
  shattered_sands: { nome: "Saloon do Cano Torto", desc: "Pianola, poeira e tiros de vez em quando.", pratos: [
    { nome: "Feijão com bacon de lata", preco: 4, cura: "1d8", desc: "Comida de vaqueiro." },
    { nome: "Uísque de cacto", preco: 3, cura: "1d4", desc: "Verde. Por que é verde?" }] },
  scorched_wastes: { nome: "Lata Quente", desc: "Enlatados de antes do acidente, vendidos a peso de ouro.", pratos: [
    { nome: "Enlatado misterioso", preco: 15, cura: "2d6", desc: "O rótulo apagou faz tempo." },
    { nome: "Água limpa", preco: 10, cura: "1d4", desc: "Sem brilho nenhum. Garantido." }] },
  luxoris: { nome: "Le Trilion", desc: "O restaurante mais caro de Nightfall. Reserva com meses de antecedência.", pratos: [
    { nome: "Prato do Chef", preco: 200, cura: "4d8+10", desc: "Ninguém sabe o que é, todo mundo diz que é o melhor da vida." },
    { nome: "Água com ouro", preco: 50, cura: "1d6", desc: "Água. Com ouro." }] },
  aurelian: { nome: "Taberna do Fórum", desc: "Senadores e legionários dividem o mesmo balcão.", pratos: [
    { nome: "Banquete do Senado", preco: 30, cura: "3d6", desc: "Uvas, carnes e discursos." },
    { nome: "Garum e pão", preco: 4, cura: "1d6", desc: "Molho de peixe fermentado. Gosto adquirido." }] },
  ironox: { nome: "Refeitório Nº 7", desc: "Rações padrão do Estado, servidas em silêncio.", pratos: [
    { nome: "Ração de oficial", preco: 8, cura: "2d4+2", desc: "Tem até sal." },
    { nome: "Ração padrão", preco: 2, cura: "1d6", desc: "Cinza e nutritiva." }] },
  pirate_haven: { nome: "A Boca do Vulcão", desc: "Taverna-restaurante na beira da cratera.", pratos: [
    { nome: "Peixe na lava", preco: 8, cura: "2d6", desc: "Assado em pedra de lava. Cuidado com a pedra." },
    { nome: "Rum do vulcão", preco: 3, cura: "1d4", desc: "Quente até gelado." }] },
  nhal_zareth: { nome: "Sala de Jantar Industrial", desc: "Come-se em silêncio, com medo, sob as chaminés.", pratos: [
    { nome: "Carne de medo", preco: 12, cura: "2d6", desc: "Sem medo por 1 hora. Sem alegria também." },
    { nome: "Mingau de fábrica", preco: 2, cura: "1d6", desc: "Morno, cinza e farto." }] },
  eclipsia: { nome: "O Relógio Faminto", desc: "O prato chega exatamente quando você termina de pedir.", pratos: [
    { nome: "Prato pontual", preco: 10, cura: "2d6", desc: "Nem um segundo atrasado." },
    { nome: "Chá das engrenagens", preco: 4, cura: "1d4", desc: "Servido num bule de cobre que gira." }] },
  vantheum: { nome: "Nutri-Estação 0", desc: "Comida sintética, impressa na hora.", pratos: [
    { nome: "Gel de recuperação", preco: 25, cura: "3d6", desc: "Sabor de nada, efeito de tudo." },
    { nome: "Barra sintética", preco: 5, cura: "1d8", desc: "Formato perfeito, gosto de papel." }] },
  morthaine: { nome: "Dieta Prescrita", desc: "Os médicos de Morthaine montam o seu prato por receita.", pratos: [
    { nome: "Pílula-refeição", preco: 10, cura: "2d4+2", desc: "Uma pílula, um almoço inteiro." },
    { nome: "Caldo esterilizado", preco: 6, cura: "1d8", desc: "Também cura uma doença leve." }] },
  avarnheim: { nome: "Ceia das Mil Velas", desc: "Castelo iluminado por milhares de velas; os garçons não têm reflexo.", pratos: [
    { nome: "Banquete de ceia", preco: 18, cura: "2d8", desc: "Servido à meia-noite em ponto." },
    { nome: "Vinho tinto (talvez)", preco: 8, cura: "1d6", desc: "É vinho. Provavelmente." }] },
  xorath: { nome: "Carne Que Cresce", desc: "As paredes respiram; a mesa também.", pratos: [
    { nome: "Bife que se regenera", preco: 12, cura: "2d6+2", desc: "Coma rápido, antes que cresça de novo." },
    { nome: "Caldo vivo", preco: 6, cura: "1d8", desc: "Mexe sozinho." }] },
  othrys: { nome: "Mesa de Lugar Nenhum", desc: "Você não sabe como chegou nem quanto tempo ficou.", pratos: [
    { nome: "Prato do próximo ano", preco: 20, cura: "3d6", desc: "Ainda não foi cozinhado." },
    { nome: "Sopa que já foi tomada", preco: 5, cura: "1d6", desc: "Você lembra do gosto antes de provar." }] },
  nexum: { nome: "Engrenagem Gorda", desc: "Garçons de pistão e cozinha a vapor.", pratos: [
    { nome: "Bife de pistão", preco: 9, cura: "2d6", desc: "Amaciado a 200 batidas por minuto." },
    { nome: "Óleo de motor (para ciborgues)", preco: 3, cura: "1d6", desc: "Para quem tem peça de metal. Os outros passam mal." }] },
  eldrath: { nome: "Fogueira dos Ancestrais", desc: "Come-se em roda, depois de agradecer aos espíritos.", pratos: [
    { nome: "Carne de fera sagrada", preco: 10, cura: "2d6+1", desc: "Caçada com permissão dos deuses." },
    { nome: "Chá de raiz", preco: 2, cura: "1d4", desc: "Terra e fumaça." }] },
};


// ─── Panela: o que acontece quando alguém cozinha ───────────────────────────
// Quem tem a receita cozinha direto. Quem não tem joga ingredientes na panela e torce: mistura certa sai com sorte,
// o resto vira improviso. O d20 decide a faixa: 1–5 ruim (sem cura), 6–10 cura pouco (metade), 11+ cura normal.
// O Cozinheiro soma SAB + treino, nunca sai "ruim" (mínimo "pouco"), conhece todas as receitas comuns e é o único a fazer comida grande.
// Um ingrediente "sempre ruim" estraga a panela até para ele; um "sempre bom" nunca deixa a panela sair ruim.
// Utensílios dão capacidade, técnicas (ferver, fritar, assar), bônus e tempo; sabores variados dão equilíbrio.
// Em combate o prato leva rodadas para ficar pronto (cada receita tem o seu tempo; mistura sem receita leva TEMPO_GENERICO).

export type Faixa = "ruim" | "pouco" | "normal";
export const FAIXA_NOME: Record<Faixa, string> = { ruim: "ruim", pouco: "cura pouco", normal: "cura normal" };

export const faixaDe = (total: number): Faixa => (total <= 5 ? "ruim" : total <= 10 ? "pouco" : "normal");

/** Metade de um efeito: número cai pela metade; "1d12+4" vira "1d6+2". */
export function metade(expr: string): string {
  const e = expr.replace(/\s+/g, "");
  const n = /^\d+$/.exec(e);
  if (n) return String(Math.max(1, Math.floor(Number(e) / 2)));
  const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(e);
  if (!m) return e;
  const bonus = Math.floor(Number(m[3] ?? 0) / 2);
  return `${m[1]}d${Math.max(2, Math.floor(Number(m[2]) / 2))}${bonus ? `+${bonus}` : ""}`;
}

/** Rodadas de uma mistura sem receita, em combate. */
export const TEMPO_GENERICO = 2;
/** Maior panela possível (caldeirão de bruxa). */
export const MAX_ITENS = 18;
/** Mínimo para o total de uma mistura sem receita virar uma receita de verdade. */
export const SORTE_MIN = 14;
/** Penalidade no total quando falta o utensílio da técnica da receita (cozinhar "no improviso do fogo"). */
export const PENA_TECNICA = 3;

export interface Panela {
  itens: Record<string, number>;   // ingrediente → quantidade posta na panela
  receita?: string;                // receita escolhida (só quem conhece)
  cozinheiro: boolean;
  bonus: number;                   // SAB + treino do Cozinheiro (0 para os outros)
  sabe: string[];                  // receitas que o personagem aprendeu
  utensilios?: string[];           // ids em UTENSILIOS que a ficha tem
  d20: number;
}

export interface PratoFeito {
  nome: string;
  receita?: string;                // receita feita (também por sorte)
  como: "receita" | "sorte" | "improviso";
  faixa: Faixa;
  total: number;
  porcoes: number;
  efeito: string;                  // fórmula de cura de cada porção
  extra?: string;
  aprendeu?: string;               // receita descoberta por sorte
  notas: string[];
}

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
const tem = (itens: Record<string, number>, req: Record<string, number>) => Object.entries(req).every(([id, n]) => (itens[id] ?? 0) >= n);

/** O que a cozinha da ficha oferece: capacidade, técnicas, bônus de utensílio e redução de tempo. */
export function cozinhaDe(utensilios: string[] = []) {
  const meus = utensilios.map((u) => UTENSILIOS[u]).filter(Boolean);
  const tecnicas = new Set<Tecnica>(meus.flatMap((u) => u.tecnicas));
  return {
    cap: Math.max(BASE_CAP, ...meus.map((u) => u.cap)),
    tecnicas: [...tecnicas],
    bonus: Math.min(3, meus.reduce((a, u) => a + u.bonus, 0)),
    tempo: Math.max(-2, meus.reduce((a, u) => a + u.tempo, 0)),
  };
}

/** Sabores distintos da panela (sem contar ingredientes ruins) e o bônus de equilíbrio: 3 sabores +1, 4 +2, 5 ou mais +3. */
export function perfilSabor(itens: Record<string, number>): { sabores: Sabor[]; equilibrio: number } {
  const set = new Set<Sabor>();
  for (const [id, n] of Object.entries(itens)) if (n > 0 && qualidade(id).qual !== "ruim") for (const s of SABORES[id] ?? []) set.add(s);
  return { sabores: [...set], equilibrio: Math.max(0, Math.min(3, set.size - 2)) };
}

/** Rodadas para ficar pronto em combate: a da receita (ou TEMPO_GENERICO), −1 para o Cozinheiro e pelos utensílios; no mínimo 1. */
export function tempoDe(receita: string | undefined, cozinheiro: boolean, utensilios: string[] = []): number {
  const base = receita && RECEITAS[receita] ? RECEITAS[receita].turnos : TEMPO_GENERICO;
  return Math.max(1, base - (cozinheiro ? 1 : 0) + cozinhaDe(utensilios).tempo);
}

/** Receitas que o personagem pode fazer: o Cozinheiro sabe as comuns; as regionais só se aprendeu. */
export const receitasConhecidas = (cozinheiro: boolean, aprendidas: string[]): string[] =>
  [...new Set([...(cozinheiro ? Object.keys(RECEITAS).filter((id) => !RECEITAS[id].regional) : []), ...aprendidas])];

/** Receita que a mistura acerta: tem tudo que ela pede e no máximo 1 ingrediente a mais (e não ruim). */
export function receitaDaMistura(itens: Record<string, number>, grandeOk: boolean): string | null {
  const total = sum(itens);
  let best: string | null = null;
  for (const [id, r] of Object.entries(RECEITAS)) {
    if (r.grande && !grandeOk) continue;
    if (!tem(itens, r.ingredientes)) continue;
    const extras = Object.entries(itens).filter(([ing, n]) => n > (r.ingredientes[ing] ?? 0));
    if (total - sum(r.ingredientes) > 1 || extras.some(([ing]) => qualidade(ing).qual === "ruim")) continue;
    if (!best || sum(r.ingredientes) > sum(RECEITAS[best].ingredientes)) best = id;
  }
  return best;
}

/** Ingredientes da panela que a receita não pede (viram ajuste de qualidade). */
function sobrasDe(lista: string[], pede: Record<string, number>): string[] {
  const dela = { ...pede };
  return lista.filter((id) => !(dela[id] > 0 && dela[id]--));
}

/** Cozinha: devolve o prato ou lança Error com o motivo (a panela não gasta nada se der erro). */
export function cozinhar(p: Panela): PratoFeito {
  const itens = Object.fromEntries(Object.entries(p.itens).filter(([, n]) => n > 0));
  const n = sum(itens);
  const cozinha = cozinhaDe(p.utensilios);
  if (n < 1) throw new Error("Ponha pelo menos um ingrediente na panela.");
  if (n > cozinha.cap) throw new Error(`Sua panela comporta no máximo ${cozinha.cap} ingredientes${cozinha.cap <= BASE_CAP ? " (sem utensílios é só uma lata na fogueira)" : ""}.`);
  for (const id of Object.keys(itens)) if (!INGREDIENTES[id]) throw new Error(`Ingrediente desconhecido: ${id}.`);
  const lista = Object.entries(itens).flatMap(([id, c]) => Array<string>(c).fill(id));
  const ruins = lista.filter((id) => qualidade(id).qual === "ruim");
  const bons = lista.filter((id) => qualidade(id).qual === "bom");
  const sempreRuim = ruins.some((id) => qualidade(id).sempre);
  const sempreBom = bons.some((id) => qualidade(id).sempre);
  const { equilibrio, sabores } = perfilSabor(itens);
  const notas: string[] = [];
  if (p.d20 === 20) notas.push("Natural 20: prato perfeito, sobra uma porção!");
  if (p.d20 === 1) notas.push("Natural 1: a panela derramou e queimou o fundo.");
  if (equilibrio > 0) notas.push(`Equilíbrio de sabores (${sabores.join(", ")}): +${equilibrio}.`);
  if (cozinha.bonus > 0) notas.push(`Utensílios: +${cozinha.bonus}.`);

  /** d20 + bônus (cozinheiro, utensílios, equilíbrio, ingredientes fora da receita, técnica) → faixa final. */
  const faixaFinal = (extras: string[], tecnica?: Tecnica): { total: number; faixa: Faixa } => {
    const ajuste = extras.reduce((a, id) => a + (qualidade(id).sempre ? 0 : qualidade(id).qual === "bom" ? 2 : qualidade(id).qual === "ruim" ? -2 : 0), 0);
    const semTecnica = tecnica && !cozinha.tecnicas.includes(tecnica);
    if (semTecnica) notas.push(`Sem utensílio para ${TECNICA_NOME[tecnica]}: −${PENA_TECNICA}.`);
    const total = p.d20 + p.bonus + cozinha.bonus + equilibrio + ajuste - (semTecnica ? PENA_TECNICA : 0);
    let faixa = faixaDe(total);
    if (sempreRuim) {
      faixa = "ruim";
      notas.push("Um ingrediente estragou a panela de qualquer jeito.");
    } else if (faixa === "ruim" && (p.cozinheiro || sempreBom)) {
      faixa = "pouco";
      notas.push(p.cozinheiro ? "O Cozinheiro nunca erra tanto: sai pelo menos comível." : "Um ingrediente salvou a panela.");
    }
    return { total, faixa };
  };
  const feito = (nome: string, receita: string | undefined, como: PratoFeito["como"], faixa: Faixa, total: number, porcoes: number, cura: string, extra?: string) =>
    prato(nome, receita, como, faixa, total, porcoes + (p.d20 === 20 && faixa !== "ruim" ? 1 : 0), cura, extra, notas);

  // 1) receita escolhida
  if (p.receita) {
    const r = RECEITAS[p.receita];
    if (!r) throw new Error("Receita desconhecida.");
    if (r.grande && !p.cozinheiro) throw new Error(`${r.nome} é comida grande: só o Cozinheiro faz.`);
    if (!receitasConhecidas(p.cozinheiro, p.sabe).includes(p.receita)) throw new Error(`Você não conhece a receita de ${r.nome}.`);
    if (!tem(itens, r.ingredientes)) {
      const falta = Object.entries(r.ingredientes).filter(([id, c]) => (itens[id] ?? 0) < c).map(([id, c]) => `${c}× ${INGREDIENTES[id].nome}`);
      throw new Error(`Falta na panela: ${falta.join(", ")}.`);
    }
    const { total, faixa } = faixaFinal(sobrasDe(lista, r.ingredientes), r.tecnica);
    return feito(r.nome, p.receita, "receita", faixa, total, r.porcoes, r.cura, r.extra);
  }

  // 2) mistura sem receita: pode acertar uma receita por sorte
  const certa = receitaDaMistura(itens, p.cozinheiro);
  if (certa) {
    const r = RECEITAS[certa];
    const { total, faixa } = faixaFinal(sobrasDe(lista, r.ingredientes), r.tecnica);
    if (total >= SORTE_MIN && faixa !== "ruim") {
      const aprendeu = receitasConhecidas(p.cozinheiro, p.sabe).includes(certa) ? undefined : certa;
      if (aprendeu) notas.push(`Foi sorte, mas agora você sabe a receita de ${r.nome}.`);
      return { ...feito(r.nome, certa, "sorte", faixa, total, r.porcoes, r.cura, r.extra), ...(aprendeu ? { aprendeu } : {}) };
    }
    notas.push(`Era quase ${r.nome}, mas faltou acerto: virou improviso.`);
  }

  // 3) improviso: quanto mais coisa boa, melhor; porções e cura crescem com o que foi posto
  const { total, faixa } = faixaFinal(lista);
  const porcoes = Math.max(1, Math.floor(n / 3));
  const nome = faixa === "ruim" ? "Gororoba" : faixa === "pouco" ? "Ensopado improvisado" : "Ensopado caprichado";
  const cheio = `1d6+${Math.min(6, bons.length + Math.floor(equilibrio / 2))}`;
  return feito(nome, undefined, "improviso", faixa, total, porcoes, cheio);
}

function prato(nome: string, receita: string | undefined, como: PratoFeito["como"], faixa: Faixa, total: number, porcoes: number, cura: string, extra: string | undefined, notas: string[]): PratoFeito {
  const efeito = faixa === "ruim" ? "0" : faixa === "pouco" ? metade(cura) : cura;
  return { nome, ...(receita ? { receita } : {}), como, faixa, total, porcoes, efeito, ...(extra && faixa === "normal" ? { extra } : {}), notas: [...new Set(notas)] };
}

// ─── Despensa e pratos na ficha (listas "ingredientes", "receitas" e "consumiveis") ──

type Linha = Record<string, unknown>;
const chave = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, " ").trim().toLowerCase();

/** Id do ingrediente pelo nome escrito na linha ("Feijão preto (saco)", "feijao"…); "" se não for de nenhum. */
export const ingredienteId = (nome: unknown): string =>
  Object.keys(INGREDIENTES).find((id) => id === chave(nome) || chave(INGREDIENTES[id].nome) === chave(nome)) ?? "";

/** Id da receita pelo nome escrito na linha; "" se não for de nenhuma. */
export const receitaId = (nome: unknown): string =>
  Object.keys(RECEITAS).find((id) => id === chave(nome) || chave(RECEITAS[id].nome) === chave(nome)) ?? "";

/** Quanto de cada ingrediente a ficha tem (soma as linhas do mesmo ingrediente). */
export function despensaDe(rows: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of Array.isArray(rows) ? (rows as Linha[]) : []) {
    const id = ingredienteId(r?.name);
    if (id) out[id] = (out[id] ?? 0) + Math.max(0, Math.trunc(Number(r.qtd) || 0));
  }
  return out;
}

/** Tira da despensa o que foi à panela; lança Error se faltar algo (nada muda nesse caso). */
export function gastarDespensa(rows: unknown, itens: Record<string, number>): Linha[] {
  const have = despensaDe(rows);
  for (const [id, n] of Object.entries(itens)) {
    if (n > (have[id] ?? 0)) throw new Error(`Você só tem ${have[id] ?? 0}× ${INGREDIENTES[id]?.nome ?? id}.`);
  }
  const falta = { ...itens };
  const next: Linha[] = [];
  for (const r of Array.isArray(rows) ? (rows as Linha[]) : []) {
    const id = ingredienteId(r?.name);
    let q = Math.max(0, Math.trunc(Number(r?.qtd) || 0));
    if (id && falta[id] > 0) {
      const take = Math.min(q, falta[id]);
      q -= take;
      falta[id] -= take;
      if (q === 0) continue; // acabou: a linha sai
    }
    next.push(id ? { ...r, qtd: q } : r);
  }
  return next;
}

/** Soma o ingrediente à despensa (cria a linha se não houver). */
export function guardarIngrediente(rows: unknown, id: string, n = 1): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  const at = list.findIndex((r) => ingredienteId(r.name) === id);
  if (at >= 0) list[at].qtd = (Number(list[at].qtd) || 0) + n;
  else list.push({ name: INGREDIENTES[id].nome, qtd: n });
  return list;
}

/** Porções do prato como linha de consumível (junta com a que já existe igual). */
export function guardarPrato(rows: unknown, p: PratoFeito): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  const name = p.faixa === "ruim" ? `${p.nome} (ruim)` : `${p.nome} (porção)`;
  const at = list.findIndex((r) => r.name === name && r.efeito === p.efeito);
  if (at >= 0) list[at].qtd = (Number(list[at].qtd) || 0) + p.porcoes;
  else list.push({ name, qtd: p.porcoes, efeito: p.efeito, recurso: "PV", uso: "Turno inteiro" });
  return list;
}

/** Receitas que a ficha aprendeu (lista "receitas", por nome). */
export const receitasSabidas = (rows: unknown): string[] =>
  (Array.isArray(rows) ? (rows as Linha[]) : []).map((r) => receitaId(r?.name)).filter(Boolean);

// ─── Utensílios na ficha (lista "utensilios") ────────────────────────────────

/** Id do utensílio pelo nome da linha; "" se não for de nenhum. */
export const utensilioId = (nome: unknown): string =>
  Object.keys(UTENSILIOS).find((id) => id === chave(nome) || chave(UTENSILIOS[id].nome) === chave(nome)) ?? "";

/** Utensílios que a ficha tem (sem repetir). */
export const utensiliosDe = (rows: unknown): string[] =>
  [...new Set((Array.isArray(rows) ? (rows as Linha[]) : []).filter((r) => (Number(r?.qtd ?? 1) || 0) > 0).map((r) => utensilioId(r?.name)).filter(Boolean))];

/** Anota um utensílio na lista (soma se já tem). */
export function guardarUtensilio(rows: unknown, id: string): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  const at = list.findIndex((r) => utensilioId(r.name) === id);
  if (at >= 0) list[at].qtd = (Number(list[at].qtd ?? 1) || 0) + 1;
  else list.push({ name: UTENSILIOS[id].nome, qtd: 1 });
  return list;
}

/** Receita aprendida: anota na lista "receitas" (erro se já sabe). */
export function guardarReceita(rows: unknown, id: string): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  if (list.some((r) => receitaId(r.name) === id)) throw new Error(`Você já conhece a receita de ${RECEITAS[id].nome}.`);
  return [...list, { name: RECEITAS[id].nome }];
}
