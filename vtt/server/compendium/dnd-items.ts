// Itens D&D 5e desta mesa (não são do SRD): armas exóticas, armas de fogo de várias eras e armas punk (Nightfall),
// ataques naturais e poderes/sopros que o mestre entrega como linha de ataque. Escritos à mão; ajuste à vontade.
// Poder com `save` não tem jogada de ataque: a CD é a da ficha (CD de magia), o atributo só diz qual a define.
import type { Item } from "../../shared/compendium.ts";

type Rest = Omit<Item, "id" | "name" | "cat">;
const folder = (cat: string) => (id: string, name: string, rest: Rest): Item => ({ id: `mesa-${id}`, name, cat, ...rest });

const weapon = folder("Armas");
const gear = folder("Equipamento");
const natural = folder("Ataques naturais");
const power = folder("Poderes e sopros");

const LOUD = "Barulhenta: o disparo é ouvido a até 90 m.";
const RELOAD = "Recarga N: dispara N vezes; recarregar gasta uma ação.";
const BREATH = "CD = 8 + proficiência + Constituição (use a CD da ficha). Recupera num descanso curto ou longo. O dano sobe para 3d6 no 6º nível, 4d6 no 11º e 5d6 no 16º.";

export const DND_ITEMS: Item[] = [
  // ─── Armas exóticas ────────────────────────────────────────────────────────
  weapon("espada-bastarda", "Espada bastarda", { sub: "Arma exótica corpo a corpo", cost: "35 PO", weight: "2,7 kg", dmg: "1d10", dmgType: "cortante", abil: "str", props: "pesada, versátil (1d12)", desc: "Mais longa que a espada longa. Sem treino em armas marciais, só com as duas mãos." }),
  weapon("katana", "Katana", { sub: "Arma exótica corpo a corpo", cost: "50 PO", weight: "1,4 kg", dmg: "1d8", dmgType: "cortante", abil: "dex", props: "acuidade, versátil (1d10)", desc: "Lâmina curva de um gume, trazida de outra era." }),
  weapon("foice-de-guerra", "Foice de guerra", { sub: "Arma exótica corpo a corpo", cost: "20 PO", weight: "4 kg", dmg: "2d4", dmgType: "cortante", abil: "str", props: "duas mãos, pesada, alcance" }),
  weapon("espada-lamina-dupla", "Espada de lâmina dupla", { sub: "Arma exótica corpo a corpo", cost: "100 PO", weight: "4 kg", dmg: "1d8", dmgType: "cortante", abil: "str", props: "duas mãos, pesada, lâmina dupla", desc: "Lâmina dupla: ao usar a ação Atacar, pode atacar com a outra ponta como ação bônus (1d8, sem somar o atributo ao dano)." }),
  weapon("corrente-cravos", "Corrente com cravos", { sub: "Arma exótica corpo a corpo", cost: "25 PO", weight: "5 kg", dmg: "2d4", dmgType: "perfurante", abil: "dex", props: "acuidade, alcance, duas mãos, pesada", desc: "Em vez de causar dano, pode tentar derrubar o alvo (teste de Destreza contra Força ou Destreza dele)." }),
  weapon("kusarigama", "Kusarigama", { sub: "Arma exótica corpo a corpo", cost: "20 PO", weight: "1,5 kg", dmg: "1d6", dmgType: "cortante", abil: "dex", props: "acuidade, alcance, duas mãos", desc: "Foice presa a uma corrente com peso. Pode prender a arma do alvo: ele faz Força CD 8 + proficiência + Des ou fica desarmado." }),
  weapon("chakram", "Chakram", { sub: "Arma exótica de arremesso", cost: "15 PO", weight: "0,5 kg", dmg: "1d6", dmgType: "cortante", abil: "dex", props: "acuidade, leve, arremesso (distância 9/27 m)", desc: "Anel de aço de borda afiada." }),
  weapon("bumerangue", "Bumerangue", { sub: "Arma simples de arremesso", cost: "2 PO", weight: "0,5 kg", dmg: "1d4", dmgType: "contundente", abil: "dex", props: "leve, arremesso (distância 9/36 m), retorna", desc: "Se errar, volta para a mão no fim do turno." }),
  weapon("manopla-cravos", "Manopla com cravos", { sub: "Arma simples corpo a corpo", cost: "5 PO", weight: "0,5 kg", dmg: "1d4", dmgType: "perfurante", abil: "str", props: "leve", desc: "Presa ao braço: não pode ser desarmada, e a mão continua livre para segurar coisas leves." }),
  weapon("soco-ingles", "Soco-inglês", { sub: "Arma simples corpo a corpo", cost: "2 PO", weight: "0,25 kg", dmg: "1d4", dmgType: "contundente", abil: "str", props: "leve, oculta", desc: "Vantagem em testes para escondê-lo." }),
  weapon("arpao", "Arpão", { sub: "Arma marcial de arremesso", cost: "5 PO", weight: "3 kg", dmg: "1d8", dmgType: "perfurante", abil: "str", props: "arremesso (distância 6/18 m)", desc: "Preso a 15 m de corda: um alvo Grande ou menor acertado fica preso a ela (ação e Força CD 13 para se soltar)." }),
  weapon("besta-repeticao", "Besta de repetição", { sub: "Arma exótica à distância", cost: "150 PO", weight: "3 kg", dmg: "1d8", dmgType: "perfurante", abil: "dex", props: "munição (distância 18/72 m), duas mãos, recarga 10", desc: `Carregador de 10 virotes: não precisa recarregar a cada disparo. ${RELOAD}` }),

  // ─── Armas de fogo (outras eras) ───────────────────────────────────────────
  weapon("pistola-pederneira", "Pistola de pederneira", { sub: "Arma de fogo (pólvora negra)", cost: "250 PO", weight: "1,5 kg", dmg: "1d10", dmgType: "perfurante", abil: "dex", props: "munição (distância 9/27 m), recarga 1, barulhenta", desc: `${RELOAD} ${LOUD} Molhada, não dispara.` }),
  weapon("mosquete", "Mosquete", { sub: "Arma de fogo (pólvora negra)", cost: "500 PO", weight: "5 kg", dmg: "1d12", dmgType: "perfurante", abil: "dex", props: "munição (distância 12/36 m), duas mãos, recarga 1, barulhenta", desc: `${RELOAD} ${LOUD}` }),
  weapon("bacamarte", "Bacamarte", { sub: "Arma de fogo (pólvora negra)", cost: "300 PO", weight: "5 kg", dmg: "2d6", dmgType: "perfurante", abil: "dex", props: "munição (distância 4,5/9 m), duas mãos, recarga 1, espalha, barulhenta", desc: `Espalha: acerta também outra criatura a até 1,5 m do alvo se a mesma jogada superar a CA dela. ${RELOAD} ${LOUD}` }),
  weapon("revolver", "Revólver", { sub: "Arma de fogo (velho oeste)", cost: "1.000 PO", weight: "1,5 kg", dmg: "2d8", dmgType: "perfurante", abil: "dex", props: "munição (distância 12/36 m), recarga 6, barulhenta", desc: `${RELOAD} ${LOUD}` }),
  weapon("rifle-ferrolho", "Rifle de ferrolho", { sub: "Arma de fogo (guerras mundiais)", cost: "1.500 PO", weight: "4 kg", dmg: "2d10", dmgType: "perfurante", abil: "dex", props: "munição (distância 24/72 m), duas mãos, recarga 5, barulhenta", desc: `${RELOAD} ${LOUD}` }),
  weapon("espingarda", "Espingarda", { sub: "Arma de fogo (moderna)", cost: "1.200 PO", weight: "3,5 kg", dmg: "2d8", dmgType: "perfurante", abil: "dex", props: "munição (distância 9/18 m), duas mãos, recarga 2, barulhenta", desc: `Contra um alvo a até 3 m, o dano sobe para 3d8. ${RELOAD} ${LOUD}` }),
  weapon("pistola-automatica", "Pistola automática", { sub: "Arma de fogo (moderna)", cost: "1.500 PO", weight: "1 kg", dmg: "2d6", dmgType: "perfurante", abil: "dex", props: "munição (distância 15/45 m), recarga 15, barulhenta", desc: `${RELOAD} ${LOUD}` }),
  weapon("fuzil-automatico", "Fuzil automático", { sub: "Arma de fogo (moderna)", cost: "3.000 PO", weight: "4 kg", dmg: "2d8", dmgType: "perfurante", abil: "dex", props: "munição (distância 24/72 m), duas mãos, recarga 30, rajada, barulhenta", desc: `Rajada (gasta 10 balas): em vez de um ataque, cubo de 3 m a até 24 m; cada criatura nele faz salvaguarda de Destreza (CD 8 + proficiência + Des) ou sofre o dano da arma. ${RELOAD} ${LOUD}` }),

  // ─── Armas punk (vapor, diesel, cyber) ─────────────────────────────────────
  weapon("pistola-vapor", "Pistola a vapor", { sub: "Arma punk (vapor)", cost: "400 PO", weight: "2 kg", dmg: "1d10", dmgType: "perfurante", abil: "dex", props: "munição (distância 12/36 m), recarga 4, silenciosa", desc: `Dispara com a pressão de uma caldeira pequena: quase não faz barulho. ${RELOAD}` }),
  weapon("serra-vapor", "Serra-espada a vapor", { sub: "Arma punk (vapor)", cost: "600 PO", weight: "6 kg", dmg: "2d6", dmgType: "cortante", abil: "str", props: "duas mãos, pesada, barulhenta", desc: "Corrente dentada movida a caldeira. Num acerto crítico, o alvo também sangra: 1d6 cortante no início de cada turno dele até alguém usar uma ação para estancar." }),
  weapon("martelo-pistao", "Martelo-pistão", { sub: "Arma punk (diesel)", cost: "500 PO", weight: "8 kg", dmg: "1d12", dmgType: "contundente", abil: "str", props: "duas mãos, pesada", desc: "Ao acertar, um alvo Grande ou menor é empurrado 3 m para longe." }),
  weapon("manopla-choque", "Manopla de choque", { sub: "Arma punk (diesel/cyber)", cost: "300 PO", weight: "1 kg", dmg: "1d6", dmgType: "elétrico", abil: "str", props: "leve", desc: "Bateria para 10 golpes por dia. Um alvo de armadura de metal acertado não pode usar reações até o início do próprio turno." }),
  weapon("lamina-monomolecular", "Lâmina monomolecular", { sub: "Arma punk (cyber)", cost: "2.000 PO", weight: "0,5 kg", dmg: "1d8", dmgType: "cortante", abil: "dex", props: "acuidade, leve", desc: "Fio da espessura de uma molécula: acerto crítico com 19 ou 20 no dado." }),
  weapon("rifle-laser", "Rifle laser", { sub: "Arma punk (atom/cyber)", cost: "4.000 PO", weight: "3 kg", dmg: "2d8", dmgType: "radiante", abil: "dex", props: "munição (distância 30/90 m), duas mãos, recarga 20", desc: `Feixe silencioso de luz. Usa células de energia em vez de balas. ${RELOAD}` }),

  // munição das armas acima
  gear("balas-polvora", "Balas e pólvora (20)", { sub: "Munição", cost: "3 PO", weight: "1 kg", desc: "Para pistola de pederneira, mosquete e bacamarte." }),
  gear("cartuchos", "Cartuchos (20)", { sub: "Munição", cost: "5 PO", weight: "0,5 kg", desc: "Para revólver, rifle, espingarda, pistola e fuzil automáticos." }),
  gear("celula-energia", "Célula de energia", { sub: "Munição", cost: "20 PO", weight: "0,25 kg", desc: "Recarrega por completo um rifle laser ou uma manopla de choque." }),

  // ─── Ataques naturais (raças, licantropos, formas selvagens) ───────────────
  natural("desarmado", "Golpe desarmado", { sub: "Ataque natural", dmg: "1", dmgType: "contundente", abil: "str", desc: "Soco, chute ou cabeçada: 1 + Força de dano." }),
  natural("garras", "Garras", { sub: "Ataque natural", dmg: "1d4", dmgType: "cortante", abil: "str", props: "leve" }),
  natural("mordida", "Mordida", { sub: "Ataque natural", dmg: "1d6", dmgType: "perfurante", abil: "str" }),
  natural("chifrada", "Chifrada", { sub: "Ataque natural", dmg: "1d6", dmgType: "perfurante", abil: "str", desc: "Investida: se mover ao menos 6 m em linha reta antes de acertar, causa 1d6 extra." }),
  natural("cascos", "Cascos", { sub: "Ataque natural", dmg: "1d6", dmgType: "contundente", abil: "str" }),
  natural("cauda", "Cauda", { sub: "Ataque natural", dmg: "1d8", dmgType: "contundente", abil: "str", props: "alcance" }),
  natural("tentaculo", "Tentáculo", { sub: "Ataque natural", dmg: "1d6", dmgType: "contundente", abil: "str", props: "alcance", desc: "Ao acertar, pode agarrar o alvo (CD de escape 8 + proficiência + For)." }),
  natural("bico", "Bico", { sub: "Ataque natural", dmg: "1d4", dmgType: "perfurante", abil: "dex", props: "acuidade, leve" }),
  natural("ferrao", "Ferrão", { sub: "Ataque natural", dmg: "1d4", dmgType: "perfurante", abil: "dex", props: "acuidade", desc: "Ao acertar, o alvo faz Constituição CD 8 + proficiência + Con ou fica envenenado até o fim do próximo turno dele." }),

  // ─── Poderes inatos e sopros ───────────────────────────────────────────────
  power("sopro-fogo", "Sopro de fogo", { sub: "Sopro (cone de 4,5 m)", dmg: "2d6", dmgType: "fogo", abil: "con", save: { vs: "Destreza", half: true }, props: "cone, distância 4,5 m", desc: BREATH }),
  power("sopro-gelido", "Sopro gélido", { sub: "Sopro (cone de 4,5 m)", dmg: "2d6", dmgType: "frio", abil: "con", save: { vs: "Constituição", half: true }, props: "cone, distância 4,5 m", desc: BREATH }),
  power("sopro-eletrico", "Sopro elétrico", { sub: "Sopro (linha de 9 m)", dmg: "2d6", dmgType: "elétrico", abil: "con", save: { vs: "Destreza", half: true }, props: "linha de 1,5 m, distância 9 m", desc: BREATH }),
  power("sopro-acido", "Sopro ácido", { sub: "Sopro (linha de 9 m)", dmg: "2d6", dmgType: "ácido", abil: "con", save: { vs: "Destreza", half: true }, props: "linha de 1,5 m, distância 9 m", desc: BREATH }),
  power("sopro-venenoso", "Sopro venenoso", { sub: "Sopro (cone de 4,5 m)", dmg: "2d6", dmgType: "veneno", abil: "con", save: { vs: "Constituição", half: true }, props: "cone, distância 4,5 m", desc: BREATH }),
  power("grito-trovejante", "Grito trovejante", { sub: "Poder inato (cone de 4,5 m)", dmg: "2d6", dmgType: "trovejante", abil: "con", save: { vs: "Constituição", half: true }, props: "cone, distância 4,5 m", desc: BREATH }),
  power("olhar-psiquico", "Olhar psíquico", { sub: "Poder inato", dmg: "2d6", dmgType: "psíquico", abil: "cha", save: { vs: "Sabedoria" }, props: "distância 9 m", desc: "Uma criatura que possa ver o usuário. CD = 8 + proficiência + Carisma (use a CD da ficha). Passar anula. Recupera num descanso curto." }),
  power("toque-necrotico", "Toque necrótico", { sub: "Poder inato (corpo a corpo)", dmg: "1d8", dmgType: "necrótico", abil: "cha", desc: "O alvo não recupera PV até o início do próximo turno do usuário." }),
  power("raio-radiante", "Raio radiante", { sub: "Poder inato", dmg: "1d8", dmgType: "radiante", abil: "wis", props: "distância 18 m", desc: "Feixe de luz sagrada. Mortos-vivos acertados ficam com desvantagem no próximo ataque." }),
  power("espinhos", "Espinhos arremessados", { sub: "Poder inato", dmg: "1d6", dmgType: "perfurante", abil: "dex", props: "distância 9/27 m", desc: "Espinhos de osso, cristal ou metal que crescem de novo a cada descanso curto." }),
  power("cuspe-acido", "Cuspe ácido", { sub: "Poder inato", dmg: "1d6", dmgType: "ácido", abil: "dex", props: "distância 6/18 m" }),
  power("descarga-implante", "Descarga do implante", { sub: "Implante (cyber)", dmg: "1d8", dmgType: "elétrico", abil: "int", props: "distância 9 m", desc: "Arco elétrico de um implante no braço. Contra alvo de armadura de metal, vantagem na jogada." }),
];
