// Oficina do Ferreiro (Nightfall): projetos que se montam juntando peças.
// A Pipe Gun todo mundo sabe fazer. Os outros projetos exigem um PLANO DE CRIAÇÃO: comprado na nação que o guarda
// (ou ensinado pelo mestre) e anotado na lista "Planos" da ficha. As peças são itens do compêndio ou das lojas e ficam na lista "Peças".
// "Forjar" gasta as peças e põe o resultado na ficha: uma arma na lista de ataques (com munição) ou um item no inventário.
// Forjar leva tempo de oficina: só fora de combate.

export interface Peca { nome: string; preco: number; desc: string; so?: string[] }

export const PECAS: Record<string, Peca> = {
  // comuns (as lojas de ferreiro de todas as nações vendem)
  pipe: { nome: "Pipe (cano)", preco: 40, desc: "Um cano de ferro grosso, furado de ponta a ponta e polido por dentro. Dele depende o alcance." },
  gatilho: { nome: "Gatilho", preco: 15, desc: "Mola, gatilho e trava de segurança (mais ou menos) numa peça só." },
  empunhadura: { nome: "Empunhadura", preco: 10, desc: "Madeira lixada ou couro enrolado: o que impede a arma de pular da mão." },
  disparo: { nome: "Sistema de disparo avançado", preco: 120, desc: "Câmara, percussor e pólvora comprimida. É a peça cara: sem ela, o cano só serve para segurar porta." },
  mola: { nome: "Mola de aço", preco: 12, desc: "Enrolada a frio. Sempre falta uma." },
  lamina: { nome: "Lâmina de aço", preco: 30, desc: "Uma tira de aço temperado, afiada de um lado." },
  placa_aco: { nome: "Placa de aço", preco: 35, desc: "Chapa recortada e pronta para ser rebitada em armadura." },
  correia: { nome: "Correias de couro", preco: 8, desc: "Couro curtido, com fivelas." },
  lata: { nome: "Lata reforçada", preco: 6, desc: "Um recipiente de metal que aguenta uma explosão (a pequena)." },
  pavio: { nome: "Pavio longo", preco: 4, desc: "Queima devagar. Mais ou menos." },
  carga: { nome: "Carga explosiva", preco: 28, desc: "Pólvora e estilhaços numa bolsa de pano. Não derrube." },
  // exclusivas de nação
  cano_duplo: { nome: "Cano duplo", preco: 90, desc: "Dois canos soldados lado a lado, afinados para disparar juntos.", so: ["shattered_sands", "grokkar"] },
  tambor: { nome: "Tambor de revólver", preco: 85, desc: "Seis câmaras que giram e travam no tempo certo.", so: ["shattered_sands"] },
  cano_longo: { nome: "Cano longo raiado", preco: 130, desc: "Um metro de aço com raias por dentro: precisão que ninguém acredita.", so: ["ironox", "eclipsia"] },
  coronha: { nome: "Coronha de madeira", preco: 20, desc: "Madeira de lei entalhada para o ombro.", so: ["shattered_sands", "ironox", "aurelian", "grokkar"] },
  tanque: { nome: "Tanque de combustível", preco: 55, desc: "Reservatório de metal para líquido inflamável.", so: ["kragmir", "ironox", "nexum"] },
  bico: { nome: "Bico de chama", preco: 45, desc: "Um bico de latão que transforma pressão em fogo.", so: ["kragmir", "ironox"] },
  motor_mini: { nome: "Motorzinho a diesel", preco: 150, desc: "Um motor de bolso que ronca como um tanque.", so: ["nexum", "ironox", "vantheum"] },
  arco_aco: { nome: "Arco de aço laminado", preco: 70, desc: "Braços de aço em camadas que armazenam uma força absurda.", so: ["aurelian"] },
  gancho: { nome: "Gancho de abordagem", preco: 25, desc: "Três garras de ferro presas a um anel.", so: ["pirate_haven", "tidemark"] },
  corda_aco: { nome: "Corda de aço trançado", preco: 30, desc: "Leve, fina e capaz de segurar uma carroça.", so: ["pirate_haven", "ironox", "tidemark"] },
};

export interface Projeto {
  nome: string;
  desc: string;
  pecas: Record<string, number>;   // peça → quantidade
  /** Nações que guardam o plano (e o vendem). Sem `so`, o projeto é conhecido por todos (Pipe Gun). */
  so?: string[];
  planoPreco?: number;
  /** O que sai da forja: uma arma na lista de ataques (fórmulas @{…} do Nightfall) ou uma linha de inventário. */
  arma?: { name: string; atk: string; dmg: string; kind: string; alcance: string; qtd: number };
  item?: { nome: string; texto: string };
}

export const PROJETOS: Record<string, Projeto> = {
  pipe_gun: {
    nome: "Pipe Gun",
    desc: "Pistola de cano de ferro feita à mão: barulhenta, suja e capaz de furar armadura. Usa munição (cartuchos de Pipe Gun); vem com 6 cargas. Todo mundo sabe fazer.",
    pecas: { pipe: 1, gatilho: 1, empunhadura: 1, disparo: 1 },
    arma: { name: "Pipe Gun", atk: "@{des_mod} + @{bt}", dmg: "1d10 + @{des_mod}", kind: "perfurante", alcance: "12/36 m", qtd: 6 },
  },
  escopeta: {
    nome: "Escopeta de Cano Duplo",
    desc: "Dois tiros de chumbo grosso a curta distância. Dói em todo mundo na frente, inclusive em você, de ombro.",
    pecas: { cano_duplo: 1, gatilho: 2, empunhadura: 1, disparo: 1, coronha: 1 },
    so: ["shattered_sands", "grokkar"], planoPreco: 300,
    arma: { name: "Escopeta de Cano Duplo", atk: "@{des_mod} + @{bt}", dmg: "2d8 + @{des_mod}", kind: "perfurante", alcance: "9/18 m", qtd: 4 },
  },
  revolver: {
    nome: "Revólver de Seis Tiros",
    desc: "Tambor giratório, mira boa e saque rápido. O sonho de todo pistoleiro do velho oeste.",
    pecas: { pipe: 1, tambor: 1, gatilho: 1, empunhadura: 1, disparo: 1 },
    so: ["shattered_sands"], planoPreco: 350,
    arma: { name: "Revólver", atk: "@{des_mod} + @{bt}", dmg: "1d10 + @{des_mod}", kind: "perfurante", alcance: "15/45 m", qtd: 12 },
  },
  rifle_longo: {
    nome: "Rifle de Cano Longo",
    desc: "Cano raiado, coronha firme e tiro a um quilômetro. Ironox tem orgulho dele e não vende o plano fácil.",
    pecas: { cano_longo: 1, coronha: 1, gatilho: 1, disparo: 1, mola: 1 },
    so: ["ironox", "eclipsia"], planoPreco: 600,
    arma: { name: "Rifle de Cano Longo", atk: "@{des_mod} + @{bt}", dmg: "2d10 + @{des_mod}", kind: "perfurante", alcance: "60/180 m", qtd: 5 },
  },
  lanca_chamas: {
    nome: "Lança-Chamas de Sucata",
    desc: "Tanque nas costas, bico na mão e uma língua de fogo de 4,5 metros. Quase nunca explode.",
    pecas: { tanque: 1, bico: 1, gatilho: 1, disparo: 1, correia: 2 },
    so: ["kragmir", "ironox"], planoPreco: 550,
    arma: { name: "Lança-Chamas de Sucata", atk: "@{des_mod} + @{bt}", dmg: "3d6", kind: "fogo", alcance: "4,5 m", qtd: 4 },
  },
  espada_serra: {
    nome: "Espada Serra a Diesel",
    desc: "Uma lâmina dupla com dentes que giram sozinhos. O som assusta antes do golpe.",
    pecas: { lamina: 2, motor_mini: 1, empunhadura: 1, correia: 1 },
    so: ["nexum", "vantheum"], planoPreco: 700,
    arma: { name: "Espada Serra a Diesel", atk: "@{for_mod} + @{bt}", dmg: "2d8 + @{for_mod}", kind: "cortante", alcance: "1,5 m", qtd: 0 },
  },
  besta_repeticao: {
    nome: "Besta de Repetição",
    desc: "Manivela, pente de virotes e mira em cruz. Dispara sem recarregar a cada tiro.",
    pecas: { arco_aco: 1, mola: 2, coronha: 1, gatilho: 1 },
    so: ["aurelian"], planoPreco: 400,
    arma: { name: "Besta de Repetição", atk: "@{des_mod} + @{bt}", dmg: "1d8 + @{des_mod}", kind: "perfurante", alcance: "24/96 m", qtd: 12 },
  },
  granadas: {
    nome: "Granadas de Sucata (3)",
    desc: "Três latas com carga e pavio. Barulhentas, imprevisíveis e muito úteis atrás de uma porta.",
    pecas: { lata: 3, pavio: 3, carga: 3 },
    so: ["scorched_wastes", "grokkar", "bulgor"], planoPreco: 250,
    arma: { name: "Granada de Sucata", atk: "@{des_mod} + @{bt}", dmg: "3d6", kind: "fogo", alcance: "6/18 m", qtd: 3 },
  },
  peitoral: {
    nome: "Peitoral de Chapa",
    desc: "Aço rebitado no couro, pesado e à prova de quase tudo. Sai caro, dura anos.",
    pecas: { placa_aco: 3, correia: 2 },
    so: ["stonehide", "drakthor", "ironox"], planoPreco: 400,
    item: { nome: "Peitoral de Chapa", texto: "armadura pesada: CA 17 (sem DES). Anote em Bônus de armadura." },
  },
  escudo_pistao: {
    nome: "Escudo de Pistão",
    desc: "Um escudo com mola que dispara para a frente e empurra o inimigo para trás.",
    pecas: { placa_aco: 2, mola: 2, correia: 1 },
    so: ["ironox", "nexum"], planoPreco: 450,
    item: { nome: "Escudo de Pistão", texto: "+2 de CA enquanto empunhado; como ação bônus, empurra um inimigo adjacente 3 m (resistência de FOR). Anote o +2 em Bônus de armadura." },
  },
  gancho_lancador: {
    nome: "Gancho Lançador",
    desc: "Uma pistola de mola que dispara um gancho com corda de aço e puxa você para cima.",
    pecas: { gancho: 1, corda_aco: 1, mola: 1, gatilho: 1 },
    so: ["pirate_haven", "tidemark"], planoPreco: 300,
    item: { nome: "Gancho Lançador", texto: "como ação, sobe ou atravessa até 18 m em linha reta (alcança um ponto firme). Corda de 30 m." },
  },
};

type Linha = Record<string, unknown>;
const chave = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, " ").trim().toLowerCase();

/** Id da peça pelo nome da linha ("Gatilho", "Pipe (cano)", "pipe"…); "" se não for peça. */
export const pecaId = (nome: unknown): string =>
  Object.keys(PECAS).find((id) => id === chave(nome) || chave(PECAS[id].nome) === chave(nome) || chave(PECAS[id].nome.replace(/\s*\(.*\)/, "")) === chave(nome)) ?? "";

/** Id do projeto pelo nome do plano ("Plano: Revólver de Seis Tiros", "revolver"…); "" se não for. */
export const planoId = (nome: unknown): string => {
  const k = chave(String(nome ?? "").replace(/^plano\s*(de\s*cria[cç][aã]o)?\s*:?\s*/i, ""));
  return Object.keys(PROJETOS).find((id) => id === k || chave(PROJETOS[id].nome) === k) ?? "";
};

/** Quantas peças de cada tipo a ficha tem. */
export function pecasDe(rows: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of Array.isArray(rows) ? (rows as Linha[]) : []) {
    const id = pecaId(r?.name);
    if (id) out[id] = (out[id] ?? 0) + Math.max(0, Math.trunc(Number(r.qtd ?? 1)) || 0);
  }
  return out;
}

/** Projetos que a ficha sabe fazer: os de todo mundo e os dos planos da lista "Planos". */
export const projetosConhecidos = (planos: unknown): string[] => [
  ...Object.entries(PROJETOS).filter(([, p]) => !p.so).map(([id]) => id),
  ...(Array.isArray(planos) ? (planos as Linha[]) : []).map((r) => planoId(r?.name)).filter(Boolean),
].filter((id, i, a) => a.indexOf(id) === i);

/** Peças que faltam para o projeto ("2× Gatilho"), vazio se dá para forjar. */
export function faltam(rows: unknown, projeto: string): string[] {
  const have = pecasDe(rows);
  return Object.entries(PROJETOS[projeto]?.pecas ?? {}).filter(([id, n]) => (have[id] ?? 0) < n).map(([id, n]) => `${n - (have[id] ?? 0)}× ${PECAS[id].nome}`);
}

/** Forja: tira as peças e devolve a lista de peças nova e o resultado. Lança Error se faltar plano ou peça. */
export function forjar(pecasRows: unknown, planosRows: unknown, projeto: string): { pecas: Linha[]; arma?: Linha; item?: { nome: string; texto: string } } {
  const p = PROJETOS[projeto];
  if (!p) throw new Error("Projeto desconhecido.");
  if (!projetosConhecidos(planosRows).includes(projeto)) throw new Error(`Você não tem o plano de criação da ${p.nome}. Procure um Mestre de Projetos${p.so ? ` (${p.so.join(", ")})` : ""} ou peça ao mestre.`);
  const f = faltam(pecasRows, projeto);
  if (f.length) throw new Error(`Faltam peças para a ${p.nome}: ${f.join(", ")}.`);
  const falta = { ...p.pecas };
  const pecas: Linha[] = [];
  for (const r of Array.isArray(pecasRows) ? (pecasRows as Linha[]) : []) {
    const id = pecaId(r?.name);
    if (id && falta[id] > 0) {
      let q = Math.max(0, Math.trunc(Number(r.qtd ?? 1)) || 0);
      const take = Math.min(q, falta[id]);
      q -= take;
      falta[id] -= take;
      if (q > 0) pecas.push({ ...r, qtd: q });
    } else pecas.push(r);
  }
  return { pecas, ...(p.arma ? { arma: { ...p.arma } } : {}), ...(p.item ? { item: { ...p.item } } : {}) };
}

/** Soma uma peça à lista (cria a linha se não houver). */
export function guardarPeca(rows: unknown, id: string, n = 1): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  const at = list.findIndex((r) => pecaId(r.name) === id);
  if (at >= 0) list[at].qtd = (Number(list[at].qtd ?? 1) || 0) + n;
  else list.push({ name: PECAS[id].nome, qtd: n });
  return list;
}

/** Anota um plano na lista (erro se já tem). */
export function guardarPlano(rows: unknown, id: string): Linha[] {
  const list = Array.isArray(rows) ? (rows as Linha[]).map((r) => ({ ...r })) : [];
  if (list.some((r) => planoId(r.name) === id)) throw new Error(`Você já tem o plano da ${PROJETOS[id].nome}.`);
  return [...list, { name: `Plano: ${PROJETOS[id].nome}` }];
}
