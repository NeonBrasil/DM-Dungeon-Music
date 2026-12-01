// Ajuda de fórmulas da ficha: mostra os códigos desta ficha (@{for_mod}, @{des_mod}…) e como somá-los
// ao acerto e ao dano. O conteúdo vem do modelo (formulaHelp.ts), então vale para qualquer sistema.
import { useMemo } from "react";
import type { SheetTemplate } from "../../shared/types.ts";
import { Icon } from "../ui/Icon.tsx";
import { toast } from "../ui/Toast.tsx";
import { fmtBonus, type resolver } from "./engine.ts";
import { helpModel } from "./formulaHelp.ts";

function copy(text: string) {
  try {
    navigator.clipboard?.writeText(text);
    toast(`Copiado: ${text}`);
  } catch {
    toast(text);
  }
}

/** Código que clica e copia. */
function Code({ text }: { text: string }) {
  return <button type="button" className="fh-code" title="Clique para copiar" onClick={() => copy(text)}>{text}</button>;
}

export function FormulaHelp({ t, calc, onClose }: { t: SheetTemplate; calc: ReturnType<typeof resolver>; onClose: () => void }) {
  const { attrs, hasMod, computed, examples } = useMemo(() => helpModel(t), [t]);
  return (
    <section className="sheet-sec formula-help">
      <div className="row">
        <h4 className="grow">Como usar fórmulas na ficha</h4>
        <button className="icon-btn small" title="Fechar ajuda" onClick={onClose}><Icon name="x" size={14} /></button>
      </div>
      <p>
        Os campos de <b>Acerto</b> e <b>Dano</b> (listas de Ataques, Magias, Habilidades…) aceitam dados e <b>códigos</b> da ficha.
        Um código é o nome do campo entre <code>@&#123; &#125;</code>. Ele vira o número que está na ficha agora, então se o atributo
        mudar (nível, item, condição) o dano acompanha sozinho. Clique num código para copiar.
      </p>

      {attrs.length > 0 && (
        <>
          <h5>Atributos desta ficha</h5>
          <table className="fh-table">
            <thead>
              <tr><th>Atributo</th><th>Valor</th>{hasMod && <th>Modificador</th>}</tr>
            </thead>
            <tbody>
              {attrs.map((f) => (
                <tr key={f.id}>
                  <td>{f.label}</td>
                  <td><Code text={`@{${f.id}}`} /> <span className="muted">{calc.resolve(f.id)}</span></td>
                  {hasMod && <td>{f.formula ? <><Code text={`@{${f.id}_mod}`} /> <span className="muted">{fmtBonus(calc.resolve(`${f.id}_mod`))}</span></> : "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {hasMod && <p className="small muted">Para somar ao dano ou ao acerto use o <b>modificador</b> (<code>_mod</code>); o valor cru serve para fórmulas próprias.</p>}
        </>
      )}

      {examples.length > 0 && (
        <>
          <h5>Exemplos (escreva no campo Dano ou Acerto)</h5>
          <ul className="fh-list">
            {examples.map(([f, why]) => (
              <li key={f}><Code text={f} /> <span>{why}</span></li>
            ))}
          </ul>
        </>
      )}

      {computed.length > 0 && (
        <>
          <h5>Outros códigos</h5>
          <div className="fh-chips">
            {computed.map((f) => (
              <span key={f.id}><Code text={`@{${f.id}}`} /> <span className="muted">{f.label} ({fmtBonus(calc.resolve(f.id))})</span></span>
            ))}
          </div>
        </>
      )}

      <h5>Regras rápidas</h5>
      <ul className="fh-list">
        <li>Dados: <code>1d8</code>, <code>2d6</code>, <code>1d20</code>; some com <code>+</code> e subtraia com <code>-</code>. Também vale <code>*</code>, <code>/</code> e parênteses.</li>
        <li>Funções: <code>floor()</code> arredonda para baixo, <code>ceil()</code> para cima, <code>min(a, b)</code> e <code>max(a, b)</code> escolhem o menor ou o maior.</li>
        <li>Dentro de uma lista, <code>@&#123;.coluna&#125;</code> lê outra coluna da mesma linha (é o que os botões Ataque e Dano usam).</li>
        <li>Fórmula dentro de fórmula funciona: um campo pode ter <code>1d6 + @&#123;for_mod&#125;</code> e outro usar esse campo.</li>
        <li>O ataque pelo mapa (botão direito no alvo) rola exatamente essas colunas de Acerto e Dano.</li>
        {t.advantage && <li>Vantagem e desvantagem (botões no alto da ficha) trocam o d20 por 2d20 pegando o maior ou o menor.</li>}
      </ul>
    </section>
  );
}
