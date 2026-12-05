// Usos limitados das habilidades: lê o campo "Custo" ("1/descanso", "3/dia", "mod. SAB/descanso"…) e diz
// quantos usos a habilidade tem e quando eles voltam. Os botões de descanso da ficha usam isso.
import { mod, nameKey, type Attr } from "./rules.ts";

export type Recarga = "curto" | "longo" | "combate" | "turno" | "sessao";
export const RECARGA_NOME: Record<Recarga, string> = { curto: "descanso curto", longo: "descanso longo", combate: "combate", turno: "turno", sessao: "sessão" };

const USO = /(?<![\dd])(\d+|mod\.?\s*(?:for|des|con|int|sab|car|sor))\s*(?:dados?\s*|usos?\s*)?\/\s*(descanso longo|descanso curto|descanso|combate|sess[aã]o|dia|turno|f[uú]ria|canalizar)/i;

/** Usos e recarga de uma habilidade pelo custo escrito; null se o custo não é "N/recarga". */
export function parseUses(custo: string, atributos?: Record<Attr, number>): { max: number; rec: Recarga } | null {
  const m = USO.exec(custo);
  if (!m) return null;
  const n = /^mod/i.test(m[1])
    ? Math.max(1, atributos ? mod(atributos[nameKey(m[1].replace(/^mod\.?\s*/i, "")) as Attr] ?? 10) : 1)
    : Number(m[1]);
  const w = nameKey(m[2]);
  const rec: Recarga = w === "descanso longo" || w === "dia" ? "longo"
    : w === "combate" || w === "furia" ? "combate" : w === "turno" ? "turno" : w === "sessao" ? "sessao" : "curto";
  return { max: Math.max(1, n), rec };
}

/** Recargas que cada tipo de descanso devolve. */
export const REST_RESETS: Record<"curto" | "longo" | "sessao", Recarga[]> = {
  curto: ["curto", "combate", "turno"],
  longo: ["curto", "longo", "combate", "turno"],
  sessao: ["curto", "longo", "combate", "turno", "sessao"],
};

type Row = Record<string, unknown>;

/** Linhas de habilidade depois do descanso: devolve os usos das que recarregam nele. */
export function restRows(rows: Row[], tipo: keyof typeof REST_RESETS): Row[] {
  return rows.map((r) => {
    const max = Number(r.usos_max);
    return max > 0 && REST_RESETS[tipo].includes(r.rec as Recarga) ? { ...r, usos: max } : r;
  });
}
