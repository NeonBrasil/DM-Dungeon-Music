// Botão "Baixar" da ficha (na janela e na lista do Diário): texto para ler ou arquivo para importar.
// Só aparece para quem controla a ficha (dono ou mestre).
import { useState } from "react";
import type { Character, SheetTemplate } from "../../shared/types.ts";
import { canControl } from "../table/ui.ts";
import { ContextMenu } from "../ui/ContextMenu.tsx";
import { Icon } from "../ui/Icon.tsx";
import { exportCharacter, exportCharacterText } from "./transfer.ts";

export function DownloadSheet({ ch, t, iconOnly }: { ch: Character; t: SheetTemplate; iconOnly?: boolean }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  if (!canControl(ch.controlledBy)) return null;
  return (
    // não deixa o clique (nem o do menu) abrir a ficha quando o botão está na lista do Diário
    <span className="row" style={{ gap: 0 }} onClick={(e) => e.stopPropagation()}>
      <button
        className={iconOnly ? "icon-btn small" : "btn small"} title="Baixar a ficha: texto para ler (.txt) ou arquivo para importar (.json)"
        onClick={(e) => {
          e.stopPropagation();
          const r = e.currentTarget.getBoundingClientRect();
          setAt(at ? null : { x: r.left, y: r.bottom + 4 });
        }}
      >
        <Icon name="download" size={14} />{!iconOnly && " Baixar"}
      </button>
      {at && (
        <ContextMenu
          x={at.x} y={at.y} onClose={() => setAt(null)}
          items={[
            { label: "Texto para ler (.txt)", icon: "book", onClick: () => exportCharacterText(ch, t) },
            { label: "Arquivo para importar (.json)", icon: "download", onClick: () => exportCharacter(ch, t) },
          ]}
        />
      )}
    </span>
  );
}
