// Dados da cozinha de Nightfall: ingredientes extras (legumes, carnes, líquidos, temperos e os exclusivos de cada nação),
// sabores, utensílios e receitas regionais. Só dados: shared/culinaria.ts junta tudo e traz as regras.
import type { Ingrediente, Receita } from "./culinaria.ts";

// ─── Sabores ─────────────────────────────────────────────────────────────────
// Cada ingrediente tem de 1 a 3 sabores. Panela com sabores variados rende melhor (equilíbrio: 3 sabores +1, 4 +2, 5 ou mais +3).

export type Sabor = "doce" | "salgado" | "picante" | "azedo" | "umami" | "gorduroso" | "amargo" | "terroso" | "defumado" | "fresco";
export const SABOR_NOME: Record<Sabor, string> = {
  doce: "doce", salgado: "salgado", picante: "picante", azedo: "azedo", umami: "umami", gorduroso: "gorduroso", amargo: "amargo", terroso: "terroso", defumado: "defumado", fresco: "fresco",
};

export const SABORES: Record<string, Sabor[]> = {
  feijao: ["terroso", "umami"], arroz: ["terroso"], farinha: ["terroso"], carne_seca: ["salgado", "umami", "defumado"], linguica: ["defumado", "gorduroso"],
  porco: ["gorduroso", "umami"], carne_fera: ["umami", "terroso"], ovos: ["gorduroso"], peixe: ["fresco", "umami"], couve: ["amargo", "fresco"],
  laranja: ["doce", "azedo"], batata: ["terroso"], leite_coco: ["doce", "gorduroso"], temperos: ["salgado", "umami"], pimenta: ["picante"],
  dende: ["gorduroso", "terroso"], cachaca: ["amargo", "doce"], vinho: ["azedo", "doce"], cogumelo: ["terroso", "umami"],
  cebola: ["doce", "fresco"], tomate: ["azedo", "doce"], cenoura: ["doce", "terroso"], alho: ["picante", "umami"], sal: ["salgado"],
  ervas: ["fresco", "amargo"], mel: ["doce"], queijo: ["salgado", "gorduroso", "umami"], manteiga: ["gorduroso"], leite: ["doce", "gorduroso"],
  pao: ["terroso"], caldo_osso: ["umami", "gorduroso"], ovo_dragao: ["umami", "picante", "gorduroso"], carne_estragada: ["amargo"], peixe_podre: ["amargo", "azedo"],
  cogumelo_roxo: ["amargo"], bota_velha: ["amargo"], lama: ["terroso"], sabao: ["amargo"], gosma: ["fresco", "azedo"], graveto: ["amargo"],
  abobora: ["doce", "terroso"], milho: ["doce"], pimentao: ["fresco", "picante"], repolho: ["fresco", "amargo"], lentilha: ["terroso", "umami"], macarrao: ["terroso"], aveia: ["terroso", "doce"],
  frango: ["umami", "gorduroso"], boi: ["umami", "gorduroso"], bacon: ["defumado", "gorduroso", "salgado"], cordeiro: ["umami", "gorduroso"], coelho: ["umami", "terroso"],
  agua: ["fresco"], caldo_legumes: ["umami", "fresco"], vinagre: ["azedo"], azeite: ["gorduroso", "fresco"], cerveja: ["amargo", "doce"], oleo: ["gorduroso"],
  pimenta_reino: ["picante"], canela: ["doce", "picante"], gengibre: ["picante", "fresco"], acucar: ["doce"], limao: ["azedo", "fresco"],
  lobo_curado: ["salgado", "defumado", "umami"], hidromel: ["doce", "azedo"], nectar: ["doce", "fresco"], frutas_bosque: ["doce", "azedo", "fresco"],
  lula: ["fresco", "umami"], algas: ["fresco", "salgado"], rum: ["amargo", "doce"], caranguejo_lava: ["picante", "umami"],
  bacon_lata: ["salgado", "gorduroso"], cafe: ["amargo", "defumado"], cacto: ["fresco", "azedo"], garum: ["salgado", "umami", "azedo"], uvas: ["doce", "azedo"],
  trufa: ["terroso", "umami"], caviar: ["salgado", "umami"], pimenta_infernal: ["picante", "defumado"], raiz_sagrada: ["terroso", "amargo", "fresco"],
  caldo_esteril: ["fresco", "salgado"], gel: ["doce", "umami"], carne_viva: ["umami", "gorduroso"], cogumelo_negro: ["terroso", "umami", "amargo"],
  ovo_aranha: ["gorduroso", "umami"], cogumelo_basalto: ["terroso", "defumado"], racao: ["salgado", "terroso"], carne_duvidosa: ["umami", "amargo"],
};

// ─── Ingredientes extras ─────────────────────────────────────────────────────
// `so` = só se vende nestas nações (e só nelas aparece na lista de preços).

export const INGREDIENTES_EXTRA: Record<string, Ingrediente> = {
  // legumes e grãos
  abobora: { nome: "Abóbora", tipo: "verdura", preco: 3, desc: "Grande, laranja e generosa." },
  milho: { nome: "Milho verde", tipo: "grao", preco: 2, desc: "Espigas inteiras, doces e baratas." },
  pimentao: { nome: "Pimentões", tipo: "verdura", preco: 3, desc: "Verdes, vermelhos e amarelos." },
  repolho: { nome: "Repolho", tipo: "verdura", preco: 2, desc: "Uma cabeça enorme de folhas." },
  lentilha: { nome: "Lentilha", tipo: "grao", preco: 4, desc: "Pequena, firme e nutritiva." },
  macarrao: { nome: "Macarrão seco", tipo: "grao", preco: 4, desc: "Dura meses no fundo da mochila." },
  aveia: { nome: "Aveia", tipo: "grao", preco: 3, desc: "Mingau para o inverno." },
  limao: { nome: "Limões", tipo: "verdura", preco: 3, desc: "Azedos como a vida." },
  // carnes
  frango: { nome: "Frango", tipo: "carne", preco: 10, desc: "Inteiro, depenado e quase convencido." },
  boi: { nome: "Carne de boi", tipo: "carne", preco: 18, desc: "Um corte macio de verdade." },
  bacon: { nome: "Bacon", tipo: "carne", preco: 12, desc: "Defumado e gorduroso. Melhora quase tudo.", qual: "bom" },
  cordeiro: { nome: "Cordeiro", tipo: "carne", preco: 20, desc: "Macio e aromático." },
  coelho: { nome: "Coelho", tipo: "carne", preco: 8, desc: "Pequeno, ligeiro e saboroso." },
  // líquidos
  agua: { nome: "Água limpa (odre)", tipo: "bebida", preco: 1, desc: "Para ferver, para cozinhar, para sobreviver." },
  caldo_legumes: { nome: "Caldo de legumes", tipo: "bebida", preco: 4, desc: "Base pronta de sopa e cozido.", qual: "bom" },
  vinagre: { nome: "Vinagre", tipo: "tempero", preco: 3, desc: "Azedo, forte e conservante." },
  azeite: { nome: "Azeite de oliva", tipo: "tempero", preco: 8, desc: "Dourado, frutado e caro.", qual: "bom" },
  cerveja: { nome: "Cerveja escura", tipo: "bebida", preco: 5, desc: "Para o cozido. E para o cozinheiro." },
  oleo: { nome: "Óleo de cozinha", tipo: "tempero", preco: 3, desc: "Para fritar e para engraxar dobradiça." },
  // temperos
  pimenta_reino: { nome: "Pimenta-do-reino", tipo: "tempero", preco: 6, desc: "Preta e moída na hora.", qual: "bom" },
  canela: { nome: "Canela em pau", tipo: "tempero", preco: 8, desc: "Cheiro de casa de avó." },
  gengibre: { nome: "Gengibre", tipo: "tempero", preco: 5, desc: "Picante e fresco ao mesmo tempo." },
  acucar: { nome: "Açúcar", tipo: "tempero", preco: 3, desc: "Branco, doce e perigoso para dentes." },

  // exclusivos de nação
  lobo_curado: { nome: "Carne de lobo curada", tipo: "carne", preco: 22, desc: "Salgada, defumada e dura como a vida em Frostclan.", qual: "bom", so: ["frostclan"] },
  hidromel: { nome: "Hidromel (garrafa)", tipo: "bebida", preco: 9, desc: "Doce, forte e quente por dentro. Receita de Frostclan.", qual: "bom", so: ["frostclan"] },
  nectar: { nome: "Néctar élfico (frasco)", tipo: "raro", preco: 30, desc: "Gotas douradas das árvores de Sylvari. Nada fica ruim com isto.", qual: "bom", sempre: true, so: ["sylvari"] },
  frutas_bosque: { nome: "Frutas do bosque", tipo: "verdura", preco: 6, desc: "Pequenas, vermelhas e secretas.", qual: "bom", so: ["sylvari", "mossfen"] },
  lula: { nome: "Lula gigante", tipo: "peixe", preco: 18, desc: "Um tentáculo inteiro. Serve três.", qual: "bom", so: ["tidemark", "pirate_haven"] },
  algas: { nome: "Algas azuis", tipo: "verdura", preco: 5, desc: "Brilham de leve e respiram sozinhas.", so: ["tidemark"] },
  rum: { nome: "Rum do vulcão", tipo: "bebida", preco: 9, desc: "Destilado dentro da cratera. Quente até gelado.", so: ["pirate_haven"] },
  caranguejo_lava: { nome: "Caranguejo de lava", tipo: "peixe", preco: 20, desc: "Casca vermelha e carne que queima a língua.", qual: "bom", so: ["pirate_haven"] },
  bacon_lata: { nome: "Bacon de lata", tipo: "carne", preco: 6, desc: "Comida de vaqueiro: dura anos.", so: ["shattered_sands"] },
  cafe: { nome: "Café forte de cacto", tipo: "bebida", preco: 5, desc: "Preto, amargo e acorda até defunto.", so: ["shattered_sands"] },
  cacto: { nome: "Cacto assado", tipo: "verdura", preco: 4, desc: "Espinhos tirados com paciência.", so: ["shattered_sands", "scorched_wastes"] },
  garum: { nome: "Garum (molho de peixe)", tipo: "tempero", preco: 7, desc: "Fermentado ao sol. Gosto adquirido, efeito garantido.", qual: "bom", so: ["aurelian"] },
  uvas: { nome: "Uvas do Império", tipo: "verdura", preco: 5, desc: "Doces e roxas, da vinha mais antiga.", qual: "bom", so: ["aurelian", "avarnheim"] },
  trufa: { nome: "Trufa negra", tipo: "raro", preco: 120, desc: "Valor de ouro por grama. Eleva qualquer panela.", qual: "bom", sempre: true, so: ["luxoris"] },
  caviar: { nome: "Caviar", tipo: "peixe", preco: 90, desc: "Pérolas negras do mar de Luxoris.", qual: "bom", so: ["luxoris"] },
  pimenta_infernal: { nome: "Pimenta infernal", tipo: "tempero", preco: 15, desc: "Vermelho-sangue. Dá fogo na boca por uma hora.", qual: "bom", so: ["kragmir"] },
  raiz_sagrada: { nome: "Raiz sagrada", tipo: "verdura", preco: 8, desc: "Colhida com permissão dos espíritos.", qual: "bom", so: ["eldrath"] },
  caldo_esteril: { nome: "Caldo esterilizado", tipo: "bebida", preco: 8, desc: "Limpo, salgado e prescrito pelos médicos.", qual: "bom", so: ["morthaine"] },
  gel: { nome: "Gel nutritivo", tipo: "raro", preco: 20, desc: "Sabor de nada, valor de tudo.", so: ["vantheum", "nexum"] },
  carne_viva: { nome: "Carne que cresce", tipo: "carne", preco: 14, desc: "Corte e ela cresce de novo. Coma rápido.", qual: "bom", so: ["xorath"] },
  cogumelo_negro: { nome: "Cogumelo negro", tipo: "raro", preco: 16, desc: "Cultivado no escuro total dos elfos negros.", qual: "bom", so: ["azraq"] },
  ovo_aranha: { nome: "Ovos de aranha", tipo: "carne", preco: 12, desc: "Estouram na boca. Vendidos pelas aranhas de Velmor.", so: ["velmor"] },
  cogumelo_basalto: { nome: "Cogumelo de basalto", tipo: "raro", preco: 14, desc: "Cresce em fendas de pedra quente.", qual: "bom", so: ["stonehide"] },
  racao: { nome: "Ração militar", tipo: "grao", preco: 3, desc: "Cinza, seca e eterna. Estoque do Estado.", so: ["ironox", "drakthor"] },
  carne_duvidosa: { nome: "Carne de procedência duvidosa", tipo: "carne", preco: 3, desc: "Barata. Bem barata. Não pergunte.", qual: "ruim", so: ["bulgor", "grokkar"] },
};

// ─── Utensílios ──────────────────────────────────────────────────────────────
// Sem utensílio, a panela é uma lata na fogueira: 6 ingredientes, sem nenhuma técnica. Com utensílios:
// capacidade = a maior entre eles; técnicas = todas somadas; bônus = soma (máx. +3); tempo = soma (máx. −2).

export type Tecnica = "ferver" | "fritar" | "assar";
export const TECNICA_NOME: Record<Tecnica, string> = { ferver: "ferver", fritar: "fritar", assar: "assar" };

export interface Utensilio { nome: string; preco: number; cap: number; tecnicas: Tecnica[]; bonus: number; tempo: number; desc: string; so?: string[] }

export const BASE_CAP = 6;

export const UTENSILIOS: Record<string, Utensilio> = {
  panela: { nome: "Panela de ferro", preco: 30, cap: 10, tecnicas: ["ferver"], bonus: 0, tempo: 0, desc: "Pesada, preta e confiável. Ferve de tudo, até 10 ingredientes." },
  frigideira: { nome: "Frigideira de ferro", preco: 25, cap: 6, tecnicas: ["fritar"], bonus: 0, tempo: 0, desc: "Para fritar ovos, farofa e discussões." },
  grelha: { nome: "Grelha e espetos", preco: 40, cap: 8, tecnicas: ["assar"], bonus: 0, tempo: 0, desc: "Carne na brasa, do jeito certo." },
  forno: { nome: "Forno de barro portátil", preco: 90, cap: 10, tecnicas: ["assar"], bonus: 1, tempo: 0, desc: "Assa pão, peixe e carne de forma pareja." },
  faca: { nome: "Faca de chef", preco: 60, cap: 0, tecnicas: [], bonus: 1, tempo: 0, desc: "Corta limpo e rápido: tudo parece mais apetitoso (+1)." },
  kit_tempero: { nome: "Kit de temperos de viagem", preco: 45, cap: 0, tecnicas: [], bonus: 1, tempo: 0, desc: "Frascos pequenos com o essencial. Sempre tem um pouco de tudo (+1)." },
  caldeirao: { nome: "Caldeirão grande", preco: 120, cap: 16, tecnicas: ["ferver"], bonus: 1, tempo: 0, desc: "Feito para o grupo todo: até 16 ingredientes (+1)." },
  pressao: { nome: "Panela de pressão", preco: 150, cap: 10, tecnicas: ["ferver"], bonus: 0, tempo: -1, desc: "Apita e cozinha um turno mais rápido." },
  // exclusivos de nação
  forno_basalto: { nome: "Forno de basalto", preco: 220, cap: 12, tecnicas: ["assar"], bonus: 2, tempo: 0, desc: "Pedra vulcânica que guarda calor por horas (+2).", so: ["stonehide"] },
  caldeirao_bruxa: { nome: "Caldeirão de bruxa", preco: 300, cap: 18, tecnicas: ["ferver"], bonus: 2, tempo: 0, desc: "Ferro negro e rúnico, de Umbrae: ferve sozinho, até 18 ingredientes (+2).", so: ["umbrae"] },
  fogareiro_diesel: { nome: "Fogareiro a diesel", preco: 260, cap: 10, tecnicas: ["ferver", "fritar", "assar"], bonus: 1, tempo: -1, desc: "Um motorzinho que serve de fogão para tudo, mais rápido (+1).", so: ["ironox", "nexum"] },
  grelha_lava: { nome: "Grelha de lava", preco: 240, cap: 10, tecnicas: ["assar"], bonus: 2, tempo: 0, desc: "Pedra de lava do vulcão de Pirate Haven (+2).", so: ["pirate_haven"] },
};

// ─── Receitas regionais ──────────────────────────────────────────────────────
// Segredos de cada nação: nem o Cozinheiro as conhece de graça. Só se aprendem comprando a receita na nação (ou com o mestre).

export const RECEITAS_REGIONAIS: Record<string, Receita> = {
  caldo_abissal: {
    nome: "Caldo abissal", grande: false, turnos: 2, porcoes: 3, cura: "2d6+3", extra: "e respira debaixo d'água por 10 minutos", tecnica: "ferver", regional: true, so: ["tidemark"],
    ingredientes: { lula: 1, algas: 1, peixe: 1, temperos: 1 },
    desc: "Lula e algas azuis num caldo do fundo do mar.",
  },
  hidromel_quente: {
    nome: "Hidromel quente", grande: false, turnos: 1, porcoes: 3, cura: "1d6+4", extra: "e ignora o frio por 1 hora", tecnica: "ferver", regional: true, so: ["frostclan"],
    ingredientes: { hidromel: 1, mel: 1, canela: 1 },
    desc: "Hidromel com mel e canela, servido fervendo.",
  },
  banquete_senado: {
    nome: "Banquete do Senado", grande: true, turnos: 3, porcoes: 6, cura: "3d6+4", extra: "e vantagem em Persuasão por 1 hora", tecnica: "assar", regional: true, so: ["aurelian"],
    ingredientes: { cordeiro: 1, uvas: 1, garum: 1, azeite: 1, pao: 1, vinho: 1, queijo: 1 },
    desc: "Cordeiro com uvas, garum e azeite, pão e vinho. Mesa de senador.",
  },
  peixe_lava: {
    nome: "Peixe na lava", grande: false, turnos: 2, porcoes: 3, cura: "2d8+2", extra: "e resistência a fogo por 1 hora", tecnica: "assar", regional: true, so: ["pirate_haven"],
    ingredientes: { peixe: 1, caranguejo_lava: 1, rum: 1, pimenta: 1 },
    desc: "Peixe e caranguejo flambados no rum e assados na pedra de lava.",
  },
  prato_chef: {
    nome: "Prato do Chef", grande: true, turnos: 3, porcoes: 4, cura: "4d8+10", extra: "e todos ficam sem fome por um dia", tecnica: "fritar", regional: true, so: ["luxoris"],
    ingredientes: { trufa: 1, caviar: 1, ovo_dragao: 1, manteiga: 1, ervas: 1 },
    desc: "Trufa, caviar e ovo de dragonete na manteiga. Ninguém sabe o que é, todo mundo jura que é o melhor da vida.",
  },
  churrasco_infernal: {
    nome: "Costela infernal", grande: false, turnos: 2, porcoes: 3, cura: "2d8+2", extra: "e fogo nos ataques por 1 minuto (1d4 de fogo)", tecnica: "assar", regional: true, so: ["kragmir"],
    ingredientes: { porco: 1, pimenta_infernal: 1, vinagre: 1, temperos: 1 },
    desc: "Costela marinada em pimenta infernal. Quem come ri e chora.",
  },
  gelatina_viva: {
    nome: "Bife que se regenera", grande: false, turnos: 1, porcoes: 2, cura: "2d6+3", extra: "e regenera 1d4 PV no próximo turno", tecnica: "fritar", regional: true, so: ["xorath"],
    ingredientes: { carne_viva: 1, azeite: 1, alho: 1 },
    desc: "Frite rápido, antes que o bife cresça de volta.",
  },
  cozido_negro: {
    nome: "Cozido negro", grande: false, turnos: 2, porcoes: 3, cura: "2d6+2", extra: "e visão no escuro (18 m) por 1 hora", tecnica: "ferver", regional: true, so: ["azraq", "stonehide"],
    ingredientes: { cogumelo_negro: 1, cogumelo: 1, batata: 1, vinho: 1 },
    desc: "Cogumelos escuros, batata e vinho tinto. Quem come enxerga no breu.",
  },
};
