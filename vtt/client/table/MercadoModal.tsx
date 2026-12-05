// Botão Mercado da mesa: preços e restaurante da região da página onde a cena está.
// A região é escolhida pelo mestre em "Página e campanha"; página sem região = espaço em branco, sem mercado.
import { NATIONS, TERRAS, type Terra } from "../nightfall/world.ts";
import { Mercado } from "../nightfall/Mercado.tsx";
import { Modal } from "../ui/Window.tsx";
import { Lugares } from "./Lugares.tsx";
import type { Page } from "../../shared/types.ts";

export function MercadoModal({ page, gm, onClose }: { page: Page | null; gm: boolean; onClose: () => void }) {
  const n = page?.regiao ? NATIONS[page.regiao] : undefined;
  return (
    <Modal title={n ? `Mercado: ${n.nome}` : "Mercado"} onClose={onClose}>
      <div className="mercado-mesa">
        {n ? (
          <>
            <p className="small muted" style={{ margin: 0 }}>{TERRAS[n.terra].nome} · {n.resumo}</p>
            <Mercado nacao={page!.regiao!} />
            <Lugares page={page!} gm={gm} />
          </>
        ) : (
          <p style={{ margin: 0 }}>
            Vocês estão num lugar sem mercado, um espaço em branco: aqui não há onde comprar nada.
            {gm && <span className="small muted"><br />Para abrir o mercado, escolha a região desta página em Página e campanha.</span>}
          </p>
        )}
      </div>
    </Modal>
  );
}

/** Opções de região para o mestre: nações da Terra Superior e da Inferior, ou nenhuma. */
export function RegiaoSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Nenhuma (espaço em branco, sem mercado)</option>
      {(["superior", "inferior"] as Terra[]).map((t) => (
        <optgroup key={t} label={TERRAS[t].nome}>
          {Object.entries(NATIONS).filter(([, x]) => x.terra === t).map(([id, x]) => <option key={id} value={id}>{x.nome}</option>)}
        </optgroup>
      ))}
    </select>
  );
}
