// Catálogo de itens do criador web do Nightfall. Montado no build (itens.ts) e embutido na página como JSON.

export type Cat = "arma" | "armadura" | "escudo" | "consumivel" | "equip" | "magico" | "ingrediente";
export type Raridade = "comum" | "incomum" | "rara" | "muito rara" | "lendária";

export interface CItem {
  id: string;
  nome: string;
  cat: Cat;
  sub?: string;
  desc?: string;
  nivel?: number;          // nível mínimo para pegar (sem = 1)
  raridade?: Raridade;
  origem?: string;         // id da nação: o item só vem dela (não aparece na loja)
  classe?: string;         // id da classe: o item só vem dela (não aparece na loja)
  // culinária (shared/culinaria.ts): comprados com dinheiro, na aba Mercado
  ing?: string;            // ingrediente: id em INGREDIENTES (preço muda por nação)
  restaurante?: string;    // prato pronto: id da nação do restaurante
  preco?: number;          // prato do restaurante: preço fixo em PO
  receita?: string;        // porção cozinhada: id em RECEITAS
  qtdInicial?: number;     // munição ou doses com que o item chega (munição sem isso = 20)
  // arma
  dano?: string;           // "1d8"
  tipo?: string;           // "cortante"
  atrib?: "for" | "des" | "fin"; // fin = acuidade: o melhor entre FOR e DES
  props?: string;
  alcance?: string;        // "1,5 m", "24/96 m"
  municao?: boolean;       // gasta munição: a linha de ataque ganha Qtd
  pesada?: boolean;
  duasMaos?: boolean;
  // armadura: CA base, quanto da DES entra (null = nada) e peso
  ca?: number;
  desMax?: number | null;
  peso?: "leve" | "media" | "pesada";
  // consumível
  efeito?: string;
  recurso?: string;
  uso?: string;
  // mágico
  alvo?: "arma" | "armadura" | "escudo"; // encanta um item da bagagem
  alvoPeso?: ("leve" | "media" | "pesada")[];
  alvoSo?: "corpo" | "espada" | "martelo" | "cortante"; // que tipo de arma aceita o encanto
  bonus?: number;          // +N no acerto e dano (arma) ou na CA (armadura/escudo)
  caBonus?: number;        // CA extra enquanto carrega (anel, manto…)
  semArmadura?: boolean;   // o caBonus só vale sem armadura e sem escudo
  extra?: string;          // dano extra escrito na linha de ataque
  mao?: boolean;           // precisa de mãos (varinha, anel, cajado…)
}
