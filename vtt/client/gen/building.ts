// Gerador de interiores: taverna, casa, loja, capela, quartel, mansão e restaurante. A planta é um retângulo dividido em
// cômodos que se tocam (parede entre eles, porta na aresta). Produz uma `Dungeon`, então o desenho, as
// portas, a névoa por cômodo, a iluminação e o editor à mão são os mesmos da masmorra.
import { builtFromDungeon, withUids } from "./buildDungeon.ts";
import type { Area, Door, DoorType, Dungeon, Prop, PropKind } from "./dungeon.ts";
import type { StyleName } from "./ink.ts";
import { Deck, properName } from "./names.ts";
import { Rng } from "./rng.ts";
import type { Built, Maker } from "./types.ts";

export type BuildingType = "taverna" | "casa" | "loja" | "capela" | "quartel" | "mansao" | "restaurante";
export type BuildingSize = "small" | "medium" | "large";
export interface BuildingOpts { seed: string; type: BuildingType; size: BuildingSize; style: StyleName; name?: string }

export const BUILDING_TYPES: [BuildingType, string][] = [
  ["taverna", "Taverna / estalagem"], ["casa", "Casa"], ["loja", "Loja / oficina"], ["capela", "Capela / templo"],
  ["quartel", "Quartel / posto da guarda"], ["mansao", "Mansão"], ["restaurante", "Restaurante"],
];

type Role =
  | "rua" | "quintal" | "salao" | "cozinha" | "despensa" | "adega" | "quarto" | "quartoDono" | "sala" | "escritorio" | "deposito"
  | "nave" | "sacristia" | "dormitorio" | "armaria" | "cela" | "patio" | "hall" | "jantar" | "biblioteca" | "loja" | "restaurante";

interface Box { x: number; y: number; w: number; h: number }

interface Plan {
  dims: Record<BuildingSize, [number, number]>;  // largura × altura da planta (células)
  back: Record<BuildingSize, number>;            // cômodos na ala dos fundos
  frontShare: number;                            // fatia da altura ocupada pelo cômodo da frente
  front: Role;
  side?: Role;                                   // cômodo ao lado do da frente
  pool: Role[];                                  // cômodos dos fundos, do mais importante ao menos
  backYard: boolean;                             // tem quintal atrás?
}

const PLANS: Record<BuildingType, Plan> = {
  taverna: {
    dims: { small: [16, 12], medium: [22, 15], large: [30, 18] }, back: { small: 3, medium: 5, large: 7 }, frontShare: 0.52,
    front: "salao", side: "cozinha", pool: ["quarto", "quartoDono", "despensa", "quarto", "adega", "quarto", "quarto"], backYard: true,
  },
  casa: {
    dims: { small: [12, 10], medium: [16, 12], large: [22, 14] }, back: { small: 3, medium: 4, large: 6 }, frontShare: 0.5,
    front: "sala", side: "cozinha", pool: ["quartoDono", "quarto", "despensa", "escritorio", "quarto", "deposito"], backYard: true,
  },
  loja: {
    dims: { small: [12, 9], medium: [16, 11], large: [20, 13] }, back: { small: 2, medium: 3, large: 4 }, frontShare: 0.56,
    front: "loja", pool: ["deposito", "escritorio", "quartoDono", "despensa"], backYard: false,
  },
  capela: {
    dims: { small: [14, 16], medium: [18, 20], large: [24, 24] }, back: { small: 2, medium: 3, large: 4 }, frontShare: 0.68,
    front: "nave", pool: ["sacristia", "quartoDono", "biblioteca", "adega"], backYard: false,
  },
  quartel: {
    dims: { small: [18, 14], medium: [24, 16], large: [32, 20] }, back: { small: 4, medium: 6, large: 8 }, frontShare: 0.46,
    front: "patio", side: "armaria", pool: ["dormitorio", "escritorio", "dormitorio", "cela", "cozinha", "dormitorio", "despensa", "cela"], backYard: false,
  },
  mansao: {
    dims: { small: [22, 16], medium: [30, 20], large: [38, 24] }, back: { small: 5, medium: 8, large: 11 }, frontShare: 0.46,
    front: "hall", side: "jantar", pool: ["sala", "biblioteca", "cozinha", "quartoDono", "escritorio", "quarto", "quarto", "despensa", "adega", "quarto", "sala"], backYard: true,
  },
  restaurante: {
    dims: { small: [16, 12], medium: [22, 15], large: [28, 18] }, back: { small: 3, medium: 4, large: 6 }, frontShare: 0.55,
    front: "restaurante", side: "cozinha", pool: ["despensa", "adega", "escritorio", "deposito", "quartoDono", "despensa"], backYard: true,
  },
};

const ROLE_NAME: Record<Role, string> = {
  rua: "Rua em frente", quintal: "Quintal", salao: "Salão", cozinha: "Cozinha", despensa: "Despensa", adega: "Escada da adega",
  quarto: "Quarto", quartoDono: "Quarto do dono", sala: "Sala de estar", escritorio: "Escritório", deposito: "Depósito",
  nave: "Nave", sacristia: "Sacristia", dormitorio: "Dormitório", armaria: "Armaria", cela: "Cela", patio: "Salão de armas",
  hall: "Saguão", jantar: "Sala de jantar", biblioteca: "Biblioteca", loja: "Loja", restaurante: "Salão do restaurante",
};

const ROLE_TEXT: Record<Role, string[]> = {
  rua: ["Lampiões fracos e lama até os tornozelos; alguém observa a porta de uma janela vizinha.", "Rua estreita; carroças deixam marcas fundas no chão.", "Um cão vadio dorme encostado na parede e levanta a cabeça quando alguém chega."],
  quintal: ["Um poço de pedra, lenha empilhada e roupas no varal.", "Galinhas soltas; uma porta de alçapão no chão parece recém-usada.", "Terra pisada e um monte de barris vazios."],
  salao: ["Fumaça de cachimbo, cheiro de cerveja e uma canção desafinada.", "Fregueses quietos demais ocupam a mesa do canto.", "O chão está limpo por fora e pegajoso por baixo; o taverneiro finge não ver nada."],
  cozinha: ["Panelas fervem sem ninguém olhando; um gato rouba um peixe.", "Facas penduradas e um fogão que aquece a casa inteira.", "Um cozinheiro bêbado cochila sobre a mesa."],
  despensa: ["Presuntos pendurados, sacos de farinha e um cheiro forte de queijo.", "Estantes de conservas; uma tábua do chão está solta.", "Ratos disputam o espaço com os barris."],
  adega: ["Degraus úmidos descem para a escuridão e o ar fica frio.", "A escada range; marcas de arrasto levam até uma parede de barris.", "O alçapão tem um cadeado novo demais para a porta velha."],
  quarto: ["Cama simples, baú sem tranca e uma janela que não fecha direito.", "Alguém deixou uma mochila aberta sobre o colchão.", "Quarto de hóspedes; os lençóis ainda estão quentes."],
  quartoDono: ["Cama grande, baú reforçado e um livro-caixa escondido sob o colchão.", "Uma gaveta trancada guarda as economias da casa.", "Retratos de família e um velho espadão sobre a lareira."],
  sala: ["Lareira acesa, tapete gasto e cadeiras viradas para o fogo.", "Mesa posta para visitas que não chegaram.", "Prateleiras com lembranças de viagem e um relógio parado."],
  escritorio: ["Mesa cheia de papéis, tinteiro seco e um mapa preso na parede.", "Gaveteiros trancados; uma carta lacrada está meio escondida.", "Cheiro de tinta e cera; alguém queimou documentos no cesto."],
  deposito: ["Caixotes empilhados até o teto e barris com marcas estranhas.", "Mercadoria sem dono e um estoque grande demais para o negócio.", "Poeira, teias e um caixote com o fundo falso."],
  nave: ["Bancos em fileiras e velas acesas diante do altar.", "A luz que entra pelas janelas altas desenha cores no chão.", "Fiéis rezam em voz baixa; o eco leva as palavras até o fundo."],
  sacristia: ["Vestes cerimoniais, cálices e um cofre de ferro.", "Armário de livros de oração e um nicho com relíquias.", "Cheiro de incenso e cera derretida."],
  dormitorio: ["Beliches em fileira, baús aos pés das camas e armaduras penduradas.", "Cheiro de couro e suor; dados sobre um cobertor.", "Alguém escondeu garrafas sob o colchão."],
  armaria: ["Racks de lanças, espadas e escudos; tudo catalogado.", "Caixas de flechas e um armário de ferro com cadeado.", "Armaduras para reparo; o armeiro assobia baixinho."],
  cela: ["Barras enferrujadas, um balde e ossos de refeições antigas.", "Uma cela vazia com arranhões contando dias na parede.", "O prisioneiro se encolhe; as chaves ficam na sala ao lado."],
  patio: ["Bonecos de treino, bancos e uma mesa de ordens.", "Soldados afiam armas; um mapa da região está pregado na parede.", "Estandartes da guarda e um braseiro sempre aceso."],
  hall: ["Colunas, tapete longo e uma escadaria que sobe para os andares de cima.", "Retratos severos de antepassados vigiam a entrada.", "Passos ecoam no mármore; um criado aparece sem fazer barulho."],
  jantar: ["Mesa comprida posta para muitos; apenas uma cadeira está usada.", "Candelabros acesos e pratarias polidas.", "Lareira apagada e um prato intocado esfriando."],
  biblioteca: ["Estantes até o teto, escada de rolar e uma mesa de leitura.", "Livros fora do lugar: alguém procurou algo às pressas.", "Um tomo preso por correntes brilha de leve."],
  loja: ["Balcão polido, prateleiras de mercadorias e um sino na porta.", "O dono desconfia de todo mundo e conta o troco duas vezes.", "Vitrines trancadas com os itens mais caros."],
  restaurante: ["Toalhas xadrez, cheiro de alho e um quadro-negro com o prato do dia.", "Garçons equilibram pratos fumegantes entre mesas lotadas.", "Uma mesa no canto fica sempre reservada; ninguém nunca senta ali."],
};

const HOOKS: Record<BuildingType, string[]> = {
  taverna: ["Um forasteiro paga em moedas de um reino que não existe mais.", "Um hóspede sumiu durante a noite e deixou o quarto trancado por dentro.", "Quem cuida do bar deve dinheiro a gente perigosa e hoje é o prazo."],
  casa: ["Moradores juram ouvir passos no sótão, mas ninguém mora lá em cima.", "A família sumiu há três dias; o jantar ainda está na mesa.", "Um herdeiro quer vender a casa depressa demais."],
  loja: ["Mercadoria roubada passa por aqui e o dono finge não saber.", "Alguém encomendou uma peça impossível de fazer.", "A loja abre toda manhã, mas o dono não foi visto desde a semana passada."],
  capela: ["As velas acendem sozinhas ao anoitecer.", "O sacerdote guarda um segredo atrás do altar.", "Uma relíquia sumiu e todos os fiéis são suspeitos."],
  quartel: ["Um prisioneiro pediu para falar apenas com estranhos.", "O capitão desapareceu levando o soldo da tropa.", "Os guardas estão sendo subornados; só falta descobrir por quem."],
  mansao: ["O dono morreu e o testamento ainda não foi lido.", "Há um cofre atrás de um dos retratos e todo mundo sabe disso.", "Luz acesa numa ala que está fechada há anos."],
  restaurante: ["Um crítico famoso vem jantar hoje e o chef sumiu.", "Alguém envenenou o prato do dia, e só um cliente comeu.", "O dono paga proteção a uma gangue e quer ajuda para parar."],
};

const TAVERN_ANIMALS = ["Javali", "Corvo", "Grifo", "Urso", "Lobo", "Gato", "Cervo", "Dragão", "Sapo", "Cavalo", "Galo", "Cisne", "Raposa", "Coruja", "Serpente", "Gralha", "Corça"];
const FEM = new Set(["Raposa", "Coruja", "Serpente", "Gralha", "Corça"]);
const TAVERN_ADJ: [string, string][] = [
  ["Dourado", "Dourada"], ["Bêbado", "Bêbada"], ["Cinzento", "Cinzenta"], ["Sorridente", "Sorridente"], ["Cego", "Cega"], ["Manco", "Manca"],
  ["Ruivo", "Ruiva"], ["Faminto", "Faminta"], ["Dançarino", "Dançarina"], ["Prateado", "Prateada"], ["Teimoso", "Teimosa"], ["Sonolento", "Sonolenta"],
];

function buildingName(rng: Rng, type: BuildingType): string {
  switch (type) {
    case "taverna": {
      const a = rng.pick(TAVERN_ANIMALS);
      const f = FEM.has(a);
      const adj = rng.pick(TAVERN_ADJ)[f ? 1 : 0];
      return `${rng.pick(["Taverna", "Estalagem", "Hospedaria"])} ${f ? "da" : "do"} ${a} ${adj}`;
    }
    case "casa": return `Casa de ${properName(rng)}`;
    case "loja": return `${rng.pick(["Ferraria", "Armazém", "Boticário", "Alfaiataria", "Livraria", "Joalheria", "Oficina"])} de ${properName(rng)}`;
    case "capela": return rng.pick([`Capela de ${rng.pick(["São", "Santa"])} ${properName(rng)}`, `Templo da ${rng.pick(["Luz", "Aurora", "Chama", "Lua", "Colheita"])}`, "Capela do Silêncio"]);
    case "quartel": return rng.pick([`Quartel da Guarda de ${properName(rng)}`, "Posto da Guarda do Portão", `Quartel ${rng.pick(["Velho", "Real", "do Norte"])}`]);
    case "mansao": return rng.pick([`Mansão ${properName(rng)}`, `Solar dos ${properName(rng)}`, `Casarão ${rng.pick(["Branco", "da Colina", "dos Corvos"])}`]);
    case "restaurante": return rng.pick([`Restaurante ${properName(rng)}`, `Cantina da ${rng.pick(["Feijoada", "Panela", "Brasa", "Colher", "Pimenta"])}`, `Casa de Pasto de ${properName(rng)}`, `Bistrô ${rng.pick(["do Fim do Tempo", "da Esquina", "Dourado"])}`]);
  }
}

const MIN_ROOM = 3;

/** Divide a caixa em até `n` cômodos (sempre a maior folha, no lado mais comprido). */
function bsp(rng: Rng, box: Box, n: number): Box[] {
  const leaves = [box];
  while (leaves.length < n) {
    const cand = leaves.filter((l) => l.w >= MIN_ROOM * 2 || l.h >= MIN_ROOM * 2).sort((p, q) => q.w * q.h - p.w * p.h)[0];
    if (!cand) break;
    const canV = cand.w >= MIN_ROOM * 2;
    const canH = cand.h >= MIN_ROOM * 2;
    const vert = canV && canH ? (cand.w > cand.h * 1.1 ? true : cand.h > cand.w * 1.1 ? false : rng.chance(0.5)) : canV;
    const len = vert ? cand.w : cand.h;
    const cut = Math.max(MIN_ROOM, Math.min(len - MIN_ROOM, Math.round(len * rng.float(0.38, 0.62))));
    leaves.splice(leaves.indexOf(cand), 1, ...(vert
      ? [{ ...cand, w: cut }, { ...cand, x: cand.x + cut, w: len - cut }]
      : [{ ...cand, h: cut }, { ...cand, y: cand.y + cut, h: len - cut }]));
  }
  return leaves;
}

/** Aresta compartilhada por duas caixas (ou null): fixed = coordenada da parede, [s, e) = trecho em comum. */
function shared(a: Box, b: Box): { horiz: boolean; fixed: number; s: number; e: number } | null {
  const ys = [Math.max(a.y, b.y), Math.min(a.y + a.h, b.y + b.h)];
  const xs = [Math.max(a.x, b.x), Math.min(a.x + a.w, b.x + b.w)];
  if (ys[1] > ys[0]) {
    if (a.x + a.w === b.x) return { horiz: false, fixed: b.x, s: ys[0], e: ys[1] };
    if (b.x + b.w === a.x) return { horiz: false, fixed: a.x, s: ys[0], e: ys[1] };
  }
  if (xs[1] > xs[0]) {
    if (a.y + a.h === b.y) return { horiz: true, fixed: b.y, s: xs[0], e: xs[1] };
    if (b.y + b.h === a.y) return { horiz: true, fixed: a.y, s: xs[0], e: xs[1] };
  }
  return null;
}

/** Coloca objetos dentro de um cômodo sem cobrir portas nem outros objetos. */
class Placer {
  private used: [number, number, number, number][] = [];
  readonly a: Area;
  readonly rng: Rng;
  constructor(a: Area, blocked: Set<number>, cols: number, rng: Rng) {
    this.a = a;
    this.rng = rng;
    for (const k of blocked) {
      const x = k % cols;
      const y = (k / cols) | 0;
      if (x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h) this.used.push([x, y, x + 1, y + 1]);
    }
  }
  private fits(x0: number, y0: number, x1: number, y1: number) {
    const e = 0.02;
    if (x0 < this.a.x - e || y0 < this.a.y - e || x1 > this.a.x + this.a.w + e || y1 > this.a.y + this.a.h + e) return false;
    return this.used.every(([u0, v0, u1, v1]) => x1 <= u0 + e || x0 >= u1 - e || y1 <= v0 + e || y0 >= v1 - e);
  }
  /** `px`/`py`: folga extra ocupada em volta (ex.: bancos de uma mesa). `under`: tapete, não ocupa espaço. */
  put(kind: PropKind, cx: number, cy: number, w: number, h: number, o: { v?: boolean; px?: number; py?: number; under?: boolean } = {}): boolean {
    const px = o.px ?? 0;
    const py = o.py ?? 0;
    const box: [number, number, number, number] = [cx - w / 2 - px, cy - h / 2 - py, cx + w / 2 + px, cy + h / 2 + py];
    if (!this.fits(...box)) return false;
    const prop: Prop = { kind, x: cx, y: cy, w, h, vertical: o.v };
    if (o.under) this.a.props.unshift(prop);
    else {
      this.a.props.push(prop);
      this.used.push(box);
    }
    return true;
  }
  /** Tenta posições aleatórias (longe das paredes por `m`) até colocar `n` objetos. */
  scatter(kind: PropKind, n: number, w: number, h: number, o: { m?: number; v?: boolean; px?: number; py?: number } = {}) {
    const m = o.m ?? 0.5;
    let done = 0;
    for (let t = 0; t < n * 14 && done < n; t++) {
      const cx = this.rng.float(this.a.x + w / 2 + m, this.a.x + this.a.w - w / 2 - m);
      const cy = this.rng.float(this.a.y + h / 2 + m, this.a.y + this.a.h - h / 2 - m);
      if (this.put(kind, Math.round(cx * 2) / 2, Math.round(cy * 2) / 2, w, h, o)) done++;
    }
    return done;
  }
  /** Fileira encostada numa parede (0 cima, 1 direita, 2 baixo, 3 esquerda), a partir de `from` (célula) a cada `step`. */
  row(kind: PropKind, side: 0 | 1 | 2 | 3, n: number, w: number, h: number, o: { from?: number; step?: number; inset?: number; v?: boolean; px?: number; py?: number } = {}) {
    const a = this.a;
    const inset = o.inset ?? 0.1;
    const step = o.step ?? Math.max(w, h) + 0.1;
    let done = 0;
    for (let i = 0; i < n; i++) {
      const t = (o.from ?? 0.5) + i * step + (side % 2 === 0 ? w : h) / 2;
      const [cx, cy] = side === 0 ? [a.x + t, a.y + h / 2 + inset] : side === 2 ? [a.x + t, a.y + a.h - h / 2 - inset]
        : side === 3 ? [a.x + w / 2 + inset, a.y + t] : [a.x + a.w - w / 2 - inset, a.y + t];
      if (this.put(kind, cx, cy, w, h, o)) done++;
    }
    return done;
  }
  /** Escada encostada numa parede, no primeiro lugar livre (paredes sorteadas, de ponta a ponta). */
  wallStairs(kind: PropKind): boolean {
    const a = this.a;
    for (const side of this.rng.shuffle([0, 1, 2, 3] as (0 | 1 | 2 | 3)[])) {
      const horiz = side % 2 === 0;
      for (let i = 1; i < (horiz ? a.w : a.h) - 1; i++) {
        const t = i + 0.5;
        const [cx, cy] = side === 0 ? [a.x + t, a.y + 0.75] : side === 2 ? [a.x + t, a.y + a.h - 0.75] : side === 3 ? [a.x + 0.75, a.y + t] : [a.x + a.w - 0.75, a.y + t];
        if (this.put(kind, cx, cy, horiz ? 1 : 1.5, horiz ? 1.5 : 1, { v: !horiz })) return true;
      }
    }
    return false;
  }
  /** Grade de mesas (com bancos nos lados compridos) ocupando o que sobrou do cômodo. */
  tables(w: number, h: number, gapX: number, gapY: number, max: number, margin = 1) {
    const a = this.a;
    let n = 0;
    for (let y = a.y + margin + h / 2 + 0.5; y + h / 2 + 0.5 <= a.y + a.h - margin + 0.01 && n < max; y += h + gapY) {
      for (let x = a.x + margin + w / 2; x + w / 2 <= a.x + a.w - margin + 0.01 && n < max; x += w + gapX) {
        if (this.put("table", Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h, { v: h > w, py: h > w ? 0 : 0.42, px: h > w ? 0.42 : 0 })) n++;
      }
    }
    return n;
  }
}

function furnish(p: Placer, role: Role) {
  const a = p.a;
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const area = a.w * a.h;
  const rng = p.rng;
  const wide = a.w >= a.h;
  switch (role) {
    case "rua":
    case "quintal":
      p.scatter("barrel", Math.max(2, Math.round(area / 18)), 0.6, 0.6);
      p.scatter("crate", Math.max(1, Math.round(area / 24)), 0.7, 0.7);
      if (rng.chance(0.6)) p.scatter("well", 1, 1, 1, { m: 1 });
      if (role === "quintal") p.scatter("rubble", 2, 1, 1);
      break;
    case "salao": {
      // balcão com prateleiras atrás, lareira numa parede lateral, mesas no resto
      const bw = Math.min(7, Math.round(a.w * 0.4));
      const xs = rng.chance(0.5) ? [a.x + 1.5 + bw / 2, a.x + a.w - 1.5 - bw / 2] : [a.x + a.w - 1.5 - bw / 2, a.x + 1.5 + bw / 2];
      let bx = xs[0];
      let wall: 0 | 2 = 0;
      for (const [x, s] of [[xs[0], 0], [xs[1], 0], [xs[0], 2], [xs[1], 2]] as const) {
        if (p.put("counter", x, s === 0 ? a.y + 1.9 : a.y + a.h - 1.9, bw, 0.9)) {
          bx = x;
          wall = s;
          break;
        }
      }
      p.row("shelf", wall, Math.max(1, Math.floor(bw / 2)), 2, 0.5, { from: bx - a.x - bw / 2 });
      p.row("barrel", wall, 2, 0.6, 0.6, { from: bx - a.x + bw / 2 + 0.2, step: 0.8, inset: 0.3 });
      p.put("hearth", a.x + 0.5, cy, 0.8, 1.6, { v: true }) || p.put("hearth", a.x + a.w - 0.5, cy, 0.8, 1.6, { v: true });
      p.put("rug", cx, cy + 0.5, Math.min(5, a.w - 6), 2.6, { under: true });
      p.tables(2, 1, 1.8, 1.9, Math.max(3, Math.round(area / 14)), 1.4);
      p.put("brazier", a.x + a.w - 0.6, a.y + a.h - 0.6, 0.4, 0.4);
      break;
    }
    case "loja": {
      const bw = Math.min(8, Math.round(a.w * 0.5));
      p.put("counter", cx, a.y + a.h * 0.42, bw, 0.9);
      p.row("shelf", 0, Math.floor((a.w - 1) / 2), 2, 0.5, { from: 0.5, step: 2.1 });
      p.row("shelf", 3, Math.floor((a.h - 3) / 2), 0.5, 2, { from: 2, step: 2.1 });
      p.row("shelf", 1, Math.floor((a.h - 3) / 2), 0.5, 2, { from: 2, step: 2.1 });
      p.scatter("table", 2, 1.4, 0.9, { m: 1 });
      p.scatter("crate", 3, 0.6, 0.6);
      p.scatter("barrel", 2, 0.6, 0.6);
      break;
    }
    case "restaurante": {
      // caixa num canto, lareira numa parede lateral, mesas de quatro pelo salão
      p.put("counter", a.x + a.w - 2.6, a.y + 1.9, 3, 0.9) || p.put("counter", a.x + 2.6, a.y + 1.9, 3, 0.9);
      p.put("hearth", a.x + 0.5, cy, 0.8, 1.6, { v: true }) || p.put("hearth", a.x + a.w - 0.5, cy, 0.8, 1.6, { v: true });
      p.tables(1.4, 1.4, 1.5, 1.6, Math.max(4, Math.round(area / 10)), 1.3);
      p.scatter("barrel", 1, 0.6, 0.6);
      break;
    }
    case "cozinha":
      p.row("hearth", 0, 1, 2, 0.9, { from: a.w - 3 });
      p.row("shelf", 0, Math.max(1, Math.floor((a.w - 4) / 2)), 2, 0.5, { from: 0.5, step: 2.1 });
      p.put("table", cx, cy + 0.4, Math.min(3, a.w - 3), 1, { px: 0, py: 0.42 });
      p.scatter("barrel", 2, 0.6, 0.6);
      p.scatter("crate", 1, 0.6, 0.6);
      break;
    case "despensa":
    case "deposito":
      p.row("shelf", wide ? 0 : 3, Math.floor((wide ? a.w : a.h) / 2.1), wide ? 2 : 0.5, wide ? 0.5 : 2, { from: 0.4, step: 2.1 });
      p.scatter("crate", Math.max(2, Math.round(area / 5)), 0.7, 0.7);
      p.scatter("barrel", Math.max(1, Math.round(area / 8)), 0.6, 0.6);
      if (role === "deposito" && rng.chance(0.5)) p.scatter("chest", 1, 0.8, 0.5);
      break;
    case "adega":
      p.wallStairs("stairsDown");
      p.scatter("barrel", Math.max(3, Math.round(area / 3)), 0.7, 0.7);
      p.scatter("shelf", 1, 0.5, 1.8, { v: true, m: 0.1 });
      break;
    case "quarto":
    case "quartoDono": {
      const big = role === "quartoDono";
      const n = big ? 1 : area >= 20 ? 2 : 1;
      const bw = big ? 1.4 : 0.9;
      for (let i = 0; i < n; i++) p.put("bed", a.x + bw / 2 + 0.3 + i * (bw + 0.7), a.y + 1, bw, 1.7, { v: true });
      p.put("chest", a.x + a.w - 0.7, a.y + a.h - 0.5, 0.7, 0.5) || p.scatter("chest", 1, 0.7, 0.5);
      p.scatter("table", 1, 1, 1, { m: 0.4 });
      if (big) {
        p.row("shelf", 3, 1, 0.5, 2, { from: a.h / 2 - 1 });
        p.put("rug", cx, cy + 0.5, Math.min(3, a.w - 2), 2, { under: true });
      }
      break;
    }
    case "sala":
      p.put("hearth", cx, a.y + 0.5, 2, 0.8) || p.row("hearth", 0, 1, 2, 0.8, { from: a.w / 2 - 1 });
      p.put("rug", cx, cy + 0.4, Math.min(5, a.w - 3), Math.min(3, a.h - 3), { under: true });
      p.put("table", cx, cy + 0.4, Math.min(3, a.w - 4), 1.2, { py: 0.42 });
      p.scatter("chest", 1, 0.8, 0.5);
      p.row("shelf", 3, 1, 0.5, 2, { from: a.h / 2 - 1 });
      break;
    case "escritorio":
      p.put("table", cx, a.y + 1.2, Math.min(2.4, a.w - 2), 1, { py: 0.42 });
      p.row("shelf", wide ? 2 : 3, Math.max(1, Math.floor((wide ? a.w : a.h) / 2.2)), wide ? 2 : 0.5, wide ? 0.5 : 2, { from: 0.5, step: 2.1 });
      p.scatter("chest", 1, 0.8, 0.5);
      break;
    case "nave": {
      // corredor central com tapete, bancos dos dois lados, altar e braseiros no fundo
      p.put("rug", cx, cy, 1.6, a.h - 3, { under: true, v: true });
      p.put("altar", cx, a.y + 1.2, Math.min(3, a.w - 4), 1);
      p.put("brazier", cx - 2.4, a.y + 1.2, 0.4, 0.4);
      p.put("brazier", cx + 2.4, a.y + 1.2, 0.4, 0.4);
      p.put("statue", a.x + 1, a.y + 1, 1, 1);
      p.put("statue", a.x + a.w - 1, a.y + 1, 1, 1);
      const pewW = Math.floor((a.w - 3 - 1.6) / 2);
      for (let y = a.y + 4; y + 0.7 <= a.y + a.h - 1.8; y += 1.5) {
        p.put("pew", a.x + 1 + pewW / 2, y, pewW, 0.7);
        p.put("pew", a.x + a.w - 1 - pewW / 2, y, pewW, 0.7);
      }
      if (a.w >= 12) for (let y = a.y + 3; y < a.y + a.h - 1; y += 4) {
        p.put("column", a.x + 0.5, y, 0.5, 0.5);
        p.put("column", a.x + a.w - 0.5, y, 0.5, 0.5);
      }
      break;
    }
    case "sacristia":
      p.row("shelf", 0, Math.max(1, Math.floor(a.w / 2.2)), 2, 0.5, { from: 0.4, step: 2.1 });
      p.scatter("chest", 2, 0.8, 0.5);
      p.scatter("table", 1, 1.4, 0.9, { m: 0.8 });
      p.scatter("brazier", 1, 0.4, 0.4);
      break;
    case "dormitorio": {
      const n = Math.max(2, Math.floor((a.w - 1) / 1.7));
      p.row("bed", 0, n, 0.9, 1.7, { from: 0.4, step: 1.7, v: true });
      if (a.h >= 6) p.row("bed", 2, n, 0.9, 1.7, { from: 0.4, step: 1.7, v: true });
      p.scatter("chest", 2, 0.7, 0.5);
      break;
    }
    case "armaria":
      p.row("shelf", 0, Math.floor((a.w - 1) / 2.1), 2, 0.5, { from: 0.4, step: 2.1 });
      p.row("shelf", 3, Math.floor((a.h - 3) / 2.1), 0.5, 2, { from: 2, step: 2.1 });
      p.scatter("crate", 3, 0.7, 0.7);
      p.scatter("table", 1, 1.6, 0.9, { m: 1.2 });
      break;
    case "cela":
      p.row("cage", 0, Math.max(1, Math.floor((a.w - 0.5) / 1.4)), 1.2, 1.2, { from: 0.3, step: 1.4 });
      p.scatter("bones", 2, 1, 1);
      p.scatter("rubble", 1, 1, 1);
      break;
    case "patio":
      p.put("rug", cx, cy, Math.min(6, a.w - 4), Math.min(3, a.h - 3), { under: true });
      p.row("shelf", 0, Math.floor((a.w - 1) / 2.1), 2, 0.5, { from: 0.5, step: 2.1 });
      p.put("table", cx, cy + 0.5, 3, 1, { py: 0.42 });
      p.put("brazier", a.x + 0.7, a.y + a.h - 0.7, 0.4, 0.4);
      p.put("brazier", a.x + a.w - 0.7, a.y + a.h - 0.7, 0.4, 0.4);
      p.scatter("statue", 2, 1, 1, { m: 1 });
      break;
    case "hall":
      p.put("rug", cx, cy, 2.2, a.h - 1, { under: true, v: true });
      p.put("stairsUp", cx, a.y + 1, Math.min(4, a.w - 4), 1.6) || p.wallStairs("stairsUp");
      for (let y = a.y + 3.5; y < a.y + a.h - 1; y += 3) {
        p.put("column", cx - 2.2, y, 0.5, 0.5);
        p.put("column", cx + 2.2, y, 0.5, 0.5);
      }
      p.put("statue", a.x + 1, a.y + a.h - 1, 1, 1);
      p.put("statue", a.x + a.w - 1, a.y + a.h - 1, 1, 1);
      p.put("brazier", a.x + 0.6, a.y + 0.6, 0.4, 0.4);
      p.put("brazier", a.x + a.w - 0.6, a.y + 0.6, 0.4, 0.4);
      break;
    case "jantar":
      p.put("table", cx, cy, Math.max(3, a.w - 5), 1.4, { py: 0.42 });
      p.put("hearth", cx, a.y + 0.5, 2, 0.8) || p.row("hearth", 0, 1, 2, 0.8, { from: a.w / 2 - 1 });
      p.row("shelf", 2, Math.max(1, Math.floor(a.w / 2.4)), 2, 0.5, { from: 0.5, step: 2.4 });
      break;
    case "biblioteca":
      p.row("shelf", 0, Math.floor((a.w - 1) / 2.1), 2, 0.5, { from: 0.4, step: 2.1 });
      p.row("shelf", 3, Math.floor((a.h - 3) / 2.1), 0.5, 2, { from: 2, step: 2.1 });
      p.row("shelf", 1, Math.floor((a.h - 3) / 2.1), 0.5, 2, { from: 2, step: 2.1 });
      p.put("table", cx, cy + 0.5, Math.min(2.4, a.w - 4), 1, { py: 0.42 });
      p.scatter("chest", 1, 0.8, 0.5);
      break;
  }
}

export function generateBuilding(o: BuildingOpts): Dungeon {
  const plan = PLANS[o.type];
  const L = new Rng(`${o.seed}:building:${o.type}:${o.size}`);
  const C = new Rng(`${o.seed}:content:${o.type}`);
  const M = 2;       // margem vazia em volta
  const YARD = 3;    // profundidade da rua/quintal
  const [W, H] = plan.dims[o.size];
  const hb = Math.max(MIN_ROOM, Math.round(H * (1 - plan.frontShare)));
  const hf = H - hb;
  const withBack = plan.backYard && L.chance(0.75);
  const oy = M + (withBack ? YARD : 0);
  const ox = M;

  // ─── Cômodos ──────────────────────────────────────────────────────────────
  interface Room extends Box { role: Role }
  const rooms: Room[] = [{ x: ox, y: oy + H, w: W, h: YARD, role: "rua" }];
  let sideW = 0;
  if (plan.side && W >= 14) sideW = W - Math.max(7, Math.min(W - 5, Math.round(W * L.float(0.62, 0.72))));
  rooms.push({ x: ox, y: oy + hb, w: W - sideW, h: hf, role: plan.front });
  if (sideW) rooms.push({ x: ox + W - sideW, y: oy + hb, w: sideW, h: hf, role: plan.side! });
  const backBoxes = bsp(L, { x: ox, y: oy, w: W, h: hb }, plan.back[o.size]).sort((p, q) => q.w * q.h - p.w * p.h);
  const roles = plan.pool.slice(0, backBoxes.length);
  const tail = L.shuffle(roles.splice(2));
  roles.push(...tail);
  backBoxes.forEach((b, i) => rooms.push({ ...b, role: roles[i] ?? "quarto" }));
  let yardBack = -1;
  if (withBack) {
    yardBack = rooms.length;
    rooms.push({ x: ox, y: M, w: W, h: YARD, role: "quintal" });
  }

  const cols = W + M * 2;
  const rows = oy + H + YARD + M;
  const cellArea = new Int32Array(cols * rows).fill(-1);
  rooms.forEach((r, id) => {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cellArea[y * cols + x] = id;
  });

  // ─── Portas: rua → salão, depois liga cada cômodo a um vizinho já ligado, mais alguns laços ─────────────
  const doors: Door[] = [];
  const has = new Set<string>();
  const isLockable = (r: Role) => r === "escritorio" || r === "deposito" || r === "adega" || r === "cela" || r === "despensa";
  const addDoor = (i: number, j: number, type?: DoorType): boolean => {
    const sh = shared(rooms[i], rooms[j]);
    if (!sh || has.has(`${Math.min(i, j)}:${Math.max(i, j)}`)) return false;
    const len = sh.e - sh.s;
    const inner = len > 2 ? 1 : 0;
    const pos = L.int(sh.s + inner, sh.e - 1 - inner);
    const door: Door = sh.horiz
      ? { x: pos, y: sh.fixed, horiz: true, type: "door", a: cellArea[(sh.fixed - 1) * cols + pos], b: cellArea[sh.fixed * cols + pos] }
      : { x: sh.fixed, y: pos, horiz: false, type: "door", a: cellArea[pos * cols + sh.fixed - 1], b: cellArea[pos * cols + sh.fixed] };
    const lockable = isLockable(rooms[i].role) || isLockable(rooms[j].role);
    door.type = type ?? (lockable && L.chance(0.45) ? "locked" : rooms[i].role === rooms[j].role || L.chance(0.12) ? "open" : "door");
    doors.push(door);
    has.add(`${Math.min(i, j)}:${Math.max(i, j)}`);
    return true;
  };
  const link = (i: number, j: number) => shared(rooms[i], rooms[j]);
  addDoor(0, 1, "door");
  if (sideW) addDoor(1, 2, L.chance(0.6) ? "open" : "door");
  const done = new Set([0, 1]);
  if (sideW) done.add(2);
  const inside = rooms.length - (yardBack >= 0 ? 1 : 0); // o quintal tem a própria porta, mais abaixo
  for (let guard = 0; done.size < inside && guard < 200; guard++) {
    for (let i = 0; i < inside; i++) {
      if (done.has(i)) continue;
      let best = -1;
      let bestLen = 0;
      for (const j of done) {
        const sh = j === 0 ? null : link(i, j); // a rua só dá no salão (e no cômodo ao lado, já ligado)
        if (sh && sh.e - sh.s > bestLen) {
          bestLen = sh.e - sh.s;
          best = j;
        }
      }
      if (best >= 0 && addDoor(i, best)) done.add(i);
    }
  }
  // quintal: porta dos fundos por um cômodo que encosta nele (de preferência a cozinha)
  if (yardBack >= 0) {
    const back = rooms.map((_, i) => i).filter((i) => i !== yardBack && link(i, yardBack))
      .sort((p, q) => Number(rooms[q].role === "cozinha") - Number(rooms[p].role === "cozinha"));
    addDoor(back[0], yardBack, "door");
  }
  // laços: algumas portas extras entre vizinhos (a rua fica só com a porta da frente)
  for (let i = 1; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
    const sh = link(i, j);
    if (sh && sh.e - sh.s >= 2 && L.chance(0.2)) addDoor(i, j);
  }
  // uma passagem secreta no cofre da casa grande (só em cômodo com uma única porta)
  if (o.size !== "small" && (o.type === "mansao" || o.type === "taverna" || o.type === "capela") && L.chance(0.5)) {
    const degree = (id: number) => doors.filter((d) => d.a === id || d.b === id).length;
    const cands = doors.filter((d) => d.type !== "open" && ((rooms[d.a]?.role === "adega" && degree(d.a) === 1) || (rooms[d.b]?.role === "adega" && degree(d.b) === 1)));
    if (cands.length) L.pick(cands).type = "secret";
  }

  // ─── Áreas ────────────────────────────────────────────────────────────────
  const depth = new Array<number>(rooms.length).fill(-1);
  depth[0] = 0;
  for (let k = 0, q = [0]; k < q.length; k++) {
    for (const d of doors) {
      const other = d.a === q[k] ? d.b : d.b === q[k] ? d.a : -1;
      if (other >= 0 && depth[other] < 0) {
        depth[other] = depth[q[k]] + 1;
        q.push(other);
      }
    }
  }
  const order = rooms.map((_, i) => i).sort((p, q) => depth[p] - depth[q] || p - q);
  const deck = new Deck(C.fork("deck"));
  // as duas células de cada lado da porta ficam livres, para o caminho não ser bloqueado por móveis
  const doorCells = new Set<number>();
  for (const d of doors) {
    const [dx, dy] = d.horiz ? [0, 1] : [1, 0];
    for (const k of [-2, -1, 0, 1]) doorCells.add((d.y + dy * k) * cols + d.x + dx * k);
  }
  const areas: Area[] = rooms.map((r, id) => {
    const cells: [number, number][] = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cells.push([x, y]);
    const textList = ROLE_TEXT[r.role];
    return {
      id, kind: "room", x: r.x, y: r.y, w: r.w, h: r.h, cells, round: false, num: order.indexOf(id) + 1,
      name: ROLE_NAME[r.role], text: deck.draw(r.role, textList), trap: false, props: [], water: [], depth: depth[id],
    };
  });
  areas.forEach((a, id) => furnish(new Placer(a, doorCells, cols, C.fork(`furnish:${id}`)), rooms[id].role));

  const title = o.name || buildingName(C, o.type);
  return {
    title, hook: C.pick(HOOKS[o.type]), theme: "fortaleza", cols, rows, areas, doors, cellArea, entrance: 0,
  };
}

export function makeBuilding(o: BuildingOpts): Maker {
  const d = withUids(generateBuilding(o));
  return (e, edited) => builtFromDungeon(edited ?? d, o, e);
}

export function buildBuilding(o: BuildingOpts): Built {
  return makeBuilding(o)();
}
