// Cozinha de Nightfall: ingredientes, receitas do Cozinheiro dos Ermos, preço de cada nação e restaurantes.
// Usado pelo criador do VTT (mapa das nações), pelo compêndio do mestre e pelo criador web.
// Preços em PO. Comida grande é cara de propósito: cura muito, para o grupo todo.

export type Tipo = "carne" | "peixe" | "grao" | "verdura" | "tempero" | "bebida" | "raro";
export const TIPO_NOME: Record<Tipo, string> = {
  carne: "carnes", peixe: "peixes", grao: "grãos e farinhas", verdura: "verduras e frutas", tempero: "temperos", bebida: "bebidas", raro: "ingredientes raros",
};

export interface Ingrediente { nome: string; tipo: Tipo; preco: number; desc: string }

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
};

export interface Receita {
  nome: string;
  grande: boolean;         // comida grande: só o Cozinheiro faz, leva 3 turnos, cura valor fixo
  turnos: number;
  porcoes: number;
  cura: string;            // por porção: número fixo (garantido) ou dado
  extra?: string;
  ingredientes: Record<string, number>;
  desc: string;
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
  marmita: {
    nome: "Marmita", grande: false, turnos: 1, porcoes: 3, cura: "1d12+4",
    ingredientes: { arroz: 1, feijao: 1, ovos: 1 },
    desc: "Comida de Verdade: arroz, feijão e ovo. Uma panela rende 3.",
  },
};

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
