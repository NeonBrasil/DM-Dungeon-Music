// Subclasses das 12 classes clássicas (baseadas no D&D 5e, em português). Evoluções nos níveis 3, 6, 10 e 14.
import { sub, subs, type Subclass } from "./subclassKit.ts";

export const SUBCLASSES_BASE: Record<string, Record<string, Subclass>> = {
  guerreiro: subs(
    sub("Campeão", "Força bruta e golpes decisivos. Simples, resistente e perigoso.", [
      ["Crítico Aprimorado (Improved Critical)", "passiva", "Seus ataques com arma acertam crítico com 19–20."],
      ["Atleta Notável (Remarkable Athlete)", "passiva", "Soma metade do bônus de treino em testes físicos sem proficiência; salta mais longe."],
      ["Estilo de Luta Adicional", "passiva", "Escolhe um segundo Estilo de Luta. [ca+1]"],
      ["Crítico Superior (Superior Critical)", "passiva", "Seus ataques com arma acertam crítico com 18–20."],
    ]),
    sub("Mestre de Batalha", "Tática e manobras: o guerreiro que comanda o campo.", [
      ["Superioridade em Combate (Combat Superiority)", "4 dados/descanso", "Tem 4 dados de superioridade (d8). Gasta um para somar ao dano e aplicar uma manobra: derrubar, desarmar, empurrar ou amedrontar.", "1d8"],
      ["Conheça seu Inimigo (Know Your Enemy)", "1 minuto", "Observa uma criatura e descobre se ela é melhor, igual ou pior que você em força, destreza, CON, CA e PV."],
      ["Superioridade Aprimorada", "passiva", "Seus dados de superioridade viram d10 e você ganha mais um dado.", "1d10"],
      ["Implacável (Relentless)", "passiva", "Ao rolar iniciativa sem dados de superioridade, recupera um."],
    ]),
    sub("Cavaleiro Místico", "Aço e magia: aprende magias de abjuração e evocação.", [
      ["Conjuração e Vínculo com Arma (Weapon Bond)", "passiva", "Aprende magias de mago (mana por INT). Vincula uma arma: ninguém a desarma e ela volta à sua mão como ação bônus."],
      ["Magia de Guerra (War Magic)", "passiva", "Depois de conjurar um truque, faz um ataque com arma como ação bônus."],
      ["Golpe Místico (Eldritch Strike)", "passiva", "Quando você acerta um alvo, ele fica em desvantagem na próxima resistência contra sua magia."],
      ["Conjuração em Combate (Arcane Charge)", "1/descanso", "Ao usar Surto de Ação, teleporta-se até 9 m antes ou depois do ataque."],
    ]),
    sub("Guerreiro Psiônico", "Mente afiada: dados psiônicos que reforçam golpes e defesa.", [
      ["Poder Psiônico (Psionic Power)", "4d6/descanso", "Tem dados psiônicos. Gasta um para somar ao dano (Golpe Psiônico), reduzir dano que sofre (Vigor Protetor) ou empurrar o alvo com a mente (Impulso Telecinético).", "1d6"],
      ["Adepto Telecinético (Telekinetic Adept)", "1/descanso", "Salto Psiônico: usa ação bônus para saltar longe, e ganha o Impulso Telecinético mais forte."],
      ["Baluarte da Mente (Bulwark of Force)", "1/descanso", "Protege até aliados a 9 m: meia cobertura por 1 minuto."],
      ["Mestre Telecinético (Telekinetic Master)", "1/descanso", "Conjura telecinese sem gastar mana; enquanto a mantém, ataca como ação bônus."],
    ]),
  ),
  mago: subs(
    sub("Escola de Evocação", "Fogo, raio e gelo, com cuidado para não queimar os amigos.", [
      ["Moldar Magia (Sculpt Spells)", "passiva", "Ao conjurar magia de área, escolhe aliados que passam automaticamente na resistência e não sofrem dano."],
      ["Truque Potente (Potent Cantrip)", "passiva", "Alvos que passam na resistência contra seus truques ainda sofrem metade do dano."],
      ["Evocação Potencializada (Empowered Evocation)", "passiva", "Soma o mod. de INT ao dano de uma magia de evocação."],
      ["Sobrecarga (Overchannel)", "1/descanso", "Uma magia de dano de nível baixo causa o dano máximo."],
    ]),
    sub("Escola de Abjuração", "Proteção, dissipação e barreiras que absorvem o golpe.", [
      ["Proteção Arcana (Arcane Ward)", "passiva", "Ao conjurar abjuração, cria uma barreira com PV igual a 2 × nível + mod. de INT; ela absorve dano em seu lugar."],
      ["Proteção Projetada (Projected Ward)", "reação", "Quando um aliado a 9 m sofre dano, sua barreira absorve por ele."],
      ["Abjuração Aprimorada (Improved Abjuration)", "passiva", "Soma o bônus de treino em testes de contramágica e dissipar magia."],
      ["Resistência a Magia (Spell Resistance)", "passiva", "Vantagem em resistências contra magia e resistência ao dano de magia. [res.int+2] [res.sab+2]"],
    ]),
    sub("Escola de Adivinhação", "Vê o que vem e distorce o que já foi.", [
      ["Prodígio (Portent)", "2 dados/descanso", "Rola 2d20 ao descansar. Troca qualquer jogada que você ou outra criatura visível fizer por um desses resultados."],
      ["Perito em Adivinhação (Expert Divination)", "passiva", "Conjurar adivinhação devolve mana de um nível menor."],
      ["Terceiro Olho (The Third Eye)", "1/descanso", "Escolhe um: visão no escuro, ver o invisível, ler qualquer idioma ou ver o plano etéreo."],
      ["Prodígio Superior (Greater Portent)", "passiva", "Passa a rolar 3d20 de Prodígio."],
    ]),
    sub("Escola de Ilusão", "Mentiras tão boas que ferem de verdade.", [
      ["Ilusão Aprimorada (Improved Minor Illusion)", "passiva", "Aprende o truque Ilusão Menor e cria som e imagem ao mesmo tempo."],
      ["Ilusões Maleáveis (Malleable Illusions)", "ação", "Altera uma ilusão que está sustentando sem recastar."],
      ["Eu Mesmo Ilusório (Illusory Self)", "reação 1/descanso", "Quando um ataque o atinge, cria um duplo ilusório: o ataque erra automaticamente."],
      ["Realidade Ilusória (Illusory Reality)", "1/descanso", "Uma parte de ilusão de 5º nível ou menor vira real por 1 minuto."],
    ]),
  ),
  clerigo: subs(
    sub("Domínio da Vida", "O clérigo curandeiro: seus aliados raramente caem.", [
      ["Discípulo da Vida (Disciple of Life)", "passiva", "Suas magias de cura recuperam PV extras iguais a 2 + nível da magia.", "2"],
      ["Curandeiro Abençoado (Blessed Healer)", "passiva", "Ao curar outro, você também se cura (2 + nível da magia)."],
      ["Golpe Divino (Divine Strike)", "passiva", "1/turno, uma arma causa +1d8 de dano radiante.", "1d8"],
      ["Cura Suprema (Supreme Healing)", "passiva", "Ao rolar dados de cura, usa o valor máximo possível."],
    ]),
    sub("Domínio da Luz", "Fogo sagrado contra a escuridão de Nightfall.", [
      ["Labareda Protetora (Warding Flare)", "reação, mod. SAB/descanso", "Impõe desvantagem a um atacante que você vê; ele precisa estar numa luz forte."],
      ["Chama Sagrada Aprimorada", "passiva", "Aprende Chama Sagrada e um truque de luz; o alcance dos truques dobra."],
      ["Coroa de Luz (Corona of Light)", "ação, 1 min", "Emite luz solar de 18 m; inimigos nela ficam em desvantagem contra suas magias de fogo e radiante."],
      ["Labareda Potente (Potent Spellcasting)", "passiva", "Soma o mod. de SAB ao dano dos seus truques de clérigo.", "@{sab_mod}"],
    ]),
    sub("Domínio da Guerra", "Fé de campo de batalha: um sacerdote com armadura pesada.", [
      ["Sacerdote de Guerra (War Priest)", "mod. SAB/descanso", "Ao atacar, faz outro ataque como ação bônus."],
      ["Golpe Guiado (Guided Strike)", "1/Canalizar", "Soma +10 a uma jogada de ataque, sua ou de aliado próximo."],
      ["Golpe Divino (Divine Strike)", "passiva", "1/turno, a arma causa +1d8 de dano.", "1d8"],
      ["Avatar da Batalha (Avatar of Battle)", "passiva", "Resistência a dano cortante, perfurante e contundente de armas não mágicas. [ca+1]"],
    ]),
    sub("Domínio da Trapaça", "Divindade de ladrões e farsantes. A fé também prega peças.", [
      ["Bênção do Trapaceiro (Blessing of the Trickster)", "ação", "Dá vantagem em Furtividade a uma criatura que você toca, por 1 hora."],
      ["Invocar Duplicata (Invoke Duplicity)", "1/Canalizar", "Cria uma cópia ilusória por 1 minuto: você conjura dali e tem vantagem em ataques se estiver junto."],
      ["Golpe Divino (Divine Strike)", "passiva", "1/turno, a arma causa +1d8 de dano venenoso.", "1d8"],
      ["Duplicata Aprimorada", "passiva", "Até 4 duplicatas; elas também causam dano."],
    ]),
  ),
  ladino: subs(
    sub("Soulknife", "Lâminas feitas de pura energia psíquica: ninguém vê, ninguém bloqueia.", [
      ["Poder Psiônico e Lâminas Psíquicas (Psionic Power, Psychic Blades)", "dados psíquicos/descanso", "Tem 2 × bônus de treino dados psíquicos (d6). Cria uma lâmina psíquica (1d6, alcance 1,5 m; segunda de 1d4 como ação bônus) que some ao soltar. Gasta um dado para somar ao dano ou a um teste com proficiência.", "1d6 + @{des_mod}"],
      ["Lâminas da Alma (Soul Blades)", "dado psíquico", "Gasta um dado psíquico para Teleportar-se até 9 m para um local visível ao arremessar a lâmina, ou refazer um ataque que errou."],
      ["Véu Psíquico (Psychic Veil)", "1/descanso", "Fica invisível por 1 hora, ou até atacar ou causar dano; gasta um dado ao ser descoberto para reaparecer."],
      ["Rasgar a Mente (Rend Mind)", "1/descanso", "Ao acertar com a lâmina, o alvo faz resistência de SAB (CD 8 + DES + treino) ou fica atordoado por 1 minuto."],
    ]),
    sub("Ladrão", "Mãos rápidas e coragem de escalar: o profissional dos roubos.", [
      ["Mãos Rápidas (Fast Hands)", "passiva", "Ação Ardilosa também permite Prestidigitação, usar ferramentas de ladrão ou usar um objeto."],
      ["Trabalho de Andaime (Second-Story Work)", "passiva", "Escalar não custa deslocamento extra; saltos usam DES em vez de FOR."],
      ["Furtividade Suprema (Supreme Sneak)", "passiva", "Vantagem em Furtividade se mover até metade do deslocamento."],
      ["Usar Dispositivo Mágico (Use Magic Device)", "passiva", "Ignora requisitos de classe e raça em itens mágicos e usa pergaminhos."],
    ]),
    sub("Trapaceiro Arcano", "Um pouco de magia, muito de malandragem.", [
      ["Conjuração e Mão de Mago (Mage Hand Legerdemain)", "passiva", "Aprende magias de mago (mana por INT) e Mão de Mago invisível, que pode furtar e abrir fechaduras."],
      ["Emboscada Mágica (Magical Ambush)", "passiva", "Alvo de magia sua enquanto você está escondido fica em desvantagem na resistência."],
      ["Mestre da Diversão (Versatile Trickster)", "ação bônus", "Usa Mão de Mago para dar vantagem ao seu ataque contra uma criatura."],
      ["Ladrão de Magia (Spell Thief)", "1/descanso longo", "Reação: rouba uma magia lançada contra você; o conjurador a perde por 8 horas e você a usa."],
    ]),
    sub("Espadachim", "Duelista de capa e sorriso: luta bem de frente.", [
      ["Pés Rápidos e Panache (Fancy Footwork)", "passiva", "Alvos que você ataca de perto não fazem ataques de oportunidade contra você; Persuasão pode ser contestada por Insight. [init+2]"],
      ["Presença Elegante (Panache)", "ação", "Persuasão contra uma criatura: ela fica enfeitiçada ou provocada contra você."],
      ["Manobra Elegante (Elegant Maneuver)", "ação bônus", "Dá vantagem em Acrobacia ou Atletismo no próximo teste."],
      ["Mestre Duelista (Master Duelist)", "1/descanso", "Ao errar um ataque, refaz com vantagem."],
    ]),
  ),
  paladino: subs(
    sub("Juramento da Devoção", "O paladino clássico: honra, justiça e compaixão.", [
      ["Arma Sagrada (Sacred Weapon)", "1/Canalizar", "Por 1 minuto soma o mod. de CAR aos ataques com arma e ela brilha como luz."],
      ["Aura de Devoção (Aura of Devotion)", "passiva", "Você e aliados a 3 m não podem ser enfeitiçados."],
      ["Pureza de Espírito (Purity of Spirit)", "passiva", "Sempre sob proteção contra o mal e o bem."],
      ["Resplendor Sagrado (Holy Nimbus)", "1/descanso", "Emite luz solar por 1 minuto: inimigos próximos sofrem 10 de dano radiante por turno.", "10"],
    ]),
    sub("Juramento da Vingança", "Caça o mal pelo mal que fez. Pouca piedade.", [
      ["Voto de Inimizade (Vow of Enmity)", "1/Canalizar", "Vantagem em ataques contra uma criatura por 1 minuto."],
      ["Vingador Implacável (Relentless Avenger)", "passiva", "Ao acertar ataque de oportunidade, move metade do deslocamento sem provocar."],
      ["Alma de Vingança (Soul of Vengeance)", "reação", "Quando o alvo do seu voto ataca, você o golpeia como reação."],
      ["Anjo Vingador (Avenging Angel)", "1/descanso", "Asas e aura de medo por 1 hora; voa e amedronta inimigos próximos."],
    ]),
    sub("Juramento dos Anciões", "Preserva luz e vida. O paladino da floresta.", [
      ["Ira da Natureza (Nature's Wrath)", "1/Canalizar", "Vinhas prendem uma criatura em 3 m (resistência de FOR ou DES)."],
      ["Aura de Proteção Natural (Aura of Warding)", "passiva", "Você e aliados a 3 m têm resistência a dano de magia. [res.sab+1]"],
      ["Sentinela Imortal (Undying Sentinel)", "1/descanso", "Ao cair a 0 PV, volta com 1 PV (e ainda ganha uma vida a mais)."],
      ["Campeão Ancião (Elder Champion)", "1/descanso", "Por 1 minuto: cura 10 PV por turno, vantagem em resistências contra magia e conjura como ação bônus.", "10"],
    ]),
    sub("Juramento da Glória", "Heroísmo e proezas: o paladino atleta da lenda.", [
      ["Proeza Atlética (Peerless Athlete)", "1/Canalizar", "Vantagem em Atletismo e Acrobacia, e saltos aumentam, por 10 minutos."],
      ["Aura de Vivacidade (Aura of Alacrity)", "passiva", "Seu deslocamento aumenta 3 m; aliados próximos também ganham 3 m ao começar o turno na aura. [init+1]"],
      ["Defesa Gloriosa (Glorious Defense)", "reação", "Ao ser atacado, aumenta a CA de aliado próximo e contra-ataca quem errou."],
      ["Lenda Viva (Living Legend)", "1/descanso", "Vantagem em testes de Carisma, rerrola um ataque que errou e se livra de um golpe."],
    ]),
  ),
  ranger: subs(
    sub("Caçador", "Especialista em abater: escolhe como enfrentar o inimigo.", [
      ["Presa do Caçador (Hunter's Prey)", "passiva", "Escolhe: Matador de Colossos (+1d8 em alvos feridos), Mata-Gigantes (derruba grandes) ou Quebra-Hordas (ataque extra em alvo adjacente).", "1d8"],
      ["Táticas Defensivas (Defensive Tactics)", "passiva", "Escolhe: Escapar de Hordas, Defesa Contra Múltiplos Ataques ou Vontade de Aço."],
      ["Ataque Múltiplo (Multiattack)", "passiva", "Escolhe: Voleio (ataque à distância em todos em 3 m) ou Ataque Giratório (corpo a corpo em todos adjacentes)."],
      ["Defesa Superior do Caçador (Superior Hunter's Defense)", "reação", "Ao sofrer dano, ganha resistência a esse tipo até o fim do turno."],
    ]),
    sub("Andarilho Sombrio", "Caça no escuro, onde ninguém espera. Perfeito para a Terra Inferior.", [
      ["Emboscada de Cerco (Dread Ambusher)", "passiva", "+mod. de SAB na iniciativa e, no primeiro turno, um ataque extra com +1d8 e 3 m de deslocamento. [init+2]", "1d8"],
      ["Visão no Escuro e Invisível para Escuro (Umbral Sight)", "passiva", "Visão no escuro de 18 m; criaturas que usam visão no escuro não o veem."],
      ["Mente de Ferro (Iron Mind)", "passiva", "Proficiência em resistência de SAB (ou INT/CAR, à escolha). [res.sab+2]"],
      ["Golpe Estilhaçante (Shadowy Dodge)", "reação", "Ao ser atacado sem vantagem, impõe desvantagem ao atacante."],
    ]),
    sub("Andarilho do Horizonte", "Guardião dos portais e das fendas entre mundos.", [
      ["Detectar Portal (Detect Portal)", "1/descanso", "Sente a distância de portais para outros planos a até 1,5 km."],
      ["Passo Planar (Planar Warrior)", "ação bônus", "Um alvo visível sofre +1d8 de dano de energia por 1 minuto.", "1d8"],
      ["Passo Etéreo (Ethereal Step)", "1/descanso", "Ação bônus: passa pelo plano etéreo até o fim do turno."],
      ["Visão Distante (Distant Strike)", "passiva", "Ao atacar, teleporta-se 3 m antes de cada ataque; um terceiro ataque num alvo diferente."],
    ]),
    sub("Vigia Feérico", "Beleza e engano: a floresta usa a mente alheia contra eles.", [
      ["Terror Feérico (Dreadful Strikes)", "passiva", "1/turno, +1d4 de dano psíquico no primeiro ataque contra um alvo.", "1d4"],
      ["Charme Natural (Otherworldly Glamour)", "passiva", "Soma o mod. de SAB a testes de Carisma, e proficiência em Persuasão/Enganação."],
      ["Reforços Feéricos (Fey Reinforcements)", "1/descanso", "Conjura Convocar Fada sem componentes; mantém concentração no dobro."],
      ["Passo Nebuloso (Misty Wanderer)", "mod. SAB/descanso", "Teleporta-se até 9 m e leva um aliado junto."],
    ]),
  ),
  barbaro: subs(
    sub("Caminho do Berserker", "Fúria pura, sem freio. Machuca muito, para os dois lados.", [
      ["Frenesi (Frenzy)", "passiva", "Na fúria, faz um ataque extra como ação bônus, mas sofre 1 nível de exaustão no fim."],
      ["Fúria Cega (Mindless Rage)", "passiva", "Na fúria, não pode ser enfeitiçado nem amedrontado."],
      ["Presença Intimidadora (Intimidating Presence)", "ação", "Alvos a 9 m fazem resistência de SAB ou ficam amedrontados."],
      ["Retaliação (Retaliation)", "reação", "Ao sofrer dano de criatura a 1,5 m, ataca de volta."],
    ]),
    sub("Caminho do Coração Selvagem", "A fúria com o espírito de um animal.", [
      ["Falar com Animais e Espírito Animal (Animal Speaker)", "passiva", "Fala com animais e escolhe um espírito de Águia, Lobo ou Urso para a fúria: voar, mapear aliados ou sentir cheiro."],
      ["Aspecto da Fera (Aspect of the Beasts)", "passiva", "Ganha traço de animal: visão aguçada, carga dobrada ou nado."],
      ["Andar Espiritual (Spirit Walker)", "1/descanso", "Conjura Comunhão com a Natureza como ritual."],
      ["Fúria Totêmica (Totemic Attunement)", "passiva", "Escolhe: voo na fúria, ataques que prendem ou aliados em fúria."],
    ]),
    sub("Caminho do Fanático", "Fúria como bênção: a morte é só adiamento.", [
      ["Dano Divino e Fúria Fanática (Divine Fury)", "passiva", "1/turno, o primeiro golpe da fúria causa +1d6 + metade do nível de dano radiante ou necrótico.", "1d6"],
      ["Fanatismo Imortal (Fanatical Focus)", "1/fúria", "Rerrola uma resistência que falhou durante a fúria."],
      ["Zelo Guerreiro (Zealous Presence)", "1/descanso", "Até 10 aliados a 18 m ganham vantagem em ataques e resistências por 1 turno."],
      ["Fúria dos Deuses (Rage Beyond Death)", "passiva", "Na fúria, não morre ao chegar a 0 PV até acabar a fúria."],
    ]),
    sub("Caminho da Árvore do Mundo", "Raízes em todos os mundos: fúria que protege e enraíza.", [
      ["Vitalidade da Árvore (Vitality of the Tree)", "passiva", "Ao entrar em fúria ganha PV temporários; no turno, dá PV a aliado. [pv+3]"],
      ["Galhos do Mundo (Branches of the Tree)", "reação", "Puxa uma criatura a 9 m para perto de você com raízes (resistência de FOR)."],
      ["Golpe Enraizado (Battering Roots)", "passiva", "Armas pesadas alcançam 3 m e empurram ou derrubam."],
      ["Viagem Pela Árvore (Travel along the Tree)", "ação bônus", "Teleporta você e um aliado por até 18 m durante a fúria."],
    ]),
  ),
  bardo: subs(
    sub("Colégio do Conhecimento", "Sabe de tudo um pouco, e vai te contar.", [
      ["Palavras Cortantes (Cutting Words)", "reação", "Gasta uma inspiração para reduzir o ataque, o dano ou o teste de uma criatura que você vê.", "1d6"],
      ["Proficiência Extra (Additional Magical Secrets)", "passiva", "Aprende duas magias de qualquer classe."],
      ["Perícia Sem Igual (Peerless Skill)", "passiva", "Gasta uma inspiração para somar ao próprio teste de perícia."],
      ["Mestre de Todos os Ofícios", "passiva", "Metade do bônus de treino em qualquer teste, e dobro nas perícias com proficiência."],
    ]),
    sub("Colégio da Bravura", "Canta nos campos de batalha, e luta ao lado dos aliados.", [
      ["Inspiração em Combate (Combat Inspiration)", "passiva", "Dado de inspiração soma ao dano de aliado ou à CA dele contra um ataque."],
      ["Ataque Extra", "passiva", "Ataca duas vezes quando usa a ação de atacar."],
      ["Magia de Batalha (Battle Magic)", "passiva", "Depois de conjurar, faz um ataque com arma como ação bônus."],
      ["Armadura Média e Escudos", "passiva", "Usa armadura média, escudos e armas marciais. [ca+1]"],
    ]),
    sub("Colégio do Glamour", "A beleza das cortes feéricas, usada como arma.", [
      ["Manto de Inspiração (Mantle of Inspiration)", "ação bônus", "Gasta uma inspiração: aliados próximos ganham PV temporários e se movem sem provocar.", "1d6"],
      ["Manto de Majestade (Mantle of Majesty)", "1/descanso", "Por 1 minuto, conjura Comando como ação bônus, sem mana."],
      ["Majestade Inquebrável (Unbreakable Majesty)", "1/descanso", "Ao ser atacado, o atacante precisa passar em resistência de CAR ou perde o ataque."],
      ["Presença Soberana (Enthralling Performance)", "10 min", "Cativa até 5 criaturas a 18 m por 1 hora: elas ficam fascinadas."],
    ]),
    sub("Colégio da Dança", "Cada passo é uma frase: golpes com graça e velocidade.", [
      ["Passo de Dança e Golpe Gracioso (Dazzling Footwork)", "passiva", "Sem armadura, soma CAR à CA e causa 1d6 + mod. de DES desarmado; vantagem em Atuação. [ca+1]"],
      ["Passo Inspirador (Inspiring Movement)", "reação", "Ao inimigo se aproximar, move-se e um aliado também, sem provocar."],
      ["Passo Guiado (Tandem Footwork)", "passiva", "Ao rolar iniciativa, gasta uma inspiração para um aliado receber bônus de CA e iniciativa."],
      ["Contra-Dança (Leading Evasion)", "passiva", "Evasão de DES compartilhada com aliados que estão na sua dança."],
    ]),
  ),
  druida: subs(
    sub("Círculo da Lua", "Transformação em fera, a forma de combate mais poderosa.", [
      ["Forma de Combate (Combat Wild Shape)", "ação bônus", "Assume Forma Selvagem como ação bônus e se cura gastando mana (1d8 por nível da magia)."],
      ["Ataques Primais (Primal Strike)", "passiva", "Seus ataques na Forma Selvagem contam como mágicos."],
      ["Forma Elemental (Elemental Wild Shape)", "2 usos", "Assume forma de elemental (ar, fogo, terra ou água)."],
      ["Mil Formas (Thousand Forms)", "passiva", "Conjura Alterar-se à vontade."],
    ]),
    sub("Círculo da Terra", "O druida das paisagens: magia ligada ao solo onde pisa.", [
      ["Truque Extra e Recuperação Natural (Natural Recovery)", "1/descanso", "Aprende um truque de druida e recupera mana ao descansar curto."],
      ["Passo da Terra (Land's Stride)", "passiva", "Terrenos difíceis não reduzem o deslocamento; vegetação mágica não o prende."],
      ["Proteção da Natureza (Nature's Ward)", "passiva", "Imune a veneno e doença, e não é enfeitiçado por feéricos e elementais. [res.con+2]"],
      ["Santuário da Natureza (Nature's Sanctuary)", "reação", "Feras e plantas fazem resistência de SAB para atacar você; se falham, desistem."],
    ]),
    sub("Círculo das Estrelas", "Constelações como mapa e escudo.", [
      ["Mapa Estelar e Forma Estrelada (Star Map, Starry Form)", "ação bônus", "Assume uma constelação: Arqueiro (ataque à distância +1d8), Taça (cura +1d8) ou Dragão (concentração garantida).", "1d8"],
      ["Presságio Cósmico (Cosmic Omen)", "mod. SAB/descanso", "Vê o futuro: reação para somar ou subtrair 1d6 de uma jogada próxima.", "1d6"],
      ["Constelações Cintilantes (Twinkling Constellations)", "passiva", "Pode trocar de constelação a cada turno; o Dragão também dá voo."],
      ["Plenitude Estelar (Full of Stars)", "passiva", "Na Forma Estrelada, resistência a dano contundente, cortante e perfurante."],
    ]),
    sub("Círculo dos Esporos", "A beleza do mofo e da podridão: decomposição como magia.", [
      ["Halo de Esporos (Halo of Spores)", "reação", "Quando uma criatura a 3 m age, ela sofre 1d4 de dano necrótico (resistência de CON).", "1d4"],
      ["Entidade Simbiótica (Symbiotic Entity)", "ação", "Ao gastar Forma Selvagem, ganha PV temporários e o Halo causa dano dobrado."],
      ["Infestação Fúngica (Fungal Infestation)", "passiva", "Ergue um cadáver a 3 m como zumbi de esporos por 1 hora."],
      ["Dispersão (Spreading Spores)", "ação bônus", "Cria uma nuvem de esporos que causa 1d4 de dano em todos dentro por 1 minuto.", "1d4"],
    ]),
  ),
  monge: subs(
    sub("Caminho da Mão Aberta", "A arte marcial em seu estado puro, sem truques.", [
      ["Técnica da Mão Aberta (Open Hand Technique)", "passiva", "Ao usar a Rajada de Golpes, cada acerto empurra, derruba ou impede reações do alvo."],
      ["Integridade Corporal (Wholeness of Body)", "1/descanso", "Ação: recupera PV iguais a 3 × nível do monge."],
      ["Passo Silencioso (Tranquility)", "descanso longo", "Aura de paz: criaturas hostis não conseguem atacar você sem passar em resistência."],
      ["Palma Vibrante (Quivering Palm)", "1/descanso", "Planta vibrações num alvo; quando você quiser, ele faz resistência de CON ou cai a 0 PV.", "10d10"],
    ]),
    sub("Caminho da Misericórdia", "Médico da guerra: cura com a mão aberta e fere com a mesma.", [
      ["Instrumentos da Misericórdia, Mão da Cura e Mão do Dano (Implements of Mercy)", "1 Ki", "Proficiência em Intuição, Medicina e Kit de Herbalismo; uma máscara de misericórdia. Mão da Cura: gasta 1 Ki e toca uma criatura para curá-la (dado de Artes Marciais + SAB). Mão do Dano: ao acertar desarmado, gasta 1 Ki para causar dano necrótico extra (dado de Artes Marciais + SAB).", "1d6 + @{sab_mod}"],
      ["Toque do Médico (Physician's Touch)", "passiva", "Mão da Cura também remove uma condição (cegueira, surdez, paralisia, atordoamento ou envenenamento). Mão do Dano envenena o alvo até o fim do próximo turno."],
      ["Rajada de Cura e Dano (Flurry of Healing and Harm)", "1 Ki", "Cada golpe da Rajada de Golpes pode ser trocado por Mão da Cura ou Mão do Dano sem gastar Ki extra (até mod. de SAB usos por descanso longo)."],
      ["Mão da Misericórdia Final (Hand of Ultimate Mercy)", "1/descanso longo", "Toca um corpo morto há até 24 horas: a criatura volta à vida com 4d10 + SAB PV e se cura de todas as condições.", "4d10 + @{sab_mod}"],
    ]),
    sub("Caminho da Sombra", "Silêncio e escuridão: o monge assassino.", [
      ["Artes das Sombras (Shadow Arts)", "2 Ki", "Conjura Escuridão, Passos sem Rastro, Silêncio ou Passos Fantasmas gastando Ki; vê no escuro."],
      ["Passo das Sombras (Shadow Step)", "ação bônus", "Teletransporta-se até 18 m entre áreas escuras; o próximo ataque tem vantagem."],
      ["Manto de Sombras (Cloak of Shadows)", "ação", "Fica invisível em luz fraca até atacar ou entrar em luz forte."],
      ["Oportunista (Opportunist)", "reação", "Quando alguém a 1,5 m é atingido por outra criatura, você ataca como reação."],
    ]),
    sub("Caminho dos Quatro Elementos", "O monge que domina fogo, ar, água e terra com o próprio corpo.", [
      ["Disciplinas Elementais (Elemental Disciplines)", "Ki variável", "Escolhe 2 disciplinas: Golpe das Chamas, Punho da Brisa, Tigre das Cinzas ou Nuvem de Água, cada uma com custo em Ki."],
      ["Elo Elemental (Elemental Attunement)", "ação", "Controla fogo, água, terra ou vento pequenos e cria efeitos de cena."],
      ["Mais Duas Disciplinas", "passiva", "Aprende duas disciplinas novas (Onda de Terra, Fornalha Interna, Passo do Vento Veloz, Pulso de Água)."],
      ["Forma do Elemento (Elemental Form)", "1/descanso", "Assume forma de fogo, ar, água ou terra por 10 minutos: imune ao tipo e causa o dano extra dele.", "2d6"],
    ]),
  ),
  feiticeiro: subs(
    sub("Linhagem Dracônica", "Sangue de dragão: escamas, asas e sopros.", [
      ["Ancestral Dracônico e Resiliência (Draconic Resilience)", "passiva", "Escolhe um dragão (elemento). Ganha +1 PV por nível e, sem armadura, CA 13 + DES; fala draconiano. [pv+3] [ca+1]"],
      ["Afinidade Elemental (Elemental Affinity)", "passiva", "Soma o mod. de CAR ao dano de magia do seu elemento e ganha resistência a ele."],
      ["Asas de Dragão (Dragon Wings)", "ação bônus", "Cria asas que o permitem voar com seu deslocamento."],
      ["Presença Draconiana (Draconic Presence)", "1/descanso", "Aura de 18 m: criaturas hostis ficam amedrontadas ou enfeitiçadas por 1 minuto."],
    ]),
    sub("Magia Selvagem", "Caos arcano: sorte, risco e barulho.", [
      ["Surto de Magia Selvagem e Marés do Caos (Wild Magic Surge)", "1/descanso", "Quando conjura, rola d20: com 1, ocorre um efeito aleatório (veja a tabela com o mestre). Marés do Caos dá vantagem em uma jogada."],
      ["Dobrar a Sorte (Bend Luck)", "2 mana", "Reação: soma ou subtrai 1d4 de uma jogada de outro.", "1d4"],
      ["Caos Controlado (Controlled Chaos)", "passiva", "Ao rolar na tabela de surtos, rola duas vezes e escolhe."],
      ["Barragem de Magia (Spell Bombardment)", "passiva", "Dados de dano máximos podem ser rolados mais uma vez (1/turno)."],
    ]),
    sub("Alma Divina", "A fé correu no sangue: magia de clérigo e de feiticeiro.", [
      ["Magia Divina e Favorecido pelos Deuses (Divine Magic)", "passiva", "Aprende magias de clérigo e uma de afinidade (Bem, Mal, Ordem, Caos, Neutro). Ao falhar um teste ou ataque, soma 2d4.", "2d4"],
      ["Poder Empoderado (Empowered Healing)", "1/turno", "Ao curar, gasta 1 de mana para rolar de novo os dados de cura."],
      ["Asas Angelicais (Angelic Form)", "ação bônus", "Asas de luz: voa com o deslocamento normal."],
      ["Recuperação Sobrenatural (Unearthly Recovery)", "1/descanso", "Ao ficar com menos da metade dos PV, recupera metade."],
    ]),
    sub("Mente Aberrante", "Pensamentos que não são seus: poder psiônico e estranho.", [
      ["Falar Telepático e Magias Psiônicas (Psionic Spells)", "passiva", "Telepatia de 9 m e magias extras (Braço de Hadar, Sussurros Dissonantes, Detectar Pensamentos…)."],
      ["Revelação em Carne (Revelation in Flesh)", "2 mana", "Por 10 minutos: voa, nada, vê o invisível ou atravessa frestas."],
      ["Deformação Psíquica (Warping Implosion)", "1/descanso", "Teleporta-se até 36 m e causa dano de força em todos a 9 m do ponto de partida.", "3d10"],
      ["Aberração Dominante (Psionic Resilience)", "passiva", "Imune a medo e charme e resistência a dano psíquico. [res.sab+2]"],
    ]),
  ),
  bruxo: subs(
    sub("Patrono Arquifada", "Um senhor feérico: encantos, ilusões e fuga elegante.", [
      ["Passo Feérico (Fey Presence)", "1/descanso", "Ação: cria uma aura que enfeitiça ou amedronta criaturas a 3 m."],
      ["Fuga Nebulosa (Misty Escape)", "reação 1/descanso", "Ao sofrer dano, torna-se invisível e teleporta-se 18 m."],
      ["Defesa Sedutora (Beguiling Defenses)", "passiva", "Imune a charme; quando alguém tenta, ele fica enfeitiçado por você. [res.car+2]"],
      ["Delírio Sombrio (Dark Delirium)", "1/descanso", "Ação: o alvo faz resistência de SAB ou entra num mundo ilusório por 1 minuto."],
    ]),
    sub("Patrono Ínfero", "Pacto com o inferno: fogo, sorte e uma vida emprestada.", [
      ["Bênção do Obscuro (Dark One's Blessing)", "passiva", "Ao reduzir uma criatura hostil a 0 PV, ganha PV temporários iguais ao mod. de CAR + nível.", "@{car_mod}"],
      ["Sorte do Obscuro (Dark One's Own Luck)", "1/descanso", "Soma 1d10 a um teste de habilidade ou resistência.", "1d10"],
      ["Resistência Infernal (Fiendish Resilience)", "passiva", "Escolhe um tipo de dano; resistência a ele depois de cada descanso. [res.con+1]"],
      ["Lançar no Inferno (Hurl Through Hell)", "1/descanso", "Ao atingir, o alvo viaja pelos Nove Infernos: some e volta 10 de dano psíquico por turno.", "10d10"],
    ]),
    sub("Patrono Grande Antigo", "Uma entidade além do tempo: telepatia e loucura.", [
      ["Despertar a Mente (Awakened Mind)", "passiva", "Telepatia de 9 m com qualquer criatura que entende um idioma."],
      ["Fuga Entrópica (Entropic Ward)", "reação 1/descanso", "Impõe desvantagem a um ataque contra você; se errar, o próximo ataque seu tem vantagem."],
      ["Escudo de Pensamentos (Thought Shield)", "passiva", "Ninguém lê seus pensamentos; dano psíquico que sofre volta ao atacante. [res.int+2]"],
      ["Criar Servo (Create Thrall)", "ação", "Toca um humanoide incapacitado: ele fica enfeitiçado até uma magia remover o efeito."],
    ]),
    sub("Patrono Celestial", "Um ser de luz empresta poder: cura, fogo e luz.", [
      ["Luz da Cura (Healing Light)", "d6 por nível", "Reserva de d6 que cura como ação bônus: 1d6 por dado gasto.", "1d6"],
      ["Alma Radiante (Radiant Soul)", "passiva", "Resistência a dano radiante e soma o mod. de CAR ao dano radiante/de fogo."],
      ["Resistência Celestial (Celestial Resilience)", "passiva", "Ao descansar, você e até 5 aliados ganham PV temporários. [pv+2]"],
      ["Vingança Calcinante (Searing Vengeance)", "1/descanso", "Ao cair a 0 PV, volta com metade dos PV e causa dano radiante em todos a 9 m.", "2d8"],
    ]),
  ),
};
