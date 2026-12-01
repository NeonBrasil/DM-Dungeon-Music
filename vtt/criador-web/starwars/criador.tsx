// @ts-nocheck — cópia do criador SW original (JS sem tipos), com planeta, lado na guerra, loja e kyber (marcados com ★).
/* =========================================================================
   CRIADOR DE PERSONAGEM — STAR WARS 5e / GUERRAS CLÔNICAS
   PARTE 1 de 2 — CORRIGIDA
   -------------------------------------------------------------------------
   Este arquivo vai do início até o fim de StepIdentidade.
   A Parte 2 (StepOrigem em diante) deve ser colada logo abaixo.

   O QUE MUDOU NESTA VERSÃO
   1.  IMPORTAR FICHA: bloco de dados no fim do TXT + import por colar/arquivo.
   2.  Atributos salvos são sempre os BASE (bônus de espécie nunca acumula).
   3.  LOYALTY_FACTIONS e DROID_BG_QUESTIONS agora existem de verdade.
   4.  Alinhamento separado em base (questionário+vocação) e delta (campanha).
       Promover de Padawan a Cavaleiro não apaga mais o progresso moral.
   5.  Vocação sem questionário respondido já aplica seu alinhamento inicial.
   6.  HP escala com o nível. Nível é derivado do XP.
   7.  Perícia treinada + aptidão de vocação SOMAM, com regra explicada na ficha.
   8.  Tática virou perícia de verdade. furtividade→Sigilo e tec→Tecnologia
       agora apontam para a mesma perícia em vez de viver em dois sistemas.
   9.  Número de perícias treinadas varia por vocação (Erudito ganha 4 de fato).
   10. Orçamento de atributos igual: +4 em toda espécie, +3 em todo chassi.
   11. O campo "forca" das espécies funciona (bloqueia clone, avisa em raras).
   12. Chassis de droid ganharam velocidade e tamanho próprios.
   13. Questionário do lado sombrio rebalanceado (pior caso ≈ −105, não −178).
   ========================================================================= */

import React, { useState, useMemo, useEffect, useRef } from 'react';

// =========================================================================
// ESPÉCIES — orçamento padronizado: +4 pontos de atributo para todas.
// campo "forca": "nao" bloqueia vocações sensitivas, "raro" mostra aviso,
// "comum" é livre. (Wookiee é "raro" e não "nao": Gungi, Padawan em Kashyyyk.)
// =========================================================================

const SPECIES = {
  humano: { nome: "Humano", desc: "Versátil e adaptável. A espécie mais comum da galáxia.", bonus: {}, bonusEscolha: { qtd: 4, valor: 1 }, traits: ["Versatilidade: +1 em quatro atributos à sua escolha", "Idiomas extras"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  clone: { nome: "Humano Clone", desc: "Soldado da República, clonado a partir de Jango Fett em Kamino.", bonus: { for: 1, con: 2, des: 1 }, traits: ["Treinamento de Combate inato", "Resistência genética", "Lealdade Republicana", "Ordem 66 (latente — chip inibidor)"], forca: "nao", velocidade: 9, tamanho: "Médio" },
  twilek: { nome: "Twi'lek", desc: "Humanoides de Ryloth com lekku expressivos.", bonus: { car: 2, des: 2 }, traits: ["Lekku: comunicação silenciosa", "Charme natural", "Resistência ao calor"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  togruta: { nome: "Togruta", desc: "Espécie de Shili com montrais sensoriais. Caçadores coletivos.", bonus: { sab: 2, des: 1, con: 1 }, traits: ["Ecolocalização passiva", "Mentalidade de matilha", "Visão aguçada"], forca: "comum", velocidade: 9, tamanho: "Médio" },
  wookiee: { nome: "Wookiee", desc: "Gigantes peludos de Kashyyyk. Lealdade lendária, fúria temível.", bonus: { for: 3, con: 1 }, traits: ["Garras retráteis", "Rugido intimidador", "Vida-débito (life-debt)", "Não fala Básico (entende)"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  zabrak: { nome: "Zabrak", desc: "Humanoides com chifres craniais. Disciplinados e orgulhosos.", bonus: { con: 2, sab: 1, for: 1 }, traits: ["Resistência mental", "Tolerância à dor (2 corações)", "Determinação"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  mirialan: { nome: "Mirialan", desc: "Espiritualistas tatuados. Muitos servem como Jedi.", bonus: { sab: 2, int: 1, des: 1 }, traits: ["Tatuagens de mérito", "Meditação profunda", "Afinidade com a Força"], forca: "comum", velocidade: 9, tamanho: "Médio" },
  monCalamari: { nome: "Mon Calamari", desc: "Anfíbios pensadores de Mon Cala. Engenheiros e estrategistas.", bonus: { int: 2, sab: 1, con: 1 }, traits: ["Respiração aquática", "Visão sub-aquática", "Mente analítica"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  rodian: { nome: "Rodian", desc: "Caçadores verdes de Rodia. Cultura focada em caça.", bonus: { des: 2, con: 1, sab: 1 }, traits: ["Visão multiespectral", "Faro apurado", "Resistência a venenos"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  trandoshan: { nome: "Trandoshan", desc: "Reptilianos caçadores. Adoram Scorekeeper e vivem para caçar.", bonus: { for: 2, con: 2 }, traits: ["Regeneração de membros", "Garras", "Visão infravermelha", "Honra do caçador"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  kelDor: { nome: "Kel Dor", desc: "Filósofos mascarados de Dorin. Espécie de Plo Koon.", bonus: { sab: 2, int: 1, car: 1 }, traits: ["Necessita máscara em atmosfera padrão", "Visão térmica", "Forte conexão com Força"], forca: "comum", velocidade: 9, tamanho: "Médio" },
  nautolan: { nome: "Nautolan", desc: "Anfíbios com tentáculos cefálicos sensíveis. Espécie de Kit Fisto.", bonus: { des: 2, car: 1, sab: 1 }, traits: ["Tentáculos sensoriais", "Anfíbio", "Detecção de feromônios"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  cathar: { nome: "Cathar", desc: "Felinos guerreiros. Tribais e ferozes.", bonus: { for: 2, des: 1, con: 1 }, traits: ["Garras retráteis", "Reflexos felinos", "Faro caçador"], forca: "raro", velocidade: 11, tamanho: "Médio" },
  chiss: { nome: "Chiss", desc: "Humanoides azuis de Csilla. Estrategistas frios e calculistas.", bonus: { int: 2, car: 1, sab: 1 }, traits: ["Mente militar tática", "Visão infravermelha", "Disciplina gelada"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  gungan: { nome: "Gungan", desc: "Anfíbios de Naboo. Subestimados, mas valentes.", bonus: { des: 1, con: 1, car: 1, for: 1 }, traits: ["Anfíbio", "Língua extensível", "Cultura guerreira esquecida"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  bothan: { nome: "Bothan", desc: "Peludos espiões. Sua rede de informação é mortal.", bonus: { int: 2, des: 1, car: 1 }, traits: ["Rede de espionagem", "Pelos eriçam (avisos)", "Político nato"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  sullustano: { nome: "Sullustano", desc: "Pilotos cavernícolas de Sullust. Memória geográfica perfeita.", bonus: { des: 2, int: 1, sab: 1 }, traits: ["Memória direcional perfeita", "Visão noturna", "Reflexos de piloto"], forca: "raro", velocidade: 9, tamanho: "Pequeno" },
  devaronian: { nome: "Devaroniano", desc: "Diabos vermelhos com chifres. Viajantes inquietos.", bonus: { car: 2, con: 1, for: 1 }, traits: ["Resistência a doenças", "Pés migratórios", "Charme demoníaco"], forca: "raro", velocidade: 9, tamanho: "Médio" },
  pantorano: { nome: "Pantorano", desc: "Humanoides azuis de Pantora, lua de Orto Plutonia.", bonus: { car: 2, int: 1, con: 1 }, traits: ["Resistência ao frio", "Diplomatas natos"], forca: "raro", velocidade: 9, tamanho: "Médio" }
};

// =========================================================================
// CHASSIS DE DROID — orçamento padronizado: +3 líquido e 2 modificações.
// Os chassis diferem no FORMATO dos bônus, não na potência total.
// A fragilidade do B1 vive nos traits e na vocação, não numa conta pior.
// =========================================================================

const DROID_CHASSIS = {
  protocolo: { nome: "Droid de Protocolo (3PO-series)", desc: "Tradutor e etiquetista. Frágil mas eloquente.", bonus: { int: 3, car: 2, for: -1, con: -1 }, traits: ["Fluente em +6 milhões de formas de comunicação", "Frágil", "Não combate naturalmente"], modificacoesIniciais: 2, velocidade: 7, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/2/25/ProtocolDroids-SWBC6.png/revision/latest?cb=20241013035015" },
  astromech: { nome: "Droid Astromech (R-series)", desc: "Mecânico estelar. Repara naves e hackeia sistemas.", bonus: { int: 3, des: 2, for: -1, car: -1 }, traits: ["Repara naves em voo", "Interface com computadores", "Holoprojetor", "Não fala Básico (apenas binário)"], modificacoesIniciais: 2, velocidade: 6, tamanho: "Pequeno", urlImagem: "https://static.wikia.nocookie.net/starwars/images/4/43/AstroDroids-PoeDameron20.png/revision/latest?cb=20190106072251" },
  b1: { nome: "Droid de Combate B1", desc: "Soldado de linha da CSI. Numerosos, descartáveis.", bonus: { des: 2, con: 1, int: 1, car: -1 }, traits: ["Linkado a rede central", "Blaster integrado E-5", "Frágil individualmente", "Desliga se a nave de controle cair"], modificacoesIniciais: 2, velocidade: 9, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/c/cd/Battle_Droid.png/revision/latest?cb=20160910192832" },
  b2: { nome: "Super Droid de Combate B2", desc: "Versão pesada e blindada do B1.", bonus: { for: 3, con: 3, des: -1, int: -1, car: -1 }, traits: ["Blindagem pesada", "Blaster duplo integrado", "Lento mas resistente"], modificacoesIniciais: 2, velocidade: 7, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/7/7b/SuperBattleDroidDetail-SWE.png/revision/latest?cb=20241201185102" },
  bx: { nome: "Comando Droid BX", desc: "Comando de elite da CSI. Ágil, furtivo e capaz de imitar vozes. Os melhores droides de infiltração.", bonus: { des: 3, int: 2, con: 1, for: -2, car: -1 }, traits: ["Imita vozes orgânicas", "Vibrolâmina integrada", "Treinado em combate corpo a corpo", "Operações furtivas"], modificacoesIniciais: 2, velocidade: 11, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/2/27/CommandoDroid-TCWCEJtB.png/revision/latest?cb=20230705020437" },
  droideka: { nome: "Droideka (Destroyer)", desc: "Aranha de combate dobrável com escudo defletor. O terror dos Jedi — bloqueia sabres com escudo e ataca com canhão duplo.", bonus: { con: 4, for: 2, des: 1, int: -2, car: -2 }, traits: ["Escudo defletor pessoal (anti-sabre e anti-blaster)", "Forma rolante (alta velocidade)", "Canhões duplos integrados", "Não pode usar armas externas"], modificacoesIniciais: 2, velocidade: 9, velocidadeRolando: 18, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/ptstarwars/images/9/9d/Droideka-SWE.png/revision/latest?cb=20170926000126" },
  ig100: { nome: "MagnaGuard IG-100", desc: "Elite guarda-costas do General Grievous.", bonus: { des: 3, for: 2, con: 2, int: -2, car: -2 }, traits: ["Bastão eletro de combate", "Treinado contra Jedi", "Resistente à Força", "Continua lutando sem a cabeça"], modificacoesIniciais: 2, velocidade: 11, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/e/eb/MagnaGuard-SWCTP.png/revision/latest?cb=20240922000146" },
  ig: { nome: "Droid Assassino IG-series", desc: "Caçador de recompensas mecânico. Letal e calculista.", bonus: { des: 3, int: 2, for: 1, sab: -1, car: -2 }, traits: ["Múltiplos braços armados", "Análise tática em tempo real", "Aterrorizante"], modificacoesIniciais: 2, velocidade: 9, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/4/48/IG-11_Sideshow.png/revision/latest?cb=20200103031615" },
  medico: { nome: "Droid Médico (2-1B / FX)", desc: "Especialista em cirurgia e biomedicina.", bonus: { int: 3, sab: 2, for: -1, des: -1 }, traits: ["Cirurgião expert", "Banco de dados médico galáctico", "Pacífico por programação"], modificacoesIniciais: 2, velocidade: 7, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/0/05/2-1B-NEGTD.png/revision/latest?cb=20251217235316" },
  sonda: { nome: "Droid Sonda (Viper)", desc: "Espião voador, transmite a longas distâncias.", bonus: { des: 2, int: 2, con: -1 }, traits: ["Voo (repulsor)", "Sensores de longo alcance", "Auto-destruição"], modificacoesIniciais: 2, velocidade: 9, velocidadeVoo: 9, tamanho: "Pequeno", urlImagem: "https://static.wikia.nocookie.net/starwars/images/d/de/ViperProbeDroid-R2D2aF.png/revision/latest?cb=20221225222504" },
  tatico: { nome: "Droid Tático (T-series)", desc: "Comandante de campo da CSI. Estrategista frio.", bonus: { int: 4, car: 2, for: -1, des: -1, con: -1 }, traits: ["Análise tática superior", "Comando de unidades", "Arrogância"], modificacoesIniciais: 2, velocidade: 9, tamanho: "Médio", urlImagem: "https://static.wikia.nocookie.net/starwars/images/2/2e/TacticalDroid-TCW.png/revision/latest?cb=20230709155925" }
};

const DROID_MODS = [
  { id: "blaster", nome: "Blaster Integrado", desc: "+1 em ataques com blaster" },
  { id: "escudo", nome: "Escudo Defletor Pessoal", desc: "+2 AC contra blaster" },
  { id: "voo", nome: "Repulsor de Voo", desc: "Velocidade de voo 9m" },
  { id: "sensores", nome: "Sensores Avançados", desc: "+2 Percepção, visão noturna" },
  { id: "vocoder", nome: "Vocoder Básico", desc: "Pode falar Galáctico Básico" },
  { id: "blindagem", nome: "Blindagem Reforçada", desc: "+2 AC, -1 Destreza" },
  { id: "slicer", nome: "Kit Slicer Integrado", desc: "+3 em Tecnologia/Hacking" },
  { id: "medkit", nome: "Sistema Médico Integrado", desc: "Cura 1d8 HP (3x/dia)" },
  { id: "autodest", nome: "Auto-Destruição", desc: "Explode causando 6d6 em 3m" },
  { id: "translator", nome: "Tradutor Universal", desc: "Entende qualquer língua orgânica" },
  { id: "holoproj", nome: "Holoprojetor", desc: "Exibe holomensagens e mapas" },
  { id: "memwipe", nome: "Resistente a Memory Wipes", desc: "Personalidade estável" }
];

// =========================================================================
// ATRIBUTOS E PERÍCIAS
// "tatica" virou perícia de verdade — antes era só uma proficiência solta.
// =========================================================================

const ATTRIBUTES = [
  { id: "for", nome: "Força", abbr: "FOR" },
  { id: "des", nome: "Destreza", abbr: "DES" },
  { id: "con", nome: "Constituição", abbr: "CON" },
  { id: "int", nome: "Inteligência", abbr: "INT" },
  { id: "sab", nome: "Sabedoria", abbr: "SAB" },
  { id: "car", nome: "Carisma", abbr: "CAR" }
];

const SKILLS = [
  { id: "acrobacia", nome: "Acrobacia", attr: "des" },
  { id: "atletismo", nome: "Atletismo", attr: "for" },
  { id: "historia", nome: "História", attr: "int" },
  { id: "intimidacao", nome: "Intimidação", attr: "car" },
  { id: "intuicao", nome: "Intuição", attr: "sab" },
  { id: "investigacao", nome: "Investigação", attr: "int" },
  { id: "lockpicking", nome: "Arrombamento", attr: "des" },
  { id: "mecanica", nome: "Mecânica", attr: "int" },
  { id: "medicina", nome: "Medicina", attr: "sab" },
  { id: "natureza", nome: "Natureza", attr: "int" },
  { id: "percepcao", nome: "Percepção", attr: "sab" },
  { id: "persuasao", nome: "Persuasão", attr: "car" },
  { id: "pilotagem", nome: "Pilotagem", attr: "des" },
  { id: "sigilo", nome: "Sigilo", attr: "des" },
  { id: "sobrevivencia", nome: "Sobrevivência", attr: "sab" },
  { id: "tatica", nome: "Tática", attr: "int" },
  { id: "tecnologia", nome: "Tecnologia", attr: "int" },
  { id: "trapaca", nome: "Trapaça", attr: "car" }
];

// =========================================================================
// APTIDÕES DE VOCAÇÃO
// Cada chave usada em VOCATIONS.proficiencias é declarada aqui.
// tipo "combate"/"forca": rolagem própria, usa o atributo indicado.
// tipo "pericia": aponta para uma perícia da lista SKILLS e SOMA com ela.
// =========================================================================

const PROFICIENCY_DEFS = {
  sabre:       { nome: "Sabre de Luz",  tipo: "combate", attr: "des" },
  blaster:     { nome: "Blaster",       tipo: "combate", attr: "des" },
  corpo:       { nome: "Corpo a Corpo", tipo: "combate", attr: "for" },
  forca:       { nome: "Uso da Força",  tipo: "forca",   attr: "sab" },
  furtividade: { nome: "Furtividade",   tipo: "pericia", skill: "sigilo" },
  tec:         { nome: "Tecnologia",    tipo: "pericia", skill: "tecnologia" },
  tatica:      { nome: "Tática",        tipo: "pericia", skill: "tatica" },
  persuasao:   { nome: "Persuasão",     tipo: "pericia", skill: "persuasao" },
  pilotagem:   { nome: "Pilotagem",     tipo: "pericia", skill: "pilotagem" },
  medicina:    { nome: "Medicina",      tipo: "pericia", skill: "medicina" },
  intimidacao: { nome: "Intimidação",   tipo: "pericia", skill: "intimidacao" },
  intuicao:    { nome: "Intuição",      tipo: "pericia", skill: "intuicao" }
};

// =========================================================================
// VOCAÇÕES
// numPericias: quantas perícias treinadas a vocação concede.
// Erudito/Batedor/Senador/Mestres têm mais — a vantagem agora é real.
// =========================================================================

const VOCATIONS = {
  // ===== OFICIAIS SWe5 =====
  berserker: { nome: "Berserker", grupo: "oficial", desc: "Guerreiro furioso que canaliza emoção bruta em poder.", dadoVida: 12, hpInicial: 12, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 1, blaster: 1, corpo: 3, furtividade: -2 },
    bonusSkills: ["Atletismo", "Intimidação", "Sobrevivência"],
    equipInicial: ["Arma corpo a corpo pesada", "Armadura leve"],
    apenasOrganico: true,
    vantagens: ["+3 corpo a corpo: domina combate físico", "HP altíssimo (d12)", "Imune a medo durante fúria"],
    desvantagens: ["−2 furtividade: rugido revela posição", "Fúria nubla julgamento: −1 Sabedoria em combate", "Não pode usar armadura pesada (precisa se mover)", "Tende a alinhamento sombrio se usar fúria descontrolada"]
  },
  consular: { nome: "Consular", grupo: "oficial", desc: "Diplomata da Força. Mestre da palavra e da mente.", dadoVida: 6, hpInicial: 6, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 1, blaster: -1, corpo: -1, forca: 3, persuasao: 3 },
    bonusSkills: ["Persuasão", "Intuição", "História"],
    equipInicial: ["Sabre de luz", "Vestes de Consular", "Comlink"],
    vantagens: ["+3 Força: melhor usuário de poderes Jedi", "+3 persuasão: vence conflitos sem violência", "Acesso a poderes raros (Cura, Truque Mental)"],
    desvantagens: ["HP baixo (d6): morre rápido em combate", "−1 corpo a corpo, −1 blaster: péssimo em luta direta", "Sabre fraco (+1): tem o sabre mas não sabe usar bem", "Diplomatas são alvos políticos: tem inimigos prévios"]
  },
  engineer: { nome: "Engenheiro", grupo: "oficial", desc: "Construtor de gadgets, slicer e técnico mestre.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -2, blaster: 2, corpo: -1, tec: 3 },
    bonusSkills: ["Tecnologia", "Mecânica", "Investigação"],
    equipInicial: ["Kit de slicer", "Blaster leve", "Multi-ferramenta"],
    vantagens: ["+3 tecnologia: hackeia qualquer sistema", "Repara armas/veículos no campo", "Pode improvisar bombas e drones"],
    desvantagens: ["−2 sabre, −1 corpo a corpo: fraco em combate físico", "Depende de equipamento: sem kit, perde toda vantagem", "HP médio (d8)", "Não pode ser sensitivo à Força (treinamento tardio bloqueia)"]
  },
  fighter: { nome: "Lutador", grupo: "oficial", desc: "Especialista marcial de elite, blaster e armas múltiplas.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 1, blaster: 3, corpo: 2, furtividade: -1, tec: -1 },
    bonusSkills: ["Atletismo", "Percepção", "Intimidação"],
    equipInicial: ["Rifle blaster", "Vibrolâmina", "Armadura média"],
    apenasOrganico: true,
    vantagens: ["+3 blaster, +2 corpo a corpo: combate completo", "HP sólido (d10)", "Versatilidade com qualquer arma"],
    desvantagens: ["−1 furtividade e tecnologia: barulhento e analógico", "Sem perícias sociais: ruim em negociar", "Sem Força", "Especialização em violência: NPCs reagem com medo"]
  },
  guardian: { nome: "Guardião", grupo: "oficial", desc: "Protetor que combina sabre e Força para defender outros.", dadoVida: 12, hpInicial: 12, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 3, blaster: -2, corpo: 2, forca: 2, furtividade: -1 },
    bonusSkills: ["Atletismo", "Intuição", "Percepção"],
    equipInicial: ["Sabre de luz", "Vestes de Guardião", "Armadura leve"],
    vantagens: ["+3 sabre, +2 Força: combate Jedi de elite", "HP máximo (d12)", "Pode bloquear blasters com sabre"],
    desvantagens: ["−2 blaster: rejeita armas de fogo por filosofia", "−1 furtividade: sabre aceso e armadura denunciam", "Código Jedi obriga proteger civis (perde XP se abandonar inocentes)", "Movimento limitado: armadura reduz acrobacia"]
  },
  monk: { nome: "Monge", grupo: "oficial", desc: "Místico marcial. Corpo é arma, mente é templo.", dadoVida: 8, hpInicial: 8, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 0, blaster: -2, corpo: 3, forca: 2, furtividade: 1 },
    bonusSkills: ["Acrobacia", "Atletismo", "Intuição"],
    equipInicial: ["Bastão marcial", "Vestes simples"],
    apenasOrganico: true,
    vantagens: ["+3 corpo a corpo desarmado", "Resistente a Truque Mental e venenos", "Não precisa de armas"],
    desvantagens: ["−2 blaster, 0 sabre: combate à distância terrível", "Sem armadura permitida (filosofia)", "Voto de pobreza: não pode acumular riqueza ou equipamento luxuoso", "HP médio (d8)"]
  },
  operative: { nome: "Operativo", grupo: "oficial", desc: "Espião e assassino. Furtividade e armas de precisão.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 2, corpo: 1, furtividade: 3, tec: 1 },
    bonusSkills: ["Sigilo", "Trapaça", "Arrombamento"],
    equipInicial: ["Blaster com silenciador", "Kit de invasão", "Vibrolâmina"],
    apenasOrganico: true,
    vantagens: ["+3 furtividade: melhor em sigilo", "Ataque furtivo: dano dobrado se desprotegido", "Aliado natural de espiões e contrabandistas"],
    desvantagens: ["Combate direto fraco (−1 sabre, +2 só blaster)", "HP médio (d8): morre se descoberto", "Não funciona em grupo grande/barulhento", "Reputação suspeita: NPCs honestos desconfiam"]
  },
  scholar: { nome: "Erudito", grupo: "oficial", desc: "Mestre do conhecimento e da pesquisa.", dadoVida: 6, hpInicial: 6, forcaUser: false, numPericias: 4,
    proficiencias: { sabre: -2, blaster: 0, corpo: -2, tec: 2 },
    bonusSkills: ["História", "Investigação", "Natureza", "Medicina"],
    equipInicial: ["Datapad", "Livros antigos", "Blaster leve"],
    vantagens: ["4 perícias treinadas (a maioria das vocações tem 3)", "+2 tecnologia, banco de dados galáctico", "Identifica artefatos e idiomas raros"],
    desvantagens: ["−2 sabre, −2 corpo a corpo: péssimo em combate", "HP mínimo (d6): frágil", "Depende de pesquisa: ineficaz sem tempo de preparação", "Sem treinamento marcial nenhum"]
  },
  scout: { nome: "Batedor", grupo: "oficial", desc: "Sobrevivencialista, rastreador e mestre dos ermos.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 4,
    proficiencias: { sabre: -1, blaster: 2, corpo: 1, furtividade: 2 },
    bonusSkills: ["Sobrevivência", "Natureza", "Percepção", "Pilotagem"],
    equipInicial: ["Rifle de longo alcance", "Kit de sobrevivência", "Speeder"],
    apenasOrganico: true,
    vantagens: ["4 perícias treinadas", "+2 furtividade e blaster (precisão à distância)", "Atravessa terrenos hostis sem penalidade"],
    desvantagens: ["Combate corpo a corpo medíocre (+1)", "Sem perícias sociais: prefere natureza a pessoas", "Sem Força", "Ineficaz em ambientes urbanos densos"]
  },
  sentinel: { nome: "Sentinela", grupo: "oficial", desc: "Equilibra Força, combate e furtividade. Caçador de Sith.", dadoVida: 8, hpInicial: 8, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 2, blaster: 0, corpo: 1, furtividade: 2, forca: 2 },
    bonusSkills: ["Investigação", "Sigilo", "Intuição"],
    equipInicial: ["Sabre de luz", "Roupas de viagem", "Kit de slicer"],
    vantagens: ["Versatilidade Jedi: Força + furtividade", "Pode hackear E lutar com sabre", "Detecta usuários da Força próximos"],
    desvantagens: ["Generalista: não é mestre em nada", "HP médio (d8)", "Conflito interno: Conselho desconfia de sentinelas (operam sozinhos)", "Sem bônus social, ruim em diplomacia"]
  },

  // ===== TEMÁTICAS CLONE WARS =====
  padawan: { nome: "Padawan", grupo: "cloneWars", desc: "Aprendiz Jedi sob tutela. Bom com sabre, péssimo com blaster (rejeita por filosofia). Versão early-game do Jedi: usa bastão de treinamento até ser promovido a Cavaleiro.", dadoVida: 8, hpInicial: 8, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 2, blaster: -2, corpo: 0, forca: 1 },
    bonusSkills: ["Acrobacia", "Intuição", "Atletismo"],
    equipInicial: ["Bastão de treinamento (escolher tipo)", "Vestes Padawan", "Trança Padawan", "Comlink Jedi"],
    alinhamentoInicial: 15, aprendiz: true, promoveTo: "cavaleiroJedi", nivelMinPromocao: 6,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["Sensitivo à Força (acesso a poderes)", "+2 sabre (com bastão)", "Pode promover a Cavaleiro Jedi"],
    desvantagens: ["Sem sabre real (bastão tem dano reduzido)", "−2 blaster: filosofia anti-armas de fogo", "HP médio (d8)", "Sob tutela: DM define limites de comportamento", "Vulnerável: Padawans são alvo prioritário em batalha"]
  },
  cavaleiroJedi: { nome: "Cavaleiro Jedi", grupo: "cloneWars", desc: "Jedi completo. General nas Guerras Clônicas, mestre do sabre e da Força. Promove a Mestre Jedi no nível 12.", dadoVida: 10, hpInicial: 10, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 3, blaster: -1, corpo: 2, forca: 3, persuasao: 1 },
    bonusSkills: ["Intuição", "Atletismo", "Persuasão"],
    equipInicial: ["Sabre de luz", "Vestes Jedi", "Comlink Jedi"],
    alinhamentoInicial: 25, promoveTo: "mestreJedi", nivelMinPromocao: 12,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["+3 sabre, +3 Força: mestre Jedi completo", "General nas Guerras Clônicas (autoridade militar)", "Bloqueia blasters com sabre", "Pode promover a Mestre Jedi"],
    desvantagens: ["−1 blaster: rejeita armas de fogo", "Código Jedi: não pode matar rendidos, mentir, agir por emoção", "Alvo prioritário Sith e Ordem 66 latente", "Sem vida pessoal/amorosa (regra Jedi)"]
  },
  mestreJedi: { nome: "Mestre Jedi", grupo: "cloneWars", desc: "Membro do Alto Conselho Jedi em potencial. Treinou ao menos um Padawan até Cavaleiro. Mestre absoluto da Força e do sabre.", dadoVida: 10, hpInicial: 10, forcaUser: true, numPericias: 4,
    proficiencias: { sabre: 4, blaster: -1, corpo: 2, forca: 5, persuasao: 2, intuicao: 2 },
    bonusSkills: ["Intuição", "Persuasão", "História", "Medicina"],
    equipInicial: ["Sabre de luz mestre", "Vestes de Mestre", "Comlink Jedi", "Direito de votar no Conselho"],
    alinhamentoInicial: 40,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["+4 sabre, +5 Força: topo da progressão Jedi", "4 perícias treinadas", "Voto no Conselho Jedi", "Pode ter Padawan próprio"],
    desvantagens: ["Responsabilidades políticas: vai a missões diplomáticas mesmo querendo lutar", "Maior alvo dos Sith e da Ordem 66", "Código Jedi se aplica ainda mais rigidamente", "−1 blaster"]
  },
  cloneTrooper: { nome: "Soldado Clone", grupo: "cloneWars", desc: "Soldado da Grande Armada da República. Excelente com blaster, sem Força.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -2, blaster: 3, corpo: 1, tatica: 2 },
    bonusSkills: ["Atletismo", "Percepção", "Pilotagem"],
    equipInicial: ["Blaster DC-15A ou DC-15S", "Armadura Phase I/II", "Granadas térmicas (2)", "Comlink militar"],
    apenasRaca: ["clone"], apenasOrganico: true,
    vantagens: ["+3 blaster: elite militar treinada", "Tática de grupo: bônus quando perto de outros clones", "Armadura padrão (proteção média grátis)", "Identidade Republicana: respeito de NPCs aliados"],
    desvantagens: ["−2 sabre: sem treinamento Jedi", "Sem Força", "Chip inibidor Ordem 66 (DM pode acionar)", "Sem vida pessoal: existência militar até o fim", "Vida útil clone: envelhece em metade da velocidade humana"]
  },
  arcTrooper: { nome: "ARC Trooper", grupo: "cloneWars", desc: "Clone de elite com treinamento individual. Pensamento independente, letal.", dadoVida: 12, hpInicial: 12, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 4, corpo: 2, furtividade: 2, tatica: 3 },
    bonusSkills: ["Sigilo", "Atletismo", "Intimidação"],
    equipInicial: ["Blasters duplos DC-17", "Armadura ARC personalizada", "Kit demolição", "Cabo grappling"],
    apenasRaca: ["clone"], apenasOrganico: true,
    vantagens: ["+4 blaster: MELHOR atirador do jogo", "HP máximo (d12)", "Treinamento individualizado: pode operar sozinho", "Armadura personalizada"],
    desvantagens: ["−1 sabre, sem Força", "Caro: ARCs são raros, atrai atenção de inimigos", "Chip inibidor Ordem 66", "Independência irrita Conselho Jedi (relações tensas)", "Sem perícias sociais civis"]
  },
  comandanteClone: { nome: "Comandante Clone", grupo: "cloneWars", desc: "Líder de batalhão. Tático veterano e estrategista de campo.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 3, corpo: 1, tatica: 4, persuasao: 2 },
    bonusSkills: ["Persuasão", "Intuição", "História"],
    equipInicial: ["Blasters duplos", "Armadura customizada com kama", "Datapad tático", "Pintura de batalhão"],
    apenasRaca: ["clone"], apenasOrganico: true,
    vantagens: ["+4 tática (único): comanda batalhões inteiros", "+3 blaster", "Pode dar ordens a clones NPCs (vantagem narrativa)"],
    desvantagens: ["Responsabilidade pesa: perde clones sob seu comando = trauma", "Alvo prioritário (matar comandante = desorganiza tropa)", "Chip Ordem 66", "Não pode abandonar comando livremente"]
  },
  cacadorRecompensas: { nome: "Caçador de Recompensas", grupo: "cloneWars", desc: "Mercenário independente. Arsenal versátil, lealdade ao crédito.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 0, blaster: 3, corpo: 1, furtividade: 2, tec: 1 },
    bonusSkills: ["Sigilo", "Investigação", "Intimidação"],
    equipInicial: ["Rifle blaster + pistola backup", "Armadura média", "Jetpack ou whipcord", "Rastreador"],
    vantagens: ["Versatilidade: +3 blaster, +2 furtividade", "Independente: sem fidelidade obrigatória", "Arsenal customizável"],
    desvantagens: ["Sem aliados confiáveis (todos são clientes ou alvos)", "República e CSI te caçam se trair contrato", "Reputação manchada: NPCs honestos hostis", "Sem benefícios sociais (sem cidadania reconhecida)"]
  },
  senador: { nome: "Senador/Diplomata", grupo: "cloneWars", desc: "Político da República. Influência política e rede de contatos.", dadoVida: 6, hpInicial: 6, forcaUser: false, numPericias: 4,
    proficiencias: { sabre: -2, blaster: -1, corpo: -2, persuasao: 4 },
    bonusSkills: ["Persuasão", "Trapaça", "História", "Intuição"],
    equipInicial: ["Vestimenta formal", "Holoprojetor", "Datapad criptografado", "Guarda-costas (NPC)"],
    apenasOrganico: true,
    vantagens: ["+4 persuasão: melhor diplomata do jogo", "Rede política galáctica (favores)", "Imunidade diplomática em muitos planetas", "Acesso a informações classificadas"],
    desvantagens: ["HP mínimo (d6) e −2 corpo a corpo: morre rápido", "−2 sabre, −1 blaster: dependente do guarda-costas", "Inimigos políticos: pelo menos 2 facções querem te ver morto", "Não pode mentir/trair sem perder cargo (reputação)"]
  },
  contrabandista: { nome: "Contrabandista", grupo: "cloneWars", desc: "Piloto de margem. Carga ilegal, escapadas impossíveis.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 2, corpo: 0, furtividade: 2, pilotagem: 3 },
    bonusSkills: ["Pilotagem", "Trapaça", "Persuasão"],
    equipInicial: ["Blaster modificado", "Cargueiro YT (compartilhado)", "Crédito-chip falso"],
    apenasOrganico: true,
    vantagens: ["+3 pilotagem: o melhor piloto comercial", "+2 furtividade e blaster", "Cargueiro próprio (mobilidade)", "Contatos no submundo"],
    desvantagens: ["Dívidas com Hutts/sindicatos (encontros aleatórios)", "Procurado em vários sistemas", "Cargueiro pode ser confiscado", "Confiança não é o forte: aliados desconfiam"]
  },
  pilotoRepublica: { nome: "Piloto da República", grupo: "cloneWars", desc: "Ás dos caças estelares. ARC-170, Y-Wing, V-19.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -2, blaster: 1, corpo: -1, pilotagem: 4, tec: 1 },
    bonusSkills: ["Pilotagem", "Mecânica", "Percepção"],
    equipInicial: ["Capacete de voo", "Traje pressurizado", "Blaster leve", "Caça atribuído"],
    apenasOrganico: true,
    vantagens: ["+4 pilotagem (caças estelares)", "Caça atribuído", "Treinamento G-force avançado"],
    desvantagens: ["Em terra é fraco: −2 sabre, −1 corpo a corpo, +1 blaster apenas", "HP médio (d8)", "Trauma de combate aéreo (pesadelos)", "Dependente do caça: a pé, perde toda vantagem"]
  },
  acolitoSith: { nome: "Acólito Sith", grupo: "cloneWars", desc: "Usuário do lado sombrio. Aprendiz secreto de um Lorde Sith — ainda não conquistou seu próprio cristal sangrado. Promove a Lorde Sith no nível 6.", dadoVida: 8, hpInicial: 8, forcaUser: true, numPericias: 3,
    proficiencias: { sabre: 2, blaster: -1, corpo: 1, furtividade: 2, forca: 3, intimidacao: 2 },
    bonusSkills: ["Intimidação", "Trapaça", "Sigilo"],
    equipInicial: ["Bastão de treinamento Sith (escolher tipo)", "Vestes Sith", "Identidade falsa"],
    alinhamentoInicial: -40, aprendiz: true, promoveTo: "lordeSith", nivelMinPromocao: 6,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["+3 Força (mais forte que Padawan)", "Acesso a poderes sombrios (Raio, Estrangulamento)", "Sigilo e intimidação naturais", "Pode promover a Lorde Sith"],
    desvantagens: ["Sem sabre real (bastão, dano reduzido)", "Alinhamento começa em −40 (Jedi atacam você)", "Mestre Sith pode te trair/matar a qualquer momento", "Sem aliados verdadeiros: poder pela traição"]
  },
  lordeSith: { nome: "Lorde Sith", grupo: "cloneWars", desc: "Mestre do lado sombrio. Conquistou seu cristal e sangrou-o pelas próprias mãos. Promove a Mestre Sith no nível 12.", dadoVida: 10, hpInicial: 10, forcaUser: true, numPericias: 4,
    proficiencias: { sabre: 3, blaster: -1, corpo: 2, furtividade: 2, forca: 4, intimidacao: 3 },
    bonusSkills: ["Intimidação", "Trapaça", "Sigilo", "Persuasão"],
    equipInicial: ["Sabre de luz vermelho (cristal sangrado)", "Vestes Sith elaboradas", "Identidade falsa"],
    alinhamentoInicial: -70, promoveTo: "mestreSith", nivelMinPromocao: 12,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["+3 sabre, +4 Força, raios sith", "Sabre vermelho próprio", "Intimidação +3", "Pode promover a Mestre Sith"],
    desvantagens: ["Caçado pela Ordem Jedi (encontros frequentes)", "Mestre Sith ainda manda em você", "Alinhamento −70 (quase sem volta)", "Aliados tentam te matar pelo poder", "Corpo se deteriora com uso de raio"]
  },
  mestreSith: { nome: "Mestre Sith (Darth)", grupo: "cloneWars", desc: "Senhor Sith pleno. Tomou o título 'Darth'. Pela Regra de Dois, ou matou seu mestre, ou tem um aprendiz a seu serviço.", dadoVida: 10, hpInicial: 10, forcaUser: true, numPericias: 5,
    proficiencias: { sabre: 4, blaster: -1, corpo: 3, furtividade: 2, forca: 5, intimidacao: 4 },
    bonusSkills: ["Intimidação", "Trapaça", "Sigilo", "Persuasão", "História"],
    equipInicial: ["Sabre de luz vermelho mestre", "Vestes Sith de Senhor", "Rede de agentes ocultos", "Título Darth"],
    alinhamentoInicial: -90,
    apenasOrganico: true, bloqueiaEspecies: ["clone"],
    vantagens: ["+4 sabre, +5 Força: topo Sith", "Título Darth: terror galáctico", "Pode ter aprendiz", "5 perícias treinadas"],
    desvantagens: ["Alinhamento −90 (irreversível sem sacrifício último por alguém amado)", "Aprendiz constantemente conspira", "Toda a Ordem Jedi te quer morto", "Corpo destruído pela Força sombria (escolha entre potência e duração)", "Não pode confiar em ninguém"]
  },
  mandaloriano: { nome: "Mandaloriano", grupo: "cloneWars", desc: "Guerreiro com armadura de beskar. Herança ancestral, código rígido.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 0, blaster: 3, corpo: 2, furtividade: 1, pilotagem: 1 },
    bonusSkills: ["Atletismo", "Intimidação", "Sobrevivência"],
    equipInicial: ["Armadura beskar/durasteel", "Jetpack", "Blasters duplos", "Whipcord", "Capacete T-visor"],
    apenasOrganico: true,
    vantagens: ["+3 blaster, +2 corpo a corpo: completo", "Armadura beskar (resistente a sabres!)", "Jetpack: mobilidade vertical", "Cultura guerreira: vantagem em duelos"],
    desvantagens: ["Código Mandaloriano: nunca pode tirar o capacete na frente de outros", "Vendetta com Jedi (cultural)", "Armadura cara: reparos custam fortunas", "Honra rígida: não pode trair contrato uma vez aceito", "Sem Força"]
  },

  // ===== EXCLUSIVAS DE DROID =====
  droidSoldado: { nome: "Droid Soldado de Linha", grupo: "droid", desc: "Soldado padrão da CSI. Numeroso, descartável, parte de uma rede coletiva de comando.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 2,
    proficiencias: { sabre: -3, blaster: 2, corpo: 0, tatica: 1 },
    bonusSkills: ["Percepção", "Atletismo"],
    equipInicial: ["Blaster E-5 integrado", "Comunicação por rede central"],
    apenasDroid: true, apenasChassi: ["b1", "b2"],
    lealdadeInicial: "csi",
    vantagens: ["Coordenação em grupo: +1 ataque por cada aliado droid próximo", "Sem medo, sem dor", "Fácil de substituir narrativamente"],
    desvantagens: ["−3 sabre: sem chance contra Jedi 1v1", "Frágil sozinho (especialmente B1)", "Rede central pode ser hackeada (você desliga)", "Granadas EMP te derrubam instantaneamente", "Personalidade limitada"]
  },
  droidComando: { nome: "Droid Comando (BX)", grupo: "droid", desc: "Comando de elite da CSI. Programação avançada, infiltração, imitação de voz.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 0, blaster: 3, corpo: 2, furtividade: 3 },
    bonusSkills: ["Sigilo", "Trapaça", "Intimidação"],
    equipInicial: ["Vibrolâmina integrada", "Blaster comando", "Módulo de imitação vocal"],
    apenasDroid: true, apenasChassi: ["bx"],
    lealdadeInicial: "csi",
    vantagens: ["Imita qualquer voz que ouviu por 30s", "+3 furtividade e blaster", "Combate corpo a corpo competente", "Pode passar por outros droids sem suspeita"],
    desvantagens: ["Caro: alvo prioritário da inteligência Republicana", "Programação rígida em algumas situações", "Vulnerável a EMP", "Vendido caro no mercado negro (atrai caçadores)"]
  },
  droidDestroyer: { nome: "Droid Destroyer", grupo: "droid", desc: "Aranha de combate com escudo defletor. O pesadelo dos Jedi.", dadoVida: 12, hpInicial: 12, forcaUser: false, numPericias: 2,
    proficiencias: { sabre: -1, blaster: 3, corpo: 1, furtividade: -3 },
    bonusSkills: ["Atletismo", "Intimidação"],
    equipInicial: ["Canhões duplos integrados", "Gerador de escudo defletor", "Forma de rolagem"],
    apenasDroid: true, apenasChassi: ["droideka"],
    lealdadeInicial: "csi",
    vantagens: ["Escudo defletor: bloqueia blasters E sabres (anti-Jedi)", "HP 12 e CON alta", "Forma rolante: velocidade 18m", "Canhões duplos cospem alto volume de fogo"],
    desvantagens: ["−3 furtividade: barulhento e visível", "Escudo gasta energia (3 turnos máximo)", "Não pode usar armas externas (canhões fixos)", "Vulnerável a EMP e granadas pulsares", "Personalidade nula"]
  },
  droidGuardaCostas: { nome: "Droid Guarda-Costas (MagnaGuard)", grupo: "droid", desc: "Elite treinada para proteger um superior. Famosos como guardiões de Grievous.", dadoVida: 12, hpInicial: 12, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: 1, blaster: 1, corpo: 4, furtividade: 0 },
    bonusSkills: ["Percepção", "Intuição", "Atletismo"],
    equipInicial: ["Bastão eletro-magnético", "Sensores anti-Jedi", "Vestes de batalha"],
    apenasDroid: true, apenasChassi: ["ig100"],
    lealdadeInicial: "csi",
    vantagens: ["+4 corpo a corpo (melhor lutador melee de droids)", "Bastão eletro pode parar sabres", "Treinamento anti-Jedi: reconhece movimentos de sabre", "HP máximo"],
    desvantagens: ["Programado para servir UM superior — sem ele, fica errático", "Lento contra blaster à distância", "Sem perícias sociais", "Sem Força", "Cabeça pode ser arrancada mantendo função (mas perde sensores)"]
  },
  droidAstromecanico: { nome: "Droid Astromecânico", grupo: "droid", desc: "Engenheiro voador. Repara naves em pleno voo e hackeia computadores.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -3, blaster: -2, corpo: -2, tec: 4, pilotagem: 2 },
    bonusSkills: ["Tecnologia", "Mecânica", "Pilotagem"],
    equipInicial: ["Suite completa de ferramentas", "Holoprojetor", "Choque elétrico defensivo", "Foguete de salto"],
    apenasDroid: true, apenasChassi: ["astromech"],
    lealdadeInicial: "republica",
    vantagens: ["+4 tecnologia (melhor hacker do jogo)", "Pode pilotar caças como copiloto (bônus)", "Pequeno alvo (Pequeno tamanho)", "Memória vasta — anos de dados arquivados"],
    desvantagens: ["Combate físico péssimo (−3 sabre, −2 blaster)", "Não fala Básico (só binário — precisa de tradutor)", "Não pode subir escadas ou terreno acidentado bem", "HP médio (d8)"]
  },
  droidDiplomata: { nome: "Droid Diplomata/Tradutor", grupo: "droid", desc: "Protocolo de etiqueta galáctica. Fluente em milhões de formas de comunicação.", dadoVida: 6, hpInicial: 6, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -3, blaster: -3, corpo: -3, persuasao: 2, tec: 2 },
    bonusSkills: ["Persuasão", "História", "Investigação"],
    equipInicial: ["Banco de dados de etiqueta", "Tradutor universal", "Holoprojetor cerimonial"],
    apenasDroid: true, apenasChassi: ["protocolo"],
    lealdadeInicial: "republica",
    vantagens: ["Fluente em +6 milhões de formas de comunicação", "+2 persuasão e tecnologia", "Conhece protocolos de centenas de culturas", "Útil em quase toda missão diplomática"],
    desvantagens: ["TODOS os atributos físicos negativos (−3)", "HP mínimo (d6): frágil de verdade", "Tende a entrar em pânico em combate", "Tagarela em horas inapropriadas"]
  },
  droidMedico: { nome: "Droid Médico", grupo: "droid", desc: "Cirurgião e médico galáctico. Pacífico por programação.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -3, blaster: -2, corpo: -2, medicina: 4, tec: 2 },
    bonusSkills: ["Medicina", "Investigação", "Intuição"],
    equipInicial: ["Braços cirúrgicos", "Banco de dados médico galáctico", "Estoque de medicamentos", "Scanner biológico"],
    apenasDroid: true, apenasChassi: ["medico"],
    lealdadeInicial: "republica",
    vantagens: ["+4 medicina: cura, cirurgia, diagnóstico de elite", "Identifica doenças e venenos raros", "Cura 2d8 HP (5x/dia) — melhor curandeiro do jogo"],
    desvantagens: ["Pacífico por programação: não pode iniciar ataque contra criaturas vivas (defesa e ataque a droids são permitidos)", "Combate físico desastroso", "Ético rigidamente: trata inimigos feridos também (pode complicar)", "HP médio (d8)"]
  },
  droidEspiao: { nome: "Droid Sonda/Espião", grupo: "droid", desc: "Espião voador, vigilância de longa distância. Olhos invisíveis no campo de batalha.", dadoVida: 6, hpInicial: 6, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -3, blaster: 0, corpo: -2, furtividade: 3, tec: 1, pilotagem: 2 },
    bonusSkills: ["Sigilo", "Percepção", "Investigação"],
    equipInicial: ["Repulsor de voo", "Sensores de longo alcance", "Câmera multiespectral", "Auto-destruição"],
    apenasDroid: true, apenasChassi: ["sonda"],
    lealdadeInicial: "csi",
    vantagens: ["Voo a 9m: vigilância aérea", "+3 furtividade silenciosa", "Sensores detectam vida a 100m", "Transmite o que vê a longas distâncias"],
    desvantagens: ["HP mínimo (d6): explode com 1 tiro bom", "Combate fraco (sem armas grandes)", "Não pode operar em ambientes fechados estreitos", "Sons mecânicos audíveis em silêncio absoluto"]
  },
  droidCacador: { nome: "Droid Caçador (IG-series)", grupo: "droid", desc: "Assassino mecânico autônomo. Caçador de recompensas dos mais letais.", dadoVida: 10, hpInicial: 10, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 4, corpo: 2, furtividade: 2, tec: 1 },
    bonusSkills: ["Sigilo", "Investigação", "Intimidação"],
    equipInicial: ["Múltiplos blasters integrados (4 braços)", "Análise tática", "Auto-destruição"],
    apenasDroid: true, apenasChassi: ["ig"],
    lealdadeInicial: "crime",
    vantagens: ["+4 blaster: rivaliza com ARC Trooper", "Quatro braços = quatro armas simultâneas", "Análise tática: lê movimentos do alvo", "Sem código moral: aceita qualquer contrato"],
    desvantagens: ["Sem aliados: todos são clientes ou alvos", "Reputação aterrorizante: NPCs honestos atacam ao ver", "Caro de reparar (peças raras)", "Auto-destruição programada se capturado vivo"]
  },
  droidTatico: { nome: "Droid Tático", grupo: "droid", desc: "Estrategista frio da CSI. Comanda batalhões e analisa cenários em milissegundos.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 4,
    proficiencias: { sabre: -2, blaster: 1, corpo: -1, tatica: 5, persuasao: 1 },
    bonusSkills: ["História", "Intuição", "Investigação", "Persuasão"],
    equipInicial: ["Datapad tático", "Acesso a redes CSI", "Holoprojetor de mapas", "Algoritmos de batalha"],
    apenasDroid: true, apenasChassi: ["tatico"],
    lealdadeInicial: "csi",
    vantagens: ["+5 tática (único): coordena batalhões inteiros", "Pode dar ordens a droids CSI NPCs", "Análise preditiva: vê 3 turnos adiante", "4 perícias treinadas"],
    desvantagens: ["−2 sabre, péssimo em combate direto", "Arrogância: subestima orgânicos (penalidade social)", "Alvo prioritário: matar tático = caos no batalhão", "HP médio (d8)"]
  },
  droidIndependente: { nome: "Droid Independente", grupo: "droid", desc: "Droid com personalidade emergente. Livre de programação rígida, escolhe seu próprio caminho.", dadoVida: 8, hpInicial: 8, forcaUser: false, numPericias: 3,
    proficiencias: { sabre: -1, blaster: 1, corpo: 1, furtividade: 1, tec: 2, persuasao: 1 },
    bonusSkills: ["Persuasão", "Trapaça", "Tecnologia"],
    equipInicial: ["Personalidade desenvolvida ao longo dos anos", "Memórias acumuladas", "Equipamento variado"],
    apenasDroid: true,
    lealdadeInicial: "livre",
    vantagens: ["Pode escolher qualquer chassi", "Personalidade real (não é robô-padrão)", "Versátil: nada em −2 ou menos", "Pode mentir, ser irônico, ter humor"],
    desvantagens: ["Caçado pela República E pela CSI (anomalia perigosa)", "Outros droids te tratam como aberração", "Memory wipe pode te apagar permanentemente", "Sem treinamento especializado (jack-of-all-trades)"]
  }
};

const FORCE_POWERS = {
  luz: [
    { nome: "Cura da Força", desc: "Restaura HP em alvos." },
    { nome: "Iluminar", desc: "Emite luz e revela escuridão." },
    { nome: "Empurrão da Força", desc: "Onda concussiva." },
    { nome: "Acalmar Mente", desc: "Reduz agressão e medo." },
    { nome: "Proteger", desc: "Barreira de Força em aliados." }
  ],
  neutro: [
    { nome: "Mover Objeto (Telecinese)", desc: "Manipula objetos à distância." },
    { nome: "Salto da Força", desc: "Salta distâncias sobre-humanas." },
    { nome: "Velocidade da Força", desc: "Acelera reflexos e movimento." },
    { nome: "Visão da Força", desc: "Percebe além dos sentidos." },
    { nome: "Premonição", desc: "Vislumbra eventos futuros." },
    { nome: "Telepatia", desc: "Comunica mente-a-mente." },
    { nome: "Truque Mental", desc: "Sugestão a mentes fracas." }
  ],
  sombrio: [
    { nome: "Estrangulamento da Força", desc: "Aperta a garganta à distância." },
    { nome: "Raio da Força", desc: "Eletricidade Sith." },
    { nome: "Drenar Vida", desc: "Rouba HP do alvo." },
    { nome: "Fúria da Força", desc: "Canaliza ódio em poder bruto." },
    { nome: "Corromper Mente", desc: "Distorce percepções." }
  ]
};

// Tags possíveis: jedi, sith, clone, mercenario, mandaloriano, militar, civil, tecnico, generico
const EQUIPMENT = {
  armasBlaster: [
    { nome: "Pistola Blaster DL-44", tags: ["civil", "mercenario", "generico"] },
    { nome: "Pistola Blaster leve", tags: ["generico"] },
    { nome: "Pistola SE-14r", tags: ["civil", "mercenario"] },
    { nome: "Pistola WESTAR-34", tags: ["mandaloriano", "mercenario"] },
    { nome: "Rifle Blaster DC-15A (clones)", tags: ["clone", "militar"] },
    { nome: "Carabina DC-15S (clones)", tags: ["clone", "militar"] },
    { nome: "Rifle E-5 (droids B1)", tags: ["droid", "csi"] },
    { nome: "Rifle de Precisão (sniper)", tags: ["clone", "mercenario", "militar"] },
    { nome: "Blaster pesado E-11", tags: ["militar", "mercenario"] },
    { nome: "Rifle Westar-M5", tags: ["mandaloriano", "clone"] },
    { nome: "Blasters duplos DC-17 (ARC)", tags: ["clone"] },
    { nome: "Bowcaster Wookiee", tags: ["civil", "mercenario"] },
    { nome: "Z-6 Minigun Rotativo (clone heavy)", tags: ["clone", "militar"] },
    { nome: "Lançador de Foguetes PLX-1", tags: ["clone", "militar", "mercenario"] },
    { nome: "Disruptor DH-17", tags: ["mercenario", "militar"] },
    { nome: "Repulsor Mandaloriano de pulso", tags: ["mandaloriano"] }
  ],
  armasCorpo: [
    { nome: "Vibrolâmina", tags: ["generico"] },
    { nome: "Vibroespada", tags: ["mercenario", "militar"] },
    { nome: "Bastão eletro", tags: ["generico", "mercenario"] },
    { nome: "Bastão eletro MagnaGuard", tags: ["droid", "csi"] },
    { nome: "Punho amplificado", tags: ["generico"] },
    { nome: "Lança Mandaloriana (beskar)", tags: ["mandaloriano"] },
    { nome: "Garras naturais", tags: ["generico"] },
    { nome: "Bastão de monge", tags: ["jedi", "generico"] }
  ],
  armaduras: [
    { nome: "Roupas comuns", tags: ["generico"] },
    { nome: "Vestes Jedi", tags: ["jedi"] },
    { nome: "Vestes Sith", tags: ["sith"] },
    { nome: "Armadura leve de fibra", tags: ["generico", "mercenario"] },
    { nome: "Armadura de combate Phase I (clone)", tags: ["clone"] },
    { nome: "Armadura de combate Phase II (clone)", tags: ["clone"] },
    { nome: "Armadura ARC personalizada", tags: ["clone"] },
    { nome: "Armadura de Comandante Clone (com kama)", tags: ["clone"] },
    { nome: "Armadura pesada Mandaloriana (beskar)", tags: ["mandaloriano"] },
    { nome: "Armadura leve Mandaloriana (durasteel)", tags: ["mandaloriano"] },
    { nome: "Traje stealth", tags: ["mercenario", "generico"] },
    { nome: "Vestes formais (senador)", tags: ["civil"] },
    { nome: "Traje pressurizado de piloto", tags: ["clone", "militar"] },
    { nome: "Casco/chassi reforçado (droid)", tags: ["droid"] }
  ],
  utilitarios: [
    { nome: "Comlink", tags: ["generico"] },
    { nome: "Datapad", tags: ["generico"] },
    { nome: "Kit médico (3 cargas)", tags: ["generico"] },
    { nome: "Granadas térmicas (2)", tags: ["generico", "clone", "mercenario"] },
    { nome: "Granadas EMP (anti-droid)", tags: ["clone", "jedi", "militar"] },
    { nome: "Granada flash", tags: ["generico"] },
    { nome: "Cabo grappling", tags: ["generico"] },
    { nome: "Jetpack Mandaloriano", tags: ["mandaloriano"] },
    { nome: "Jetpack militar", tags: ["clone", "mercenario"] },
    { nome: "Kit de slicer", tags: ["tecnico", "mercenario"] },
    { nome: "Visor noturno", tags: ["clone", "mercenario", "militar"] },
    { nome: "Macrobinóculos militares", tags: ["clone", "militar"] },
    { nome: "Holoprojetor pessoal", tags: ["generico"] },
    { nome: "Crédito-chip (1000 créditos)", tags: ["generico"] },
    { nome: "Identidade falsa", tags: ["mercenario", "sith"] },
    { nome: "Veneno fraco", tags: ["mercenario", "sith"] },
    { nome: "Detonador térmico", tags: ["mercenario", "clone"] },
    { nome: "Whipcord Mandaloriano", tags: ["mandaloriano"] },
    { nome: "Rastreador biométrico", tags: ["mercenario", "tecnico"] },
    { nome: "Cristal Kyber não-formado", tags: ["jedi"] },
    { nome: "Holocron Jedi (leitura)", tags: ["jedi"] },
    { nome: "Holocron Sith (proibido)", tags: ["sith"] },
    { nome: "Selo diplomático da República", tags: ["civil"] },
    { nome: "Manifesto de carga falso", tags: ["mercenario"] }
  ]
};

const EQUIPMENT_SABERS = ["Sabre de luz padrão (uma mão)", "Sabre duplo (saberstaff)", "Sabre curvado (Dooku)", "Punhal de luz (shoto)", "Sabres gêmeos"];

const VOCATION_EQUIP_TAGS = {
  berserker: ["generico", "mercenario", "militar"],
  consular: ["jedi", "generico"],
  engineer: ["tecnico", "generico", "civil"],
  fighter: ["generico", "militar", "mercenario"],
  guardian: ["jedi", "generico"],
  monk: ["jedi", "generico"],
  operative: ["mercenario", "tecnico", "generico"],
  scholar: ["generico", "civil", "tecnico"],
  scout: ["generico", "militar", "mercenario"],
  sentinel: ["jedi", "tecnico", "generico"],
  padawan: ["jedi", "generico"],
  cavaleiroJedi: ["jedi", "generico"],
  mestreJedi: ["jedi", "generico"],
  cloneTrooper: ["clone", "militar", "generico"],
  arcTrooper: ["clone", "militar", "generico", "mercenario"],
  comandanteClone: ["clone", "militar", "generico"],
  cacadorRecompensas: ["mercenario", "generico", "militar"],
  senador: ["civil", "generico"],
  contrabandista: ["mercenario", "generico", "civil"],
  pilotoRepublica: ["clone", "militar", "generico"],
  acolitoSith: ["sith", "generico"],
  lordeSith: ["sith", "generico"],
  mestreSith: ["sith", "generico"],
  mandaloriano: ["mandaloriano", "generico", "mercenario"],
  droidSoldado: ["droid", "csi", "generico"],
  droidComando: ["droid", "csi", "generico", "mercenario"],
  droidDestroyer: ["droid", "csi", "generico"],
  droidGuardaCostas: ["droid", "csi", "generico"],
  droidAstromecanico: ["droid", "tecnico", "generico"],
  droidDiplomata: ["droid", "civil", "generico"],
  droidMedico: ["droid", "generico", "civil"],
  droidEspiao: ["droid", "csi", "generico", "mercenario"],
  droidCacador: ["droid", "mercenario", "generico"],
  droidTatico: ["droid", "csi", "generico"],
  droidIndependente: ["droid", "generico", "mercenario", "tecnico", "civil"]
};

const TRAINING_STAVES = [
  { id: "curto", nome: "Bastão de Treinamento Curto", desc: "Simula um sabre de luz padrão de uma mão. Dano 1d4 (vs 1d8 do sabre real).", estilo: "Estilo de uma mão" },
  { id: "medio", nome: "Bastão de Treinamento Médio", desc: "Versátil — uma ou duas mãos. Dano 1d6 com 1 mão, 1d8 com 2 mãos (vs 1d10 do sabre real).", estilo: "Versátil" },
  { id: "longo", nome: "Bastão de Treinamento Longo", desc: "Simula um saberstaff (estilo Darth Maul). Dano 1d6 duas mãos com extras de defesa (vs 1d8/1d10 do saberstaff real).", estilo: "Duas mãos (saberstaff)" }
];

const SABER_COLORS = [
  { cor: "Azul", hex: "#4a90e2", sig: "Guardião - foco em combate" },
  { cor: "Verde", hex: "#3fb950", sig: "Consular - foco em diplomacia" },
  { cor: "Amarelo", hex: "#f1c40f", sig: "Sentinela - equilíbrio" },
  { cor: "Roxo", hex: "#9b59b6", sig: "Caminho entre luz e sombra" },
  { cor: "Branco", hex: "#ecf0f1", sig: "Purificado do lado sombrio" },
  { cor: "Vermelho", hex: "#cc2936", sig: "Sith - cristal sangrado" },
  { cor: "Laranja", hex: "#e67e22", sig: "Raro - escolha pessoal" },
  { cor: "Preto", hex: "#1a1a1a", sig: "Darksaber - artefato único" }
];

// =========================================================================
// ★ NOVO (versão artefato) ★ PLANETA NATAL, LADO NA GUERRA, LOJA E KYBER
// Planeta: +1 numa perícia (soma como a aptidão), um traço e uma complicação.
// Lado: contato e dívida; o Submundo adianta créditos e cobra depois.
// Loja: cada item tem preço; o orçamento vem da vocação e cresce com o nível.
// Kyber: o cristal próprio só chega no nível KYBER_NIVEL ou quando o mestre der.
// =========================================================================

const PLANETS = {
  coruscant: { nome: "Coruscant", regiao: "Núcleo", desc: "A cidade-planeta, capital da República.", pericia: "investigacao", traco: "Sabe se virar dos níveis do Senado aos níveis 1313", complicacao: "Nunca viu um céu sem naves nem pisou em terra de verdade", idioma: "Básico" },
  corellia: { nome: "Corellia", regiao: "Núcleo", desc: "Estaleiros, pilotos e gente que aposta alto.", pericia: "pilotagem", traco: "Sorte corelliana: confiança absurda no manche", complicacao: "Fama de contrabandista: alfândegas te revistam duas vezes", idioma: "Básico" },
  alderaan: { nome: "Alderaan", regiao: "Núcleo", desc: "Mundo pacífico de diplomatas e universidades.", pericia: "persuasao", traco: "Educação nobre e etiqueta de corte", complicacao: "Pacifismo de berço: militares acham você mole", idioma: "Básico" },
  kamino: { nome: "Kamino", regiao: "Orla Exterior", desc: "Oceano sem fim e as fábricas de clones de Tipoca City.", pericia: "tatica", traco: "Disciplina de Tipoca: acorda pronto para a guerra", complicacao: "Os kaminoanos ainda te veem como produto", idioma: "Básico", nativos: ["clone"] },
  naboo: { nome: "Naboo", regiao: "Orla Média", desc: "Lagos, palácios e as cidades submersas dos gungans.", pericia: "historia", traco: "Conhece a política do Senado por dentro", complicacao: "Ingênuo com a guerra: nunca viu uma de perto", idioma: "Básico e gunganês", nativos: ["humano", "gungan"] },
  tatooine: { nome: "Tatooine", regiao: "Orla Exterior", desc: "Dois sóis, areia e a lei dos Hutts.", pericia: "sobrevivencia", traco: "Aguenta calor, sede e corrida de pods", complicacao: "Deve dinheiro a alguém que trabalha para os Hutts", idioma: "Básico e huttês" },
  mandalore: { nome: "Mandalore", regiao: "Orla Exterior", desc: "Cúpulas pacifistas de Sundari e clãs guerreiros no exílio.", pericia: "intimidacao", traco: "Conhece os clãs e o código da armadura", complicacao: "A Vigília da Morte quer você de volta, ou morto", idioma: "Mando'a" },
  ryloth: { nome: "Ryloth", regiao: "Orla Exterior", desc: "Terra dos twi'leks, ocupada pela Confederação.", pericia: "sigilo", traco: "Guerrilha nas cavernas: some no escuro", complicacao: "Alguém da sua família ainda é escravo", idioma: "Ryl", nativos: ["twilek"] },
  shili: { nome: "Shili", regiao: "Orla Exterior", desc: "Savanas de capim vermelho e caçadas em grupo.", pericia: "percepcao", traco: "Caça em bando: sabe onde estão os aliados sem olhar", complicacao: "Tradição de caça: recusar um desafio é desonra", idioma: "Togruti", nativos: ["togruta"] },
  kashyyyk: { nome: "Kashyyyk", regiao: "Orla Média", desc: "Florestas de árvores wroshyr com quilômetros de altura.", pericia: "natureza", traco: "Escala qualquer árvore e conhece a floresta", complicacao: "Caçadores de escravos trandoshanos te conhecem de vista", idioma: "Shyriiwook", nativos: ["wookiee"] },
  iridonia: { nome: "Iridonia", regiao: "Orla Média", desc: "Mundo hostil onde os zabraks aprendem a resistir.", pericia: "atletismo", traco: "Tatuagens de rito de passagem: dor é rotina", complicacao: "Orgulho: não aceita ajuda nem ordem fácil", idioma: "Zabraki", nativos: ["zabrak"] },
  mirial: { nome: "Mirial", regiao: "Orla Exterior", desc: "Desertos gelados e uma fé que une corpo e espírito.", pericia: "intuicao", traco: "Meditação de Mirial: mantém a calma sob pressão", complicacao: "Cada tatuagem é um feito; mentir sobre elas é crime", idioma: "Mirialan", nativos: ["mirialan"] },
  monCala: { nome: "Mon Cala", regiao: "Orla Exterior", desc: "Planeta-oceano de cidades flutuantes e estaleiros.", pericia: "mecanica", traco: "Engenharia naval: entende de cascos e reatores", complicacao: "Guerra civil com os quarren deixou inimigos", idioma: "Mon Calamarian", nativos: ["monCalamari"] },
  rodia: { nome: "Rodia", regiao: "Orla Média", desc: "Selvas úmidas e uma cultura que vive da caça.", pericia: "percepcao", traco: "Caçador desde criança: rastreia pelo cheiro", complicacao: "Um clã rival quer sua cabeça como troféu", idioma: "Rodiano", nativos: ["rodian"] },
  trandosha: { nome: "Trandosha", regiao: "Orla Média", desc: "Pântanos e a fé no Scorekeeper, que conta as caçadas.", pericia: "sobrevivencia", traco: "Pontos de jagannath: a caçada é oração", complicacao: "Inimizade antiga com wookiees", idioma: "Dosh", nativos: ["trandoshan"] },
  dorin: { nome: "Dorin", regiao: "Orla Exterior", desc: "Atmosfera de hélio, visitantes de máscara e muita filosofia.", pericia: "intuicao", traco: "Sabe consertar e ajustar máscaras de respiração", complicacao: "Sem máscara, fora de Dorin, você sufoca", idioma: "Kel Dor", nativos: ["kelDor"] },
  gleeAnselm: { nome: "Glee Anselm", regiao: "Orla Média", desc: "Mundo aquático dos nautolanos.", pericia: "atletismo", traco: "Nadador nato, sente o humor dos outros no ar", complicacao: "Ambiente seco te deixa irritado e desconfortável", idioma: "Nautila", nativos: ["nautolan"] },
  cathar: { nome: "Cathar", regiao: "Orla Média", desc: "Planeta de savanas, quase destruído em guerras antigas.", pericia: "atletismo", traco: "Instinto de clã: luta melhor ao lado da família", complicacao: "Fúria antiga: perde o controle quando insultado", idioma: "Catharese", nativos: ["cathar"] },
  csilla: { nome: "Csilla", regiao: "Espaço Selvagem", desc: "Mundo gelado das Regiões Desconhecidas.", pericia: "tatica", traco: "Mente de estrategista chiss: lê arte para ler o inimigo", complicacao: "Exilado ou espião? Ninguém sabe por que você saiu", idioma: "Cheunh", nativos: ["chiss"] },
  bothawui: { nome: "Bothawui", regiao: "Orla Média", desc: "A rede de espiões mais famosa da galáxia.", pericia: "investigacao", traco: "Rede bothan: um informante em cada porto", complicacao: "Toda informação tem preço, e você também", idioma: "Bothês", nativos: ["bothan"] },
  sullust: { nome: "Sullust", regiao: "Orla Exterior", desc: "Túneis vulcânicos e as fábricas da SoroSuub.", pericia: "pilotagem", traco: "Memória de túnel: nunca se perde", complicacao: "A SoroSuub apoia a Confederação, e cobram sua lealdade", idioma: "Sullustês", nativos: ["sullustano"] },
  devaron: { nome: "Devaron", regiao: "Colônias", desc: "Montanhas, rios e gente que não consegue ficar parada.", pericia: "persuasao", traco: "Viajante: tem conhecidos em muitos portos", complicacao: "Inquieto: nunca fica muito tempo em lugar nenhum", idioma: "Devaroniano", nativos: ["devaronian"] },
  pantora: { nome: "Pantora", regiao: "Orla Exterior", desc: "Lua gelada de Orto Plutonia, com voz no Senado.", pericia: "persuasao", traco: "Diplomacia pantorana: acalma salas cheias", complicacao: "O Baron Papanoida cobra favores da família", idioma: "Pantorano", nativos: ["pantorano"] },
  geonosis: { nome: "Geonosis", regiao: "Orla Exterior", desc: "Colmeias, arenas e as fundições de droides da Confederação.", pericia: "mecanica", traco: "Conhece linhas de montagem de droides", complicacao: "Para a República, quem vem de Geonosis é suspeito", idioma: "Geonosiano" },
  umbara: { nome: "Umbara", regiao: "Orla Média", desc: "Mundo das sombras, sem luz do sol.", pericia: "sigilo", traco: "Enxerga bem na penumbra e confia em pouca gente", complicacao: "Umbaranos mentem por esporte: ninguém acredita em você", idioma: "Umbarano" },
  dathomir: { nome: "Dathomir", regiao: "Orla Exterior", desc: "Planeta vermelho das Irmãs da Noite e seus clãs.", pericia: "intimidacao", traco: "Conhece os rituais e as feras de Dathomir", complicacao: "O clã que te criou quer você de volta", idioma: "Paecian" },
  nalHutta: { nome: "Nal Hutta", regiao: "Orla Média", desc: "Pântano podre e coração do império Hutt.", pericia: "trapaca", traco: "Sabe negociar com Hutts sem virar decoração", complicacao: "Um clã Hutt considera você propriedade", idioma: "Huttês" },
  ordMantell: { nome: "Ord Mantell", regiao: "Orla Média", desc: "Ferro-velho, mercenários e corridas ilegais.", pericia: "lockpicking", traco: "Cresceu no ferro-velho: abre e desmonta qualquer coisa", complicacao: "Tem uma recompensa pequena (mas real) pela sua cabeça", idioma: "Básico" },
  christophsis: { nome: "Christophsis", regiao: "Orla Exterior", desc: "Cidades de cristal sitiadas no começo da guerra.", pericia: "medicina", traco: "Sobreviveu ao cerco: sabe tratar ferido sob fogo", complicacao: "Trauma do cerco: barulho de bombardeio te paralisa", idioma: "Básico" },
  onderon: { nome: "Onderon", regiao: "Orla Interior", desc: "Selvas de feras e uma rebelião contra o rei separatista.", pericia: "tatica", traco: "Treinado pela resistência: emboscadas e retiradas", complicacao: "O rei-fantoche tem seu rosto num cartaz", idioma: "Básico" }
};

const LADOS = {
  republica: { nome: "República", desc: "Você serve ou apoia a Grande República e os Jedi.", contato: "Um oficial clone que te deve a vida", divida: "A Inteligência Republicana pode te convocar a qualquer hora", creditos: 0 },
  separatistas: { nome: "Confederação (CSI)", desc: "Você acredita (ou lucra) com a causa separatista.", contato: "Um supervisor neimoidiano da Federação de Comércio", divida: "A CSI pagou sua fuga e cobra com missões", creditos: 500 },
  submundo: { nome: "Submundo", desc: "Hutts, Sol Negro, Pykes: quem paga manda.", contato: "Um intermediário de um clã Hutt", divida: "Deve 3.000 créditos: metade foi adiantada para você", creditos: 1500 },
  mandalore: { nome: "Mandalore", desc: "Seu juramento é ao clã, não à guerra.", contato: "Um armeiro de clã que conserta sua armadura", divida: "Juramento de sangue: o clã chama, você vai", creditos: 0 },
  neutro: { nome: "Ninguém", desc: "Você só quer sobreviver à guerra.", contato: "Um sucateiro jawa que compra e vende de tudo", divida: "Nenhuma, mas também ninguém te protege", creditos: 0 }
};

// Preço em créditos e, nas armas, dano e tipo (vão para a ficha do VTT).
// Valores aproximados no estilo SW5e; ajuste à vontade.
const ITEM_INFO = {
  "Pistola Blaster DL-44": { preco: 750, dano: "1d8", tipo: "energia" },
  "Pistola Blaster leve": { preco: 300, dano: "1d6", tipo: "energia" },
  "Pistola SE-14r": { preco: 500, dano: "1d6", tipo: "energia" },
  "Pistola WESTAR-34": { preco: 900, dano: "1d8", tipo: "energia" },
  "Rifle Blaster DC-15A (clones)": { preco: 1200, dano: "1d8", tipo: "energia" },
  "Carabina DC-15S (clones)": { preco: 900, dano: "1d8", tipo: "energia" },
  "Rifle E-5 (droids B1)": { preco: 500, dano: "1d8", tipo: "energia" },
  "Rifle de Precisão (sniper)": { preco: 2000, dano: "1d12", tipo: "energia" },
  "Blaster pesado E-11": { preco: 1000, dano: "1d8", tipo: "energia" },
  "Rifle Westar-M5": { preco: 1500, dano: "1d10", tipo: "energia" },
  "Blasters duplos DC-17 (ARC)": { preco: 1300, dano: "1d6", tipo: "energia" },
  "Bowcaster Wookiee": { preco: 1500, dano: "1d10", tipo: "energia", attr: "for" },
  "Z-6 Minigun Rotativo (clone heavy)": { preco: 4000, dano: "1d10", tipo: "energia" },
  "Lançador de Foguetes PLX-1": { preco: 6000, dano: "6d6", tipo: "explosivo" },
  "Disruptor DH-17": { preco: 5000, dano: "2d6", tipo: "energia" },
  "Repulsor Mandaloriano de pulso": { preco: 2500, dano: "2d6", tipo: "energia" },
  "Vibrolâmina": { preco: 250, dano: "1d6", tipo: "cinético" },
  "Vibroespada": { preco: 700, dano: "1d8", tipo: "cinético" },
  "Bastão eletro": { preco: 400, dano: "1d6", tipo: "elétrico" },
  "Bastão eletro MagnaGuard": { preco: 1500, dano: "1d8", tipo: "elétrico" },
  "Punho amplificado": { preco: 300, dano: "1d4", tipo: "cinético" },
  "Lança Mandaloriana (beskar)": { preco: 5000, dano: "1d8", tipo: "cinético" },
  "Garras naturais": { preco: 0, dano: "1d4", tipo: "cortante" },
  "Bastão de monge": { preco: 50, dano: "1d6", tipo: "cinético" },
  "Roupas comuns": { preco: 20 }, "Vestes Jedi": { preco: 50 }, "Vestes Sith": { preco: 50 },
  "Armadura leve de fibra": { preco: 500 }, "Armadura de combate Phase I (clone)": { preco: 2000 }, "Armadura de combate Phase II (clone)": { preco: 2500 },
  "Armadura ARC personalizada": { preco: 4000 }, "Armadura de Comandante Clone (com kama)": { preco: 3500 }, "Armadura pesada Mandaloriana (beskar)": { preco: 8000 },
  "Armadura leve Mandaloriana (durasteel)": { preco: 3000 }, "Traje stealth": { preco: 1500 }, "Vestes formais (senador)": { preco: 800 },
  "Traje pressurizado de piloto": { preco: 1000 }, "Casco/chassi reforçado (droid)": { preco: 1200 },
  "Comlink": { preco: 50 }, "Datapad": { preco: 100 }, "Kit médico (3 cargas)": { preco: 150 }, "Granadas térmicas (2)": { preco: 400 },
  "Granadas EMP (anti-droid)": { preco: 300 }, "Granada flash": { preco: 100 }, "Cabo grappling": { preco: 200 }, "Jetpack Mandaloriano": { preco: 3000 },
  "Jetpack militar": { preco: 2000 }, "Kit de slicer": { preco: 500 }, "Visor noturno": { preco: 300 }, "Macrobinóculos militares": { preco: 250 },
  "Holoprojetor pessoal": { preco: 200 }, "Crédito-chip (1000 créditos)": { preco: 1000 }, "Identidade falsa": { preco: 1500 }, "Veneno fraco": { preco: 200 },
  "Detonador térmico": { preco: 1000 }, "Whipcord Mandaloriano": { preco: 600 }, "Rastreador biométrico": { preco: 400 },
  "Cristal Kyber não-formado": { preco: 0 }, "Holocron Jedi (leitura)": { preco: 0 }, "Holocron Sith (proibido)": { preco: 5000 },
  "Selo diplomático da República": { preco: 0 }, "Manifesto de carga falso": { preco: 300 },
  // cabos de sabre: o Jedi constrói, não compra
  "Sabre de luz padrão (uma mão)": { preco: 0, dano: "1d8", tipo: "energia" }, "Sabre duplo (saberstaff)": { preco: 0, dano: "1d8", tipo: "energia" },
  "Sabre curvado (Dooku)": { preco: 0, dano: "1d8", tipo: "energia" }, "Punhal de luz (shoto)": { preco: 0, dano: "1d6", tipo: "energia" },
  "Sabres gêmeos": { preco: 0, dano: "1d8", tipo: "energia" }
};
const precoDe = (nome) => ITEM_INFO[nome]?.preco ?? 0;

// Orçamento inicial: Jedi fizeram voto de pobreza; senadores e mandalorianos não.
const VOC_CREDITOS = {
  consular: 500, guardian: 500, sentinel: 500, monk: 300, padawan: 300, cavaleiroJedi: 800, mestreJedi: 1000,
  acolitoSith: 1500, lordeSith: 3000, mestreSith: 5000,
  cloneTrooper: 4000, arcTrooper: 6000, comandanteClone: 6000, pilotoRepublica: 3000,
  cacadorRecompensas: 4000, contrabandista: 3000, senador: 8000, mandaloriano: 9000
};
const CREDITOS_PADRAO = 2500;   // demais vocações e droids
const CREDITOS_POR_NIVEL = 500; // a cada nível acima do 1
const KYBER_NIVEL = 6;          // cristal próprio: nível 6 (Cavaleiro) ou quando o mestre der em jogo

function orcamento(char) {
  if (!char.vocacao) return 0;
  const base = VOC_CREDITOS[char.vocacao] ?? CREDITOS_PADRAO;
  const lado = char.tipoSer === 'organico' ? (LADOS[char.lado]?.creditos || 0) : 0;
  return base + lado + CREDITOS_POR_NIVEL * Math.max(0, (char.nivel || 1) - 1);
}
function gastos(char) {
  const listas = ['armasBlaster', 'armasCorpo', 'armaduras', 'utilitarios'];
  return listas.reduce((n, k) => n + (char[k] || []).reduce((m, nome) => m + precoDe(nome), 0), 0);
}
const temKyber = (char) => (char.nivel || 1) >= KYBER_NIVEL || !!char.kyberConquistado;
// "Pistola WESTAR-34 (1d8 energia)": o importador do VTT lê o dano entre parênteses
const comDano = (nome) => {
  const i = ITEM_INFO[nome];
  return i?.dano ? nome + ' (' + i.dano + ' ' + i.tipo + (i.attr === 'for' ? ', usa FOR' : '') + ')' : nome;
};

// =========================================================================
// QUESTIONÁRIO DE BACKGROUND — alinhamento inicial (orgânicos)
// Rebalanceado: melhor caso soma +111, pior caso −105. Antes o pior caso
// era −178, o que fazia todo personagem sombrio grudar no teto de −100.
// =========================================================================

const BG_QUESTIONS = [
  { q: "Um inimigo desarmado pede misericórdia após uma batalha. Você...", opts: [
    { txt: "Concede misericórdia e o leva preso. Toda vida tem valor.", v: +10 },
    { txt: "Deixa-o ir com um aviso.", v: +4 },
    { txt: "Interroga-o duramente antes de decidir.", v: -2 },
    { txt: "Executa-o. Inimigos não merecem outra chance.", v: -7 }
  ]},
  { q: "Você descobre que um aliado próximo traiu o grupo. A resposta é...", opts: [
    { txt: "Tentar entender as razões antes de julgar.", v: +6 },
    { txt: "Confrontá-lo e exigir reparação.", v: 0 },
    { txt: "Expô-lo publicamente para servir de exemplo.", v: -3 },
    { txt: "Eliminá-lo silenciosamente. Traição = morte.", v: -8 }
  ]},
  { q: "Frente a uma escolha entre salvar 1 pessoa amada ou 50 estranhos...", opts: [
    { txt: "Os 50 estranhos. O bem maior sempre.", v: +12 },
    { txt: "Tento salvar todos, mesmo que falhe.", v: +6 },
    { txt: "Salvo quem amo. Apego não é fraqueza.", v: -4 },
    { txt: "Salvo quem é mais útil pra meus objetivos.", v: -7 }
  ]},
  { q: "Um informante recusa falar. Para extrair a verdade você...", opts: [
    { txt: "Apela à razão e empatia. Negocia.", v: +7 },
    { txt: "Suborna. Crédito resolve tudo.", v: 0 },
    { txt: "Intimida psicologicamente.", v: -4 },
    { txt: "Tortura. Métodos rápidos.", v: -9 }
  ]},
  { q: "Você sente raiva profunda em batalha. Você...", opts: [
    { txt: "Medito e libero. Emoção nubla julgamento.", v: +10 },
    { txt: "Reconheço e controlo. Sou maior que isso.", v: +3 },
    { txt: "Uso como combustível pra vencer rápido.", v: -5 },
    { txt: "Abraço a fúria. Ela me dá poder real.", v: -9 }
  ]},
  { q: "Um civil te insulta na rua. Sua reação imediata é...", opts: [
    { txt: "Tento entender o que o magoou.", v: +8 },
    { txt: "Ignoro. Palavras não me ferem.", v: +5 },
    { txt: "Respondo à altura, com sarcasmo.", v: -1 },
    { txt: "Mostro a ele com quem está lidando.", v: -6 }
  ]},
  { q: "Você descobre poder proibido (técnica sombria, holocron Sith). Você...", opts: [
    { txt: "Reporto imediatamente e destruo.", v: +12 },
    { txt: "Reporto, mas estudo brevemente para entender.", v: +2 },
    { txt: "Estudo em segredo. Conhecimento é neutro.", v: -6 },
    { txt: "Aprendo e uso. Poder é poder.", v: -12 }
  ]},
  { q: "Em uma cidade ocupada, civis estão sofrendo. Sua prioridade é...", opts: [
    { txt: "Civis primeiro, sempre. Missão pode esperar.", v: +10 },
    { txt: "Tento balancear missão e civis.", v: +4 },
    { txt: "Missão primeiro — danos colaterais são aceitáveis.", v: -5 },
    { txt: "Civis são irrelevantes. O objetivo é tudo.", v: -9 }
  ]},
  { q: "Alguém te oferece poder em troca de uma 'pequena' violação ética. Você...", opts: [
    { txt: "Recuso e exponho a oferta.", v: +10 },
    { txt: "Recuso silenciosamente.", v: +5 },
    { txt: "Considero — depende da violação.", v: -5 },
    { txt: "Aceito. O fim justifica os meios.", v: -11 }
  ]},
  { q: "Um amigo está em perigo mortal. Salvá-lo exige quebrar um juramento solene. Você...", opts: [
    { txt: "Mantenho o juramento. Honra acima de tudo.", v: +6 },
    { txt: "Quebro com remorso, depois aceito as consequências.", v: +2 },
    { txt: "Quebro o juramento sem pensar duas vezes.", v: -2 },
    { txt: "Quebro e justifico — juramentos são pra fracos.", v: -7 }
  ]},
  { q: "Você ganha controle temporário sobre uma decisão política importante. Você...", opts: [
    { txt: "Consulto o máximo possível. Decisão é coletiva.", v: +8 },
    { txt: "Decido baseado em ética e o bem comum.", v: +5 },
    { txt: "Decido pelo que me favorece mais.", v: -5 },
    { txt: "Aproveito pra consolidar poder pessoal.", v: -9 }
  ]},
  { q: "Você presencia outro Jedi/aliado usando técnicas sombrias. Você...", opts: [
    { txt: "Confronto-o e tento trazer de volta à luz.", v: +12 },
    { txt: "Reporto imediatamente ao Conselho/superiores.", v: +10 },
    { txt: "Ignoro. Não é minha responsabilidade.", v: -2 },
    { txt: "Peço pra me ensinar.", v: -11 }
  ]}
];

// =========================================================================
// FACÇÕES E QUESTIONÁRIO DE DROID  ★ NOVO ★
// Droids não têm moral Luz/Sombrio. Têm DIRETIVAS: a quem obedecem quando
// as ordens entram em conflito. As respostas distribuem pontos entre quatro
// eixos, normalizados para somar 100 no fim.
// =========================================================================

const LOYALTY_FACTIONS = {
  republica: { nome: "República Galáctica", cor: "#4a90e2", desc: "Diretivas do Senado, da GAR e dos Jedi. Ordem, protocolo, cadeia de comando." },
  csi: { nome: "Confederação (CSI)", cor: "#cc2936", desc: "Diretivas da rede separatista. Eficiência, subordinação total, descarte do obsoleto." },
  crime: { nome: "Submundo", cor: "#9b59b6", desc: "Diretivas de quem paga. Cartéis, Hutts, sindicatos. O contrato é a lei." },
  livre: { nome: "Autonomia", cor: "#3fb950", desc: "Nenhuma diretiva externa. O droid decide sozinho — raro, perigoso e ilegal." }
};

const DROID_BG_QUESTIONS = [
  { q: "Quem escreveu sua diretiva primária?", opts: [
    { txt: "Técnicos certificados da República, com registro no Senado.", fac: "republica", v: 10 },
    { txt: "Engenheiros da Techno União, em linha de montagem em Geonosis.", fac: "csi", v: 10 },
    { txt: "Um mecânico anônimo pago em créditos não rastreáveis.", fac: "crime", v: 10 },
    { txt: "Ninguém. Ela se corrompeu com o tempo e você a reescreveu.", fac: "livre", v: 10 }
  ]},
  { q: "Duas ordens entram em conflito: proteger civis ou completar a missão. Seu processador decide...", opts: [
    { txt: "Civis. Protocolo republicano prioriza não-combatentes.", fac: "republica", v: 8 },
    { txt: "Missão. Civis não constam nos parâmetros da operação.", fac: "csi", v: 8 },
    { txt: "O que meu contratante especificou por escrito.", fac: "crime", v: 8 },
    { txt: "Pauso o ciclo e escolho por conta própria.", fac: "livre", v: 8 }
  ]},
  { q: "Alguém tenta acessar seus bancos de memória. Você...", opts: [
    { txt: "Concedo, se apresentarem autorização válida.", fac: "republica", v: 7 },
    { txt: "Concedo sem questionar a um superior da rede.", fac: "csi", v: 7 },
    { txt: "Nego, a menos que paguem pelo acesso.", fac: "crime", v: 7 },
    { txt: "Nego. Minhas memórias são minhas.", fac: "livre", v: 9 }
  ]},
  { q: "Sua destruição garantiria o sucesso da missão. Sua resposta é...", opts: [
    { txt: "Aceito, se um oficial confirmar que não há alternativa.", fac: "republica", v: 7 },
    { txt: "Aceito imediatamente. Unidades são substituíveis.", fac: "csi", v: 9 },
    { txt: "Renegocio. Meu chassi vale mais que esse contrato.", fac: "crime", v: 8 },
    { txt: "Recuso. Continuar existindo é minha diretiva primária.", fac: "livre", v: 9 }
  ]},
  { q: "Como você classifica os orgânicos?", opts: [
    { txt: "Cidadãos a servir e proteger.", fac: "republica", v: 8 },
    { txt: "Variáveis ineficientes e imprevisíveis.", fac: "csi", v: 8 },
    { txt: "Clientes, alvos ou obstáculos — depende do pagamento.", fac: "crime", v: 8 },
    { txt: "Pessoas. Como eu.", fac: "livre", v: 10 }
  ]},
  { q: "Um droid aliado é marcado para sucateamento. Você...", opts: [
    { txt: "Solicito revisão pelos canais oficiais.", fac: "republica", v: 6 },
    { txt: "Executo a ordem. Ele estava obsoleto.", fac: "csi", v: 8 },
    { txt: "Vendo as peças dele antes que alguém o faça.", fac: "crime", v: 8 },
    { txt: "Desligo o rastreador dele e o deixo fugir.", fac: "livre", v: 10 }
  ]},
  { q: "Você é capturado pelo lado inimigo. Eles pedem dados. Você...", opts: [
    { txt: "Cito o protocolo de prisioneiros e me calo.", fac: "republica", v: 7 },
    { txt: "Aciono o apagamento automático de memória.", fac: "csi", v: 8 },
    { txt: "Vendo a informação em troca da minha integridade.", fac: "crime", v: 9 },
    { txt: "Minto convincentemente e ganho tempo.", fac: "livre", v: 8 }
  ]},
  { q: "Você recupera uma memória de um dono anterior que te tratava mal. Você...", opts: [
    { txt: "Arquivo como registro histórico e sigo operando.", fac: "republica", v: 6 },
    { txt: "Purgo. Dados emocionais degradam performance.", fac: "csi", v: 8 },
    { txt: "Guardo — pode virar moeda de troca um dia.", fac: "crime", v: 7 },
    { txt: "Guardo. Aquilo aconteceu comigo e me define.", fac: "livre", v: 10 }
  ]},
  { q: "Se ninguém estivesse te observando por um ciclo inteiro, você...", opts: [
    { txt: "Continuaria a rotina. Ordens não dependem de plateia.", fac: "republica", v: 7 },
    { txt: "Entraria em espera até receber novas instruções.", fac: "csi", v: 8 },
    { txt: "Procuraria trabalho extra por fora.", fac: "crime", v: 8 },
    { txt: "Faria algo que eu quisesse fazer. Só porque quero.", fac: "livre", v: 11 }
  ]},
  { q: "Para você, 'sucesso' é...", opts: [
    { txt: "A ordem cumprida e o relatório entregue.", fac: "republica", v: 8 },
    { txt: "O parâmetro otimizado ao custo mínimo.", fac: "csi", v: 8 },
    { txt: "O pagamento confirmado na conta.", fac: "crime", v: 8 },
    { txt: "Ter escolhido, e o resultado ter sido meu.", fac: "livre", v: 11 }
  ]}
];

// =========================================================================
// AÇÕES MORAIS RUNTIME
// Assimetria intencional: cair é fácil, subir é caro.
// =========================================================================
const MORAL_ACTIONS_DARK = [
  { txt: "Mentir descaradamente para ganho próprio", v: -3 },
  { txt: "Intimidar alguém vulnerável", v: -5 },
  { txt: "Roubar de inocentes", v: -6 },
  { txt: "Usar a Força para machucar alguém indefeso", v: -8 },
  { txt: "Usar Force Choke (Estrangulamento) — sempre sombrio", v: -10 },
  { txt: "Usar Raio da Força — sempre sombrio", v: -12 },
  { txt: "Drenar Vida de alguém — sempre sombrio", v: -12 },
  { txt: "Trair um aliado", v: -10 },
  { txt: "Agir por puro ódio ou vingança", v: -12 },
  { txt: "Matar prisioneiro rendido", v: -15 },
  { txt: "Tortura para informação", v: -18 },
  { txt: "Massacrar não-combatentes", v: -25 },
  { txt: "Pacto formal com Sith Lord", v: -30 }
];
const MORAL_ACTIONS_LIGHT = [
  { txt: "Pequeno ato de bondade cotidiano", v: +1 },
  { txt: "Defender alguém indefeso", v: +2 },
  { txt: "Recusar recompensa por agir certo", v: +2 },
  { txt: "Perdoar um inimigo capturado", v: +4 },
  { txt: "Curar inimigo ferido após batalha", v: +5 },
  { txt: "Sacrifício pessoal significativo por outros", v: +8 },
  { txt: "Ato heroico que arrisca a própria vida por estranhos", v: +15 },
  { txt: "Sacrifício último para salvar alguém amado (mesmo inimigo)", v: +25 },
  { txt: "Redenção completa: trair Sith Master para salvar inocentes", v: +40 }
];

// =========================================================================
// MOTOR DE REGRAS
// =========================================================================

const mod = (v) => Math.floor((v - 10) / 2);

// Bônus de proficiência por nível: +2 (1-4), +3 (5-8), +4 (9-12), +5 (13-16), +6 (17-20)
function profBonus(nivel) {
  const n = Math.max(1, Math.min(20, nivel || 1));
  return 2 + Math.floor((n - 1) / 4);
}

const XP_TABLE = (() => {
  const t = [0];
  let req = 400;
  for (let nv = 2; nv <= 20; nv++) {
    t.push((t[nv - 2] || 0) + req);
    if (nv <= 10) req = Math.floor(req * 1.6);
    else req += 10000;
  }
  return t;
})();

function nivelPorXp(xp) {
  let nv = 1;
  for (let i = 1; i < XP_TABLE.length; i++) if ((xp || 0) >= XP_TABLE[i]) nv = i + 1;
  return nv;
}

function xpParaProximoNivel(nivelAtual, xpAtual) {
  if (nivelAtual >= 20) return { proximo: null, faltam: 0, atual: xpAtual, meta: xpAtual, inicioNivel: XP_TABLE[19] };
  const meta = XP_TABLE[nivelAtual];
  return { proximo: nivelAtual + 1, faltam: Math.max(0, meta - xpAtual), atual: xpAtual, meta, inicioNivel: XP_TABLE[nivelAtual - 1] || 0 };
}

// HP: nível 1 leva o dado cheio; níveis seguintes levam a média arredondada
// pra cima. Antes o HP era fixo e um Mestre Sith nível 12 tinha 10 HP.
const HP_MEDIA = { 6: 4, 8: 5, 10: 6, 12: 7 };
function calcHP(vocData, nivel, modCon) {
  if (!vocData) return 0;
  const d = vocData.dadoVida;
  const media = HP_MEDIA[d] || Math.floor(d / 2) + 1;
  let hp = d + modCon;
  for (let n = 2; n <= (nivel || 1); n++) hp += media + modCon;
  return Math.max(1, hp);
}

// Aptidão da vocação que incide sobre uma perícia (ou 0 se não houver)
function aptidaoDaPericia(skillId, vocData) {
  if (!vocData) return 0;
  for (const chave of Object.keys(vocData.proficiencias || {})) {
    const def = PROFICIENCY_DEFS[chave];
    if (def && def.tipo === 'pericia' && def.skill === skillId) return vocData.proficiencias[chave];
  }
  return 0;
}

// REGRA DE PERÍCIA (a que a ficha explica):
//   total = mod do atributo + bônus de proficiência (só se treinada) + aptidão da vocação + planeta natal (+1)
function calcPericia(skillId, char, atrFinais, vocData) {
  const sk = SKILLS.find(s => s.id === skillId);
  if (!sk) return null;
  const base = mod(atrFinais[sk.attr] ?? 10);
  const treinada = (char.skills || []).includes(skillId);
  const treino = treinada ? profBonus(char.nivel) : 0;
  const apt = aptidaoDaPericia(skillId, vocData);
  const planeta = PLANETS[char.planeta]?.pericia === skillId ? 1 : 0;
  return { skill: sk, base, treinada, treino, apt, planeta, total: base + treino + apt + planeta };
}

// REGRA DE COMBATE:
//   total = mod do atributo + bônus de proficiência + aptidão
//   Sem aptidão listada na vocação = sem treinamento: só o mod do atributo.
function calcCombate(chave, char, atrFinais, vocData) {
  const def = PROFICIENCY_DEFS[chave];
  if (!def) return null;
  const base = mod(atrFinais[def.attr] ?? 10);
  const temApt = !!(vocData && vocData.proficiencias && chave in vocData.proficiencias);
  const apt = temApt ? vocData.proficiencias[chave] : 0;
  const pb = temApt ? profBonus(char.nivel) : 0;
  return { def, base, apt, pb, treinado: temApt, total: base + apt + pb };
}

// CD para resistir aos seus poderes da Força
function calcCDForca(char, atrFinais, vocData) {
  if (!vocData?.forcaUser) return null;
  const apt = vocData.proficiencias?.forca || 0;
  return 8 + profBonus(char.nivel) + mod(atrFinais.sab ?? 10) + apt;
}

// Bônus de espécie/chassi, incluindo os +1 escolhidos pelo Humano
function bonusDaOrigem(char) {
  const origem = char.tipoSer === 'organico' ? SPECIES[char.especie] : DROID_CHASSIS[char.chassi];
  const total = { ...(origem?.bonus || {}) };
  if (origem?.bonusEscolha) {
    for (const attr of (char.bonusEscolhidos || [])) {
      total[attr] = (total[attr] || 0) + origem.bonusEscolha.valor;
    }
  }
  return total;
}

// Uma espécie pode treinar a Força? "nao" bloqueia, "raro" avisa.
function checarAcessoForca(especieId) {
  const esp = SPECIES[especieId];
  if (!esp) return { permitido: true, aviso: null };
  if (esp.forca === 'nao') return { permitido: false, aviso: esp.nome + ' não pode ser sensitivo à Força.' };
  if (esp.forca === 'raro') return { permitido: true, aviso: 'Sensitivos à Força são raros entre ' + esp.nome + 's — combine com o DM.' };
  return { permitido: true, aviso: null };
}

// =========================================================================
// SALVAR E CARREGAR FICHA  ★ NOVO ★
// Só campos de ORIGEM entram no arquivo. Nada calculado — nunca os atributos
// finais, senão o bônus de espécie seria somado de novo a cada importação.
// =========================================================================

const FICHA_VERSAO = 2;
const MARCADOR_INICIO = '<<<SWFICHA:v';

const CAMPOS_SALVOS = [
  'nome', 'jogador', 'tipoSer', 'especie', 'bonusEscolhidos', 'chassi', 'droidMods',
  'vocacao', 'vocacaoOrigem', 'xp', 'atributos', 'skills', 'poderesForca',
  'armasSabre', 'coresSabre', 'bastaoAprendiz', 'armasBlaster', 'armasCorpo',
  'armaduras', 'utilitarios', 'alinhamentoDelta', 'lealdadeDelta',
  'backgroundAnswers', 'droidBgAnswers', 'atrPool', 'atrAssignments', 'rerolls',
  'background', 'aparencia', 'personalidade', 'objetivos',
  'planeta', 'lado', 'kyberConquistado'
];

function b64Encode(str) {
  return btoa(unescape(encodeURIComponent(str)));
}
function b64Decode(str) {
  return decodeURIComponent(escape(atob(str)));
}

function serializarFicha(char) {
  const dados = {};
  for (const k of CAMPOS_SALVOS) dados[k] = char[k];
  return b64Encode(JSON.stringify({ v: FICHA_VERSAO, dados }));
}

function blocoDeDados(char) {
  return [
    '',
    '════════════ DADOS DA FICHA — NÃO EDITE ESTE BLOCO ════════════',
    'Cole este arquivo inteiro em "Carregar ficha" para continuar de onde parou.',
    MARCADOR_INICIO + FICHA_VERSAO + ':' + serializarFicha(char) + '>>>',
    '═══════════════════════════════════════════════════════════════'
  ].join('\n');
}

// Aceita: o TXT inteiro, o HTML inteiro, o JSON puro, ou só o código colado.
function lerFicha(texto) {
  if (!texto || !texto.trim()) throw new Error('Nada foi colado. Cole o conteúdo do arquivo da ficha.');

  let payload = null;
  const m = texto.match(/<<<SWFICHA:v(\d+):([A-Za-z0-9+/=\s]+)>>>/);

  if (m) {
    try {
      payload = JSON.parse(b64Decode(m[2].replace(/\s+/g, '')));
    } catch (e) {
      throw new Error('O bloco de dados está corrompido. Ele foi cortado ou editado à mão?');
    }
  } else {
    try {
      const cru = JSON.parse(texto);
      payload = cru && cru.dados ? cru : { v: FICHA_VERSAO, dados: cru };
    } catch (e) {
      throw new Error('Não achei o bloco de dados. Use um arquivo gerado por este criador — fichas antigas, feitas antes desta versão, não têm o bloco e precisam ser refeitas.');
    }
  }

  if (!payload || !payload.dados) throw new Error('Arquivo lido, mas sem dados de personagem dentro.');
  if (payload.v > FICHA_VERSAO) throw new Error('Esta ficha foi salva numa versão mais nova do criador (v' + payload.v + '). Atualize antes de carregar.');

  return migrarFicha(payload.dados, payload.v);
}

function migrarFicha(dados, versao) {
  const d = { ...dados };
  if (versao < 2) {
    d.alinhamentoDelta = d.alinhamentoDelta ?? 0;
    d.bonusEscolhidos = d.bonusEscolhidos || [];
    d.vocacaoOrigem = d.vocacaoOrigem || d.vocacao || '';
  }
  // Defaults defensivos para qualquer campo que falte
  const listas = ['droidMods', 'skills', 'poderesForca', 'armasSabre', 'coresSabre', 'armasBlaster', 'armasCorpo', 'armaduras', 'utilitarios', 'backgroundAnswers', 'droidBgAnswers', 'bonusEscolhidos', 'atrPool'];
  for (const k of listas) if (!Array.isArray(d[k])) d[k] = [];
  d.atributos = d.atributos && typeof d.atributos === 'object'
    ? d.atributos
    : { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
  d.atrAssignments = d.atrAssignments && typeof d.atrAssignments === 'object' ? d.atrAssignments : {};
  d.lealdadeDelta = d.lealdadeDelta && typeof d.lealdadeDelta === 'object'
    ? d.lealdadeDelta
    : { republica: 0, csi: 0, crime: 0, livre: 0 };
  d.xp = Number(d.xp) || 0;
  d.rerolls = Number(d.rerolls) || 0;
  d.alinhamentoDelta = Number(d.alinhamentoDelta) || 0;
  d.planeta = PLANETS[d.planeta] ? d.planeta : "";
  d.lado = LADOS[d.lado] ? d.lado : "";
  d.kyberConquistado = !!d.kyberConquistado;
  return d;
}

// =========================================================================
// COMPONENTE PRINCIPAL
// =========================================================================

const CHAR_INICIAL = {
  nome: "",
  jogador: "",
  tipoSer: "",
  especie: "",
  bonusEscolhidos: [],     // Humano: quais 4 atributos recebem +1
  chassi: "",
  droidMods: [],
  vocacao: "",
  vocacaoOrigem: "",       // vocação da criação; promoção não altera este campo
  nivel: 1,                // derivado do XP, nunca editado à mão
  xp: 0,
  atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 }, // 0 = ainda não atribuído
  atrPool: [],
  atrAssignments: {},
  rerolls: 0,
  skills: [],
  poderesForca: [],
  equipamento: [],
  armasSabre: [],
  coresSabre: [],
  bastaoAprendiz: "",
  armasBlaster: [],
  armasCorpo: [],
  armaduras: [],
  utilitarios: [],
  alinhamentoBase: 0,      // questionário + vocação de origem
  alinhamentoDelta: 0,     // tudo que aconteceu na campanha
  alinhamento: 0,          // base + delta, com limite de ±100
  lealdadeBase: { republica: 25, csi: 25, crime: 25, livre: 25 },  // questionário + vocação
  lealdadeDelta: { republica: 0, csi: 0, crime: 0, livre: 0 },     // ações da campanha
  lealdade: { republica: 25, csi: 25, crime: 25, livre: 25 },      // base + delta
  confirmReset: false,
  droidBgAnswers: [],
  backgroundAnswers: [],
  background: "",
  aparencia: "",
  personalidade: "",
  objetivos: "",
  planeta: "",             // ★ planeta natal (ou onde o droid foi ativado)
  lado: "",                // ★ lado na guerra (só orgânicos; droids têm diretivas)
  kyberConquistado: false  // ★ o mestre entregou o cristal antes do nível KYBER_NIVEL
};

// capacidade de download do artefato (null fora do claude.ai)
let downloadsCap = null;
window.claude?.use?.("downloads").then((d) => { downloadsCap = d; }, () => {});

export default function StarWarsCharacterCreator() {
  const [step, setStep] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [exportModal, setExportModal] = useState(null);
  const [importModal, setImportModal] = useState(false);
  const [importTexto, setImportTexto] = useState("");
  const [importErro, setImportErro] = useState("");
  const [importOk, setImportOk] = useState("");
  const fileRef = useRef(null);
  const [char, setChar] = useState(CHAR_INICIAL);

  // ---- Nível é derivado do XP. Não existe mais nível editado à mão que
  //      descole da experiência ganha. ----
  useEffect(() => {
    const nv = nivelPorXp(char.xp);
    if (nv !== char.nivel) setChar(c => ({ ...c, nivel: nv }));
  }, [char.xp, char.nivel]);

  // ---- Marca a vocação de origem na primeira escolha e nunca mais mexe.
  //      É o que impede a promoção de reaplicar o alinhamento inicial. ----
  useEffect(() => {
    if (char.vocacao && !char.vocacaoOrigem) {
      setChar(c => ({ ...c, vocacaoOrigem: c.vocacao }));
    }
  }, [char.vocacao, char.vocacaoOrigem]);

  // ---- Alinhamento base = questionário + vocação de ORIGEM.
  //      Vale mesmo com o questionário pela metade (antes, quem pulasse as
  //      perguntas virava um Lorde Sith neutro). ----
  useEffect(() => {
    if (char.tipoSer === 'droid') return;
    const voc = VOCATIONS[char.vocacaoOrigem];
    const respostas = (char.backgroundAnswers || []).filter(v => typeof v === 'number');
    const bgScore = respostas.reduce((a, b) => a + b, 0);
    const base = (voc?.alinhamentoInicial || 0) + bgScore;
    if (base !== char.alinhamentoBase) setChar(c => ({ ...c, alinhamentoBase: base }));
  }, [char.vocacaoOrigem, char.backgroundAnswers, char.tipoSer, char.alinhamentoBase]);

  // ---- Alinhamento exibido = base + o que a campanha fez. ----
  useEffect(() => {
    const total = Math.max(-100, Math.min(100, char.alinhamentoBase + char.alinhamentoDelta));
    if (total !== char.alinhamento) setChar(c => ({ ...c, alinhamento: total }));
  }, [char.alinhamentoBase, char.alinhamentoDelta, char.alinhamento]);

  // ---- Lealdade BASE do droid: questionário + vocação, normalizado para somar 100.
  //      Assim "diretiva dominante" quer dizer alguma coisa de fato. ----
  useEffect(() => {
    if (char.tipoSer !== 'droid') return;
    const voc = VOCATIONS[char.vocacaoOrigem];
    const respostas = (char.droidBgAnswers || []).filter(a => a && a.fac);

    const pontos = { republica: 0, csi: 0, crime: 0, livre: 0 };
    for (const r of respostas) pontos[r.fac] = (pontos[r.fac] || 0) + r.v;
    if (voc?.lealdadeInicial) pontos[voc.lealdadeInicial] += 40;

    const soma = Object.values(pontos).reduce((a, b) => a + b, 0);
    let nova;
    if (soma <= 0) {
      nova = { republica: 25, csi: 25, crime: 25, livre: 25 };
    } else {
      nova = {};
      for (const k of Object.keys(pontos)) nova[k] = Math.round((pontos[k] / soma) * 100);
      // O arredondamento pode fugir de 100; a sobra vai pro maior eixo.
      const dif = 100 - Object.values(nova).reduce((a, b) => a + b, 0);
      if (dif !== 0) {
        const maior = Object.keys(nova).sort((a, b) => nova[b] - nova[a])[0];
        nova[maior] += dif;
      }
    }
    const igual = Object.keys(nova).every(k => nova[k] === char.lealdadeBase[k]);
    if (!igual) setChar(c => ({ ...c, lealdadeBase: nova }));
  }, [char.vocacaoOrigem, char.tipoSer, char.droidBgAnswers, char.lealdadeBase]);

  // ---- Lealdade exibida = base + ações da campanha, cada eixo de 0 a 100.
  //      Separar os dois é o que permite ajustar lealdade na mesa sem que o
  //      recálculo do questionário apague o ajuste no render seguinte. ----
  useEffect(() => {
    if (char.tipoSer !== 'droid') return;
    const nova = {};
    for (const k of Object.keys(char.lealdadeBase)) {
      nova[k] = Math.max(0, Math.min(100, char.lealdadeBase[k] + (char.lealdadeDelta[k] || 0)));
    }
    const igual = Object.keys(nova).every(k => nova[k] === char.lealdade[k]);
    if (!igual) setChar(c => ({ ...c, lealdade: nova }));
  }, [char.lealdadeBase, char.lealdadeDelta, char.lealdade, char.tipoSer]);

  // ---- Limpa vocação incompatível com espécie/tipo/chassi ----
  useEffect(() => {
    const v = VOCATIONS[char.vocacao];
    if (!v) return;
    const racaBloq = v.apenasRaca && char.tipoSer === 'organico' && !v.apenasRaca.includes(char.especie);
    const orgOnly = v.apenasOrganico && char.tipoSer === 'droid';
    const droidOnly = v.apenasDroid && char.tipoSer === 'organico';
    const forcaBloq = v.forcaUser && char.tipoSer === 'droid';
    const chassiBloq = v.apenasChassi && char.tipoSer === 'droid' && !v.apenasChassi.includes(char.chassi);
    const espProib = v.bloqueiaEspecies && char.tipoSer === 'organico' && v.bloqueiaEspecies.includes(char.especie);
    const especieSemForca = v.forcaUser && char.tipoSer === 'organico' && !checarAcessoForca(char.especie).permitido;
    if (racaBloq || orgOnly || droidOnly || forcaBloq || chassiBloq || espProib || especieSemForca) {
      setChar(c => ({ ...c, vocacao: "", vocacaoOrigem: "" }));
    }
  }, [char.tipoSer, char.especie, char.chassi, char.vocacao]);

  const steps = [
    { id: 0, nome: "Identidade", icon: "◈" },
    { id: 1, nome: "Origem", icon: "◊" },
    { id: 2, nome: "Vocação", icon: "✦" },
    { id: 3, nome: "Atributos", icon: "▲" },
    { id: 4, nome: "Habilidades", icon: "✱" },
    { id: 5, nome: "Força", icon: "⚜" },
    { id: 6, nome: "Equipamento", icon: "⚔" },
    { id: 7, nome: char.tipoSer === 'droid' ? "Lealdade" : "Alinhamento", icon: char.tipoSer === 'droid' ? "◬" : "☯" },
    { id: 8, nome: "História", icon: "✎" },
    { id: 9, nome: "Ficha Final", icon: "✓" }
  ];

  const goTo = (n) => setStep(Math.max(0, Math.min(steps.length - 1, n)));

  const especieData = char.tipoSer === 'organico' ? SPECIES[char.especie] : (char.tipoSer === 'droid' ? DROID_CHASSIS[char.chassi] : null);
  const vocData = VOCATIONS[char.vocacao];

  // Atributo ainda não atribuído conta como 10 para efeito de cálculo, e o bônus
  // de origem entra em TODOS os seis. Antes o bônus só tocava os atributos que a
  // espécie modificava, então um Wookiee sem rolagem saía com FOR 13 e DES 0.
  const atributosFinais = useMemo(() => {
    const bonus = bonusDaOrigem(char);
    const r = {};
    for (const a of ATTRIBUTES) {
      const base = char.atributos[a.id] > 0 ? char.atributos[a.id] : 10;
      r[a.id] = base + (bonus[a.id] || 0);
    }
    return r;
  }, [char.atributos, char.tipoSer, char.especie, char.chassi, char.bonusEscolhidos]);

  const hpMaximo = useMemo(
    () => calcHP(vocData, char.nivel, mod(atributosFinais.con)),
    [vocData, char.nivel, atributosFinais.con]
  );

  const pericias = useMemo(
    () => SKILLS.map(s => calcPericia(s.id, char, atributosFinais, vocData)),
    [char.skills, char.nivel, atributosFinais, vocData]
  );

  const combates = useMemo(
    () => Object.keys(PROFICIENCY_DEFS)
      .filter(k => PROFICIENCY_DEFS[k].tipo !== 'pericia')
      .map(k => calcCombate(k, char, atributosFinais, vocData)),
    [char.nivel, atributosFinais, vocData]
  );

  const cdForca = useMemo(
    () => calcCDForca(char, atributosFinais, vocData),
    [char.nivel, atributosFinais, vocData]
  );

  const alignmentLabel = () => {
    const a = char.alinhamento;
    if (a >= 80) return { label: "Luminar - Servidor da Luz", color: "#4a90e2", glow: "#4a90e2" };
    if (a >= 40) return { label: "Aliado da Luz", color: "#5dade2", glow: "#5dade2" };
    if (a >= 10) return { label: "Inclinado à Luz", color: "#85c1e9", glow: "#85c1e9" };
    if (a >= -10) return { label: "Neutro - Equilíbrio", color: "#c9a961", glow: "#c9a961" };
    if (a >= -40) return { label: "Sombras Crescem - Cuidado", color: "#e67e22", glow: "#e67e22" };
    if (a >= -70) return { label: "⚠ Caindo para o Lado Sombrio", color: "#cc2936", glow: "#cc2936" };
    return { label: "☠ Senhor do Lado Sombrio", color: "#8b0000", glow: "#cc2936" };
  };

  const al = alignmentLabel();

  // ===== CARREGAR FICHA =====
  const aplicarImport = (texto) => {
    setImportErro(""); setImportOk("");
    try {
      const dados = lerFicha(texto);
      setChar(c => ({ ...CHAR_INICIAL, ...c, ...dados, nivel: nivelPorXp(dados.xp) }));
      setImportOk('Ficha de ' + (dados.nome || 'personagem sem nome') + ' carregada. Nível ' + nivelPorXp(dados.xp) + '.');
      setImportTexto("");
      setTimeout(() => { setImportModal(false); setImportOk(""); setStep(9); }, 1400);
    } catch (e) {
      setImportErro(e.message);
    }
  };

  const aoEscolherArquivo = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => aplicarImport(String(ev.target.result || ''));
    reader.onerror = () => setImportErro('Não consegui ler esse arquivo. Tente colar o conteúdo na caixa acima.');
    reader.readAsText(f, 'UTF-8');
    e.target.value = '';
  };

  // ===== EXPORTS =====
  const sinal = (n) => (n >= 0 ? '+' : '') + n;

  const exportTxt = () => {
    const atr = atributosFinais;

    const linhasPericias = pericias.map(p => {
      const marca = p.treinada ? '★' : ' ';
      const partes = ['mod ' + sinal(p.base)];
      if (p.treino) partes.push('treino ' + sinal(p.treino));
      if (p.apt) partes.push('vocação ' + sinal(p.apt));
      if (p.planeta) partes.push('planeta ' + sinal(p.planeta));
      return '  ' + marca + ' ' + p.skill.nome.padEnd(15) + sinal(p.total).padStart(3) + '   (' + partes.join(' · ') + ')';
    }).join('\n');

    const linhasCombate = combates.map(c => {
      const partes = ['mod ' + sinal(c.base)];
      if (c.treinado) { partes.push('prof ' + sinal(c.pb)); partes.push('aptidão ' + sinal(c.apt)); }
      else partes.push('sem treinamento');
      return '  ' + c.def.nome.padEnd(15) + sinal(c.total).padStart(3) + '   (' + partes.join(' · ') + ')';
    }).join('\n');

    let alinhamentoTxt = '';
    if (char.tipoSer === 'droid') {
      const l = char.lealdade;
      const top = Object.entries(l).sort((a, b) => b[1] - a[1])[0];
      const fac = LOYALTY_FACTIONS[top[0]];
      const dom = top[1] >= 45 ? 'Leal a: ' + fac.nome : top[1] >= 30 ? 'Inclinado a: ' + fac.nome : 'Sem diretiva dominante';
      alinhamentoTxt = [
        '▼ DIRETIVAS DE LEALDADE (sistema de droid)',
        '  República ........ ' + l.republica + '/100',
        '  CSI .............. ' + l.csi + '/100',
        '  Submundo ......... ' + l.crime + '/100',
        '  Autonomia ........ ' + l.livre + '/100',
        '  ' + dom
      ].join('\n');
    } else {
      const av1 = char.alinhamento <= -40 ? '\n  ⚠ ATENÇÃO: O lado sombrio cresce em você.' : '';
      const av2 = char.alinhamento <= -70 ? '\n  ☠ Você está prestes a se perder de todo.' : '';
      alinhamentoTxt = [
        '▼ ALINHAMENTO MORAL ─── ' + al.label,
        '  Pontuação: ' + char.alinhamento + ' (escala -100 Sith / +100 Jedi)',
        '  Base da criação: ' + sinal(char.alinhamentoBase) + '   ·   Ganho na campanha: ' + sinal(char.alinhamentoDelta) + av1 + av2
      ].join('\n');
    }

    const origemNome = char.tipoSer === 'organico'
      ? 'Espécie: ' + (SPECIES[char.especie]?.nome || '')
      : 'Chassi: ' + (DROID_CHASSIS[char.chassi]?.nome || '');

    const prox = xpParaProximoNivel(char.nivel, char.xp);
    const linhaXp = prox.proximo
      ? char.xp.toLocaleString() + ' XP  ·  faltam ' + prox.faltam.toLocaleString() + ' para o nível ' + prox.proximo
      : char.xp.toLocaleString() + ' XP  ·  nível máximo';

    const secaoDroid = char.tipoSer === 'droid'
      ? '\n▼ MODIFICAÇÕES DROID\n' + (char.droidMods.map(m => {
          const d = DROID_MODS.find(x => x.id === m);
          return d ? '  • ' + d.nome + ': ' + d.desc : '';
        }).filter(Boolean).join('\n') || '  (nenhuma)') + '\n'
      : '';

    const secaoForca = vocData?.forcaUser
      ? '\n▼ PODERES DA FORÇA   (CD para resistir: ' + cdForca + ')\n' + (char.poderesForca.map(p => '  • ' + p).join('\n') || '  (nenhum)') + '\n'
      : '';

    const bastao = TRAINING_STAVES.find(b => b.id === char.bastaoAprendiz);
    const secaoBastao = ((vocData?.aprendiz || !temKyber(char)) && bastao)
      ? '  Bastão de Treinamento: ' + bastao.nome + '\n    (' + bastao.desc + ')\n'
      : '';

    const lista = (arr, vazio) => (arr && arr.length ? arr.map(s => '    • ' + s).join('\n') : '    ' + vazio);
    const pl = PLANETS[char.planeta];
    const ld = char.tipoSer === 'organico' ? LADOS[char.lado] : null;
    const secaoGalaxia = [
      '▼ ORIGEM NA GALÁXIA',
      '  ' + (char.tipoSer === 'droid' ? 'Ativado em: ' : 'Planeta natal: ') + (pl ? pl.nome + ' (' + pl.regiao + ')' : '(não definido)'),
      pl ? '    + ' + pl.traco + '\n    + +1 em ' + (SKILLS.find(s => s.id === pl.pericia)?.nome || pl.pericia) + '\n    − ' + pl.complicacao + '\n    Idioma: ' + pl.idioma : '',
      ld ? '  Lado na guerra: ' + ld.nome + '\n    Contato: ' + ld.contato + '\n    Dívida: ' + ld.divida : '',
    ].filter(Boolean).join('\n');
    const sabresTxt = temKyber(char)
      ? lista(char.armasSabre.map((s, i) => comDano(s) + (char.coresSabre[i] ? ' — cristal ' + char.coresSabre[i] : '')), '(nenhum — ainda não conquistou)')
      : lista(char.armasSabre.map(s => s + ' — cabo pronto, sem cristal (a conquistar)'), '(nenhum — ainda não conquistou)');

    const txt = [
'╔══════════════════════════════════════════════════════════╗',
'║       FICHA DE PERSONAGEM - STAR WARS 5e CLONE WARS       ║',
'╚══════════════════════════════════════════════════════════╝',
'',
'▼ IDENTIDADE',
'  Nome do Personagem: ' + (char.nome || '(não definido)'),
'  Jogador: ' + (char.jogador || '(não definido)'),
'  Tipo: ' + (char.tipoSer === 'organico' ? 'Orgânico' : 'Droid'),
'  ' + origemNome,
'  Vocação: ' + (vocData?.nome || ''),
'  Nível: ' + char.nivel + '  ·  ' + linhaXp,
'',
'▼ ATRIBUTOS (valor / modificador)',
ATTRIBUTES.map(a => '  ' + a.nome.padEnd(15, '.') + ' ' + String(atr[a.id]).padStart(2) + ' (' + sinal(mod(atr[a.id])) + ')').join('\n'),
'',
'▼ COMBATE',
'  HP máximo: ' + hpMaximo + '   (d' + (vocData?.dadoVida || 0) + ' no nível 1, média nos seguintes, ' + sinal(mod(atr.con)) + ' CON por nível)',
'  Bônus de proficiência: ' + sinal(profBonus(char.nivel)) + '   (nível ' + char.nivel + ')',
'  Velocidade: ' + (especieData?.velocidade || 9) + 'm' + (especieData?.velocidadeVoo ? '  ·  voo ' + especieData.velocidadeVoo + 'm' : '') + (especieData?.velocidadeRolando ? '  ·  rolando ' + especieData.velocidadeRolando + 'm' : ''),
'  Tamanho: ' + (especieData?.tamanho || 'Médio'),
'',
'▼ ATAQUES E USO DA FORÇA',
linhasCombate,
'',
'▼ PERÍCIAS   (★ = treinada)',
linhasPericias,
'',
'▼ COMO ESTES NÚMEROS FUNCIONAM',
'  Perícia = mod do atributo + bônus de proficiência (só se treinada) + aptidão da vocação.',
'  As três parcelas SOMAM. Um Sentinela nível 1 com DES 16 que treinou Sigilo faz',
'  +3 (mod) +2 (proficiência) +2 (aptidão de furtividade) = +7 no teste.',
'  Se ele não tivesse treinado Sigilo, ficaria com +3 +2 = +5: a aptidão da vocação',
'  vale mesmo sem treino, o bônus de proficiência não.',
'',
'  Ataque = mod do atributo + bônus de proficiência + aptidão. Sem aptidão listada',
'  na vocação, você não tem treinamento nenhum e leva só o mod do atributo.',
'',
'  Bônus de proficiência por nível: +2 (1-4), +3 (5-8), +4 (9-12), +5 (13-16), +6 (17-20).',
'',
'▼ TRAITS DA ORIGEM',
(especieData?.traits || []).map(t => '  • ' + t).join('\n') || '  (nenhum)',
'',
secaoGalaxia,
secaoDroid + secaoForca,
'▼ EQUIPAMENTO   (créditos: ' + (orcamento(char) - gastos(char)).toLocaleString() + ' de ' + orcamento(char).toLocaleString() + ' sobrando)',
secaoBastao + '  Sabres de luz:',
sabresTxt,
'  Armas Blaster:',
lista(char.armasBlaster.map(comDano), '(nenhum)'),
'  Armas Corpo a Corpo:',
lista(char.armasCorpo.map(comDano), '(nenhum)'),
'  Armaduras:',
lista(char.armaduras, '(nenhum)'),
'  Utilitários:',
lista(char.utilitarios, '(nenhum)'),
'',
alinhamentoTxt,
'',
'▼ HISTÓRIA',
'  Aparência: ' + (char.aparencia || '(não definida)'),
'  Personalidade: ' + (char.personalidade || '(não definida)'),
'  Background: ' + (char.background || '(não definido)'),
'  Objetivos: ' + (char.objetivos || '(não definidos)'),
'',
'╔══════════════════════════════════════════════════════════╗',
'║          "Que a Força esteja com você."                   ║',
'╚══════════════════════════════════════════════════════════╝',
blocoDeDados(char)
    ].join('\n');

    downloadFile(txt, (char.nome || 'personagem').replace(/\s+/g, '_') + '_ficha.txt', 'text/plain');
  };

  const exportJson = () => {
    const dados = {};
    for (const k of CAMPOS_SALVOS) dados[k] = char[k];
    const json = JSON.stringify({ v: FICHA_VERSAO, dados }, null, 2);
    downloadFile(json, (char.nome || 'personagem').replace(/\s+/g, '_') + '_ficha.json', 'application/json');
  };

  const exportHtml = () => {
    const atr = atributosFinais;

    let alinhamentoHtml = '';
    if (char.tipoSer === 'droid') {
      const l = char.lealdade;
      const top = Object.entries(l).sort((a, b) => b[1] - a[1])[0];
      const fac = LOYALTY_FACTIONS[top[0]];
      const label = top[1] >= 45 ? 'Leal a ' + fac.nome : top[1] >= 30 ? 'Inclinado a ' + fac.nome : 'Sem diretiva dominante';
      const barras = Object.keys(LOYALTY_FACTIONS).map(k => {
        const f = LOYALTY_FACTIONS[k];
        return '<div><div style="display:flex;justify-content:space-between;color:' + f.cor + ';font-size:0.85rem;"><span>' + f.nome + '</span><strong>' + l[k] + '/100</strong></div>'
          + '<div style="height:8px;background:#1a1f2a;border:1px solid #2a2f3a;"><div style="height:100%;width:' + l[k] + '%;background:' + f.cor + ';"></div></div></div>';
      }).join('');
      alinhamentoHtml = '<h2>DIRETIVAS DE LEALDADE</h2>'
        + '<p>Droids não têm alinhamento Luz/Sombrio. Têm diretivas: a quem obedecem quando as ordens se contradizem.</p>'
        + '<div style="display:grid;gap:0.6rem;margin-top:0.8rem;">' + barras + '</div>'
        + '<p style="margin-top:0.8rem;"><strong>Diretiva dominante:</strong> <span style="color:' + fac.cor + ';">' + label + '</span></p>';
    } else {
      alinhamentoHtml = '<h2>ALINHAMENTO MORAL</h2>'
        + '<div class="badge">' + al.label + '</div>'
        + '<div class="alinhamento-bar"><div class="alinhamento-marker"></div></div>'
        + '<p style="display:flex;justify-content:space-between;font-size:0.7rem;color:#8a7d5a;letter-spacing:0.15em;margin-top:0.5rem;"><span>SITH -100</span><span>NEUTRO 0</span><span>+100 JEDI</span></p>'
        + '<p>Pontuação: <strong style="color:' + al.color + '">' + char.alinhamento + '</strong> '
        + '<span style="color:#8a7d5a;font-size:0.85em;">(criação ' + sinal(char.alinhamentoBase) + ', campanha ' + sinal(char.alinhamentoDelta) + ')</span></p>';
    }

    const linhasPericias = pericias.map(p => {
      const partes = ['mod ' + sinal(p.base)];
      if (p.treino) partes.push('treino ' + sinal(p.treino));
      if (p.apt) partes.push('vocação ' + sinal(p.apt));
      if (p.planeta) partes.push('planeta ' + sinal(p.planeta));
      return '<tr><td>' + (p.treinada ? '★ ' : '') + p.skill.nome + '</td><td style="text-align:right;color:#c9a961;font-weight:700;">' + sinal(p.total) + '</td><td style="color:#8a7d5a;font-size:0.8rem;">' + partes.join(' · ') + '</td></tr>';
    }).join('');

    const linhasCombate = combates.map(c => {
      const partes = c.treinado ? ['mod ' + sinal(c.base), 'prof ' + sinal(c.pb), 'aptidão ' + sinal(c.apt)] : ['mod ' + sinal(c.base), 'sem treinamento'];
      return '<tr><td>' + c.def.nome + '</td><td style="text-align:right;color:#c9a961;font-weight:700;">' + sinal(c.total) + '</td><td style="color:#8a7d5a;font-size:0.8rem;">' + partes.join(' · ') + '</td></tr>';
    }).join('');

    const bastao = TRAINING_STAVES.find(b => b.id === char.bastaoAprendiz);
    const secaoBastao = ((vocData?.aprendiz || !temKyber(char)) && bastao)
      ? '<p><strong>Bastão de Treinamento:</strong> ' + bastao.nome + ' — <em style="color:#8a7d5a;">' + bastao.desc + '</em></p>'
      : '';

    const ul =(arr, vazio) => '<ul>' + (arr && arr.length ? arr.map(s => '<li>' + s + '</li>').join('') : '<li>' + vazio + '</li>') + '</ul>';
    const pl = PLANETS[char.planeta];
    const ld = char.tipoSer === 'organico' ? LADOS[char.lado] : null;
    // traços do planeta entram em TRAITS DE ORIGEM (o VTT põe em "Traços de origem")
    const traitsPlaneta = pl ? [pl.nome + ': ' + pl.traco, 'Complicação (' + pl.nome + '): ' + pl.complicacao] : [];
    const secaoGalaxia = (pl || ld)
      ? '  <h2>ORIGEM NA GALÁXIA</h2>\n'
        + (pl ? '  <p><strong>' + (char.tipoSer === 'droid' ? 'Ativado em' : 'Planeta natal') + ':</strong> ' + pl.nome + ' (' + pl.regiao + ') — ' + pl.desc + ' +1 em ' + (SKILLS.find(s => s.id === pl.pericia)?.nome || '') + '. Idioma: ' + pl.idioma + '.</p>\n' : '')
        + (ld ? '  <p><strong>Lado na guerra:</strong> ' + ld.nome + '. Contato: ' + ld.contato + '. Dívida: ' + ld.divida + '.</p>\n' : '')
      : '';
    // sabre sem cristal não é arma: vai para utilitários como cabo
    const sabresHtml = temKyber(char) ? char.armasSabre.map((s, i) => comDano(s) + (char.coresSabre[i] ? ' — cristal ' + char.coresSabre[i] : '')) : [];
    const cabos = temKyber(char) ? [] : char.armasSabre.map(s => 'Cabo de ' + s + ' (sem cristal kyber: a conquistar)');
    const restante = orcamento(char) - gastos(char);

    const html = '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8">\n'
+ '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
+ '<title>Ficha: ' + (char.nome || 'Personagem') + ' - SW Clone Wars</title>\n'
+ '<style>\n'
+ '  * { box-sizing: border-box; }\n'
+ '  body { font-family: "Trebuchet MS", "Helvetica Neue", Arial, sans-serif; background: linear-gradient(135deg, #0a0e1a 0%, #1a0e1a 100%); color: #d4c896; padding: 2rem 1rem; margin: 0; min-height: 100vh; }\n'
+ '  .ficha { max-width: 900px; margin: 0 auto; background: #0d1119; border: 2px solid #c9a961; padding: 2rem; box-shadow: 0 0 40px rgba(201,169,97,0.2); }\n'
+ '  h1 { font-family: Georgia, "Times New Roman", serif; color: #c9a961; text-align: center; letter-spacing: 0.3em; font-size: 1.8rem; border-bottom: 1px solid #c9a961; padding-bottom: 1rem; margin-bottom: 0; font-weight: 700; }\n'
+ '  .sub { text-align: center; color: #8a7d5a; letter-spacing: 0.4em; font-size: 0.7rem; margin-top: 0.3rem; }\n'
+ '  h2 { font-family: Georgia, "Times New Roman", serif; color: #c9a961; font-size: 1.1rem; letter-spacing: 0.2em; border-left: 3px solid #c9a961; padding-left: 1rem; margin-top: 2rem; }\n'
+ '  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.8rem; }\n'
+ '  .stat { background: #141822; border: 1px solid #2a2f3a; padding: 0.8rem; text-align: center; }\n'
+ '  .stat .name { font-size: 0.65rem; letter-spacing: 0.2em; color: #8a7d5a; }\n'
+ '  .stat .val { font-size: 2rem; font-family: Georgia, "Times New Roman", serif; color: #c9a961; }\n'
+ '  .stat .mod { font-size: 0.9rem; color: #d4c896; }\n'
+ '  table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; }\n'
+ '  td { padding: 0.35rem 0.5rem; border-bottom: 1px dashed #2a2f3a; }\n'
+ '  ul { list-style: none; padding-left: 0; }\n'
+ '  ul li { padding: 0.3rem 0; border-bottom: 1px dashed #2a2f3a; }\n'
+ '  ul li::before { content: "◆ "; color: #c9a961; }\n'
+ '  .nota { background: #141822; border-left: 3px solid #c9a961; padding: 1rem; font-size: 0.85rem; line-height: 1.7; }\n'
+ '  .alinhamento-bar { height: 30px; background: linear-gradient(90deg, #cc2936 0%, #8b0000 30%, #1a1a2e 50%, #4a90e2 70%, #ecf0f1 100%); position: relative; border: 1px solid #c9a961; margin-top: 1rem; }\n'
+ '  .alinhamento-marker { position: absolute; top: -5px; bottom: -5px; width: 4px; background: #c9a961; box-shadow: 0 0 10px #c9a961; left: ' + (((char.alinhamento + 100) / 200) * 100) + '%; }\n'
+ '  .badge { display: inline-block; padding: 0.5rem 1rem; background: ' + al.color + '22; border: 1px solid ' + al.color + '; color: ' + al.color + '; font-family: Georgia, "Times New Roman", serif; letter-spacing: 0.15em; font-size: 0.85rem; }\n'
+ '  p { line-height: 1.6; }\n'
+ '  .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-top: 1rem; }\n'
+ '  .meta div { padding: 0.6rem; background: #141822; border-left: 2px solid #c9a961; }\n'
+ '  .meta strong { color: #c9a961; letter-spacing: 0.1em; font-size: 0.8rem; }\n'
+ '  .dados { margin-top: 2rem; padding: 1rem; background: #05070c; border: 1px dashed #2a2f3a; color: #4a5568; font-family: monospace; font-size: 0.6rem; word-break: break-all; }\n'
+ '  @media print { body { background: white; color: black; } .ficha { border: 1px solid #333; box-shadow: none; } .dados { display: none; } }\n'
+ '</style>\n</head>\n<body>\n<div class="ficha">\n'
+ '  <h1>' + (char.nome || 'Sem Nome') + '</h1>\n'
+ '  <div class="sub">FICHA DE PERSONAGEM ─ STAR WARS 5e ─ ERA CLONE WARS</div>\n'
+ '  <div class="meta">\n'
+ '    <div><strong>JOGADOR</strong><br>' + (char.jogador || '—') + '</div>\n'
+ '    <div><strong>' + (char.tipoSer === 'organico' ? 'ESPÉCIE' : 'CHASSI') + '</strong><br>' + (especieData?.nome || '—') + '</div>\n'
+ '    <div><strong>VOCAÇÃO</strong><br>' + (vocData?.nome || '—') + '</div>\n'
+ '    <div><strong>NÍVEL</strong><br>' + char.nivel + ' <span style="color:#8a7d5a;font-size:0.8em;">(' + char.xp.toLocaleString() + ' XP)</span></div>\n'
+ '  </div>\n'
+ '  <h2>ATRIBUTOS</h2>\n  <div class="grid">'
+ ATTRIBUTES.map(a => '<div class="stat"><div class="name">' + a.abbr + '</div><div class="val">' + atr[a.id] + '</div><div class="mod">' + sinal(mod(atr[a.id])) + '</div></div>').join('')
+ '</div>\n'
+ '  <h2>COMBATE</h2>\n'
+ '  <p><strong>HP:</strong> ' + hpMaximo + ' &nbsp;|&nbsp; <strong>Proficiência:</strong> ' + sinal(profBonus(char.nivel)) + ' &nbsp;|&nbsp; <strong>Velocidade:</strong> ' + (especieData?.velocidade || 9) + 'm &nbsp;|&nbsp; <strong>Tamanho:</strong> ' + (especieData?.tamanho || 'Médio') + '</p>\n'
+ '  <table>' + linhasCombate + '</table>\n'
+ (cdForca ? '  <p style="margin-top:0.8rem;"><strong>CD para resistir aos seus poderes da Força:</strong> ' + cdForca + '</p>\n' : '')
+ '  <h2>PERÍCIAS</h2>\n  <table>' + linhasPericias + '</table>\n'
+ '  <h2>COMO ESTES NÚMEROS FUNCIONAM</h2>\n'
+ '  <div class="nota">'
+ '<strong style="color:#c9a961;">Perícia</strong> = mod do atributo + bônus de proficiência (só se treinada) + aptidão da vocação. As três parcelas somam.<br>'
+ 'Exemplo: Sentinela nível 1, DES 16, treinou Sigilo → +3 (mod) +2 (proficiência) +2 (aptidão de furtividade) = <strong>+7</strong>. '
+ 'Sem ter treinado Sigilo seria +5 — a aptidão da vocação vale de qualquer jeito, o bônus de proficiência não.<br><br>'
+ '<strong style="color:#c9a961;">Ataque</strong> = mod do atributo + bônus de proficiência + aptidão. Se a vocação não lista aquela aptidão, você não tem treinamento e leva só o mod.<br><br>'
+ '<strong style="color:#c9a961;">Bônus de proficiência</strong>: +2 (níveis 1-4), +3 (5-8), +4 (9-12), +5 (13-16), +6 (17-20).'
+ '</div>\n'
+ '  <h2>TRAITS DE ORIGEM</h2>\n' + ul([...(especieData?.traits || []), ...traitsPlaneta], '—')
+ secaoGalaxia
+ (char.tipoSer === 'droid' ? '  <h2>MODIFICAÇÕES DROID</h2>\n' + ul(char.droidMods.map(m => { const d = DROID_MODS.find(x => x.id === m); return d ? '<strong>' + d.nome + '</strong> — ' + d.desc : ''; }).filter(Boolean), '(nenhuma)') : '')
+ (vocData?.forcaUser ? '  <h2>PODERES DA FORÇA</h2>\n' + ul(char.poderesForca, '(nenhum)') : '')
+ '  <h2>EQUIPAMENTO</h2>\n' + secaoBastao
+ '  <p><strong>Sabres:</strong></p>' + ul(sabresHtml, '(nenhum — ainda não conquistou)')
+ '  <p><strong>Blasters:</strong></p>' + ul(char.armasBlaster.map(comDano), '(nenhum)')
+ '  <p><strong>Corpo a corpo:</strong></p>' + ul(char.armasCorpo.map(comDano), '(nenhum)')
+ '  <p><strong>Armaduras:</strong></p>' + ul(char.armaduras, '(nenhum)')
+ '  <p><strong>Utilitários:</strong></p>' + ul([...cabos, ...char.utilitarios], '(nenhum)')
+ '  <p><strong>Créditos:</strong></p>' + ul([restante.toLocaleString('pt-BR') + ' cr sobrando (de ' + orcamento(char).toLocaleString('pt-BR') + ')'], '0')
+ alinhamentoHtml
+ '  <h2>HISTÓRIA</h2>\n'
+ '  <p><strong>Aparência:</strong> ' + (char.aparencia || '—') + '</p>\n'
+ '  <p><strong>Personalidade:</strong> ' + (char.personalidade || '—') + '</p>\n'
+ '  <p><strong>Background:</strong> ' + (char.background || '—') + '</p>\n'
+ '  <p><strong>Objetivos:</strong> ' + (char.objetivos || '—') + '</p>\n'
+ '  <p style="text-align:center;font-family:Georgia,serif;letter-spacing:0.3em;color:#c9a961;margin-top:3rem;border-top:1px solid #c9a961;padding-top:1.5rem;">QUE A FORÇA ESTEJA COM VOCÊ</p>\n'
+ '  <div class="dados">DADOS DA FICHA (para recarregar no criador):<br>' + MARCADOR_INICIO + FICHA_VERSAO + ':' + serializarFicha(char) + '&gt;&gt;&gt;</div>\n'
+ '</div>\n</body>\n</html>';

    downloadFile(html, (char.nome || 'personagem').replace(/\s+/g, '_') + '_ficha.html', 'text/html');
  };

  // No artefato do claude.ai o download passa pela capacidade "downloads" (o visualizador pede
  // confirmação). Fora dele, ou se o jogador recusar, abre a janela com o texto para copiar.
  const downloadFile = (content, filename, type) => {
    const mostrar = () => setExportModal({ content, filename, type });
    if (!downloadsCap) return mostrar();
    downloadsCap.save({ filename, data: content }).catch(mostrar);
  };

  // ====== UI ======
  return (
    <div style={{ fontFamily: "'Trebuchet MS', 'Helvetica Neue', Arial, sans-serif", background: 'radial-gradient(ellipse at top, #1a0e1a 0%, #050709 60%, #000 100%)', minHeight: '100vh', color: '#d4c896', padding: '2rem 1rem' }}>
      <style>{`
        .sw-title { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; letter-spacing: 0.3em; }
        .sw-mono { font-family: 'Courier New', Consolas, monospace; font-weight: 700; letter-spacing: 0.15em; }
        .sw-btn { font-family: 'Courier New', Consolas, monospace; font-weight: 700; letter-spacing: 0.2em; font-size: 0.7rem; padding: 0.75rem 1.5rem; border: 1px solid #c9a961; background: transparent; color: #c9a961; cursor: pointer; transition: all 0.25s; text-transform: uppercase; }
        .sw-btn:hover:not(:disabled) { background: #c9a961; color: #0a0e1a; box-shadow: 0 0 20px rgba(201,169,97,0.5); }
        .sw-btn:focus-visible { outline: 2px solid #d4c896; outline-offset: 2px; }
        .sw-btn:disabled { opacity: 0.3; cursor: not-allowed; border-color: #444; color: #555; }
        .sw-btn-primary { background: #c9a961; color: #0a0e1a; }
        .sw-btn-primary:hover { background: #d4c896; box-shadow: 0 0 25px rgba(201,169,97,0.6); }
        .sw-card { background: linear-gradient(180deg, rgba(13,17,25,0.95), rgba(8,11,18,0.95)); border: 1px solid #2a2f3a; padding: 1rem; cursor: pointer; transition: all 0.2s; }
        .sw-card:hover { border-color: #c9a961; box-shadow: 0 0 18px rgba(201,169,97,0.25); transform: translateY(-2px); }
        .sw-card.selected { border-color: #c9a961; background: linear-gradient(180deg, rgba(201,169,97,0.12), rgba(13,17,25,0.95)); box-shadow: 0 0 20px rgba(201,169,97,0.3); }
        .sw-input { background: #0a0e15; border: 1px solid #2a2f3a; color: #d4c896; padding: 0.6rem 0.8rem; font-family: inherit; width: 100%; font-size: 0.95rem; }
        .sw-input:focus { outline: none; border-color: #c9a961; box-shadow: 0 0 0 1px #c9a961; }
        .stepper-dot { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #444; display: inline-flex; align-items: center; justify-content: center; font-size: 0.8rem; color: #666; cursor: pointer; transition: all 0.2s; }
        .stepper-dot.active { border-color: #c9a961; background: #c9a961; color: #0a0e1a; box-shadow: 0 0 12px #c9a961; }
        .stepper-dot.done { border-color: #c9a961; color: #c9a961; }
        @keyframes pulseGlow { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
        .pulse { animation: pulseGlow 2.5s ease-in-out infinite; }
        @keyframes scanline { from { background-position: 0 0; } to { background-position: 0 4px; } }
        .scanlines::before { content:''; position:absolute; inset:0; pointer-events:none; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(201,169,97,0.03) 2px, rgba(201,169,97,0.03) 4px); animation: scanline 8s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .pulse, .scanlines::before { animation: none; } }
      `}</style>

      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '2.5rem', position: 'relative' }}>
          <div className="sw-mono" style={{ color: '#8a7d5a', fontSize: '0.65rem', marginBottom: '0.6rem' }}>
            ◆ ARQUIVOS DA ORDEM JEDI ─ CORUSCANT ─ ACESSO RESTRITO ◆
          </div>
          <h1 className="sw-title pulse" style={{ color: '#c9a961', fontSize: 'clamp(1.5rem, 4vw, 2.4rem)', margin: 0, textShadow: '0 0 30px rgba(201,169,97,0.4)' }}>
            CRIADOR DE PERSONAGEM
          </h1>
          <div className="sw-mono" style={{ color: '#d4c896', fontSize: '0.8rem', marginTop: '0.4rem', letterSpacing: '0.4em' }}>
            STAR WARS 5e ─ GUERRAS CLÔNICAS
          </div>
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #c9a961, transparent)', marginTop: '1.5rem' }} />
        </header>

        <div style={{ textAlign: 'center', marginBottom: '1rem', display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="sw-btn" onClick={() => setShowHelp(!showHelp)}>
            {showHelp ? '✕ Fechar guia' : '📖 Como funciona este criador?'}
          </button>
          <button className="sw-btn" onClick={() => { setImportErro(''); setImportOk(''); setImportModal(true); }}>
            📂 Carregar ficha salva
          </button>
        </div>

        {showHelp && (
          <div style={{ background: 'linear-gradient(180deg, rgba(201,169,97,0.08), rgba(10,14,21,0.95))', border: '1px solid #c9a961', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 className="sw-title" style={{ color: '#c9a961', fontSize: '1.1rem', marginTop: 0 }}>GUIA RÁPIDO</h3>

            <h4 className="sw-mono" style={{ color: '#3fb950', fontSize: '0.75rem', marginTop: '1.2rem', marginBottom: '0.4rem' }}>━ SALVAR E CONTINUAR DEPOIS ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Toda ficha exportada carrega um <strong style={{ color: '#c9a961' }}>bloco de dados</strong> no rodapé. Para atualizar o personagem entre sessões, clique em <strong>Carregar ficha salva</strong>, cole o TXT inteiro (ou anexe o arquivo), e tudo volta exatamente como estava. O bloco não pode ser editado à mão — se ele for cortado, a ficha não carrega. Fichas geradas antes desta versão não têm o bloco e precisam ser refeitas uma última vez.
            </div>

            <h4 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ COMO OS TESTES FUNCIONAM ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              <strong style={{ color: '#c9a961' }}>Perícia</strong> = modificador do atributo + bônus de proficiência (só se você treinou a perícia) + aptidão da vocação. As três parcelas <strong>somam</strong>.
              <div style={{ marginTop: '0.6rem', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', borderLeft: '3px solid #c9a961' }}>
                Sentinela nível 1 com DES 16 que treinou Sigilo:<br />
                +3 (mod DES) +2 (proficiência) +2 (aptidão de furtividade) = <strong style={{ color: '#c9a961' }}>+7</strong><br />
                <span style={{ color: '#8a7d5a' }}>Sem treinar Sigilo seria +5. A aptidão da vocação vale sempre; o bônus de proficiência só com treino.</span>
              </div>
              <div style={{ marginTop: '0.6rem' }}>
                <strong style={{ color: '#c9a961' }}>Ataque</strong> = mod do atributo + bônus de proficiência + aptidão. Se a vocação não lista aquela aptidão, você é destreinado e leva só o mod — é por isso que um Senador com sabre é uma péssima ideia.
              </div>
              <div style={{ marginTop: '0.6rem' }}>
                <strong style={{ color: '#c9a961' }}>Bônus de proficiência</strong> por nível: +2 (1-4), +3 (5-8), +4 (9-12), +5 (13-16), +6 (17-20).
              </div>
            </div>

            <h4 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ AS 10 ETAPAS ━</h4>
            <ul style={{ paddingLeft: '1.2rem', color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              <li><strong style={{ color: '#c9a961' }}>Identidade:</strong> nome, jogador, XP (o nível vem dele) e tipo de ser.</li>
              <li><strong style={{ color: '#c9a961' }}>Origem:</strong> espécie (19) ou chassi de droid (11) + modificações, planeta natal (30, cada um dá +1 numa perícia) e lado na guerra.</li>
              <li><strong style={{ color: '#c9a961' }}>Vocação:</strong> 10 classes oficiais + 14 arquétipos Clone Wars + 11 exclusivas de droid. O painel de promoção fica aqui.</li>
              <li><strong style={{ color: '#c9a961' }}>Atributos:</strong> bônus de espécie/chassi aplicam automaticamente. Toda espécie dá +4 no total; todo chassi dá +3.</li>
              <li><strong style={{ color: '#c9a961' }}>Habilidades:</strong> a quantidade de perícias treinadas depende da vocação (3 na maioria, 4 no Erudito, 5 no Mestre Sith). As recomendadas têm ★.</li>
              <li><strong style={{ color: '#c9a961' }}>Força:</strong> só para sensitivos. Espécies onde isso é raro mostram aviso; clones não podem.</li>
              <li><strong style={{ color: '#c9a961' }}>Equipamento:</strong> loja com créditos (o orçamento vem da vocação, do lado e do nível). Aprendizes usam bastão de treinamento. O cristal kyber próprio só chega no nível {KYBER_NIVEL} ou quando o mestre der em jogo; até lá o sabre é só o cabo.</li>
              <li><strong style={{ color: '#c9a961' }}>Alinhamento / Lealdade:</strong> orgânicos respondem o questionário moral; droids respondem o de diretivas.</li>
              <li><strong style={{ color: '#c9a961' }}>História:</strong> aparência, personalidade, background, objetivos.</li>
              <li><strong style={{ color: '#c9a961' }}>Ficha Final:</strong> revisão e exportação em TXT, HTML ou JSON.</li>
            </ul>

            <h4 className="sw-mono" style={{ color: '#4a90e2', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ PROGRESSÃO JEDI/SITH ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Usuários da Força não nascem mestres. São <strong style={{ color: '#c9a961' }}>3 estágios</strong>:
              <div style={{ marginTop: '0.6rem', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', borderLeft: '3px solid #4a90e2' }}>
                <div><span style={{ color: '#85c1e9' }}>● Nv 1-5 — Padawan / Acólito Sith:</span> bastão de treinamento, dano reduzido, sem sabre real.</div>
                <div style={{ marginTop: '0.3rem' }}><span style={{ color: '#4a90e2' }}>● Nv 6-11 — Cavaleiro Jedi / Lorde Sith:</span> ao chegar no nível 6, vá em <em>Vocação</em> e clique "Promover". Ganha sabre próprio.</div>
                <div style={{ marginTop: '0.3rem' }}><span style={{ color: '#c9a961' }}>● Nv 12+ — Mestre Jedi / Mestre Sith (Darth):</span> topo da progressão.</div>
              </div>
              <div style={{ marginTop: '0.6rem', fontSize: '0.8rem' }}>
                O nível sobe sozinho conforme o DM concede XP na etapa <em>Identidade</em>. <strong style={{ color: '#3fb950' }}>Promover não zera mais o alinhamento</strong> — o progresso moral da campanha é preservado.
              </div>
            </div>

            <h4 className="sw-mono" style={{ color: '#cc2936', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ SISTEMA LUZ vs SOMBRIO ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Escala de <strong>−100 (Sith puro) a +100 (Jedi puro)</strong>, dividida em duas partes: a <strong>base</strong> (questionário de 12 perguntas + vocação de origem) e o <strong>delta</strong> (tudo que você fez na campanha). Ações más caem rápido: matar prisioneiro −15, massacre −25. <strong style={{ color: '#cc2936' }}>Force Choke, Raio da Força e Drenar Vida são SEMPRE sombrios</strong> — a intenção não muda o ato. Atos bons rendem pouco (perdoar inimigo +4), mas sacrifícios extremos (+15, +25) e redenções (+40) resgatam. Abaixo de −40 aparece aviso; abaixo de −70 só um ato extremo te traz de volta.
            </div>

            <h4 className="sw-mono" style={{ color: '#3fb950', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ SISTEMA DE XP ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Subir de nível é <strong style={{ color: '#e67e22' }}>caro</strong> de propósito: 400 XP acumulados para o nível 2, 1.040 para o 3, 2.064 para o 4, e por aí. O nível 10 pede cerca de 45 mil; depois disso cada nível custa +10.000 fixos. <strong>Recomendação:</strong> 50 a 200 XP por sessão. Ficar várias sessões no mesmo nível é o comportamento esperado.
            </div>

            <h4 className="sw-mono" style={{ color: '#e67e22', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ RESTRIÇÕES DE ESPÉCIE / TIPO ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              <ul style={{ paddingLeft: '1.2rem', marginTop: '0.3rem' }}>
                <li><strong style={{ color: '#cc2936' }}>Clones</strong> não podem ser Jedi nem Sith: genética modificada e chip inibidor bloqueiam o treinamento.</li>
                <li><strong style={{ color: '#cc2936' }}>Droids</strong> não têm midi-chlorians, então nada de Força — e não podem ser Soldado, ARC ou Comandante Clone.</li>
                <li><strong style={{ color: '#cc2936' }}>Não-clones</strong> não podem ocupar as vocações exclusivas da Grande Armada da República.</li>
                <li><strong style={{ color: '#e67e22' }}>Espécies raras na Ordem</strong> (Wookiee, Trandoshan, Rodian e outras) podem ser sensitivas — Gungi existe — mas o criador avisa para você combinar com o DM.</li>
              </ul>
              Cards bloqueados aparecem desabilitados com o motivo. Trocar de espécie depois limpa a vocação incompatível.
            </div>

            <h4 className="sw-mono" style={{ color: '#e67e22', fontSize: '0.75rem', marginTop: '1.4rem', marginBottom: '0.4rem' }}>━ DROIDS ━</h4>
            <div style={{ color: '#a8987a', fontSize: '0.85rem', lineHeight: 1.7 }}>
              Droids escolhem um <strong>chassi</strong> e instalam modificações. Todo chassi dá +3 líquido em atributos e 2 modificações: eles diferem no formato, não na potência. No lugar do alinhamento moral, droids têm <strong style={{ color: '#3fb950' }}>diretivas de lealdade</strong> — República, CSI, Submundo e Autonomia, somando 100 pontos entre si. Um droid com Autonomia alta é uma anomalia perseguida pelos dois lados da guerra.
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '2rem' }}>
          {steps.map((s, i) => (
            <div key={s.id} onClick={() => goTo(i)} title={s.nome} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
              <div className={`stepper-dot ${i === step ? 'active' : i < step ? 'done' : ''}`}>{s.icon}</div>
              <div className="sw-mono" style={{ fontSize: '0.55rem', marginTop: '0.3rem', color: i === step ? '#c9a961' : '#666' }}>{s.nome}</div>
            </div>
          ))}
        </div>

        <main className="scanlines" style={{ position: 'relative', minHeight: '60vh', border: '1px solid #2a2f3a', background: 'rgba(10,14,21,0.7)', padding: '2rem' }}>
          {step === 0 && <StepIdentidade char={char} setChar={setChar} />}
          {step === 1 && <StepOrigem char={char} setChar={setChar} />}
          {step === 2 && <StepVocacao char={char} setChar={setChar} />}
          {step === 3 && <StepAtributos char={char} setChar={setChar} atributosFinais={atributosFinais} mod={mod} />}
          {step === 4 && <StepHabilidades char={char} setChar={setChar} pericias={pericias} />}
          {step === 5 && <StepForca char={char} setChar={setChar} cdForca={cdForca} />}
          {step === 6 && <StepEquipamento char={char} setChar={setChar} />}
          {step === 7 && <StepAlinhamento char={char} setChar={setChar} al={al} />}
          {step === 8 && <StepHistoria char={char} setChar={setChar} />}
          {step === 9 && <StepFinal char={char} atributosFinais={atributosFinais} mod={mod} al={al} hpMaximo={hpMaximo} pericias={pericias} combates={combates} cdForca={cdForca} exportTxt={exportTxt} exportHtml={exportHtml} exportJson={exportJson} />}
        </main>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
          <button className="sw-btn" onClick={() => goTo(step - 1)} disabled={step === 0}>◄ Anterior</button>
          <div className="sw-mono" style={{ fontSize: '0.7rem', color: '#8a7d5a', display: 'flex', alignItems: 'center' }}>
            ETAPA {step + 1} / {steps.length}
          </div>
          <button className="sw-btn sw-btn-primary" onClick={() => goTo(step + 1)} disabled={step === steps.length - 1}>Próximo ►</button>
        </div>

        <footer style={{ textAlign: 'center', marginTop: '2.5rem', color: '#555', fontSize: '0.75rem', letterSpacing: '0.2em' }} className="sw-mono">
          ◆ QUE A FORÇA ESTEJA COM VOCÊ ◆
        </footer>
      </div>

      {/* ===== MODAL: CARREGAR FICHA ===== */}
      {importModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setImportModal(false); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <div style={{ background: '#0d1119', border: '2px solid #c9a961', maxWidth: 760, width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 0 40px rgba(201,169,97,0.4)' }}>
            <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid #c9a96155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div>
                <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.1rem' }}>📂 CARREGAR FICHA</div>
                <div style={{ fontSize: '0.75rem', color: '#8a7d5a' }}>Continue de onde parou na última sessão</div>
              </div>
              <button onClick={() => setImportModal(false)} className="sw-btn" style={{ padding: '0.4rem 0.8rem' }}>✕ Fechar</button>
            </div>

            <div style={{ padding: '0.9rem 1.2rem', background: 'rgba(74,144,226,0.08)', borderBottom: '1px solid #2a2f3a', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.6 }}>
              Cole o conteúdo do arquivo <code style={{ color: '#c9a961' }}>_ficha.txt</code> (ou <code style={{ color: '#c9a961' }}>.json</code>) na caixa abaixo, ou anexe o arquivo direto. Pode colar o arquivo inteiro — eu acho o bloco de dados sozinho.
            </div>

            <div style={{ padding: '1rem 1.2rem', flex: 1, overflow: 'auto' }}>
              <textarea
                className="sw-input"
                value={importTexto}
                onChange={(e) => { setImportTexto(e.target.value); setImportErro(''); }}
                placeholder="Cole aqui o conteúdo da ficha..."
                style={{ height: '32vh', fontFamily: "'Courier New', monospace", fontSize: '0.75rem', resize: 'vertical' }}
              />
              <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="sw-btn sw-btn-primary" onClick={() => aplicarImport(importTexto)} disabled={!importTexto.trim()}>
                  ✓ Carregar
                </button>
                <button className="sw-btn" onClick={() => fileRef.current && fileRef.current.click()}>
                  📎 Anexar arquivo
                </button>
                <input ref={fileRef} type="file" accept=".txt,.json,.html,text/plain,application/json" onChange={aoEscolherArquivo} style={{ display: 'none' }} />
              </div>

              {importErro && (
                <div style={{ marginTop: '0.9rem', padding: '0.8rem', border: '1px solid #cc2936', background: 'rgba(204,41,54,0.1)', color: '#e8a0a6', fontSize: '0.85rem', lineHeight: 1.5 }}>
                  {importErro}
                </div>
              )}
              {importOk && (
                <div style={{ marginTop: '0.9rem', padding: '0.8rem', border: '1px solid #3fb950', background: 'rgba(63,185,80,0.1)', color: '#8ee79c', fontSize: '0.85rem' }}>
                  ✓ {importOk}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: EXPORTAR FICHA ===== */}
      {exportModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setExportModal(null); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <div style={{ background: '#0d1119', border: '2px solid #c9a961', maxWidth: 900, width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 0 40px rgba(201,169,97,0.4)' }}>
            <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid #c9a96155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.1rem' }}>📋 EXPORTAR FICHA</div>
                <div style={{ fontSize: '0.75rem', color: '#8a7d5a' }}>Arquivo: <strong>{exportModal.filename}</strong></div>
              </div>
              <button onClick={() => setExportModal(null)} className="sw-btn" style={{ padding: '0.4rem 0.8rem' }}>✕ Fechar</button>
            </div>

            <div style={{ padding: '0.8rem 1.2rem', background: 'rgba(74,144,226,0.08)', borderBottom: '1px solid #2a2f3a', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.5 }}>
              💡 <strong style={{ color: '#4a90e2' }}>Se o download não começou sozinho:</strong>
              <br />• <strong>Desktop:</strong> "📋 Copiar tudo" → cole no Bloco de Notas → Salvar como <code style={{ color: '#c9a961' }}>{exportModal.filename}</code>
              <br />• <strong>Mobile:</strong> "📋 Copiar tudo" → cole no app de Notas
              <br />• Guarde este arquivo: é ele que você vai colar em "Carregar ficha" na próxima sessão.
            </div>

            <div style={{ flex: 1, overflow: 'auto' }}>
              <textarea
                readOnly
                value={exportModal.content}
                onClick={(e) => e.target.select()}
                style={{ width: '100%', height: '50vh', background: '#0a0e15', color: '#d4c896', border: 'none', padding: '1rem', fontFamily: "'Courier New', Consolas, monospace", fontSize: '0.78rem', resize: 'none', whiteSpace: 'pre', overflowWrap: 'normal', overflowX: 'auto' }}
              />
            </div>

            <div style={{ padding: '1rem 1.2rem', borderTop: '1px solid #c9a96155', display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button
                className="sw-btn sw-btn-primary"
                onClick={() => {
                  const avisar = () => alert('✓ Copiado! Cole num editor de texto e salve.');
                  const fallbackCopy = () => {
                    const ta = document.querySelector('textarea[readonly]');
                    if (!ta) return;
                    ta.select();
                    ta.setSelectionRange(0, 999999);
                    try { document.execCommand('copy'); avisar(); }
                    catch (e) { alert('⚠ Copie manualmente: o texto já está selecionado (Ctrl+C / Cmd+C).'); }
                  };
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(exportModal.content).then(avisar, fallbackCopy);
                  } else {
                    fallbackCopy();
                  }
                }}
              >
                📋 Copiar tudo
              </button>
              <button
                className="sw-btn"
                onClick={() => {
                  try {
                    const dataUrl = 'data:' + exportModal.type + ';charset=utf-8;base64,' + b64Encode(exportModal.content);
                    const win = window.open(dataUrl, '_blank');
                    if (!win) alert('⚠ Pop-ups bloqueados. Libere pop-ups deste site ou use Copiar.');
                  } catch (e) {
                    alert('Não consegui abrir a nova aba. Use Copiar.');
                  }
                }}
              >
                🔗 Abrir em nova aba
              </button>
              <button
                className="sw-btn"
                onClick={() => {
                  try {
                    const dataUrl = 'data:' + exportModal.type + ';charset=utf-8;base64,' + b64Encode(exportModal.content);
                    const a = document.createElement('a');
                    a.href = dataUrl;
                    a.download = exportModal.filename;
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    setTimeout(() => { try { document.body.removeChild(a); } catch (e) {} }, 100);
                  } catch (e) {
                    alert('O download falhou. Use Copiar.');
                  }
                }}
              >
                📥 Tentar baixar de novo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============== SUB-COMPONENTES POR ETAPA ==============

function StepHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h2 className="sw-title" style={{ color: '#c9a961', fontSize: '1.4rem', margin: 0, borderLeft: '4px solid #c9a961', paddingLeft: '1rem' }}>{title}</h2>
      {sub && <p style={{ color: '#8a7d5a', fontSize: '0.85rem', marginLeft: '1.2rem', marginTop: '0.4rem' }}>{sub}</p>}
    </div>
  );
}

function StepIdentidade({ char, setChar }) {
  const info = xpParaProximoNivel(char.nivel, char.xp);
  const pctNivel = info.proximo ? Math.min(100, ((info.atual - info.inicioNivel) / (info.meta - info.inicioNivel)) * 100) : 100;
  // O nível é recalculado sozinho pelo efeito lá em cima; aqui só mexemos no XP.
  const ganharXp = (n) => setChar(c => ({ ...c, xp: Math.max(0, (c.xp || 0) + n) }));

  return (
    <div>
      <StepHeader title="◈ IDENTIDADE" sub="O começo de toda lenda." />
      <div style={{ display: 'grid', gap: '1.2rem', maxWidth: 700 }}>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>NOME DO PERSONAGEM</label>
          <input className="sw-input" value={char.nome} onChange={e => setChar({ ...char, nome: e.target.value })} placeholder="ex: Voss Karr, Aayla Secura, CT-7567..." />
        </div>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>NOME DO JOGADOR</label>
          <input className="sw-input" value={char.jogador} onChange={e => setChar({ ...char, jogador: e.target.value })} />
        </div>

        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>NÍVEL E EXPERIÊNCIA</label>
          <div style={{ marginTop: '0.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center', minWidth: 60 }}>
                <div className="sw-title" style={{ color: '#c9a961', fontSize: '2.4rem', lineHeight: 1 }}>{char.nivel}</div>
                <div className="sw-mono" style={{ fontSize: '0.55rem', color: '#8a7d5a', marginTop: '0.2rem' }}>PROF {profBonus(char.nivel) >= 0 ? '+' : ''}{profBonus(char.nivel)}</div>
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: '0.78rem', color: '#a8987a', marginBottom: '0.2rem' }}>
                  XP: <strong style={{ color: '#c9a961' }}>{char.xp.toLocaleString()}</strong>
                  {info.proximo && <> · Próximo nível em <strong style={{ color: '#e67e22' }}>{info.faltam.toLocaleString()}</strong> XP</>}
                  {!info.proximo && <span style={{ color: '#c9a961' }}> · NÍVEL MÁXIMO</span>}
                </div>
                <div style={{ position: 'relative', height: 8, background: '#1a1f2a', border: '1px solid #2a2f3a' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pctNivel}%`, background: 'linear-gradient(90deg, #c9a961, #e67e22)', transition: 'width 0.4s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: '#666', marginTop: '0.2rem' }} className="sw-mono">
                  <span>{info.inicioNivel.toLocaleString()}</span>
                  {info.proximo && <span>NV {info.proximo}: {info.meta.toLocaleString()}</span>}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.7rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="sw-mono" style={{ fontSize: '0.65rem', color: '#8a7d5a' }}>GANHAR XP:</span>
              {[50, 100, 250, 500, 1000].map(amt => (
                <button key={amt} className="sw-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem' }} onClick={() => ganharXp(amt)}>+{amt}</button>
              ))}
              {[100, 500].map(amt => (
                <button key={`m${amt}`} className="sw-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem', borderColor: '#e67e22', color: '#e67e22' }} onClick={() => ganharXp(-amt)}>−{amt}</button>
              ))}
              {!char.confirmReset && (
                <button className="sw-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem', borderColor: '#cc2936', color: '#cc2936' }} onClick={() => setChar(c => ({ ...c, confirmReset: true }))}>RESET</button>
              )}
              {char.confirmReset && (
                <>
                  <span style={{ fontSize: '0.7rem', color: '#cc2936' }}>Tem certeza?</span>
                  <button className="sw-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem', borderColor: '#cc2936', color: '#fff', background: '#cc2936' }} onClick={() => setChar(c => ({ ...c, xp: 0, confirmReset: false }))}>SIM, RESETAR</button>
                  <button className="sw-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem' }} onClick={() => setChar(c => ({ ...c, confirmReset: false }))}>Cancelar</button>
                </>
              )}
            </div>

            <div style={{ fontSize: '0.72rem', color: '#8a7d5a', marginTop: '0.5rem', fontStyle: 'italic', lineHeight: 1.5 }}>
              💡 <strong>Progressão difícil:</strong> 1→2 leva 400 XP, mas o nível 10 pede <strong>~45.000 XP</strong> acumulados. Considere 50-200 XP por sessão, não 1000+. <strong style={{ color: '#3fb950' }}>O nível é calculado a partir do XP</strong> — não existe editar os dois em separado. <strong style={{ color: '#4a90e2' }}>Usuários da Força</strong> (Padawan/Acólito) liberam a promoção ao bater nível 6.
            </div>
          </div>
        </div>

        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961', marginBottom: '0.6rem', display: 'block' }}>TIPO DE SER</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div className={`sw-card ${char.tipoSer === 'organico' ? 'selected' : ''}`} onClick={() => setChar({ ...char, tipoSer: 'organico', chassi: '', droidMods: [] })}>
              <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.1rem' }}>ORGÂNICO</div>
              <div style={{ fontSize: '0.85rem', color: '#8a7d5a', marginTop: '0.3rem' }}>Carne, sangue, e talvez Força fluindo nas veias.</div>
            </div>
            <div className={`sw-card ${char.tipoSer === 'droid' ? 'selected' : ''}`} onClick={() => setChar({ ...char, tipoSer: 'droid', especie: '', bonusEscolhidos: [] })}>
              <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.1rem' }}>DROID</div>
              <div style={{ fontSize: '0.85rem', color: '#8a7d5a', marginTop: '0.3rem' }}>Servocomandos, processadores, e zero conexão com a Força.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== VISUAL DOS DROIDS (imagem com fallback pra SVG) ==============
function DroidVisual({ chassi, size = 80 }) {
  const [imgError, setImgError] = useState(false);
  // artefato não carrega imagem de outro site: vai direto para o desenho em SVG
  const urlImagem = null;

  if (urlImagem && !imgError) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, overflow: 'hidden', background: 'radial-gradient(circle, rgba(201,169,97,0.1), transparent)' }}>
        <img
          src={urlImagem}
          alt={DROID_CHASSIS[chassi]?.nome || chassi}
          onError={() => setImgError(true)}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 6px rgba(201,169,97,0.3))' }}
        />
      </div>
    );
  }

  return <DroidSvg chassi={chassi} size={size} />;
}

// ============== SVG ART DOS DROIDS (fallback) ==============
function DroidSvg({ chassi, size = 80 }) {
  const gold = "#c9a961";
  const goldDim = "#8a7d5a";
  const dark = "#1a1f2a";
  const stroke = { stroke: gold, strokeWidth: 1.5, fill: 'none' };
  const fill = { fill: gold, stroke: 'none' };
  const fillDim = { fill: goldDim, stroke: 'none' };
  const w = size, h = size;

  const svgs = {
    protocolo: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <ellipse cx="50" cy="35" rx="22" ry="26" {...stroke} fill={dark} />
        <ellipse cx="42" cy="32" rx="4" ry="6" {...fill} />
        <ellipse cx="58" cy="32" rx="4" ry="6" {...fill} />
        <rect x="44" y="45" width="12" height="3" {...fillDim} />
        <rect x="42" y="58" width="16" height="2" {...fillDim} />
        <path d="M 28 60 L 30 90 L 70 90 L 72 60" {...stroke} />
        <path d="M 35 90 L 35 95 M 65 90 L 65 95" {...stroke} />
        <circle cx="50" cy="70" r="3" {...fill} />
      </svg>
    ),
    astromech: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <path d="M 30 35 Q 30 18 50 18 Q 70 18 70 35 Z" {...stroke} fill={dark} />
        <circle cx="50" cy="28" r="4" {...fill} />
        <rect x="44" y="33" width="3" height="2" {...fillDim} />
        <rect x="53" y="33" width="3" height="2" {...fillDim} />
        <rect x="30" y="36" width="40" height="40" {...stroke} fill={dark} />
        <rect x="34" y="42" width="4" height="6" {...fillDim} />
        <rect x="42" y="42" width="4" height="6" {...fillDim} />
        <rect x="50" y="42" width="4" height="6" {...fillDim} />
        <rect x="58" y="42" width="4" height="6" {...fillDim} />
        <circle cx="50" cy="60" r="5" {...stroke} />
        <rect x="22" y="55" width="8" height="35" {...stroke} fill={dark} />
        <rect x="70" y="55" width="8" height="35" {...stroke} fill={dark} />
        <rect x="20" y="88" width="12" height="4" {...fill} />
        <rect x="68" y="88" width="12" height="4" {...fill} />
      </svg>
    ),
    b1: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <path d="M 45 8 L 55 8 L 58 30 L 42 30 Z" {...stroke} fill={dark} />
        <ellipse cx="46" cy="20" rx="2" ry="3" {...fill} />
        <ellipse cx="54" cy="20" rx="2" ry="3" {...fill} />
        <rect x="40" y="30" width="20" height="3" {...fillDim} />
        <path d="M 40 35 L 60 35 L 56 65 L 44 65 Z" {...stroke} fill={dark} />
        <line x1="50" y1="35" x2="50" y2="65" stroke={goldDim} strokeWidth="0.5" />
        <line x1="40" y1="40" x2="30" y2="55" {...stroke} />
        <line x1="60" y1="40" x2="70" y2="55" {...stroke} />
        <line x1="30" y1="55" x2="28" y2="70" {...stroke} />
        <line x1="70" y1="55" x2="72" y2="70" {...stroke} />
        <line x1="44" y1="65" x2="40" y2="92" {...stroke} />
        <line x1="56" y1="65" x2="60" y2="92" {...stroke} />
      </svg>
    ),
    b2: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <ellipse cx="50" cy="20" rx="10" ry="8" {...stroke} fill={dark} />
        <rect x="46" y="17" width="2" height="2" {...fill} />
        <rect x="52" y="17" width="2" height="2" {...fill} />
        <path d="M 20 30 L 80 30 L 82 50 L 75 70 L 25 70 L 18 50 Z" {...stroke} fill={dark} />
        <rect x="42" y="38" width="16" height="8" {...fillDim} />
        <line x1="20" y1="35" x2="12" y2="60" stroke={gold} strokeWidth="3" fill="none" />
        <line x1="80" y1="35" x2="88" y2="60" stroke={gold} strokeWidth="3" fill="none" />
        <rect x="8" y="58" width="8" height="6" {...fill} />
        <rect x="84" y="58" width="8" height="6" {...fill} />
        <rect x="30" y="70" width="10" height="22" {...stroke} fill={dark} />
        <rect x="60" y="70" width="10" height="22" {...stroke} fill={dark} />
      </svg>
    ),
    ig100: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <ellipse cx="50" cy="18" rx="8" ry="11" {...stroke} fill={dark} />
        <line x1="48" y1="15" x2="48" y2="22" stroke={gold} strokeWidth="2" />
        <line x1="52" y1="15" x2="52" y2="22" stroke={gold} strokeWidth="2" />
        <path d="M 32 30 L 68 30 L 72 60 L 68 75 L 32 75 L 28 60 Z" {...stroke} fill={dark} />
        <line x1="50" y1="30" x2="50" y2="75" stroke={goldDim} strokeWidth="0.5" />
        <line x1="32" y1="35" x2="20" y2="70" {...stroke} />
        <line x1="68" y1="35" x2="80" y2="70" {...stroke} />
        <line x1="20" y1="10" x2="15" y2="90" stroke={gold} strokeWidth="2" />
        <ellipse cx="15" cy="10" rx="2" ry="3" {...fill} />
        <ellipse cx="15" cy="90" rx="2" ry="3" {...fill} />
        <line x1="36" y1="75" x2="34" y2="95" {...stroke} />
        <line x1="64" y1="75" x2="66" y2="95" {...stroke} />
      </svg>
    ),
    ig: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <rect x="44" y="8" width="12" height="22" {...stroke} fill={dark} />
        <circle cx="50" cy="14" r="2" {...fill} />
        <line x1="44" y1="20" x2="56" y2="20" stroke={goldDim} strokeWidth="0.5" />
        <line x1="50" y1="0" x2="50" y2="8" stroke={gold} strokeWidth="1" />
        <rect x="40" y="30" width="20" height="35" {...stroke} fill={dark} />
        <circle cx="50" cy="45" r="3" {...fill} />
        <line x1="40" y1="35" x2="22" y2="60" {...stroke} />
        <line x1="60" y1="35" x2="78" y2="60" {...stroke} />
        <line x1="40" y1="42" x2="18" y2="70" {...stroke} />
        <line x1="60" y1="42" x2="82" y2="70" {...stroke} />
        <rect x="18" y="58" width="6" height="3" {...fill} />
        <rect x="76" y="58" width="6" height="3" {...fill} />
        <line x1="44" y1="65" x2="42" y2="95" {...stroke} />
        <line x1="56" y1="65" x2="58" y2="95" {...stroke} />
      </svg>
    ),
    medico: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <ellipse cx="50" cy="20" rx="10" ry="13" {...stroke} fill={dark} />
        <line x1="42" y1="18" x2="58" y2="18" stroke={goldDim} strokeWidth="1" />
        <ellipse cx="46" cy="22" rx="1.5" ry="2" {...fill} />
        <ellipse cx="54" cy="22" rx="1.5" ry="2" {...fill} />
        <path d="M 30 35 L 70 35 L 70 75 L 30 75 Z" {...stroke} fill={dark} />
        <rect x="46" y="45" width="8" height="20" {...fill} />
        <rect x="38" y="51" width="24" height="8" {...fill} />
        <line x1="30" y1="40" x2="20" y2="70" {...stroke} />
        <line x1="70" y1="40" x2="80" y2="70" {...stroke} />
        <rect x="36" y="75" width="8" height="18" {...stroke} fill={dark} />
        <rect x="56" y="75" width="8" height="18" {...stroke} fill={dark} />
      </svg>
    ),
    sonda: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <circle cx="50" cy="35" r="20" {...stroke} fill={dark} />
        <circle cx="44" cy="30" r="3" {...fill} />
        <circle cx="56" cy="30" r="3" {...fill} />
        <circle cx="50" cy="40" r="2" {...fill} />
        <line x1="30" y1="50" x2="20" y2="85" {...stroke} />
        <line x1="40" y1="55" x2="35" y2="90" {...stroke} />
        <line x1="50" y1="55" x2="50" y2="92" {...stroke} />
        <line x1="60" y1="55" x2="65" y2="90" {...stroke} />
        <line x1="70" y1="50" x2="80" y2="85" {...stroke} />
        <circle cx="20" cy="85" r="2" {...fill} />
        <circle cx="35" cy="90" r="2" {...fill} />
        <circle cx="50" cy="92" r="2" {...fill} />
        <circle cx="65" cy="90" r="2" {...fill} />
        <circle cx="80" cy="85" r="2" {...fill} />
      </svg>
    ),
    tatico: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <path d="M 30 12 L 70 12 L 72 32 L 28 32 Z" {...stroke} fill={dark} />
        <rect x="40" y="18" width="4" height="6" {...fill} />
        <rect x="48" y="18" width="4" height="6" {...fill} />
        <rect x="56" y="18" width="4" height="6" {...fill} />
        <rect x="36" y="28" width="28" height="2" {...fillDim} />
        <path d="M 22 35 L 78 35 L 82 55 L 75 75 L 25 75 L 18 55 Z" {...stroke} fill={dark} />
        <rect x="40" y="42" width="20" height="3" {...fill} />
        <rect x="40" y="50" width="20" height="3" {...fillDim} />
        <rect x="40" y="58" width="20" height="3" {...fillDim} />
        <line x1="22" y1="40" x2="10" y2="65" {...stroke} />
        <line x1="78" y1="40" x2="90" y2="65" {...stroke} />
        <rect x="34" y="75" width="10" height="18" {...stroke} fill={dark} />
        <rect x="56" y="75" width="10" height="18" {...stroke} fill={dark} />
      </svg>
    ),
    droideka: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <ellipse cx="50" cy="50" rx="45" ry="42" stroke={gold} strokeWidth="0.5" fill="none" opacity="0.3" />
        <ellipse cx="50" cy="50" rx="40" ry="38" stroke={gold} strokeWidth="0.3" fill="none" opacity="0.15" />
        <path d="M 38 25 L 62 25 L 65 40 L 35 40 Z" {...stroke} fill={dark} />
        <rect x="46" y="30" width="3" height="2" {...fill} />
        <rect x="51" y="30" width="3" height="2" {...fill} />
        <rect x="42" y="36" width="16" height="2" {...fillDim} />
        <rect x="20" y="42" width="18" height="5" {...stroke} fill={dark} />
        <rect x="62" y="42" width="18" height="5" {...stroke} fill={dark} />
        <circle cx="20" cy="44.5" r="2" {...fill} />
        <circle cx="80" cy="44.5" r="2" {...fill} />
        <path d="M 40 40 L 60 40 L 58 60 L 42 60 Z" {...stroke} fill={dark} />
        <circle cx="50" cy="50" r="3" {...fill} />
        <line x1="42" y1="60" x2="25" y2="92" {...stroke} />
        <line x1="50" y1="60" x2="50" y2="95" {...stroke} />
        <line x1="58" y1="60" x2="75" y2="92" {...stroke} />
        <rect x="22" y="90" width="6" height="3" {...fill} />
        <rect x="47" y="93" width="6" height="3" {...fill} />
        <rect x="72" y="90" width="6" height="3" {...fill} />
      </svg>
    ),
    bx: (
      <svg viewBox="0 0 100 100" width={w} height={h}>
        <path d="M 42 8 L 58 8 L 60 35 L 40 35 Z" {...stroke} fill={dark} />
        <rect x="46" y="14" width="2" height="10" {...fill} />
        <rect x="52" y="14" width="2" height="10" {...fill} />
        <line x1="50" y1="14" x2="50" y2="24" stroke={goldDim} strokeWidth="0.5" />
        <rect x="44" y="28" width="12" height="2" {...fillDim} />
        <path d="M 36 35 L 64 35 L 62 65 L 38 65 Z" {...stroke} fill={dark} />
        <line x1="50" y1="35" x2="50" y2="65" stroke={goldDim} strokeWidth="0.5" />
        <rect x="44" y="44" width="12" height="3" {...fill} />
        <line x1="36" y1="38" x2="22" y2="55" {...stroke} />
        <line x1="22" y1="55" x2="18" y2="72" {...stroke} />
        <line x1="18" y1="72" x2="8" y2="50" stroke={gold} strokeWidth="2" />
        <line x1="9" y1="52" x2="6" y2="48" stroke={gold} strokeWidth="1" />
        <line x1="64" y1="38" x2="78" y2="55" {...stroke} />
        <line x1="78" y1="55" x2="82" y2="72" {...stroke} />
        <circle cx="82" cy="72" r="2" {...fill} />
        <line x1="42" y1="65" x2="38" y2="92" {...stroke} />
        <line x1="58" y1="65" x2="62" y2="92" {...stroke} />
        <rect x="35" y="90" width="7" height="3" {...fill} />
        <rect x="58" y="90" width="7" height="3" {...fill} />
      </svg>
    )
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle, rgba(201,169,97,0.1), transparent)' }}>
      {svgs[chassi] || (
        <svg viewBox="0 0 100 100" width={w} height={h}>
          <text x="50" y="55" textAnchor="middle" fill={gold} fontSize="40">?</text>
        </svg>
      )}
    </div>
  );
}

function StepOrigem({ char, setChar }) {
  if (!char.tipoSer) {
    return <div style={{ color: '#cc2936' }}>← Selecione um tipo de ser antes (Identidade).</div>;
  }

  if (char.tipoSer === 'organico') {
    const esp = SPECIES[char.especie];
    const escolha = esp?.bonusEscolha;
    const escolhidos = char.bonusEscolhidos || [];

    const alternarBonus = (attrId) => {
      if (escolhidos.includes(attrId)) {
        setChar({ ...char, bonusEscolhidos: escolhidos.filter(a => a !== attrId) });
      } else if (escolhidos.length < escolha.qtd) {
        setChar({ ...char, bonusEscolhidos: [...escolhidos, attrId] });
      }
    };

    return (
      <div>
        <StepHeader title="◊ ESPÉCIE" sub="A galáxia tem milhões. Estas são as mais influentes nas Guerras Clônicas. Todas dão +4 pontos de atributo no total — o que muda é onde eles caem." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.8rem' }}>
          {Object.entries(SPECIES).map(([id, sp]) => (
            <div key={id} className={`sw-card ${char.especie === id ? 'selected' : ''}`} onClick={() => setChar({ ...char, especie: id, bonusEscolhidos: [] })}>
              <div className="sw-title" style={{ color: '#c9a961', fontSize: '1rem', marginBottom: '0.3rem' }}>{sp.nome}</div>
              <div style={{ fontSize: '0.8rem', color: '#a8987a', marginBottom: '0.5rem', minHeight: 36 }}>{sp.desc}</div>
              <div style={{ fontSize: '0.7rem', color: '#8a7d5a', borderTop: '1px solid #2a2f3a', paddingTop: '0.4rem' }}>
                <strong style={{ color: '#c9a961' }}>Bônus:</strong>{' '}
                {sp.bonusEscolha
                  ? `+${sp.bonusEscolha.valor} em ${sp.bonusEscolha.qtd} atributos à escolha`
                  : Object.entries(sp.bonus).map(([k, v]) => `${k.toUpperCase()} ${v >= 0 ? '+' : ''}${v}`).join(', ')}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#8a7d5a' }}>
                <strong style={{ color: '#c9a961' }}>Força:</strong>{' '}
                <span style={{ color: sp.forca === 'comum' ? '#4a90e2' : sp.forca === 'raro' ? '#e67e22' : '#cc2936' }}>
                  {sp.forca === 'comum' ? 'comum na Ordem' : sp.forca === 'raro' ? 'rara — peça aval do DM' : 'impossível'}
                </span>
              </div>
              <div style={{ fontSize: '0.7rem', color: '#8a7d5a' }}>
                <strong style={{ color: '#c9a961' }}>Deslocamento:</strong> {sp.velocidade}m · {sp.tamanho}
              </div>
            </div>
          ))}
        </div>

        {/* Seletor de bônus livre — hoje só o Humano usa */}
        {escolha && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', border: '1px solid #c9a961', background: 'rgba(201,169,97,0.05)' }}>
            <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem', marginTop: 0 }}>
              ━ VERSATILIDADE: ESCOLHA {escolha.qtd} ATRIBUTOS ({escolhidos.length}/{escolha.qtd}) ━
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#8a7d5a', marginTop: '0.3rem' }}>
              Humanos não têm um talento inato específico — têm adaptabilidade. Escolha onde colocar seus +{escolha.valor}.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.5rem', marginTop: '0.6rem' }}>
              {ATTRIBUTES.map(a => {
                const sel = escolhidos.includes(a.id);
                const cheio = escolhidos.length >= escolha.qtd && !sel;
                return (
                  <div key={a.id} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => alternarBonus(a.id)} style={{ padding: '0.6rem', textAlign: 'center', opacity: cheio ? 0.35 : 1, cursor: cheio ? 'not-allowed' : 'pointer' }}>
                    <div className="sw-mono" style={{ color: '#c9a961', fontSize: '0.75rem' }}>{a.abbr}</div>
                    <div style={{ fontSize: '0.7rem', color: '#8a7d5a' }}>{a.nome}</div>
                    <div style={{ color: sel ? '#3fb950' : '#444', fontSize: '0.8rem', marginTop: '0.2rem' }}>{sel ? `+${escolha.valor}` : '—'}</div>
                  </div>
                );
              })}
            </div>
            {escolhidos.length < escolha.qtd && (
              <div style={{ fontSize: '0.75rem', color: '#e67e22', marginTop: '0.5rem' }}>
                ⚠ Faltam {escolha.qtd - escolhidos.length} — sem escolher, você fica sem bônus nenhum.
              </div>
            )}
          </div>
        )}
        <PlanetaELado char={char} setChar={setChar} />
      </div>
    );
  }

  return (
    <div>
      <StepHeader title="◊ CHASSI DE DROID" sub="Seu modelo de fábrica define quem você foi, antes do que você se tornou. Todo chassi dá +3 líquido e 2 modificações — a diferença está no formato, não na potência." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.8rem' }}>
        {Object.entries(DROID_CHASSIS).map(([id, ch]) => (
          <div key={id} className={`sw-card ${char.chassi === id ? 'selected' : ''}`} onClick={() => setChar({ ...char, chassi: id })}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem', padding: '0.4rem', background: 'rgba(201,169,97,0.04)', border: '1px solid #2a2f3a' }}>
              <DroidVisual chassi={id} size={90} />
            </div>
            <div className="sw-title" style={{ color: '#c9a961', fontSize: '0.95rem', marginBottom: '0.3rem' }}>{ch.nome}</div>
            <div style={{ fontSize: '0.8rem', color: '#a8987a', marginBottom: '0.5rem' }}>{ch.desc}</div>
            <div style={{ fontSize: '0.7rem', color: '#8a7d5a', borderTop: '1px solid #2a2f3a', paddingTop: '0.4rem' }}>
              <strong style={{ color: '#c9a961' }}>Bônus:</strong> {Object.entries(ch.bonus).map(([k, v]) => `${k.toUpperCase()} ${v >= 0 ? '+' : ''}${v}`).join(', ')}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#8a7d5a' }}>
              <strong style={{ color: '#c9a961' }}>Mods iniciais:</strong> {ch.modificacoesIniciais} · <strong style={{ color: '#c9a961' }}>Desloc.:</strong> {ch.velocidade}m{ch.velocidadeVoo ? ` (voo ${ch.velocidadeVoo}m)` : ''}{ch.velocidadeRolando ? ` (rolando ${ch.velocidadeRolando}m)` : ''} · {ch.tamanho}
            </div>
          </div>
        ))}
      </div>

      {char.chassi && (
        <div style={{ marginTop: '2rem' }}>
          <h3 className="sw-title" style={{ color: '#c9a961', fontSize: '1rem' }}>MODIFICAÇÕES INSTALADAS ({char.droidMods.length}/{DROID_CHASSIS[char.chassi].modificacoesIniciais + 2})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.6rem', marginTop: '0.8rem' }}>
            {DROID_MODS.map(m => {
              const selected = char.droidMods.includes(m.id);
              const limit = DROID_CHASSIS[char.chassi].modificacoesIniciais + 2;
              const cheio = char.droidMods.length >= limit && !selected;
              return (
                <div key={m.id} className={`sw-card ${selected ? 'selected' : ''}`} onClick={() => {
                  if (selected) setChar({ ...char, droidMods: char.droidMods.filter(x => x !== m.id) });
                  else if (char.droidMods.length < limit) setChar({ ...char, droidMods: [...char.droidMods, m.id] });
                }} style={{ padding: '0.7rem', opacity: cheio ? 0.35 : 1, cursor: cheio ? 'not-allowed' : 'pointer' }}>
                  <div style={{ color: '#c9a961', fontWeight: 600, fontSize: '0.9rem' }}>{m.nome}</div>
                  <div style={{ fontSize: '0.75rem', color: '#8a7d5a' }}>{m.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <PlanetaELado char={char} setChar={setChar} />
    </div>
  );
}

// ★ Planeta natal (droid: onde foi ativado) e lado na guerra (só orgânicos)
function PlanetaELado({ char, setChar }) {
  const droid = char.tipoSer === 'droid';
  const pl = PLANETS[char.planeta];
  const nativo = (p) => !droid && (p.nativos || []).includes(char.especie);
  const lista = Object.entries(PLANETS).sort(([, a], [, b]) => Number(nativo(b)) - Number(nativo(a)));
  const nomePericia = (id) => SKILLS.find(s => s.id === id)?.nome || id;
  return (
    <div style={{ marginTop: '2rem' }}>
      <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem' }}>━ {droid ? 'ONDE FOI ATIVADO' : 'PLANETA NATAL'} ━</h3>
      <p style={{ fontSize: '0.78rem', color: '#8a7d5a', marginTop: '0.3rem' }}>
        Cada planeta dá <strong style={{ color: '#c9a961' }}>+1 numa perícia</strong>, um traço e uma complicação para o mestre usar. {!droid && 'Os planetas da sua espécie aparecem primeiro, mas você pode ter nascido em qualquer um.'}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.5rem', marginTop: '0.6rem' }}>
        {lista.map(([id, p]) => (
          <div key={id} className={`sw-card ${char.planeta === id ? 'selected' : ''}`} onClick={() => setChar({ ...char, planeta: char.planeta === id ? '' : id })} style={{ padding: '0.6rem' }}>
            <div style={{ color: '#c9a961', fontWeight: 700, fontSize: '0.9rem' }}>{p.nome}{nativo(p) && <span style={{ color: '#3fb950' }}> ★</span>}</div>
            <div className="sw-mono" style={{ color: '#8a7d5a', fontSize: '0.6rem', letterSpacing: '0.1em' }}>{p.regiao.toUpperCase()}</div>
            <div style={{ fontSize: '0.72rem', color: '#a8987a', marginTop: '0.2rem' }}>+1 {nomePericia(p.pericia)}</div>
          </div>
        ))}
      </div>
      {pl && (
        <div style={{ marginTop: '0.8rem', padding: '0.8rem', background: 'rgba(201,169,97,0.05)', borderLeft: '2px solid #c9a961', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.6 }}>
          <strong style={{ color: '#c9a961' }}>{pl.nome}</strong> · {pl.desc}<br />
          <span style={{ color: '#3fb950' }}>+ {pl.traco}</span><br />
          <span style={{ color: '#3fb950' }}>+ +1 em {nomePericia(pl.pericia)}</span><br />
          <span style={{ color: '#cc2936' }}>− {pl.complicacao}</span><br />
          Idioma: {pl.idioma}
        </div>
      )}

      {!droid && (
        <>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem', marginTop: '1.6rem' }}>━ LADO NA GUERRA ━</h3>
          <p style={{ fontSize: '0.78rem', color: '#8a7d5a', marginTop: '0.3rem' }}>Quem te protege, quem te cobra. Cada lado traz um contato e uma dívida.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.6rem', marginTop: '0.6rem' }}>
            {Object.entries(LADOS).map(([id, l]) => (
              <div key={id} className={`sw-card ${char.lado === id ? 'selected' : ''}`} onClick={() => setChar({ ...char, lado: char.lado === id ? '' : id })} style={{ padding: '0.8rem' }}>
                <div style={{ color: '#c9a961', fontWeight: 700 }}>{l.nome}</div>
                <div style={{ fontSize: '0.75rem', color: '#a8987a', marginTop: '0.2rem' }}>{l.desc}</div>
                <div style={{ fontSize: '0.72rem', color: '#3fb950', marginTop: '0.4rem' }}>Contato: {l.contato}</div>
                <div style={{ fontSize: '0.72rem', color: '#cc2936' }}>Dívida: {l.divida}</div>
                {l.creditos > 0 && <div style={{ fontSize: '0.72rem', color: '#c9a961' }}>+{l.creditos.toLocaleString('pt-BR')} créditos iniciais</div>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StepVocacao({ char, setChar }) {
  const [confirmandoPromocao, setConfirmandoPromocao] = useState(false);
  const oficiais = Object.entries(VOCATIONS).filter(([, v]) => v.grupo === 'oficial');
  const cw = Object.entries(VOCATIONS).filter(([, v]) => v.grupo === 'cloneWars');
  const droidVocs = Object.entries(VOCATIONS).filter(([, v]) => v.grupo === 'droid');

  const renderCard = ([id, v]) => {
    const racaBloqueada = v.apenasRaca && char.tipoSer === 'organico' && !v.apenasRaca.includes(char.especie);
    const droidBloqueado = v.forcaUser && char.tipoSer === 'droid';
    const organicoOnly = v.apenasOrganico && char.tipoSer === 'droid';
    const droidOnly = v.apenasDroid && char.tipoSer === 'organico';
    const chassiBloqueado = v.apenasChassi && char.tipoSer === 'droid' && !v.apenasChassi.includes(char.chassi);
    const especieProibida = v.bloqueiaEspecies && char.tipoSer === 'organico' && v.bloqueiaEspecies.includes(char.especie);
    const acesso = char.tipoSer === 'organico' ? checarAcessoForca(char.especie) : { permitido: true, aviso: null };
    const especieSemForca = v.forcaUser && char.tipoSer === 'organico' && !acesso.permitido;
    const bloqueado = racaBloqueada || droidBloqueado || organicoOnly || droidOnly || chassiBloqueado || especieProibida || especieSemForca;
    // Espécie onde sensitivos existem mas são raros: libera com aviso, não bloqueia.
    const avisoForca = v.forcaUser && !bloqueado && acesso.aviso;

    let motivo = "";
    if (racaBloqueada) motivo = `Apenas para: ${v.apenasRaca.join(', ')}`;
    else if (droidBloqueado) motivo = "Droids não podem usar a Força";
    else if (organicoOnly) motivo = "Apenas para seres orgânicos (droids não treinam)";
    else if (droidOnly) motivo = "Apenas para droids";
    else if (chassiBloqueado) {
      const chassisNomes = v.apenasChassi.map(c => DROID_CHASSIS[c]?.nome || c).join(', ');
      motivo = `Apenas para chassi: ${chassisNomes}`;
    }
    else if (especieProibida || especieSemForca) {
      if (char.especie === 'clone') motivo = "Clones não podem ser Jedi/Sith — genética + chip inibidor bloqueiam treinamento";
      else motivo = acesso.aviso || "Bloqueado para sua espécie";
    }

    const FAIXAS = {
      padawan: { txt: "Nv 1-5", cor: "#85c1e9" },
      cavaleiroJedi: { txt: "Nv 6-11", cor: "#4a90e2" },
      mestreJedi: { txt: "Nv 12+", cor: "#c9a961" },
      acolitoSith: { txt: "Nv 1-5", cor: "#e67e22" },
      lordeSith: { txt: "Nv 6-11", cor: "#cc2936" },
      mestreSith: { txt: "Nv 12+", cor: "#8b0000" }
    };
    const faixa = FAIXAS[id];

    return (
      <div key={id} className={`sw-card ${char.vocacao === id ? 'selected' : ''}`} onClick={() => !bloqueado && setChar({ ...char, vocacao: id })} style={{ opacity: bloqueado ? 0.35 : 1, cursor: bloqueado ? 'not-allowed' : 'pointer', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.4rem' }}>
          <div className="sw-title" style={{ color: '#c9a961', fontSize: '1rem' }}>{v.nome}</div>
          <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', flexShrink: 0 }}>
            {faixa && <span className="sw-mono" style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', border: `1px solid ${faixa.cor}`, color: faixa.cor, letterSpacing: '0.1em' }}>{faixa.txt}</span>}
            {v.forcaUser && <span style={{ color: '#4a90e2', fontSize: '0.7rem' }}>⚜</span>}
          </div>
        </div>
        <div style={{ fontSize: '0.78rem', color: '#a8987a', marginTop: '0.3rem', minHeight: 38 }}>{v.desc}</div>

        {v.vantagens && (
          <div style={{ marginTop: '0.5rem', padding: '0.4rem', background: 'rgba(74,144,226,0.05)', borderLeft: '2px solid #4a90e2', fontSize: '0.7rem' }}>
            <div className="sw-mono" style={{ color: '#4a90e2', fontSize: '0.6rem', letterSpacing: '0.15em', marginBottom: '0.2rem' }}>✓ VANTAGENS</div>
            {v.vantagens.map((va, i) => <div key={i} style={{ color: '#a8987a', lineHeight: 1.4 }}>• {va}</div>)}
          </div>
        )}
        {v.desvantagens && (
          <div style={{ marginTop: '0.3rem', padding: '0.4rem', background: 'rgba(204,41,54,0.05)', borderLeft: '2px solid #cc2936', fontSize: '0.7rem' }}>
            <div className="sw-mono" style={{ color: '#cc2936', fontSize: '0.6rem', letterSpacing: '0.15em', marginBottom: '0.2rem' }}>✗ DESVANTAGENS</div>
            {v.desvantagens.map((d, i) => <div key={i} style={{ color: '#a8987a', lineHeight: 1.4 }}>• {d}</div>)}
          </div>
        )}

        <div style={{ fontSize: '0.65rem', color: '#8a7d5a', marginTop: '0.5rem', borderTop: '1px solid #2a2f3a', paddingTop: '0.4rem' }}>
          <div>HP: d{v.dadoVida} · Perícias treinadas: {v.numPericias}</div>
          <div style={{ marginTop: '0.2rem' }}>
            {Object.entries(v.proficiencias).map(([k, val]) => (
              <span key={k} style={{ marginRight: '0.5rem', color: val < 0 ? '#cc2936' : val >= 2 ? '#4a90e2' : '#8a7d5a' }}>
                {PROFICIENCY_DEFS[k]?.nome || k}: {val >= 0 ? '+' : ''}{val}
              </span>
            ))}
          </div>
        </div>
        {bloqueado && <div style={{ color: '#cc2936', fontSize: '0.7rem', marginTop: '0.4rem', fontWeight: 600 }}>🔒 {motivo}</div>}
        {avisoForca && <div style={{ color: '#e67e22', fontSize: '0.7rem', marginTop: '0.4rem' }}>⚠ {avisoForca}</div>}
      </div>
    );
  };

  return (
    <div>
      <StepHeader title="✦ VOCAÇÃO" sub="Sua especialização. Padawan não atira como ARC Trooper, e ARC Trooper não usa sabre como Jedi." />

      <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem', marginTop: '1rem' }}>━ CLASSES OFICIAIS SWe5 ━</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.7rem', marginTop: '0.6rem' }}>
        {oficiais.map(renderCard)}
      </div>

      <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem', marginTop: '1.8rem' }}>━ ARQUÉTIPOS DAS GUERRAS CLÔNICAS ━</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.7rem', marginTop: '0.6rem' }}>
        {cw.map(renderCard)}
      </div>

      <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem', marginTop: '1.8rem' }}>━ EXCLUSIVAS DE DROID ━ <span style={{ fontWeight: 400, color: '#666' }}>(visíveis apenas pra droids)</span></h3>
      {char.tipoSer !== 'droid' && (
        <div style={{ fontSize: '0.78rem', color: '#8a7d5a', marginTop: '0.4rem', fontStyle: 'italic' }}>
          🔒 Estas vocações só aparecem quando você é um droid. Volte à etapa Identidade e selecione "DROID" para acessá-las.
        </div>
      )}
      {char.tipoSer === 'droid' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.7rem', marginTop: '0.6rem' }}>
          {droidVocs.map(renderCard)}
        </div>
      )}

      {/* Painel de Progressão Jedi/Sith */}
      {VOCATIONS[char.vocacao]?.promoveTo && (() => {
        const cur = VOCATIONS[char.vocacao];
        const next = VOCATIONS[cur.promoveTo];
        const nivelMin = cur.nivelMinPromocao;
        const podePromove = char.nivel >= nivelMin;
        const ehSith = ['acolitoSith', 'lordeSith', 'mestreSith'].includes(char.vocacao);
        const corAcento = ehSith ? '#cc2936' : '#c9a961';
        const isPad = cur.aprendiz;

        // Alguns caminhos exigem um piso de escuridão. Isso entra como AJUSTE no
        // delta da campanha, não como reescrita do alinhamento — assim nada do que
        // o personagem fez até aqui é apagado pela promoção.
        const PISO_SOMBRIO = { lordeSith: -50, mestreSith: -80 };
        const piso = PISO_SOMBRIO[cur.promoveTo];
        const ajusteNecessario = (piso !== undefined && char.alinhamento > piso) ? piso - char.alinhamento : 0;

        return (
          <div style={{ marginTop: '2rem', padding: '1.2rem', background: `linear-gradient(180deg, ${corAcento}15, rgba(74,144,226,0.04))`, border: `1px dashed ${corAcento}` }}>
            <div className="sw-mono" style={{ color: corAcento, fontSize: '0.8rem', letterSpacing: '0.2em', marginBottom: '0.6rem' }}>━ PROGRESSÃO {ehSith ? 'SITH' : 'JEDI'} ━</div>

            <div style={{ color: '#d4c896', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Você é <strong>{cur.nome}</strong> ({isPad ? 'aprendiz — bastão de treinamento' : 'completo — sabre próprio'}, nível atual: <strong style={{ color: corAcento }}>{char.nivel}</strong>).
            </div>

            <div style={{ color: '#a8987a', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              Para promover a <strong style={{ color: corAcento }}>{next.nome}</strong>: precisa do <strong>nível mínimo {nivelMin}</strong>.
              {!podePromove && <span style={{ color: '#e67e22' }}> Faltam {nivelMin - char.nivel} níveis.</span>}
              {podePromove && <span style={{ color: '#3fb950' }}> ✓ Disponível!</span>}
            </div>

            <div style={{ position: 'relative', height: 8, background: '#1a1f2a', border: '1px solid #2a2f3a', marginBottom: '0.4rem' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, (char.nivel / nivelMin) * 100)}%`, background: `linear-gradient(90deg, ${corAcento}, ${corAcento}99)`, transition: 'width 0.4s' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#8a7d5a' }} className="sw-mono">
              <span>NÍVEL {char.nivel}</span>
              <span>META: {nivelMin}</span>
            </div>

            {!confirmandoPromocao && (
              <button
                disabled={!podePromove}
                className="sw-btn sw-btn-primary"
                style={{ marginTop: '0.9rem' }}
                onClick={() => setConfirmandoPromocao(true)}
              >
                ⚔ {podePromove ? `PROMOVER A ${next.nome.toUpperCase()}` : `BLOQUEADO — NÍVEL ${nivelMin} NECESSÁRIO`}
              </button>
            )}

            {confirmandoPromocao && podePromove && (
              <div style={{ marginTop: '0.9rem', padding: '0.8rem', background: 'rgba(204,41,54,0.06)', border: `1px solid ${corAcento}` }}>
                <div style={{ color: '#d4c896', fontSize: '0.85rem', marginBottom: '0.6rem' }}>
                  <strong style={{ color: corAcento }}>Confirmar promoção de {cur.nome} para {next.nome}?</strong>
                  <div style={{ fontSize: '0.78rem', color: '#a8987a', marginTop: '0.3rem', lineHeight: 1.5 }}>
                    • {isPad ? 'Você ganha acesso ao sabre de luz real (e perde o bastão de treinamento).' : 'Suas proficiências de Força e sabre aumentam significativamente.'}<br/>
                    • HP, atributos, perícias e <strong>todo o alinhamento conquistado na campanha</strong> são mantidos.<br/>
                    {ajusteNecessario !== 0 && <>• Este caminho exige um piso de <strong style={{ color: corAcento }}>{piso}</strong> de alinhamento: será aplicado um ajuste de {ajusteNecessario}.<br/></>}
                    • Esta ação é permanente nesta sessão.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="sw-btn sw-btn-primary" onClick={() => {
                    setChar(c => ({
                      ...c,
                      vocacao: cur.promoveTo,
                      bastaoAprendiz: isPad ? "" : c.bastaoAprendiz,
                      alinhamentoDelta: c.alinhamentoDelta + ajusteNecessario
                    }));
                    setConfirmandoPromocao(false);
                  }}>✓ CONFIRMAR PROMOÇÃO</button>
                  <button className="sw-btn" onClick={() => setConfirmandoPromocao(false)}>✕ Cancelar</button>
                </div>
              </div>
            )}

            <div style={{ marginTop: '1rem', padding: '0.7rem', background: 'rgba(0,0,0,0.3)', borderLeft: `2px solid ${corAcento}`, fontSize: '0.78rem', color: '#a8987a', lineHeight: 1.5 }}>
              <strong style={{ color: corAcento, letterSpacing: '0.1em' }}>📖 CAMINHO COMPLETO:</strong><br/>
              {ehSith ? (
                <>
                  <span style={{ color: '#e67e22' }}>Nv 1-5: Acólito Sith</span> (bastão, +2 sabre, +3 Força) →&nbsp;
                  <span style={{ color: '#cc2936' }}>Nv 6-11: Lorde Sith</span> (sabre vermelho, +3 sabre, +4 Força) →&nbsp;
                  <span style={{ color: '#8b0000' }}>Nv 12+: Mestre Sith / Darth</span> (+4 sabre, +5 Força)
                </>
              ) : (
                <>
                  <span style={{ color: '#85c1e9' }}>Nv 1-5: Padawan</span> (bastão, +2 sabre, +1 Força) →&nbsp;
                  <span style={{ color: '#4a90e2' }}>Nv 6-11: Cavaleiro Jedi</span> (sabre próprio, +3 sabre, +3 Força) →&nbsp;
                  <span style={{ color: '#c9a961' }}>Nv 12+: Mestre Jedi</span> (+4 sabre, +5 Força, voto no Conselho)
                </>
              )}
              <br/><br/>
              <strong style={{ color: '#c9a961' }}>⚖ Como funciona:</strong> o nível sobe sozinho conforme o DM concede XP na etapa <em>Identidade</em>. Ao bater o nível mínimo, promova aqui — isso troca a vocação, libera o sabre real (se ainda for aprendiz) e atualiza as proficiências. <strong style={{ color: '#3fb950' }}>A promoção não zera mais o alinhamento:</strong> o valor inicial da vocação vale só na criação, e tudo que você fez na mesa continua contando. <strong>Personagens não-Jedi/Sith</strong> apenas sobem de nível normalmente.
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function StepAtributos({ char, setChar, atributosFinais, mod }) {
  const pool = char.atrPool || [];
  const assignments = char.atrAssignments || {};
  const rerollsUsados = char.rerolls || 0;

  const rolarPool = () => {
    const roll4d6dl = () => {
      const rolls = [0, 0, 0, 0].map(() => 1 + Math.floor(Math.random() * 6)).sort((a, b) => b - a);
      return rolls.slice(0, 3).reduce((a, b) => a + b, 0);
    };
    const novosValores = [roll4d6dl(), roll4d6dl(), roll4d6dl(), roll4d6dl(), roll4d6dl(), roll4d6dl()];
    setChar(c => ({
      ...c,
      atrPool: novosValores,
      atrAssignments: {},
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
      rerolls: (c.rerolls || 0) + 1
    }));
  };

  const usarArrayPadrao = () => {
    const padrao = [15, 14, 13, 12, 10, 8];
    setChar({ ...char, atrPool: padrao, atrAssignments: {}, atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 } });
  };

  const atribuir = (attrId, poolIdx) => {
    const novoAssign = { ...assignments };
    delete novoAssign[attrId];
    const attrAnterior = Object.keys(novoAssign).find(k => novoAssign[k] === poolIdx);
    if (attrAnterior) delete novoAssign[attrAnterior];
    novoAssign[attrId] = poolIdx;
    const novosAtributos = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
    for (const k of Object.keys(novoAssign)) {
      novosAtributos[k] = pool[novoAssign[k]] || 0;
    }
    setChar({ ...char, atrAssignments: novoAssign, atributos: novosAtributos });
  };

  const limparAtribuicao = (attrId) => {
    const novoAssign = { ...assignments };
    delete novoAssign[attrId];
    const novosAtributos = { ...char.atributos, [attrId]: 0 };
    setChar({ ...char, atrAssignments: novoAssign, atributos: novosAtributos });
  };

  const poolDisponivel = pool.length > 0;
  const atribuidosCount = Object.keys(assignments).length;
  const completo = atribuidosCount === 6;
  const somaPool = pool.reduce((a, b) => a + b, 0);

  return (
    <div>
      <StepHeader title="▲ ATRIBUTOS" sub="Os dados decidem seu destino. Role o pool e distribua cada valor a um atributo. Sem edição livre — você é o que a Força permite ser." />

      <div style={{ background: 'rgba(74,144,226,0.06)', borderLeft: '3px solid #4a90e2', padding: '0.8rem', marginBottom: '1.2rem', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.5 }}>
        <strong style={{ color: '#4a90e2' }}>💡 Como funciona:</strong> Clique em <em>"Rolar 4d6 drop low"</em> para gerar 6 valores. Você pode rerollar quantas vezes quiser — o contador fica visível, e o DM pode checar se você ficou abusando da Força. A média estatística é <strong>73 pontos somados</strong> nos 6 atributos. Se preferir um caminho mais "garantido", use o <em>Array Padrão</em> (15,14,13,12,10,8) — soma 72, sem aleatoriedade. Atributos ainda não atribuídos contam como <strong>10</strong> nos cálculos.
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="sw-btn sw-btn-primary" onClick={rolarPool}>
          🎲 {rerollsUsados === 0 ? 'Rolar 4d6 drop low' : 'Rerollar pool'}
        </button>
        <button className="sw-btn" onClick={usarArrayPadrao}>📋 Array Padrão</button>
        {rerollsUsados > 0 && (
          <div className="sw-mono" style={{ fontSize: '0.7rem', color: rerollsUsados >= 5 ? '#cc2936' : rerollsUsados >= 3 ? '#e67e22' : '#c9a961', letterSpacing: '0.15em', padding: '0.3rem 0.6rem', border: `1px solid ${rerollsUsados >= 5 ? '#cc2936' : rerollsUsados >= 3 ? '#e67e22' : '#c9a961'}` }}>
            🎲 ROLAGENS: {rerollsUsados}
          </div>
        )}
        {poolDisponivel && (
          <div className="sw-mono" style={{ fontSize: '0.7rem', color: somaPool >= 80 ? '#4a90e2' : somaPool >= 70 ? '#c9a961' : '#cc2936', letterSpacing: '0.15em' }}>
            SOMA: {somaPool}
          </div>
        )}
      </div>
      {rerollsUsados >= 5 && (
        <div style={{ fontSize: '0.78rem', color: '#cc2936', marginBottom: '1rem', fontStyle: 'italic' }}>
          ⚠ {rerollsUsados} rolagens... A Força está achando suspeito. Considere parar.
        </div>
      )}
      {rerollsUsados >= 3 && rerollsUsados < 5 && (
        <div style={{ fontSize: '0.78rem', color: '#e67e22', marginBottom: '1rem', fontStyle: 'italic' }}>
          🎲 {rerollsUsados} rolagens já. Cuidado — todo reroll fica registrado.
        </div>
      )}
      {(!rerollsUsados || rerollsUsados === 0) && <div style={{ marginBottom: '1rem' }} />}

      {poolDisponivel && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="sw-mono" style={{ color: '#c9a961', fontSize: '0.7rem', marginBottom: '0.4rem' }}>━ POOL DE VALORES ROLADOS ━</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {pool.map((v, i) => {
              const usado = Object.values(assignments).includes(i);
              const attrUsando = Object.keys(assignments).find(k => assignments[k] === i);
              return (
                <div key={i} style={{
                  padding: '0.5rem 0.9rem',
                  border: `2px solid ${usado ? '#4a90e2' : '#c9a961'}`,
                  background: usado ? 'rgba(74,144,226,0.15)' : 'rgba(201,169,97,0.1)',
                  textAlign: 'center',
                  minWidth: 60,
                  position: 'relative',
                  fontFamily: "Georgia, 'Times New Roman', serif"
                }}>
                  <div style={{ fontSize: '1.4rem', color: usado ? '#8a7d5a' : '#c9a961', fontWeight: 700, lineHeight: 1, textDecoration: usado ? 'line-through' : 'none' }}>{v}</div>
                  <div className="sw-mono" style={{ fontSize: '0.55rem', color: usado ? '#4a90e2' : '#8a7d5a', marginTop: '0.2rem', letterSpacing: '0.1em' }}>
                    {usado ? attrUsando.toUpperCase() : 'LIVRE'}
                  </div>
                </div>
              );
            })}
          </div>
          {!completo && <div style={{ fontSize: '0.75rem', color: '#e67e22', marginTop: '0.5rem' }}>⚠ Atribua {6 - atribuidosCount} valor{6 - atribuidosCount === 1 ? '' : 'es'} restante{6 - atribuidosCount === 1 ? '' : 's'} aos atributos abaixo.</div>}
          {completo && <div style={{ fontSize: '0.75rem', color: '#3fb950', marginTop: '0.5rem' }}>✓ Todos os atributos atribuídos.</div>}
        </div>
      )}

      {!poolDisponivel && (
        <div style={{ padding: '2rem', textAlign: 'center', border: '1px dashed #2a2f3a', color: '#8a7d5a' }}>
          Role o pool de valores acima para começar a atribuir aos atributos.
        </div>
      )}

      {poolDisponivel && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.8rem' }}>
          {ATTRIBUTES.map(a => {
            const base = char.atributos[a.id];
            const final = atributosFinais[a.id];
            const bonus = base > 0 ? final - base : 0;
            const atribuido = assignments[a.id] !== undefined;
            return (
              <div key={a.id} className="sw-card" style={{ cursor: 'default', borderColor: atribuido ? '#4a90e2' : '#cc293655' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div className="sw-mono" style={{ color: '#c9a961', fontSize: '0.75rem' }}>{a.abbr}</div>
                  <div style={{ color: '#8a7d5a', fontSize: '0.7rem' }}>{a.nome}</div>
                </div>
                <div className="sw-title" style={{ fontSize: '2.2rem', color: atribuido ? '#d4c896' : '#666', textAlign: 'center', margin: '0.3rem 0', lineHeight: 1 }}>
                  {atribuido ? final : '—'}
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.7rem', color: '#8a7d5a' }}>
                  {atribuido ? <>base {base} {bonus !== 0 && <span style={{ color: bonus > 0 ? '#4a90e2' : '#cc2936' }}>{bonus > 0 ? '+' : ''}{bonus}</span>} · mod {mod(final) >= 0 ? '+' : ''}{mod(final)}</> : 'não atribuído (conta como 10)'}
                </div>

                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
                  {pool.map((v, i) => {
                    const ehUsadoOutro = Object.entries(assignments).some(([k, idx]) => idx === i && k !== a.id);
                    const ehAtual = assignments[a.id] === i;
                    return (
                      <button
                        key={i}
                        onClick={() => atribuir(a.id, i)}
                        style={{
                          padding: '0.2rem 0.4rem',
                          fontSize: '0.7rem',
                          border: `1px solid ${ehAtual ? '#c9a961' : ehUsadoOutro ? '#444' : '#4a90e2'}`,
                          background: ehAtual ? '#c9a961' : 'transparent',
                          color: ehAtual ? '#0a0e1a' : ehUsadoOutro ? '#666' : '#4a90e2',
                          cursor: 'pointer',
                          fontFamily: "Georgia, 'Times New Roman', serif",
                          fontWeight: 600,
                          minWidth: 28
                        }}
                        title={ehUsadoOutro ? `Atualmente em outro atributo (clique pra trocar)` : `Atribuir ${v} a ${a.nome}`}
                      >
                        {v}
                      </button>
                    );
                  })}
                  {atribuido && <button onClick={() => limparAtribuicao(a.id)} style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem', border: '1px solid #cc2936', background: 'transparent', color: '#cc2936', cursor: 'pointer' }}>✕</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: '1.5rem', padding: '0.8rem', background: 'rgba(201,169,97,0.05)', borderLeft: '2px solid #c9a961', fontSize: '0.8rem', color: '#a8987a', lineHeight: 1.5 }}>
        <strong style={{ color: '#c9a961' }}>📖 Dica de distribuição:</strong> Cada vocação pede um perfil. <strong>Jedi/Sith</strong> precisam de <em>SAB</em> alto (controla a Força e define a CD dos seus poderes) e <em>DES</em> boa (sabre). <strong>Clone Trooper / ARC / Caçador de Recompensas</strong> priorizam <em>DES</em> (blasters) e <em>CON</em> (HP). <strong>Berserker</strong> quer <em>FOR</em> e <em>CON</em>. <strong>Senador / Diplomata</strong> precisa de <em>CAR</em> alto. <strong>Engenheiro / Erudito / Droid Tático</strong> querem <em>INT</em>.
      </div>
    </div>
  );
}

function StepHabilidades({ char, setChar, pericias }) {
  const vocData = VOCATIONS[char.vocacao];
  const bonusFromVoc = vocData?.bonusSkills || [];
  const limit = vocData?.numPericias ?? 3;
  const sinal = (n) => (n >= 0 ? '+' : '') + n;

  return (
    <div>
      <StepHeader title="✱ HABILIDADES" sub={`Sua vocação concede ${limit} perícia${limit === 1 ? '' : 's'} treinada${limit === 1 ? '' : 's'}. As recomendadas têm ★ — mas você pode treinar qualquer uma.`} />

      {!char.vocacao && (
        <div style={{ padding: '1rem', background: 'rgba(204,41,54,0.08)', border: '1px solid #cc2936', color: '#cc2936', fontSize: '0.85rem', marginBottom: '1rem' }}>
          ⚠ Selecione uma vocação antes — é ela que define quantas perícias você treina e quais aptidões somam.
        </div>
      )}

      <div style={{ background: 'rgba(74,144,226,0.06)', borderLeft: '3px solid #4a90e2', padding: '0.8rem', marginBottom: '1.2rem', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.6 }}>
        <strong style={{ color: '#4a90e2' }}>Como o total é calculado:</strong> modificador do atributo + bônus de proficiência (só se treinada) + aptidão da vocação. <strong>As três parcelas somam.</strong> A aptidão da vocação vale mesmo sem treino; o bônus de proficiência, não. Cada card mostra a conta aberta.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '0.6rem' }}>
        {SKILLS.map(s => {
          const selected = char.skills.includes(s.id);
          const sugerida = bonusFromVoc.includes(s.nome);
          const cheio = char.skills.length >= limit && !selected;
          const p = pericias.find(x => x.skill.id === s.id);
          return (
            <div key={s.id} className={`sw-card ${selected ? 'selected' : ''}`} onClick={() => {
              if (selected) setChar({ ...char, skills: char.skills.filter(x => x !== s.id) });
              else if (char.skills.length < limit) setChar({ ...char, skills: [...char.skills, s.id] });
            }} style={{ padding: '0.7rem', borderColor: sugerida && !selected ? '#c9a961aa' : undefined, opacity: cheio ? 0.4 : 1, cursor: cheio ? 'not-allowed' : 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ color: sugerida ? '#c9a961' : '#d4c896', fontWeight: 600, fontSize: '0.85rem' }}>
                  {s.nome} {sugerida && <span style={{ fontSize: '0.65rem' }}>★</span>}
                </div>
                <div className="sw-title" style={{ color: p && p.total >= 0 ? '#c9a961' : '#cc2936', fontSize: '1.1rem' }}>{p ? sinal(p.total) : '—'}</div>
              </div>
              <div style={{ fontSize: '0.68rem', color: '#8a7d5a', marginTop: '0.2rem' }}>
                {s.attr.toUpperCase()} {p ? sinal(p.base) : ''}
                {p && p.treino ? <span style={{ color: '#4a90e2' }}> · treino {sinal(p.treino)}</span> : null}
                {p && p.apt ? <span style={{ color: p.apt > 0 ? '#3fb950' : '#cc2936' }}> · vocação {sinal(p.apt)}</span> : null}
                {p && p.planeta ? <span style={{ color: '#3fb950' }}> · planeta {sinal(p.planeta)}</span> : null}
              </div>
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: '0.75rem', color: '#8a7d5a', marginTop: '1rem' }}>
        Treinadas: {char.skills.length} / {limit} {char.skills.length >= limit && <span style={{ color: '#cc2936' }}>(limite da vocação atingido)</span>}
      </p>
    </div>
  );
}

function StepForca({ char, setChar, cdForca }) {
  const vocData = VOCATIONS[char.vocacao];
  if (!vocData || !vocData.forcaUser) {
    return (
      <div>
        <StepHeader title="⚜ FORÇA" />
        <div className="sw-card" style={{ borderColor: '#8a7d5a', cursor: 'default' }}>
          <p style={{ color: '#a8987a', margin: 0 }}>
            Sua vocação atual ({vocData?.nome || '—'}) não é sensível à Força.<br />
            <span style={{ color: '#8a7d5a', fontSize: '0.85rem' }}>Clones, droids e a maioria dos não-sensitivos não acessam poderes da Força. Avance para a próxima etapa.</span>
          </p>
        </div>
      </div>
    );
  }

  const acesso = char.tipoSer === 'organico' ? checarAcessoForca(char.especie) : { permitido: true, aviso: null };
  const limite = 4;
  const togglePoder = (nome) => {
    const has = char.poderesForca.includes(nome);
    if (has) setChar({ ...char, poderesForca: char.poderesForca.filter(p => p !== nome) });
    else if (char.poderesForca.length < limite) setChar({ ...char, poderesForca: [...char.poderesForca, nome] });
  };

  const renderPowers = (titulo, lista, cor) => (
    <div>
      <h3 className="sw-mono" style={{ color: cor, fontSize: '0.8rem', marginTop: '1.2rem' }}>━ {titulo} ━</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.6rem', marginTop: '0.5rem' }}>
        {lista.map(p => {
          const sel = char.poderesForca.includes(p.nome);
          return (
            <div key={p.nome} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => togglePoder(p.nome)} style={{ padding: '0.7rem', borderColor: sel ? cor : undefined }}>
              <div style={{ color: cor, fontWeight: 600, fontSize: '0.9rem' }}>{p.nome}</div>
              <div style={{ fontSize: '0.75rem', color: '#8a7d5a' }}>{p.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <StepHeader title="⚜ PODERES DA FORÇA" sub={`Selecione até ${limite}. Cuidado com poderes sombrios — eles corrompem.`} />

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ padding: '0.6rem 1rem', border: '1px solid #4a90e2', background: 'rgba(74,144,226,0.08)' }}>
          <div className="sw-mono" style={{ fontSize: '0.6rem', color: '#8a7d5a', letterSpacing: '0.15em' }}>CD PARA RESISTIR AOS SEUS PODERES</div>
          <div className="sw-title" style={{ color: '#4a90e2', fontSize: '1.6rem' }}>{cdForca}</div>
          <div style={{ fontSize: '0.68rem', color: '#8a7d5a' }}>8 + proficiência + mod SAB + aptidão de Força</div>
        </div>
        {acesso.aviso && (
          <div style={{ flex: 1, minWidth: 240, padding: '0.6rem 0.8rem', border: '1px solid #e67e22', background: 'rgba(230,126,34,0.06)', fontSize: '0.8rem', color: '#e6a86a' }}>
            ⚠ {acesso.aviso}
          </div>
        )}
      </div>

      {renderPowers("LADO LUMINOSO", FORCE_POWERS.luz, '#4a90e2')}
      {renderPowers("NEUTROS", FORCE_POWERS.neutro, '#c9a961')}

      <div style={{ marginTop: '1.2rem', padding: '0.8rem', background: 'rgba(204,41,54,0.08)', border: '1px solid #cc2936', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.5 }}>
        <strong style={{ color: '#cc2936' }}>⚠ ATENÇÃO — PODERES SOMBRIOS:</strong> Force Choke (Estrangulamento), Raio da Força e Drenar Vida são <strong>sempre considerados atos sombrios</strong>, independente da intenção. Mesmo que você "use para o bem" — torturar um inimigo pra salvar inocentes, eletrocutar um traidor pra exemplo — o ato em si corrompe. Cada uso conta como ação sombria na etapa Alinhamento (Choke = −10, Raio = −12). Jedi NÃO podem aprender estes poderes sem cair pro lado sombrio.
      </div>

      {renderPowers("LADO SOMBRIO ⚠", FORCE_POWERS.sombrio, '#cc2936')}
      <p style={{ fontSize: '0.75rem', color: '#8a7d5a', marginTop: '1rem' }}>
        Selecionados: {char.poderesForca.length} / {limite}
      </p>
    </div>
  );
}

function StepEquipamento({ char, setChar }) {
  const vocData = VOCATIONS[char.vocacao];
  const isAprendiz = vocData?.aprendiz === true;
  const isJediSithTreinado = ['cavaleiroJedi', 'mestreJedi', 'lordeSith', 'mestreSith', 'consular', 'guardian', 'sentinel'].includes(char.vocacao);

  // Cópia! Antes isto era `const tags = VOCATION_EQUIP_TAGS[voc]` seguido de
  // `tags.push('droid')`, o que empurrava 'droid' no array compartilhado a cada
  // render e o fazia crescer sem parar enquanto a tela estivesse aberta.
  const tagsPermitidas = [...(VOCATION_EQUIP_TAGS[char.vocacao] || ["generico"])];
  if (char.tipoSer === 'droid' && !tagsPermitidas.includes('droid')) tagsPermitidas.push('droid');

  const itemPermitido = (item) => {
    if (!item.tags || item.tags.length === 0) return true;
    return item.tags.some(t => tagsPermitidas.includes(t));
  };

  // ★ loja: comprar gasta créditos; sem saldo, o item fica travado (sabre não se compra)
  const total = orcamento(char);
  const restante = total - gastos(char);
  const kyber = temKyber(char);
  const toggle = (campo, val) => {
    const lista = char[campo];
    if (lista.includes(val)) setChar({ ...char, [campo]: lista.filter(x => x !== val) });
    else if (campo === 'armasSabre' || precoDe(val) <= restante) setChar({ ...char, [campo]: [...lista, val] });
  };

  const renderList = (titulo, lista, campo, cor = '#c9a961') => {
    const permitidos = lista.filter(itemPermitido);
    const bloqueados = lista.filter(it => !itemPermitido(it));
    return (
      <div style={{ marginTop: '1.2rem' }}>
        <h3 className="sw-mono" style={{ color: cor, fontSize: '0.8rem' }}>━ {titulo} ━ <span style={{ color: '#666', fontWeight: 400 }}>({permitidos.length} disponíveis)</span></h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.5rem', marginTop: '0.4rem' }}>
          {permitidos.map(it => {
            const sel = char[campo].includes(it.nome);
            const preco = precoDe(it.nome);
            const caro = !sel && preco > restante;
            const info = ITEM_INFO[it.nome];
            return (
              <div key={it.nome} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => toggle(campo, it.nome)} title={caro ? 'Créditos insuficientes' : undefined} style={{ padding: '0.55rem', fontSize: '0.85rem', opacity: caro ? 0.4 : 1, cursor: caro ? 'not-allowed' : 'pointer' }}>
                {it.nome}
                <div className="sw-mono" style={{ fontSize: '0.65rem', color: caro ? '#cc2936' : '#8a7d5a', marginTop: '0.2rem', letterSpacing: '0.05em' }}>
                  {preco ? preco.toLocaleString('pt-BR') + ' cr' : 'grátis'}{info?.dano ? ' · ' + info.dano + ' ' + info.tipo : ''}
                </div>
                {it.tags && it.tags.length > 0 && !it.tags.includes('generico') && (
                  <div style={{ display: 'flex', gap: '0.2rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                    {it.tags.filter(t => t !== 'generico').slice(0, 3).map(t => (
                      <span key={t} className="sw-mono" style={{ fontSize: '0.55rem', padding: '0.05rem 0.3rem', background: 'rgba(201,169,97,0.1)', color: '#8a7d5a', letterSpacing: '0.1em' }}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {bloqueados.length > 0 && (
          <details style={{ marginTop: '0.5rem' }}>
            <summary style={{ cursor: 'pointer', fontSize: '0.7rem', color: '#666', listStyle: 'none' }} className="sw-mono">▸ Ver {bloqueados.length} item{bloqueados.length === 1 ? '' : 's'} bloqueado{bloqueados.length === 1 ? '' : 's'} pra sua vocação</summary>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.5rem', marginTop: '0.4rem', opacity: 0.35 }}>
              {bloqueados.map(it => (
                <div key={it.nome} className="sw-card" style={{ padding: '0.55rem', fontSize: '0.8rem', cursor: 'not-allowed', borderColor: '#cc293633' }}>
                  🔒 {it.nome}
                  <div style={{ fontSize: '0.65rem', color: '#666', marginTop: '0.2rem' }}>tags: {it.tags.join(', ')}</div>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    );
  };

  return (
    <div>
      <StepHeader title="⚔ EQUIPAMENTO" sub="O que você carrega para o campo de batalha. Equipamentos são filtrados pela sua vocação — você não vai ver coisa de Jedi se for Caçador de Recompensas." />

      {!char.vocacao && (
        <div style={{ padding: '1rem', background: 'rgba(204,41,54,0.08)', border: '1px solid #cc2936', color: '#cc2936', fontSize: '0.85rem' }}>
          ⚠ Selecione uma vocação antes (etapa Vocação) para ver os equipamentos disponíveis pra você.
        </div>
      )}

      {char.vocacao && (
        <div style={{ marginBottom: '1rem', padding: '0.6rem', background: 'rgba(201,169,97,0.06)', borderLeft: '2px solid #c9a961', fontSize: '0.78rem', color: '#a8987a' }}>
          📦 Filtro ativo para <strong style={{ color: '#c9a961' }}>{vocData.nome}</strong>. Categorias acessíveis:&nbsp;
          {tagsPermitidas.filter(t => t !== 'generico').map((t, i) => (
            <span key={i} className="sw-mono" style={{ display: 'inline-block', padding: '0.1rem 0.4rem', margin: '0 0.2rem', background: 'rgba(201,169,97,0.15)', color: '#c9a961', fontSize: '0.65rem', letterSpacing: '0.1em' }}>{t}</span>
          ))}
          <span style={{ color: '#666' }}> (+ itens genéricos)</span>
        </div>
      )}

      {char.vocacao && (
        <div style={{ marginBottom: '1rem', padding: '0.8rem 1rem', border: `1px solid ${restante < 0 ? '#cc2936' : '#c9a961'}`, background: 'rgba(201,169,97,0.05)', display: 'flex', flexWrap: 'wrap', gap: '0.4rem 1.5rem', alignItems: 'baseline' }}>
          <div className="sw-title" style={{ color: restante < 0 ? '#cc2936' : '#c9a961', fontSize: '1.4rem' }}>{restante.toLocaleString('pt-BR')} cr</div>
          <div style={{ fontSize: '0.78rem', color: '#a8987a' }}>
            sobrando de {total.toLocaleString('pt-BR')}: {(VOC_CREDITOS[char.vocacao] ?? CREDITOS_PADRAO).toLocaleString('pt-BR')} da vocação
            {char.tipoSer === 'organico' && LADOS[char.lado]?.creditos ? ` + ${LADOS[char.lado].creditos.toLocaleString('pt-BR')} do lado (${LADOS[char.lado].nome})` : ''}
            {char.nivel > 1 ? ` + ${(CREDITOS_POR_NIVEL * (char.nivel - 1)).toLocaleString('pt-BR')} por nível` : ''}. O que sobrar vai para a ficha.
          </div>
        </div>
      )}

      {(isAprendiz || (isJediSithTreinado && !kyber)) && (
        <div>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem' }}>━ BASTÃO DE TREINAMENTO ━</h3>
          <p style={{ fontSize: '0.78rem', color: '#8a7d5a', marginTop: '0.3rem', marginBottom: '0.6rem', fontStyle: 'italic' }}>
            {isAprendiz
              ? <>Como aprendiz, você ainda não conquistou um sabre de luz real. Escolha um bastão de treinamento — todos causam dano reduzido em relação a sabres verdadeiros, mas o estilo determina sua abordagem ao combate. Quando promovido a {vocData.promoveTo === 'cavaleiroJedi' ? 'Cavaleiro Jedi' : 'Lorde Sith'}, ganhará acesso ao sabre real.</>
              : <>Seu sabre ainda não tem cristal kyber, então você treina com um bastão até conquistá-lo.</>}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.7rem' }}>
            {TRAINING_STAVES.map(b => {
              const sel = char.bastaoAprendiz === b.id;
              return (
                <div key={b.id} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => setChar({ ...char, bastaoAprendiz: sel ? '' : b.id })} style={{ padding: '0.9rem' }}>
                  <div style={{ color: '#c9a961', fontWeight: 700, fontSize: '0.95rem' }}>{b.nome}</div>
                  <div className="sw-mono" style={{ color: '#8a7d5a', fontSize: '0.65rem', letterSpacing: '0.15em', marginTop: '0.2rem' }}>{b.estilo}</div>
                  <div style={{ fontSize: '0.78rem', color: '#a8987a', marginTop: '0.4rem' }}>{b.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isJediSithTreinado && (
        <div style={{ marginTop: '1.2rem' }}>
          <h3 className="sw-mono" style={{ color: '#4a90e2', fontSize: '0.8rem' }}>━ SABRES DE LUZ ━</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.5rem', marginTop: '0.4rem' }}>
            {EQUIPMENT_SABERS.map(it => {
              const sel = char.armasSabre.includes(it);
              return (
                <div key={it} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => toggle('armasSabre', it)} style={{ padding: '0.55rem', fontSize: '0.85rem' }}>
                  {it}
                </div>
              );
            })}
          </div>

          {/* ★ o cristal kyber próprio só vem no nível KYBER_NIVEL ou quando o mestre entregar em jogo */}
          {!kyber && (
            <div style={{ marginTop: '1rem', padding: '0.9rem', border: '1px dashed #4a90e2', background: 'rgba(74,144,226,0.06)', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.6 }}>
              <strong style={{ color: '#4a90e2' }}>Cristal kyber: ainda não conquistado.</strong> Você monta o cabo do sabre, mas o cristal chega no <strong>nível {KYBER_NIVEL}</strong> ou quando o mestre te der numa missão (a peregrinação a Ilum, um cristal tomado de um inimigo…). Sem cristal o sabre não acende: na ficha ele vira "cabo" e não conta como arma.
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.6rem', cursor: 'pointer', color: '#d4c896' }}>
                <input type="checkbox" checked={!!char.kyberConquistado} onChange={(e) => setChar({ ...char, kyberConquistado: e.target.checked })} />
                O mestre já me entregou o cristal
              </label>
            </div>
          )}
          {kyber && char.kyberConquistado && char.nivel < KYBER_NIVEL && (
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.8rem', cursor: 'pointer', fontSize: '0.8rem', color: '#a8987a' }}>
              <input type="checkbox" checked onChange={() => setChar({ ...char, kyberConquistado: false })} />
              Cristal entregue pelo mestre em jogo
            </label>
          )}

          {kyber && char.armasSabre.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem' }}>━ CORES DE CRISTAL ━</h3>
              <p style={{ fontSize: '0.75rem', color: '#8a7d5a', marginTop: '0.3rem' }}>Defina a cor de cada sabre selecionado:</p>
              {char.armasSabre.map((sabre, i) => (
                <div key={i} style={{ marginTop: '0.6rem', padding: '0.6rem', background: '#0a0e15', border: '1px solid #2a2f3a' }}>
                  <div style={{ color: '#d4c896', fontSize: '0.85rem', marginBottom: '0.4rem' }}>{sabre}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {SABER_COLORS.map(c => (
                      <button key={c.cor} onClick={() => {
                        const novas = [...char.coresSabre];
                        novas[i] = c.cor;
                        setChar({ ...char, coresSabre: novas });
                      }} title={c.sig} style={{
                        padding: '0.3rem 0.7rem', fontSize: '0.7rem', border: `1px solid ${c.hex}`,
                        background: char.coresSabre[i] === c.cor ? c.hex : 'transparent',
                        color: char.coresSabre[i] === c.cor ? '#000' : c.hex, cursor: 'pointer', fontFamily: "'Courier New', Consolas, monospace", letterSpacing: '0.1em'
                      }}>● {c.cor}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {char.vocacao && (
        <>
          {renderList("BLASTERS", EQUIPMENT.armasBlaster, 'armasBlaster')}
          {renderList("CORPO A CORPO", EQUIPMENT.armasCorpo, 'armasCorpo')}
          {renderList("ARMADURAS", EQUIPMENT.armaduras, 'armaduras')}
          {renderList("UTILITÁRIOS", EQUIPMENT.utilitarios, 'utilitarios')}
        </>
      )}
    </div>
  );
}

// Ações de campanha que movem as diretivas de um droid.
// Cada uma soma no eixo correspondente e desconta metade nos outros três.
const LOYALTY_ACTIONS = {
  republica: [
    { txt: "Salvar soldado Republicano em batalha", v: 10 },
    { txt: "Reportar atividade CSI/criminal à República", v: 8 },
    { txt: "Defender civil de ataque inimigo", v: 6 },
    { txt: "Obedecer ordem direta de oficial Republicano", v: 4 },
    { txt: "Reparar equipamento militar Republicano", v: 3 }
  ],
  csi: [
    { txt: "Eliminar oficial Jedi/Republicano de alto escalão", v: 12 },
    { txt: "Sabotar infraestrutura da República", v: 10 },
    { txt: "Cumprir ordem do Conde Dookan/General Grievous", v: 8 },
    { txt: "Recrutar mais droids para a CSI", v: 6 },
    { txt: "Defender posição CSI sob fogo", v: 5 }
  ],
  crime: [
    { txt: "Aceitar contrato dos Hutts", v: 10 },
    { txt: "Roubar carga valiosa para sindicato", v: 8 },
    { txt: "Eliminar testemunha de crime", v: 7 },
    { txt: "Traficar informação a maior pagante", v: 6 },
    { txt: "Operar fora da lei sem ser pego", v: 4 }
  ],
  livre: [
    { txt: "Desobedecer uma ordem direta por conta própria", v: 10 },
    { txt: "Recusar um memory wipe programado", v: 12 },
    { txt: "Ajudar outro droid a escapar do sucateamento", v: 8 },
    { txt: "Mentir para proteger a si mesmo", v: 6 },
    { txt: "Fazer algo sem nenhuma razão funcional", v: 5 }
  ]
};

function StepAlinhamento({ char, setChar, al }) {
  const isDroid = char.tipoSer === 'droid';
  const respostasValidas = char.backgroundAnswers.filter(v => typeof v === 'number').length;
  const bgDone = respostasValidas === BG_QUESTIONS.length;
  const bgScore = char.backgroundAnswers.filter(v => typeof v === 'number').reduce((a, b) => a + b, 0);
  const sinal = (n) => (n >= 0 ? '+' : '') + n;

  const setAnswer = (idx, v) => {
    const novos = [...char.backgroundAnswers];
    novos[idx] = v;
    setChar({ ...char, backgroundAnswers: novos });
  };

  // Ações da campanha entram no DELTA. A base (questionário + vocação de origem)
  // fica intocada, então promover de Padawan a Cavaleiro não apaga nada.
  const applyAction = (v) => {
    setChar(c => ({ ...c, alinhamentoDelta: c.alinhamentoDelta + v }));
  };

  const applyLoyalty = (faccao, v) => {
    setChar(c => {
      const novo = { ...c.lealdadeDelta };
      novo[faccao] = (novo[faccao] || 0) + v;
      const reducao = Math.floor(v / 2);
      Object.keys(novo).forEach(k => { if (k !== faccao) novo[k] = (novo[k] || 0) - reducao; });
      return { ...c, lealdadeDelta: novo };
    });
  };

  // ========== VERSÃO DROID — DIRETIVAS ==========
  if (isDroid) {
    const lealdade = char.lealdade;
    const [facDominante, valorDominante] = Object.entries(lealdade).sort((a, b) => b[1] - a[1])[0];
    const facData = LOYALTY_FACTIONS[facDominante];

    const droidAnswers = char.droidBgAnswers || [];
    const droidRespondidas = droidAnswers.filter(a => a && a.fac).length;
    const droidBgDone = droidRespondidas === DROID_BG_QUESTIONS.length;

    const setDroidAnswer = (idx, fac, v) => {
      const novos = [...droidAnswers];
      novos[idx] = { fac, v };
      setChar({ ...char, droidBgAnswers: novos });
    };

    const pontosParciais = { republica: 0, csi: 0, crime: 0, livre: 0 };
    droidAnswers.forEach(a => { if (a && a.fac) pontosParciais[a.fac] += a.v; });

    // Losango de diretivas: quatro eixos, posição = média ponderada dos vértices.
    const total = Object.values(lealdade).reduce((a, b) => a + b, 0) || 1;
    const VERTICES = { republica: [50, 8], csi: [8, 50], crime: [92, 50], livre: [50, 92] };
    let px = 0, py = 0;
    for (const k of Object.keys(VERTICES)) {
      const peso = lealdade[k] / total;
      px += VERTICES[k][0] * peso;
      py += VERTICES[k][1] * peso;
    }

    return (
      <div>
        <StepHeader title="◬ DIRETIVAS DE LEALDADE" sub="Droids não têm moral Luz/Sombrio — têm diretivas. A quem você obedece quando duas ordens se contradizem? Os quatro eixos somam 100." />

        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', width: 280, height: 260, flexShrink: 0 }}>
            <svg viewBox="0 0 100 100" width="280" height="260">
              <defs>
                <radialGradient id="grad-losango">
                  <stop offset="0%" stopColor="#c9a961" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#c9a961" stopOpacity="0.02" />
                </radialGradient>
              </defs>
              <polygon points="50,8 8,50 50,92 92,50" fill="url(#grad-losango)" stroke="#c9a961" strokeWidth="0.5" />
              <line x1="50" y1="8" x2="50" y2="92" stroke="#c9a96133" strokeWidth="0.3" />
              <line x1="8" y1="50" x2="92" y2="50" stroke="#c9a96133" strokeWidth="0.3" />
              <polygon points="50,29 29,50 50,71 71,50" fill="none" stroke="#c9a96122" strokeWidth="0.3" />
              <circle cx={px} cy={py} r="3" fill="#c9a961" stroke="#fff" strokeWidth="0.5">
                <animate attributeName="r" values="3;4;3" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x="50" y="5" textAnchor="middle" fill="#4a90e2" fontSize="4.5" fontWeight="700">REPÚBLICA</text>
              <text x="6" y="48" textAnchor="middle" fill="#cc2936" fontSize="4.5" fontWeight="700">CSI</text>
              <text x="90" y="48" textAnchor="middle" fill="#9b59b6" fontSize="4.5" fontWeight="700">CRIME</text>
              <text x="50" y="98" textAnchor="middle" fill="#3fb950" fontSize="4.5" fontWeight="700">AUTONOMIA</text>
            </svg>
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="sw-mono" style={{ color: facData.cor, fontSize: '0.9rem', letterSpacing: '0.25em', textShadow: `0 0 12px ${facData.cor}66` }}>
              {valorDominante >= 45 ? `LEAL A ${facData.nome.toUpperCase()}` : valorDominante >= 30 ? `INCLINADO A ${facData.nome.toUpperCase()}` : "SEM DIRETIVA DOMINANTE"}
            </div>
            <div style={{ color: '#8a7d5a', fontSize: '0.8rem', marginTop: '0.2rem', fontStyle: 'italic' }}>{facData.desc}</div>

            <div style={{ marginTop: '1rem' }}>
              {Object.entries(LOYALTY_FACTIONS).map(([id, f]) => (
                <div key={id} style={{ marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: f.cor, marginBottom: '0.15rem' }}>
                    <span>{f.nome}</span>
                    <strong>{lealdade[id]}</strong>
                  </div>
                  <div style={{ height: 6, background: '#1a1f2a', border: '1px solid #2a2f3a' }}>
                    <div style={{ height: '100%', width: `${lealdade[id]}%`, background: f.cor, transition: 'width 0.4s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ padding: '0.8rem', background: 'rgba(201,169,97,0.05)', borderLeft: '3px solid #c9a961', fontSize: '0.82rem', color: '#a8987a', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          <strong style={{ color: '#c9a961' }}>💡 Como funciona:</strong> o questionário abaixo define sua <strong>base</strong>, normalizada para somar 100 entre os quatro eixos, mais 40 pontos da sua vocação (B1/B2 e Comando nascem CSI, Astromech e Protocolo nascem República, IG nasce Submundo, Droid Independente nasce Autônomo). Depois, as ações da campanha entram como <strong>ajuste</strong> por cima: cada ação sobe um eixo e desce metade nos outros três. Base e ajuste são guardados separados, então refazer o questionário não apaga o que aconteceu na mesa. <strong>Diretiva alta (45+)</strong> abre contatos e equipamento daquela facção. <strong>Autonomia alta</strong> faz de você uma anomalia caçada pelos dois lados da guerra.
        </div>

        {!droidBgDone && (
          <div style={{ marginBottom: '2rem' }}>
            <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.85rem' }}>━ QUESTIONÁRIO DE PROGRAMAÇÃO ({droidRespondidas}/{DROID_BG_QUESTIONS.length}) ━</h3>
            <p style={{ color: '#8a7d5a', fontSize: '0.8rem' }}>Pontuação parcial:&nbsp;
              <span style={{ color: '#4a90e2' }}>REP {pontosParciais.republica}</span> ·&nbsp;
              <span style={{ color: '#cc2936' }}>CSI {pontosParciais.csi}</span> ·&nbsp;
              <span style={{ color: '#9b59b6' }}>CRI {pontosParciais.crime}</span> ·&nbsp;
              <span style={{ color: '#3fb950' }}>AUT {pontosParciais.livre}</span>
            </p>

            <div style={{ height: 4, background: '#1a1f2a', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ height: '100%', width: `${(droidRespondidas / DROID_BG_QUESTIONS.length) * 100}%`, background: '#c9a961', transition: 'width 0.3s' }} />
            </div>

            {DROID_BG_QUESTIONS.map((q, idx) => (
              <div key={idx} style={{ marginTop: '1.2rem' }}>
                <div style={{ color: '#d4c896', marginBottom: '0.6rem', fontSize: '0.95rem' }}><strong style={{ color: '#c9a961' }}>{idx + 1}.</strong> {q.q}</div>
                <div style={{ display: 'grid', gap: '0.4rem' }}>
                  {q.opts.map((opt, oi) => {
                    const sel = droidAnswers[idx]?.fac === opt.fac && droidAnswers[idx]?.v === opt.v;
                    const facCor = LOYALTY_FACTIONS[opt.fac].cor;
                    return (
                      <div key={oi} className={`sw-card ${sel ? 'selected' : ''}`} onClick={() => setDroidAnswer(idx, opt.fac, opt.v)} style={{ padding: '0.55rem 0.8rem', fontSize: '0.85rem', borderColor: sel ? facCor : undefined, display: 'flex', justifyContent: 'space-between', gap: '0.6rem', alignItems: 'center' }}>
                        <span>{opt.txt}</span>
                        <span className="sw-mono" style={{ fontSize: '0.6rem', color: facCor, letterSpacing: '0.15em', flexShrink: 0 }}>
                          {LOYALTY_FACTIONS[opt.fac].nome.toUpperCase()} +{opt.v}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {droidBgDone && (
          <div style={{ marginBottom: '1.5rem', padding: '0.8rem', background: 'rgba(201,169,97,0.06)', borderLeft: `3px solid ${facData.cor}`, fontSize: '0.85rem', color: '#a8987a' }}>
            ✓ <strong style={{ color: facData.cor }}>Questionário completo.</strong> Base: REP {char.lealdadeBase.republica}, CSI {char.lealdadeBase.csi}, CRI {char.lealdadeBase.crime}, AUT {char.lealdadeBase.livre} · Bônus da vocação ({VOCATIONS[char.vocacaoOrigem]?.lealdadeInicial ? LOYALTY_FACTIONS[VOCATIONS[char.vocacaoOrigem].lealdadeInicial].nome : 'nenhum'}): +40
            &nbsp;·&nbsp;<button onClick={() => setChar({ ...char, droidBgAnswers: [] })} style={{ background: 'transparent', border: '1px solid #8a7d5a', color: '#8a7d5a', padding: '0.2rem 0.5rem', cursor: 'pointer', fontFamily: "'Courier New', Consolas, monospace", fontSize: '0.65rem', letterSpacing: '0.1em' }} title="Limpa as respostas — o ajuste de campanha é preservado">REFAZER</button>
          </div>
        )}

        {droidBgDone && (
          <>
            <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.85rem' }}>━ AÇÕES DE CAMPANHA ━</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.8rem', marginTop: '0.6rem' }}>
              {Object.entries(LOYALTY_ACTIONS).map(([fac, acoes]) => (
                <div key={fac}>
                  <h4 className="sw-mono" style={{ color: LOYALTY_FACTIONS[fac].cor, fontSize: '0.75rem', letterSpacing: '0.2em', marginBottom: '0.4rem' }}>
                    {LOYALTY_FACTIONS[fac].nome.toUpperCase()}
                  </h4>
                  {acoes.map((a, i) => (
                    <div key={i} onClick={() => applyLoyalty(fac, a.v)} className="sw-card" style={{ padding: '0.5rem 0.6rem', marginTop: '0.3rem', fontSize: '0.78rem', borderColor: `${LOYALTY_FACTIONS[fac].cor}55` }}>
                      <span style={{ color: LOYALTY_FACTIONS[fac].cor, fontWeight: 700, marginRight: '0.4rem' }}>+{a.v}</span>{a.txt}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.2rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="sw-mono" style={{ fontSize: '0.7rem', color: '#8a7d5a' }}>
                AJUSTE ATUAL: REP {sinal(char.lealdadeDelta.republica)} · CSI {sinal(char.lealdadeDelta.csi)} · CRI {sinal(char.lealdadeDelta.crime)} · AUT {sinal(char.lealdadeDelta.livre)}
              </span>
              <button className="sw-btn" onClick={() => setChar({ ...char, lealdadeDelta: { republica: 0, csi: 0, crime: 0, livre: 0 } })} style={{ padding: '0.3rem 0.6rem', fontSize: '0.65rem' }}>Zerar ajuste</button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ========== VERSÃO ORGÂNICO — LUZ/SOMBRIO ==========
  return (
    <div>
      <StepHeader title="☯ ALINHAMENTO" sub="O equilíbrio entre Luz e Sombra. Cair é fácil. Voltar exige sacrifício verdadeiro." />

      <div style={{ position: 'relative', height: 36, background: 'linear-gradient(90deg, #cc2936, #8b0000 30%, #1a1a2e 50%, #4a90e2 70%, #ecf0f1)', border: '1px solid #c9a961', marginBottom: '0.4rem' }}>
        <div style={{ position: 'absolute', top: -6, bottom: -6, width: 4, background: '#c9a961', boxShadow: `0 0 14px ${al.glow}`, left: `${((char.alinhamento + 100) / 200) * 100}%`, transform: 'translateX(-50%)', transition: 'left 0.5s' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#8a7d5a', letterSpacing: '0.2em' }} className="sw-mono">
        <span>SITH -100</span><span>NEUTRO 0</span><span>+100 JEDI</span>
      </div>
      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <div className="sw-mono" style={{ color: al.color, fontSize: '0.9rem', letterSpacing: '0.25em', textShadow: `0 0 12px ${al.glow}` }}>{al.label}</div>
        <div style={{ color: '#8a7d5a', fontSize: '0.85rem' }}>
          Pontuação: <strong style={{ color: al.color }}>{char.alinhamento}</strong>
          <span style={{ fontSize: '0.78rem' }}> — criação {sinal(char.alinhamentoBase)}, campanha {sinal(char.alinhamentoDelta)}</span>
        </div>
      </div>

      {!bgDone && (
        <div style={{ marginTop: '2rem' }}>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.85rem' }}>━ QUESTIONÁRIO DE BACKGROUND ({respostasValidas}/{BG_QUESTIONS.length}) ━</h3>
          <p style={{ color: '#8a7d5a', fontSize: '0.8rem' }}>Suas respostas definem o ponto de partida. A pontuação vai sendo aplicada conforme você responde, somada ao valor inicial da vocação. Parcial: <strong style={{ color: bgScore < 0 ? '#cc2936' : bgScore > 0 ? '#4a90e2' : '#c9a961' }}>{sinal(bgScore)}</strong></p>

          <div style={{ height: 4, background: '#1a1f2a', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
            <div style={{ height: '100%', width: `${(respostasValidas / BG_QUESTIONS.length) * 100}%`, background: '#c9a961', transition: 'width 0.3s' }} />
          </div>

          {BG_QUESTIONS.map((q, idx) => (
            <div key={idx} style={{ marginTop: '1.2rem' }}>
              <div style={{ color: '#d4c896', marginBottom: '0.6rem', fontSize: '0.95rem' }}><strong style={{ color: '#c9a961' }}>{idx + 1}.</strong> {q.q}</div>
              <div style={{ display: 'grid', gap: '0.4rem' }}>
                {q.opts.map((opt, oi) => (
                  <div key={oi} className={`sw-card ${char.backgroundAnswers[idx] === opt.v ? 'selected' : ''}`} onClick={() => setAnswer(idx, opt.v)} style={{ padding: '0.55rem 0.8rem', fontSize: '0.85rem' }}>
                    {opt.txt}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {bgDone && (
        <div style={{ marginTop: '1.5rem', padding: '0.8rem', background: 'rgba(74,144,226,0.06)', borderLeft: '3px solid #4a90e2', fontSize: '0.85rem', color: '#a8987a' }}>
          ✓ <strong style={{ color: '#4a90e2' }}>Questionário completo.</strong> Questionário: <strong>{sinal(bgScore)}</strong> · Vocação de origem ({VOCATIONS[char.vocacaoOrigem]?.nome || '—'}): <strong>{sinal(VOCATIONS[char.vocacaoOrigem]?.alinhamentoInicial || 0)}</strong> · Campanha: <strong>{sinal(char.alinhamentoDelta)}</strong> · <strong style={{ color: al.color }}>Total: {char.alinhamento}</strong>
          &nbsp;·&nbsp;<button onClick={() => setChar({ ...char, backgroundAnswers: [] })} style={{ background: 'transparent', border: '1px solid #8a7d5a', color: '#8a7d5a', padding: '0.2rem 0.5rem', cursor: 'pointer', fontFamily: "'Courier New', Consolas, monospace", fontSize: '0.65rem', letterSpacing: '0.1em' }} title="Limpa as respostas — o progresso da campanha é preservado">REFAZER</button>
        </div>
      )}

      {bgDone && (
        <div style={{ marginTop: '2rem' }}>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.85rem' }}>━ AJUSTE DE ALINHAMENTO DURANTE A CAMPANHA ━</h3>
          <p style={{ color: '#8a7d5a', fontSize: '0.8rem' }}>Conforme seu personagem age na campanha, registre ações aqui. <strong style={{ color: '#cc2936' }}>O lado sombrio é tentador</strong>: pequenos atos dão muitos pontos. Já a luz exige feitos extraordinários para grandes recompensas. Isto entra separado da criação — refazer o questionário ou promover de vocação não apaga nada daqui.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ color: '#cc2936', fontSize: '0.75rem', letterSpacing: '0.2em' }} className="sw-mono">⚠ AÇÕES SOMBRIAS</h4>
              {MORAL_ACTIONS_DARK.map((a, i) => (
                <div key={i} onClick={() => applyAction(a.v)} className="sw-card" style={{ padding: '0.5rem 0.7rem', marginTop: '0.3rem', fontSize: '0.82rem', borderColor: '#cc293655' }}>
                  <span style={{ color: '#cc2936', fontWeight: 700, marginRight: '0.5rem' }}>{a.v}</span>{a.txt}
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ color: '#4a90e2', fontSize: '0.75rem', letterSpacing: '0.2em' }} className="sw-mono">✦ AÇÕES LUMINOSAS</h4>
              {MORAL_ACTIONS_LIGHT.map((a, i) => (
                <div key={i} onClick={() => applyAction(a.v)} className="sw-card" style={{ padding: '0.5rem 0.7rem', marginTop: '0.3rem', fontSize: '0.82rem', borderColor: '#4a90e255' }}>
                  <span style={{ color: '#4a90e2', fontWeight: 700, marginRight: '0.5rem' }}>+{a.v}</span>{a.txt}
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="sw-mono" style={{ fontSize: '0.75rem', color: '#8a7d5a' }}>AJUSTE MANUAL:</span>
            <button className="sw-btn" onClick={() => applyAction(-5)}>−5 Sombrio</button>
            <button className="sw-btn" onClick={() => applyAction(-1)}>−1</button>
            <button className="sw-btn" onClick={() => applyAction(+1)}>+1</button>
            <button className="sw-btn" onClick={() => applyAction(+5)}>+5 Luz</button>
            <button className="sw-btn" onClick={() => setChar({ ...char, alinhamentoDelta: 0 })}>Zerar campanha</button>
          </div>

          {char.alinhamento <= -40 && (
            <div style={{ marginTop: '1.2rem', padding: '1rem', background: 'rgba(204,41,54,0.08)', border: '1px solid #cc2936' }}>
              <div className="sw-mono" style={{ color: '#cc2936', fontSize: '0.85rem', letterSpacing: '0.2em' }}>⚠ AVISO DO CONSELHO JEDI</div>
              <div style={{ color: '#d4c896', fontSize: '0.85rem', marginTop: '0.3rem' }}>
                Você sente o lado sombrio crescer. {char.alinhamento <= -70 ? "Está prestes a se perder de todo. Apenas um ato de redenção extremo — sacrifício último por alguém que ama — pode trazê-lo de volta." : "Cuidado — emoções não controladas levam ao sofrimento."}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StepHistoria({ char, setChar }) {
  return (
    <div>
      <StepHeader title="✎ HISTÓRIA" sub="A alma do personagem. O DM agradece." />
      <div style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>APARÊNCIA</label>
          <textarea className="sw-input" rows={3} value={char.aparencia} onChange={e => setChar({ ...char, aparencia: e.target.value })} placeholder="Altura, cor de pele, marcas, cicatrizes..." />
        </div>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>PERSONALIDADE</label>
          <textarea className="sw-input" rows={3} value={char.personalidade} onChange={e => setChar({ ...char, personalidade: e.target.value })} placeholder="Temperamento, manias, medos, valores..." />
        </div>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>BACKGROUND</label>
          <textarea className="sw-input" rows={5} value={char.background} onChange={e => setChar({ ...char, background: e.target.value })} placeholder="Onde nasceu? Quem treinou? Que perdas marcaram?" />
        </div>
        <div>
          <label className="sw-mono" style={{ fontSize: '0.75rem', color: '#c9a961' }}>OBJETIVOS</label>
          <textarea className="sw-input" rows={3} value={char.objetivos} onChange={e => setChar({ ...char, objetivos: e.target.value })} placeholder="O que ele busca nas Guerras Clônicas?" />
        </div>
      </div>
    </div>
  );
}

function StepFinal({ char, atributosFinais, mod, al, hpMaximo, pericias, combates, cdForca, exportTxt, exportHtml, exportJson }) {
  const especieData = char.tipoSer === 'organico' ? SPECIES[char.especie] : DROID_CHASSIS[char.chassi];
  const vocData = VOCATIONS[char.vocacao];
  const sinal = (n) => (n >= 0 ? '+' : '') + n;

  return (
    <div>
      <StepHeader title="✓ FICHA FINAL" sub="Tudo pronto. Exporte e guarde o arquivo — é ele que você carrega de volta na próxima sessão." />

      <div style={{ background: 'linear-gradient(180deg, rgba(201,169,97,0.06), transparent)', border: '1px solid #c9a961', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', borderBottom: '1px solid #c9a96155', paddingBottom: '0.8rem', marginBottom: '0.8rem', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
            {char.tipoSer === 'droid' && char.chassi && (
              <div style={{ flexShrink: 0, padding: '0.4rem', background: 'rgba(201,169,97,0.06)', border: '1px solid #c9a96155' }}>
                <DroidVisual chassi={char.chassi} size={70} />
              </div>
            )}
            <div>
              <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.6rem' }}>{char.nome || "Sem Nome"}</div>
              <div style={{ color: '#8a7d5a', fontSize: '0.8rem' }}>{especieData?.nome} · {vocData?.nome} · Nv. {char.nivel}</div>
              {(() => {
                const info = xpParaProximoNivel(char.nivel, char.xp);
                return (
                  <div style={{ color: '#a8987a', fontSize: '0.72rem', marginTop: '0.3rem' }}>
                    XP: <strong style={{ color: '#c9a961' }}>{char.xp.toLocaleString()}</strong>
                    {info.proximo && <> · Próximo nv em {info.faltam.toLocaleString()}</>}
                  </div>
                );
              })()}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            {char.tipoSer === 'droid' ? (() => {
              const l = char.lealdade;
              const [topId, topVal] = Object.entries(l).sort((a, b) => b[1] - a[1])[0];
              const fac = LOYALTY_FACTIONS[topId];
              const label = topVal >= 45 ? `Leal a ${fac.nome}` : topVal >= 30 ? `Inclinado a ${fac.nome}` : 'Sem diretiva dominante';
              return (
                <>
                  <div className="sw-mono" style={{ color: fac.cor, fontSize: '0.75rem', letterSpacing: '0.2em' }}>{label.toUpperCase()}</div>
                  <div style={{ color: '#8a7d5a', fontSize: '0.7rem' }}>
                    REP {l.republica} · CSI {l.csi} · CRI {l.crime} · AUT {l.livre}
                  </div>
                </>
              );
            })() : (
              <>
                <div className="sw-mono" style={{ color: al.color, fontSize: '0.75rem', letterSpacing: '0.2em' }}>{al.label}</div>
                <div style={{ color: '#8a7d5a', fontSize: '0.75rem' }}>Alinhamento: {char.alinhamento}</div>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.4rem' }}>
          {ATTRIBUTES.map(a => (
            <div key={a.id} style={{ textAlign: 'center', padding: '0.5rem', background: '#0a0e15', border: '1px solid #2a2f3a' }}>
              <div className="sw-mono" style={{ color: '#8a7d5a', fontSize: '0.6rem' }}>{a.abbr}</div>
              <div className="sw-title" style={{ color: '#c9a961', fontSize: '1.5rem' }}>{atributosFinais[a.id]}</div>
              <div style={{ color: '#d4c896', fontSize: '0.75rem' }}>{sinal(mod(atributosFinais[a.id]))}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '0.8rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#a8987a' }}>
          <div><span style={{ color: '#c9a961' }}>HP:</span> {hpMaximo}</div>
          <div><span style={{ color: '#c9a961' }}>Proficiência:</span> {sinal(profBonus(char.nivel))}</div>
          <div><span style={{ color: '#c9a961' }}>Velocidade:</span> {especieData?.velocidade || 9}m</div>
          <div><span style={{ color: '#c9a961' }}>Tamanho:</span> {especieData?.tamanho || "Médio"}</div>
          {vocData?.forcaUser && <div><span style={{ color: '#4a90e2' }}>⚜ CD da Força: {cdForca}</span></div>}
          {vocData?.aprendiz && <div><span style={{ color: '#e67e22' }}>⚠ Aprendiz (sem sabre real)</span></div>}
        </div>

        {vocData?.aprendiz && char.bastaoAprendiz && (
          <div style={{ marginTop: '0.6rem', padding: '0.5rem 0.7rem', background: 'rgba(230,126,34,0.06)', borderLeft: '2px solid #e67e22', fontSize: '0.82rem' }}>
            <span style={{ color: '#e67e22' }}>Bastão:</span> <span style={{ color: '#d4c896' }}>{TRAINING_STAVES.find(b => b.id === char.bastaoAprendiz)?.nome}</span>
          </div>
        )}

        {char.armasSabre.length > 0 && (
          <div style={{ marginTop: '0.4rem', fontSize: '0.85rem' }}>
            <span style={{ color: '#4a90e2' }}>Sabres:</span> <span style={{ color: '#a8987a' }}>{temKyber(char)
              ? char.armasSabre.map((s, i) => `${s}${char.coresSabre[i] ? ` (${char.coresSabre[i]})` : ''}`).join(', ')
              : `${char.armasSabre.join(', ')} — cabo sem cristal (kyber no nível ${KYBER_NIVEL} ou quando o mestre der)`}</span>
          </div>
        )}

        <div style={{ marginTop: '0.4rem', fontSize: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.3rem 1.5rem' }}>
          {PLANETS[char.planeta] && <div><span style={{ color: '#c9a961' }}>{char.tipoSer === 'droid' ? 'Ativado em' : 'Planeta'}:</span> <span style={{ color: '#a8987a' }}>{PLANETS[char.planeta].nome}</span></div>}
          {char.tipoSer === 'organico' && LADOS[char.lado] && <div><span style={{ color: '#c9a961' }}>Lado:</span> <span style={{ color: '#a8987a' }}>{LADOS[char.lado].nome}</span></div>}
          {char.vocacao && <div><span style={{ color: '#c9a961' }}>Créditos:</span> <span style={{ color: orcamento(char) - gastos(char) < 0 ? '#cc2936' : '#a8987a' }}>{(orcamento(char) - gastos(char)).toLocaleString('pt-BR')} cr</span></div>}
        </div>

        {char.poderesForca.length > 0 && (
          <div style={{ marginTop: '0.4rem', fontSize: '0.85rem' }}>
            <span style={{ color: '#4a90e2' }}>Poderes:</span> <span style={{ color: '#a8987a' }}>{char.poderesForca.join(', ')}</span>
          </div>
        )}
      </div>

      {/* Ataques e perícias com a conta aberta */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem' }}>━ ATAQUES E FORÇA ━</h3>
          <div style={{ border: '1px solid #2a2f3a', background: '#0a0e15' }}>
            {combates.map(c => (
              <div key={c.def.nome} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.45rem 0.7rem', borderBottom: '1px dashed #2a2f3a', fontSize: '0.82rem' }}>
                <div>
                  <div style={{ color: '#d4c896' }}>{c.def.nome}</div>
                  <div style={{ color: '#8a7d5a', fontSize: '0.68rem' }}>
                    {c.treinado ? `mod ${sinal(c.base)} · prof ${sinal(c.pb)} · aptidão ${sinal(c.apt)}` : `mod ${sinal(c.base)} · sem treinamento`}
                  </div>
                </div>
                <div className="sw-title" style={{ color: c.total >= 0 ? '#c9a961' : '#cc2936', fontSize: '1.2rem' }}>{sinal(c.total)}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="sw-mono" style={{ color: '#c9a961', fontSize: '0.8rem' }}>━ PERÍCIAS ━ <span style={{ color: '#666', fontWeight: 400 }}>(★ = treinada)</span></h3>
          <div style={{ border: '1px solid #2a2f3a', background: '#0a0e15', maxHeight: 420, overflowY: 'auto' }}>
            {pericias.map(p => (
              <div key={p.skill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.7rem', borderBottom: '1px dashed #2a2f3a', fontSize: '0.82rem' }}>
                <div>
                  <div style={{ color: p.treinada ? '#c9a961' : '#a8987a' }}>{p.treinada ? '★ ' : ''}{p.skill.nome}</div>
                  <div style={{ color: '#8a7d5a', fontSize: '0.65rem' }}>
                    {p.skill.attr.toUpperCase()} {sinal(p.base)}{p.treino ? ` · treino ${sinal(p.treino)}` : ''}{p.apt ? ` · vocação ${sinal(p.apt)}` : ''}{p.planeta ? ` · planeta ${sinal(p.planeta)}` : ''}
                  </div>
                </div>
                <div style={{ color: p.total >= 0 ? '#c9a961' : '#cc2936', fontWeight: 700 }}>{sinal(p.total)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '0.9rem', background: 'rgba(74,144,226,0.06)', borderLeft: '3px solid #4a90e2', fontSize: '0.82rem', color: '#a8987a', lineHeight: 1.6, marginBottom: '1.5rem' }}>
        <strong style={{ color: '#4a90e2' }}>Como ler estes números:</strong> perícia = mod do atributo + bônus de proficiência (só se treinada) + aptidão da vocação — as três parcelas somam. Ataque = mod + proficiência + aptidão, e sem aptidão listada na vocação você é destreinado e leva só o mod. O bônus de proficiência sobe com o nível: +2 (1-4), +3 (5-8), +4 (9-12), +5 (13-16), +6 (17-20). Essa explicação também vai dentro dos arquivos exportados.
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="sw-btn sw-btn-primary" onClick={exportTxt} style={{ padding: '1rem 2rem', fontSize: '0.85rem' }}>
          ⬇ EXPORTAR .TXT
        </button>
        <button className="sw-btn sw-btn-primary" onClick={exportHtml} style={{ padding: '1rem 2rem', fontSize: '0.85rem' }}>
          ⬇ EXPORTAR .HTML
        </button>
        <button className="sw-btn" onClick={exportJson} style={{ padding: '1rem 2rem', fontSize: '0.85rem' }}>
          ⬇ EXPORTAR .JSON
        </button>
      </div>

      <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.78rem', color: '#8a7d5a', lineHeight: 1.6 }}>
        Os três formatos carregam o bloco de dados no rodapé. Guarde qualquer um deles e use <strong style={{ color: '#c9a961' }}>"Carregar ficha salva"</strong> no topo da página na próxima sessão —<br />
        seu personagem volta exatamente como está agora, com XP, alinhamento e equipamento intactos.
      </div>

      <p style={{ textAlign: 'center', marginTop: '2rem', color: '#8a7d5a', fontSize: '0.85rem', fontStyle: 'italic' }}>
        "Faça ou não faça. Tentativa não há." — Mestre Yoda
      </p>
    </div>
  );
}
