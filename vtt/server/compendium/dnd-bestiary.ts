// Bestiário D&D 5e desta mesa (não é do SRD): NPCs prontos por nível, criaturas sombrias e punk que cabem no
// Nightfall (outras eras, Terra Inferior) e criaturas clássicas que o SRD não traz. Blocos originais escritos
// pelas regras do 5e (author.ts calcula PV, XP e proficiência); ajuste à vontade.
import type { Monster } from "../../shared/compendium.ts";
import { act, hit, mon } from "./author.ts";

const NPC = "NPCs por nível";
const PUNK = "Sombrio e punk";
const CLASSIC = "Clássicas extras";

const LEGEND: [string, string] = ["Resistência lendária (2/dia)", "Se falhar numa salvaguarda, pode escolher passar."];
const PACK: [string, string] = ["Táticas de matilha", "Vantagem no ataque contra uma criatura se um aliado não incapacitado estiver a até 1,5 m dela."];
const NIMBLE: [string, string] = ["Fuga ágil", "Pode usar Desengajar ou Esconder como ação bônus."];
const SUN: [string, string] = ["Sensibilidade à luz do sol", "Sob luz do sol, desvantagem em ataques e em Percepção pela visão."];
const parry = (n: number): [string, string] => ["Aparar", `Soma +${n} à CA contra um ataque corpo a corpo que o acertaria. Precisa ver o atacante e empunhar uma arma corpo a corpo.`];
const machine = { immune: "veneno, psíquico", condImmune: "enfeitiçado, exaustão, amedrontado, paralisado, petrificado, envenenado" };
const dead = { immune: "veneno", condImmune: "exaustão, envenenado" };

export const DND_BESTIARY: Monster[] = [
  // ─── NPCs por nível ────────────────────────────────────────────────────────
  mon({
    id: "mesa-miliciano", name: "Miliciano", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 12, acNote: "gibão de couro", hd: "2d8+2", speed: "9 m", abil: [12, 12, 12, 10, 10, 10], cr: "1/8",
    skills: "Percepção +2", languages: "um idioma (geralmente Comum)",
    traits: [["Defender a vila", "Vantagem nos ataques enquanto estiver a até 9 m da própria casa ou da praça da vila."]],
    actions: [
      hit("Lança", "both", 3, "1,5 m ou distância 6/18 m", "1d6+1", "perfurante"),
      hit("Besta leve", "ranged", 3, "24/96 m", "1d8+1", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-curandeira", name: "Curandeira de vila", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência boa",
    ac: 11, acNote: "roupas acolchoadas", hd: "3d8", speed: "9 m", abil: [10, 12, 10, 12, 14, 12], cr: "1/4",
    skills: "Medicina +6, Natureza +3", languages: "dois idiomas",
    traits: [["Conjuração", "Atributo Sabedoria (CD 12, +4 para acertar). Truques: chama sagrada, orientação. 1º círculo (3 espaços): curar ferimentos, palavra curativa, bênção."]],
    actions: [
      hit("Foice", "melee", 2, "1,5 m", "1d4", "cortante"),
      act("Chama sagrada (truque)", "Uma criatura a até 18 m faz salvaguarda de Destreza CD 12 ou sofre 4 (1d8) de dano radiante.", "1d8"),
      act("Palavra curativa (1º círculo, ação bônus)", "Uma criatura a até 18 m recupera 4 (1d4 + 2) PV.", "1d4+2"),
    ],
  }),
  mon({
    id: "mesa-aprendiz-mago", name: "Aprendiz de mago", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 10, hd: "3d8", speed: "9 m", abil: [9, 10, 10, 14, 12, 11], cr: "1/4",
    skills: "Arcanismo +4, História +4", languages: "dois idiomas",
    traits: [["Conjuração", "Atributo Inteligência (CD 12, +4 para acertar). Truques: luz, mãos mágicas, raio de fogo. 1º círculo (2 espaços): mísseis mágicos, escudo arcano."]],
    actions: [
      hit("Cajado", "melee", 1, "1,5 m", "1d6-1", "contundente"),
      hit("Raio de fogo (truque)", "spell", 4, "36 m", "1d10", "de fogo"),
      act("Mísseis mágicos (1º círculo)", "Três dardos acertam sem jogada criaturas a até 36 m: 3 (1d4 + 1) de dano de força cada.", "1d4+1"),
    ],
    reactions: [["Escudo arcano (1º círculo)", "Soma +5 à CA até o início do próximo turno, inclusive contra o ataque que a ativou."]],
  }),
  mon({
    id: "mesa-mercenario", name: "Mercenário", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 15, acNote: "camisão de malha", hd: "4d8+4", speed: "9 m", abil: [14, 14, 12, 10, 10, 10], cr: "1/2",
    skills: "Atletismo +4, Intimidação +2", languages: "dois idiomas",
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a espada curta."),
      hit("Espada curta", "melee", 4, "1,5 m", "1d6+2", "perfurante"),
      hit("Besta pesada", "ranged", 4, "30/120 m", "1d10+2", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-atirador", name: "Atirador de outra era", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 14, acNote: "casaco de couro", hd: "5d8+5", speed: "9 m", abil: [10, 16, 12, 10, 14, 10], cr: "1",
    skills: "Furtividade +5, Percepção +4", languages: "o idioma da sua época",
    traits: [["Olho de atirador", "Ignora meia cobertura e não tem desvantagem no alcance longo das armas de fogo."]],
    actions: [
      hit("Revólver", "ranged", 5, "12/36 m", "2d8+3", "perfurante", { extra: "Seis tiros; recarregar gasta uma ação." }),
      hit("Faca", "melee", 5, "1,5 m", "1d4+3", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-bardo", name: "Bardo andarilho", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 13, acNote: "armadura de couro", hd: "5d8+5", speed: "9 m", abil: [10, 14, 12, 12, 10, 16], cr: "1",
    skills: "Atuação +7, Enganação +5, Persuasão +5", languages: "três idiomas",
    traits: [
      ["Conjuração", "Atributo Carisma (CD 13, +5 para acertar). Truques: zombaria viciosa, ilusão menor. 1º círculo (3 espaços): palavra curativa, sono, enfeitiçar pessoa."],
      ["Canção de descanso", "Aliados que o ouvem tocar durante um descanso curto recuperam 1d6 PV extras."],
    ],
    actions: [
      hit("Rapieira", "melee", 4, "1,5 m", "1d8+2", "perfurante"),
      act("Zombaria viciosa (truque)", "Uma criatura a até 18 m que possa ouvi-lo faz salvaguarda de Sabedoria CD 13 ou sofre 2 (1d4) de dano psíquico e tem desvantagem no próximo ataque.", "1d4"),
      act("Inspiração (ação bônus, 3/dia)", "Um aliado a até 18 m ganha um d6 para somar a um teste, ataque ou salvaguarda nos próximos 10 minutos."),
    ],
  }),
  mon({
    id: "mesa-capitao-guarda", name: "Capitão da guarda", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 18, acNote: "cota de malha, escudo", hd: "8d8+16", speed: "9 m", abil: [16, 12, 14, 10, 12, 13], cr: "2",
    saves: "For +5, Con +4", skills: "Atletismo +5, Intimidação +3, Percepção +3", languages: "dois idiomas",
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a espada longa."),
      hit("Espada longa", "melee", 5, "1,5 m", "1d8+3", "cortante"),
      hit("Besta leve", "ranged", 3, "24/96 m", "1d8+1", "perfurante"),
      act("Em formação! (ação bônus, recarga 5–6)", "Até três guardas aliados a até 9 m que possam ouvi-lo usam a reação para se mover até metade do deslocamento sem provocar ataques de oportunidade."),
    ],
    reactions: [parry(2)],
  }),
  mon({
    id: "mesa-assassino-aluguel", name: "Assassino de aluguel", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência não boa",
    ac: 15, acNote: "couro batido", hd: "8d8+8", speed: "9 m", abil: [10, 16, 12, 12, 12, 10], cr: "3",
    saves: "Des +5", skills: "Acrobacia +5, Furtividade +7, Percepção +3", languages: "dois idiomas, gíria de ladrões",
    traits: [
      ["Ataque furtivo (1/turno)", "Causa 10 (3d6) de dano extra ao acertar um alvo contra o qual tenha vantagem, ou que tenha outro inimigo do alvo a até 1,5 m dele."],
      ["Ação ardilosa", "Pode usar Disparada, Desengajar ou Esconder como ação bônus."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a espada curta."),
      hit("Espada curta envenenada", "melee", 5, "1,5 m", "1d6+3", "perfurante", { plus: ["1d6", "de veneno"] }),
      hit("Besta de mão", "ranged", 5, "9/36 m", "1d6+3", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-mago-batalha", name: "Mago de batalha", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 15, acNote: "armadura arcana", hd: "11d8+22", speed: "9 m", abil: [10, 14, 14, 17, 12, 11], cr: "5",
    saves: "Int +6, Sab +4", skills: "Arcanismo +6, Percepção +4", languages: "quatro idiomas",
    traits: [
      ["Conjuração", "Atributo Inteligência (CD 14, +6 para acertar). Truques: raio de fogo, toque chocante. 1º (4 espaços): escudo arcano, mísseis mágicos. 2º (3): passo nebuloso, raio ardente. 3º (2): bola de fogo, contramágica."],
      ["Escudo de batalha", "Começa o combate com 10 PV temporários."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o raio de fogo, ou conjura uma magia."),
      hit("Raio de fogo (truque)", "spell", 6, "36 m", "2d10", "de fogo"),
      hit("Adaga", "melee", 5, "1,5 m", "1d4+2", "perfurante"),
      act("Bola de fogo (3º círculo, 2/dia)", "Esfera de 6 m de raio num ponto a até 45 m. Cada criatura nela faz salvaguarda de Destreza CD 14: 28 (8d6) de dano de fogo se falhar, metade se passar.", "8d6"),
    ],
    reactions: [["Escudo arcano (1º círculo)", "Soma +5 à CA até o início do próximo turno, inclusive contra o ataque que a ativou."]],
  }),
  mon({
    id: "mesa-sacerdote-guerra", name: "Sacerdote de guerra", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 18, acNote: "cota de malha, escudo", hd: "11d8+22", speed: "9 m", abil: [16, 10, 14, 10, 16, 13], cr: "5",
    saves: "Con +5, Sab +6", skills: "Intuição +6, Religião +3", languages: "dois idiomas",
    traits: [
      ["Conjuração", "Atributo Sabedoria (CD 14, +6 para acertar). Truques: chama sagrada, taumaturgia. 1º (4 espaços): bênção, curar ferimentos, escudo da fé. 2º (3): arma espiritual, imobilizar pessoa. 3º (2): espíritos guardiões, revivificar."],
      ["Golpe divino (1/turno)", "Ao acertar com arma, causa 4 (1d8) de dano radiante extra."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o martelo de guerra."),
      hit("Martelo de guerra", "melee", 6, "1,5 m", "1d8+3", "contundente"),
      act("Espíritos guardiões (3º círculo, concentração)", "Espíritos giram num raio de 4,5 m por 10 minutos. Inimigos que entram na área ou começam o turno nela fazem salvaguarda de Sabedoria CD 14: 13 (3d8) de dano radiante se falharem, metade se passarem; o deslocamento deles cai pela metade ali.", "3d8"),
    ],
  }),
  mon({
    id: "mesa-cacador-monstros", name: "Caçador de monstros", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 16, acNote: "couro batido", hd: "13d8+26", speed: "9 m", abil: [14, 18, 14, 12, 16, 10], cr: "6",
    saves: "Des +7, Sab +6", skills: "Furtividade +7, Natureza +4, Percepção +6, Sobrevivência +9", senses: "visão no escuro 18 m (óculos de caçador)", languages: "três idiomas",
    traits: [
      ["Presa marcada", "Como ação bônus, marca uma criatura que possa ver: causa 7 (2d6) de dano extra a ela uma vez por turno e tem vantagem em Sobrevivência para rastreá-la."],
      ["Estudioso de monstros", "Vantagem em salvaguardas contra habilidades de aberrações, ínferos, mortos-vivos e monstruosidades."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz três ataques: com a espada longa ou com o arco longo."),
      hit("Espada longa de prata", "melee", 5, "1,5 m", "1d8+2", "cortante", { extra: "Conta como arma prateada." }),
      hit("Arco longo", "ranged", 7, "45/180 m", "1d8+4", "perfurante"),
      act("Bomba de alho e prata (recarga 5–6)", "Esfera de 3 m de raio a até 18 m. Mortos-vivos e licantropos nela fazem salvaguarda de Constituição CD 14: 18 (4d8) de dano radiante se falharem, metade se passarem.", "4d8"),
    ],
  }),
  mon({
    id: "mesa-inquisidor", name: "Inquisidor", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "leal e neutro",
    ac: 18, acNote: "armadura de placas", hd: "15d8+45", speed: "9 m", abil: [16, 10, 16, 12, 16, 16], cr: "7",
    saves: "Con +6, Sab +6, Car +6", skills: "Intimidação +6, Intuição +9, Religião +4", languages: "três idiomas",
    traits: [
      ["Olhar da verdade", "Sabe quando uma criatura a até 9 m mente num idioma que ele entende."],
      ["Aura de convicção", "Aliados a até 3 m somam +3 em salvaguardas enquanto o inquisidor estiver consciente."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o mangual."),
      hit("Mangual", "melee", 6, "1,5 m", "1d8+3", "contundente", { plus: ["2d8", "radiante"] }),
      act("Correntes da penitência (recarga 5–6)", "Uma criatura a até 18 m faz salvaguarda de Sabedoria CD 14 ou fica impedida e sofre 13 (3d8) de dano psíquico no início de cada turno dela. Repete a salvaguarda no fim de cada turno.", "3d8"),
    ],
    reactions: [["Contramágica (3/dia)", "Interrompe uma magia de 3º círculo ou menor sendo conjurada a até 18 m."]],
  }),
  mon({
    id: "mesa-campeao-arena", name: "Campeão da arena", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 17, acNote: "meia-armadura", hd: "16d8+64", speed: "9 m", abil: [20, 14, 18, 10, 12, 16], cr: "9",
    saves: "For +9, Con +8", skills: "Atletismo +9, Atuação +7, Intimidação +7", languages: "dois idiomas",
    traits: [["Favorito da plateia", "Quando reduz uma criatura a 0 PV, ganha 10 PV temporários e vantagem no próximo ataque."]],
    actions: [
      act("Ataques múltiplos", "Faz três ataques corpo a corpo."),
      hit("Machado grande", "melee", 9, "1,5 m", "2d12+5", "cortante"),
      hit("Azagaia", "both", 9, "1,5 m ou distância 9/36 m", "2d6+5", "perfurante"),
      act("Rede", "Ataque à distância com arma: +6 para acertar, distância 1,5/4,5 m, uma criatura Grande ou menor. Acerto: fica impedida até se soltar (ação, Força CD 10) ou a rede ser cortada (5 de dano cortante, CA 10)."),
    ],
    reactions: [parry(4)],
  }),
  mon({
    id: "mesa-sumo-sacerdote-culto", name: "Sumo sacerdote do culto", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência má",
    ac: 15, acNote: "véus sombrios", hd: "18d8+36", speed: "9 m", abil: [10, 14, 14, 14, 18, 18], cr: "10",
    saves: "Sab +8, Car +8", skills: "Enganação +8, Persuasão +8, Religião +6", senses: "visão no escuro 36 m", languages: "Comum, Abissal, Infernal",
    traits: [
      ["Conjuração", "Atributo Sabedoria (CD 16, +8 para acertar). Truques: chama sagrada, taumaturgia. Até o 5º círculo: infligir ferimentos, imobilizar pessoa, animar mortos, praga de insetos, coluna de chamas (sombrias)."],
      ["Fé sombria", "Vantagem em salvaguardas contra magia. Cultistas aliados a até 9 m não podem ser amedrontados."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a adaga cerimonial e um com o toque profano."),
      hit("Adaga cerimonial", "melee", 6, "1,5 m", "1d4+2", "perfurante", { plus: ["3d6", "necrótico"] }),
      hit("Toque profano", "touch", 8, "1,5 m", "4d10", "necrótico"),
      act("Coluna de chamas sombrias (5º círculo, 1/dia)", "Cilindro de 3 m de raio e 12 m de altura a até 18 m. Cada criatura nele faz salvaguarda de Destreza CD 16: 28 (8d6) de dano necrótico se falhar, metade se passar.", "8d6"),
    ],
    reactions: [["Escudo de carne", "Quando um ataque o acertaria, um cultista aliado a até 1,5 m se põe na frente e sofre o golpe no lugar dele."]],
  }),
  mon({
    id: "mesa-senhor-guerra", name: "Senhor da guerra", group: NPC, size: "Médio", type: "humanoide (qualquer raça)", alignment: "qualquer tendência",
    ac: 20, acNote: "armadura de placas, escudo", hd: "20d8+100", speed: "9 m", abil: [20, 14, 20, 14, 14, 18], cr: "14",
    saves: "For +10, Con +10, Sab +7", skills: "Atletismo +10, Intimidação +9, Percepção +7", languages: "três idiomas",
    traits: [LEGEND, ["Indomável", "Não pode ser amedrontado enquanto estiver com mais da metade dos PV."]],
    actions: [
      act("Ataques múltiplos", "Faz três ataques com a espada grande, ou dois e usa Grito de guerra."),
      hit("Espada grande", "melee", 10, "1,5 m", "4d6+5", "cortante"),
      hit("Arco longo", "ranged", 7, "45/180 m", "1d8+2", "perfurante"),
      act("Grito de guerra (recarga 5–6)", "Aliados a até 18 m que o ouvem ganham 15 PV temporários e vantagem no próximo ataque. Inimigos a até 9 m fazem salvaguarda de Sabedoria CD 17 ou ficam amedrontados por 1 minuto (repetem no fim de cada turno)."),
    ],
    reactions: [parry(5)],
    legendary: [
      ["Ataque", "Faz um ataque com a espada grande."],
      ["Avançar", "Move até metade do deslocamento sem provocar ataques de oportunidade."],
      ["Comandar (custa 2)", "Um aliado a até 18 m que possa ouvi-lo usa a reação para fazer um ataque com arma."],
    ],
  }),

  // ─── Sombrio e punk (outras eras, Terra Inferior) ──────────────────────────
  mon({
    id: "mesa-morlock-cacador", name: "Morlock caçador", group: PUNK, size: "Médio", type: "humanoide (morlock)", alignment: "neutro e mau",
    ac: 13, acNote: "couro de caverna", hd: "4d8+4", speed: "9 m, escalada 6 m", abil: [13, 15, 12, 9, 13, 7], cr: "1/2",
    skills: "Furtividade +4, Percepção +3, Sobrevivência +3", senses: "visão no escuro 36 m", languages: "a língua da Terra Inferior",
    traits: [SUN, ["Emboscador", "Vantagem em ataques contra criaturas que ainda não agiram no combate."]],
    actions: [
      hit("Lança de osso", "both", 3, "1,5 m ou distância 6/18 m", "1d6+1", "perfurante"),
      hit("Funda", "ranged", 4, "9/36 m", "1d4+2", "contundente"),
    ],
  }),
  mon({
    id: "mesa-infectado", name: "Infectado (corredor)", group: PUNK, size: "Médio", type: "humanoide (infectado)", alignment: "caótico e mau",
    ac: 11, hd: "4d8+4", speed: "12 m", abil: [13, 13, 12, 3, 8, 5], cr: "1/2",
    condImmune: "amedrontado", senses: "visão no escuro 18 m", languages: "—",
    traits: [
      ["Frenesi", "Vantagem em ataques contra criaturas abaixo da metade dos PV."],
      ["Infecção", "Uma criatura mordida faz salvaguarda de Constituição CD 11 no fim do descanso longo seguinte. Se falhar, a PV máxima cai 1d6 por dia até ela ser curada (restauração menor). Com PV máxima 0, levanta como infectado."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques: um com as garras e um com a mordida."),
      hit("Garras", "melee", 3, "1,5 m", "1d6+1", "cortante"),
      hit("Mordida", "melee", 3, "1,5 m", "1d4+1", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-soldado-trincheira", name: "Soldado das trincheiras (morto)", group: PUNK, size: "Médio", type: "morto-vivo", alignment: "neutro e mau",
    ac: 13, acNote: "capacete e casaco militar", hd: "4d8+8", speed: "6 m", abil: [14, 10, 15, 6, 8, 5], cr: "1",
    ...dead, senses: "visão no escuro 18 m", languages: "entende o idioma que falava em vida, mas não fala",
    traits: [
      ["Tenacidade dos mortos", "Se cair a 0 PV por dano que não seja radiante nem acerto crítico, faz salvaguarda de Constituição CD 5 + dano sofrido; se passar, fica com 1 PV."],
      ["Fora do tempo", "Chegou de outra era e não sabe que morreu: ainda segue as últimas ordens que recebeu."],
    ],
    actions: [
      hit("Fuzil de ferrolho enferrujado", "ranged", 2, "24/72 m", "2d10", "perfurante", { extra: "Só dispara uma vez a cada dois turnos." }),
      hit("Baioneta", "melee", 4, "1,5 m", "1d6+2", "perfurante"),
      act("Granada velha (1/dia)", "Arremessa a até 9 m: esfera de 3 m de raio. Cada criatura nela faz salvaguarda de Destreza CD 12: 10 (3d6) de dano perfurante se falhar, metade se passar. Com 1 num d6, nem explode.", "3d6"),
    ],
  }),
  mon({
    id: "mesa-aranha-engrenagens", name: "Aranha de engrenagens", group: PUNK, size: "Pequeno", type: "constructo", alignment: "sem tendência",
    ac: 15, acNote: "carcaça de latão", hd: "5d6+5", speed: "9 m, escalada 9 m", abil: [12, 16, 12, 4, 10, 1], cr: "1",
    ...machine, senses: "visão no escuro 18 m", languages: "—",
    traits: [
      ["Corda de relógio", "Se sofrer dano elétrico, fica atordoada até o fim do próximo turno dela."],
      ["Escalada de aranha", "Escala superfícies difíceis, inclusive de cabeça para baixo, sem testes."],
    ],
    actions: [
      hit("Presas de serra", "melee", 5, "1,5 m", "1d8+3", "cortante"),
      act("Fio de aço (recarga 5–6)", "Ataque à distância com arma: +5 para acertar, distância 9/18 m, uma criatura. Acerto: fica impedida até se soltar (ação, Força CD 12) ou o fio ser cortado (CA 12, 10 PV)."),
    ],
  }),
  mon({
    id: "mesa-legionario-fantasma", name: "Legionário fantasma", group: PUNK, size: "Médio", type: "morto-vivo", alignment: "leal e mau",
    ac: 16, acNote: "lorica e escudo espectrais", hd: "6d8+12", speed: "9 m", abil: [15, 12, 14, 8, 10, 10], cr: "2",
    resist: "frio, necrótico", ...dead, senses: "visão no escuro 18 m", languages: "Latim",
    traits: [
      ["Testudo", "Enquanto houver outro legionário a até 1,5 m, tem meia cobertura (+2 de CA)."],
      ["Marcha eterna", "Ignora terreno difícil e não pode ser empurrado contra a vontade."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o gládio."),
      hit("Gládio espectral", "melee", 4, "1,5 m", "1d6+2", "perfurante", { plus: ["1d4", "de frio"] }),
      hit("Pilo", "ranged", 4, "9/36 m", "1d8+2", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-carnical-radioativo", name: "Carniçal radioativo", group: PUNK, size: "Médio", type: "morto-vivo", alignment: "caótico e mau",
    ac: 12, hd: "6d8+6", speed: "9 m", abil: [13, 14, 12, 8, 10, 6], cr: "2",
    resist: "necrótico", ...dead, senses: "visão no escuro 18 m", languages: "Comum (rouco)",
    traits: [
      ["Aura de radiação", "Uma criatura que comece o turno a até 3 m dele faz salvaguarda de Constituição CD 11 ou sofre 3 (1d6) de dano necrótico."],
      ["Brilho verde", "Emite penumbra num raio de 3 m."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com as garras."),
      hit("Garras", "melee", 4, "1,5 m", "1d6+2", "cortante", { plus: ["1d4", "necrótico"] }),
    ],
  }),
  mon({
    id: "mesa-hacker", name: "Hacker de rua", group: PUNK, size: "Médio", type: "humanoide (ciborgue)", alignment: "caótico e neutro",
    ac: 13, acNote: "jaqueta reforçada", hd: "5d8+5", speed: "9 m", abil: [9, 14, 12, 17, 12, 10], cr: "2",
    skills: "Furtividade +4, Investigação +5", senses: "visão no escuro 18 m (olhos cibernéticos)", languages: "dois idiomas e código de máquina",
    traits: [NIMBLE],
    actions: [
      hit("Pistola automática", "ranged", 4, "15/45 m", "2d6+2", "perfurante"),
      act("Invasão (recarga 5–6)", "Um constructo, drone ou máquina a até 18 m faz salvaguarda de Inteligência CD 13 ou fica sob controle do hacker até o fim do próximo turno dele."),
      act("Sobrecarga neural (1/dia)", "Uma criatura com implantes ou um constructo a até 18 m faz salvaguarda de Inteligência CD 13: 14 (4d6) de dano psíquico e fica atordoada até o fim do próximo turno se falhar; metade e sem atordoar se passar.", "4d6"),
    ],
  }),
  mon({
    id: "mesa-automato-vapor", name: "Autômato a vapor de guarda", group: PUNK, size: "Médio", type: "constructo", alignment: "sem tendência",
    ac: 17, acNote: "placas rebitadas", hd: "8d8+24", speed: "7,5 m", abil: [18, 8, 16, 3, 10, 1], cr: "3",
    resist: "fogo", vuln: "frio", ...machine, senses: "visão no escuro 18 m", languages: "entende os comandos do dono, mas não fala",
    traits: [
      ["Caldeira", "Se sofrer 10 ou mais de dano de frio de uma vez, o deslocamento cai pela metade até o fim do próximo turno."],
      ["Vapor de escape", "Quando cai a 0 PV, explode: criaturas a até 3 m fazem salvaguarda de Destreza CD 13: 7 (2d6) de dano de fogo se falharem, metade se passarem."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o punho-pistão."),
      hit("Punho-pistão", "melee", 6, "1,5 m", "1d10+4", "contundente"),
      act("Jato de vapor (recarga 5–6)", "Cone de 4,5 m. Cada criatura nele faz salvaguarda de Constituição CD 13: 14 (4d6) de dano de fogo se falhar, metade se passar.", "4d6"),
    ],
  }),
  mon({
    id: "mesa-infectado-brutamontes", name: "Infectado brutamontes", group: PUNK, size: "Grande", type: "humanoide (infectado)", alignment: "caótico e mau",
    ac: 13, acNote: "pele calcificada", hd: "8d10+32", speed: "9 m", abil: [20, 8, 18, 3, 8, 5], cr: "4",
    condImmune: "amedrontado", senses: "visão no escuro 18 m", languages: "—",
    traits: [
      ["Infecção", "Como a do infectado corredor, com salvaguarda de Constituição CD 14."],
      ["Investida", "Se mover ao menos 6 m em linha reta e acertar o soco, causa 9 (2d8) de dano extra e o alvo faz salvaguarda de Força CD 15 ou fica caído."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o soco."),
      hit("Soco", "melee", 7, "1,5 m", "2d8+5", "contundente"),
      hit("Arremessar destroços (recarga 5–6)", "ranged", 7, "9/36 m", "3d10+5", "contundente"),
    ],
  }),
  mon({
    id: "mesa-mutante-atomico", name: "Mutante atômico", group: PUNK, size: "Grande", type: "monstruosidade", alignment: "caótico e mau",
    ac: 14, acNote: "couro mutado", hd: "8d10+24", speed: "9 m", abil: [19, 10, 17, 6, 10, 7], cr: "4",
    resist: "necrótico, veneno", senses: "visão no escuro 18 m", languages: "Comum (poucas palavras)",
    traits: [["Regeneração radioativa", "Recupera 5 PV no início do turno se tiver ao menos 1 PV. Se sofrer dano de fogo ou radiante, não regenera no turno seguinte."]],
    actions: [
      act("Ataques múltiplos", "Faz três ataques: dois com o porrete e um com o braço extra."),
      hit("Porrete de sucata", "melee", 6, "1,5 m", "2d6+4", "contundente"),
      hit("Braço extra", "melee", 6, "1,5 m", "1d6+4", "contundente", { extra: "O alvo fica agarrado (CD de escape 14)." }),
    ],
  }),
  mon({
    id: "mesa-pistoleiro-alem", name: "Pistoleiro do além", group: PUNK, size: "Médio", type: "morto-vivo", alignment: "neutro e mau",
    ac: 15, acNote: "casaco de couro", hd: "9d8+18", speed: "9 m", abil: [12, 18, 14, 10, 14, 14], cr: "4",
    saves: "Des +6", skills: "Intimidação +4, Percepção +4", resist: "necrótico", ...dead, senses: "visão no escuro 18 m", languages: "os que sabia em vida",
    traits: [
      ["Saque rápido", "Vantagem na iniciativa. Recarrega os revólveres como ação bônus."],
      ["Volta ao pôr do sol", "Se cair a 0 PV por dano que não seja radiante, levanta com metade dos PV no próximo pôr do sol, a menos que seus revólveres sejam enterrados em solo sagrado."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com os revólveres."),
      hit("Revólver fantasma", "ranged", 6, "12/36 m", "2d8+4", "perfurante", { plus: ["1d6", "necrótico"] }),
      act("Duelo ao meio-dia (recarga 5–6)", "Uma criatura a até 18 m que possa vê-lo faz salvaguarda de Sabedoria CD 13 ou fica amedrontada e só pode atacar o pistoleiro até o fim do próximo turno dela."),
    ],
  }),
  mon({
    id: "mesa-ciborgue-renegado", name: "Ciborgue renegado", group: PUNK, size: "Médio", type: "humanoide (ciborgue)", alignment: "qualquer tendência",
    ac: 16, acNote: "placas subdérmicas", hd: "10d8+30", speed: "9 m", abil: [18, 14, 16, 10, 12, 8], cr: "5",
    saves: "For +7, Con +6", skills: "Atletismo +7, Percepção +4", vuln: "elétrico", immune: "veneno", condImmune: "envenenado",
    senses: "visão no escuro 36 m", languages: "dois idiomas",
    traits: [
      ["Reflexos turbinados", "Vantagem na iniciativa; pode usar Disparada como ação bônus."],
      ["Curto-circuito", "Se sofrer dano elétrico, tem desvantagem nos ataques até o fim do próximo turno."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a lâmina de braço e um com o canhão de pulso, ou três com o canhão."),
      hit("Lâmina de braço", "melee", 7, "1,5 m", "1d10+4", "cortante"),
      hit("Canhão de pulso", "ranged", 5, "18/54 m", "2d6+2", "elétrico"),
    ],
  }),
  mon({
    id: "mesa-andador-diesel", name: "Andador de cerco a diesel", group: PUNK, size: "Enorme", type: "constructo", alignment: "sem tendência",
    ac: 18, acNote: "blindagem", hd: "12d12+60", speed: "9 m", abil: [24, 8, 20, 3, 10, 1], cr: "9",
    saves: "Con +9", resist: "contundente e perfurante de ataques não mágicos", ...machine, senses: "visão no escuro 36 m (holofotes)", languages: "—",
    traits: [
      ["Tripulado", "Leva um piloto e um artilheiro (use mercenários ou soldados). Se os dois caírem, o andador para."],
      ["Destruidor de cerco", "Causa dano dobrado a objetos e estruturas."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o pisão e um com o canhão."),
      hit("Pisão", "melee", 11, "3 m", "2d10+7", "contundente"),
      hit("Canhão", "ranged", 9, "36/144 m", "4d10", "de fogo", { extra: "Criaturas a até 3 m do alvo fazem salvaguarda de Destreza CD 16 ou sofrem 10 (3d6) de dano de fogo." }),
      act("Lança-chamas (recarga 5–6)", "Cone de 9 m. Cada criatura nele faz salvaguarda de Destreza CD 16: 35 (10d6) de dano de fogo se falhar, metade se passar.", "10d6"),
    ],
  }),
  mon({
    id: "mesa-devorador-subsolo", name: "Devorador do subsolo", group: PUNK, size: "Enorme", type: "monstruosidade", alignment: "sem tendência",
    ac: 16, acNote: "couraça de pedra", hd: "14d12+70", speed: "9 m, escavação 9 m", abil: [24, 9, 20, 3, 10, 4], cr: "10",
    saves: "Con +9", condImmune: "cego", senses: "percepção às cegas 18 m, sentido sísmico 36 m", languages: "—",
    traits: [
      ["Sentido sísmico", "Sente tudo que toca o chão a até 36 m."],
      ["Túneis", "Deixa atrás de si túneis de 3 m de diâmetro."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques: um com a mordida e um com o ferrão de cauda."),
      hit("Mordida", "melee", 11, "3 m", "3d10+7", "perfurante", { extra: "Um alvo Médio ou menor faz salvaguarda de Destreza CD 18 ou é engolido: fica cego e impedido e sofre 21 (6d6) de dano ácido no início de cada turno do devorador. Sai se o devorador sofrer 30 de dano num turno vindo de dentro." }),
      hit("Ferrão de cauda", "melee", 11, "3 m", "2d8+7", "perfurante", { plus: ["4d6", "de veneno"] }),
    ],
  }),

  // ─── Clássicas extras ──────────────────────────────────────────────────────
  mon({
    id: "mesa-esqueleto-arqueiro", name: "Esqueleto arqueiro", group: CLASSIC, size: "Médio", type: "morto-vivo", alignment: "leal e mau",
    ac: 14, acNote: "restos de armadura", hd: "4d8+4", speed: "9 m", abil: [10, 16, 12, 6, 10, 5], cr: "1/2",
    vuln: "contundente", ...dead, senses: "visão no escuro 18 m", languages: "entende os idiomas que sabia em vida, mas não fala",
    traits: [["Olhos vazios", "Ignora meia cobertura."]],
    actions: [
      hit("Arco longo", "ranged", 5, "45/180 m", "1d8+3", "perfurante"),
      hit("Golpe ossudo", "melee", 2, "1,5 m", "1d4", "contundente"),
    ],
  }),
  mon({
    id: "mesa-kobold-armadilheiro", name: "Kobold armadilheiro", group: CLASSIC, size: "Pequeno", type: "humanoide (kobold)", alignment: "leal e mau",
    ac: 13, hd: "4d6", speed: "9 m", abil: [7, 16, 10, 12, 10, 8], cr: "1/2",
    skills: "Furtividade +5, Investigação +3", senses: "visão no escuro 18 m", languages: "Comum, Dracônico",
    traits: [SUN, PACK, ["Mestre das armadilhas", "No covil há 1d4 armadilhas escondidas (Percepção CD 13 para notar): 7 (2d6) de dano perfurante, ou a vítima fica impedida (Força CD 12 para soltar)."]],
    actions: [
      hit("Adaga", "melee", 5, "1,5 m", "1d4+3", "perfurante"),
      hit("Funda", "ranged", 5, "9/36 m", "1d4+3", "contundente"),
      act("Pote de fogo alquímico (1/dia)", "Arremessa a até 6 m: esfera de 1,5 m de raio. Cada criatura nela faz salvaguarda de Destreza CD 12 ou sofre 5 (2d4) de dano de fogo e fica em chamas (1d4 de fogo por turno até alguém usar uma ação para apagar).", "2d4"),
    ],
  }),
  mon({
    id: "mesa-zumbi-inchado", name: "Zumbi inchado", group: CLASSIC, size: "Médio", type: "morto-vivo", alignment: "neutro e mau",
    ac: 8, hd: "5d8+15", speed: "6 m", abil: [14, 6, 16, 3, 6, 5], cr: "1/2",
    ...dead, senses: "visão no escuro 18 m", languages: "—",
    traits: [["Explosão pútrida", "Ao cair a 0 PV, explode: criaturas a até 3 m fazem salvaguarda de Constituição CD 12 ou sofrem 7 (2d6) de dano de veneno e ficam envenenadas até o fim do próximo turno; metade e sem condição se passarem."]],
    actions: [hit("Pancada", "melee", 4, "1,5 m", "1d8+2", "contundente")],
  }),
  mon({
    id: "mesa-goblin-xama", name: "Goblin xamã", group: CLASSIC, size: "Pequeno", type: "humanoide (goblinoide)", alignment: "neutro e mau",
    ac: 13, acNote: "armadura de couro", hd: "5d6", speed: "9 m", abil: [8, 14, 10, 10, 14, 8], cr: "1",
    skills: "Furtividade +6, Medicina +4", senses: "visão no escuro 18 m", languages: "Comum, Goblin",
    traits: [NIMBLE, ["Conjuração", "Atributo Sabedoria (CD 12, +4 para acertar). Truques: chicote de espinhos, produzir chamas. 1º círculo (3 espaços): curar ferimentos, constrição, névoa obscurecente."]],
    actions: [
      hit("Cajado de ossos", "melee", 1, "1,5 m", "1d6-1", "contundente"),
      hit("Chicote de espinhos (truque)", "touch", 4, "9 m", "1d6", "perfurante", { extra: "Um alvo Grande ou menor é puxado 3 m na direção do xamã." }),
      hit("Produzir chamas (truque)", "spell", 4, "9 m", "1d8", "de fogo"),
      act("Totem de fúria (1/dia, concentração)", "Goblins aliados a até 9 m causam +2 de dano por 1 minuto."),
    ],
  }),
  mon({
    id: "mesa-lobo-sombras", name: "Lobo das sombras", group: CLASSIC, size: "Médio", type: "monstruosidade", alignment: "neutro e mau",
    ac: 13, hd: "6d8+6", speed: "15 m", abil: [14, 16, 12, 5, 13, 6], cr: "2",
    skills: "Furtividade +7, Percepção +3", resist: "necrótico", senses: "visão no escuro 36 m", languages: "—",
    traits: [
      ["Passo sombrio", "Na penumbra ou escuridão, como ação bônus, se teleporta até 12 m para outro ponto de penumbra ou escuridão que possa ver."],
      PACK, SUN,
    ],
    actions: [hit("Mordida", "melee", 5, "1,5 m", "2d6+3", "perfurante", { plus: ["1d6", "necrótico"] })],
  }),
  mon({
    id: "mesa-cavaleiro-esqueleto", name: "Cavaleiro esqueleto", group: CLASSIC, size: "Médio", type: "morto-vivo", alignment: "leal e mau",
    ac: 18, acNote: "cota de malha enferrujada, escudo", hd: "8d8+16", speed: "9 m", abil: [17, 10, 15, 6, 10, 8], cr: "3",
    vuln: "contundente", immune: "veneno", condImmune: "exaustão, amedrontado, envenenado", senses: "visão no escuro 18 m", languages: "entende os idiomas que sabia em vida, mas não fala",
    traits: [
      ["Juramento eterno", "Vantagem em salvaguardas contra efeitos que expulsam mortos-vivos."],
      ["Investida montada", "Montado num cavalo esqueleto, se mover 6 m em linha reta antes de atacar, o primeiro acerto causa 7 (2d6) de dano extra."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a espada longa."),
      hit("Espada longa", "melee", 5, "1,5 m", "1d8+3", "cortante", { plus: ["1d6", "necrótico"] }),
    ],
    reactions: [parry(2)],
  }),
  mon({
    id: "mesa-planta-carnivora", name: "Planta carnívora gigante", group: CLASSIC, size: "Grande", type: "planta", alignment: "sem tendência",
    ac: 12, acNote: "armadura natural", hd: "9d10+27", speed: "1,5 m", abil: [18, 8, 16, 1, 10, 3], cr: "3",
    condImmune: "cego, ensurdecido, amedrontado", senses: "percepção às cegas 18 m (cega além disso)", languages: "—",
    traits: [
      ["Aparência falsa", "Parada, não se distingue de uma planta comum."],
      ["Néctar", "Exala um perfume doce: uma criatura que comece o turno a até 9 m faz salvaguarda de Sabedoria CD 12 ou gasta o movimento indo até a planta."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com as vinhas e um com a bocarra."),
      hit("Vinha", "melee", 6, "4,5 m", "1d6+4", "contundente", { extra: "O alvo fica agarrado (CD de escape 14)." }),
      hit("Bocarra", "melee", 6, "1,5 m", "2d8+4", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-chefe-guerra-orc", name: "Chefe de guerra orc", group: CLASSIC, size: "Médio", type: "humanoide (orc)", alignment: "caótico e mau",
    ac: 16, acNote: "cota de malha", hd: "11d8+44", speed: "9 m", abil: [18, 12, 18, 11, 11, 16], cr: "4",
    saves: "For +6, Con +6, Sab +2", skills: "Intimidação +5", senses: "visão no escuro 18 m", languages: "Comum, Orc",
    traits: [
      ["Agressivo", "Como ação bônus, move até o deslocamento na direção de uma criatura hostil que possa ver."],
      ["Grito de batalha (1/dia)", "Como ação bônus, aliados a até 9 m que o ouvem têm vantagem nos ataques até o início do próximo turno do chefe."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com o machado grande ou com a azagaia."),
      hit("Machado grande", "melee", 6, "1,5 m", "2d12+4", "cortante"),
      hit("Azagaia", "both", 6, "1,5 m ou distância 9/36 m", "1d6+4", "perfurante"),
    ],
  }),
  mon({
    id: "mesa-aranha-teceloa", name: "Aranha-tecelã das sombras", group: CLASSIC, size: "Grande", type: "monstruosidade", alignment: "neutro e mau",
    ac: 15, acNote: "carapaça", hd: "10d10+20", speed: "9 m, escalada 9 m", abil: [16, 16, 14, 6, 12, 4], cr: "4",
    skills: "Furtividade +7", senses: "percepção às cegas 3 m, visão no escuro 36 m", languages: "—",
    traits: [
      ["Escalada de aranha", "Escala superfícies difíceis, inclusive de cabeça para baixo, sem testes."],
      ["Sentido da teia", "Em contato com uma teia, sabe onde está qualquer criatura tocando a mesma teia."],
      ["Andar na teia", "Ignora restrições de movimento causadas por teias."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a mordida."),
      hit("Mordida", "melee", 5, "1,5 m", "1d10+3", "perfurante", { plus: ["2d6", "de veneno"] }),
      act("Teia (recarga 5–6)", "Ataque à distância com arma: +5 para acertar, distância 9/18 m, uma criatura. Acerto: fica impedida pela teia (Força CD 13 para escapar; a teia tem CA 10, 10 PV e é vulnerável a fogo)."),
    ],
  }),
  mon({
    id: "mesa-cavaleiro-decapitado", name: "Cavaleiro decapitado", group: CLASSIC, size: "Médio", type: "morto-vivo", alignment: "caótico e mau",
    ac: 18, acNote: "armadura de placas", hd: "15d8+45", speed: "9 m", abil: [19, 12, 16, 10, 14, 16], cr: "8",
    saves: "For +7, Sab +5", resist: "necrótico; contundente, perfurante e cortante de ataques não mágicos", immune: "veneno",
    condImmune: "cego, enfeitiçado, exaustão, amedrontado, envenenado", senses: "percepção às cegas 36 m", languages: "entende Comum, mas não fala",
    traits: [
      ["Sem cabeça", "Não precisa ver para mirar e não pode ser cegado."],
      ["Montaria fantasma", "Cavalga um corcel espectral; os dois agem na mesma iniciativa."],
      ["Rejuvenescer", "Se destruído, volta em 1d10 dias, a menos que sua cabeça seja encontrada e enterrada com ele."],
    ],
    actions: [
      act("Ataques múltiplos", "Faz dois ataques com a espada grande."),
      hit("Espada grande", "melee", 7, "1,5 m", "2d6+4", "cortante", { plus: ["3d6", "necrótico"] }),
      act("Cabeça em chamas (recarga 5–6)", "Arremessa uma cabeça em chamas a até 18 m: esfera de 3 m de raio. Cada criatura nela faz salvaguarda de Destreza CD 15: 21 (6d6) de dano de fogo se falhar, metade se passar.", "6d6"),
      act("Grito da morte (1/dia)", "Cada criatura a até 9 m que possa ouvi-lo faz salvaguarda de Sabedoria CD 14 ou fica amedrontada por 1 minuto (repete no fim de cada turno)."),
    ],
  }),
];
