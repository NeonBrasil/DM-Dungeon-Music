// Exportar/importar fichas e modelos entre campanhas (arquivos .json) e importar fichas de criadores externos
// (página HTML do criador SW; .html/.txt do criador antigo do Nightfall).
import type { Character, SheetTemplate } from "../../shared/types.ts";
import { newId } from "../../shared/util.ts";
import { api, game, uploadFile } from "../game.ts";
import { isBoxSheet, parseBoxTxt } from "../nightfall/importBox.ts";
import { isOldSheet, parseOldHtml, parseOldTxt } from "../nightfall/importOld.ts";
import { toData } from "../nightfall/state.ts";
import { sheetText } from "./exportText.ts";
import { parseSheetHtml } from "./importHtml.ts";
import { BUILTIN } from "./templates.ts";

interface CharacterFile {
  type: "dm-mesa-ficha";
  version: 1;
  character: { name: string; template: string; data: Record<string, unknown>; avatar?: string };
  templateDef?: SheetTemplate; // modelo próprio vai junto
}

interface TemplateFile { type: "dm-mesa-modelo"; version: 1; template: SheetTemplate }

function download(name: string, data: unknown, ext: "json" | "txt" = "json") {
  const a = document.createElement("a");
  const body = ext === "json" ? JSON.stringify(data, null, 2) : String(data);
  a.href = URL.createObjectURL(new Blob([body], { type: ext === "json" ? "application/json" : "text/plain;charset=utf-8" }));
  a.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "arquivo"}.${ext}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function toDataUrl(url: string): Promise<string | undefined> {
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export async function exportCharacter(ch: Character, t: SheetTemplate) {
  const file: CharacterFile = {
    type: "dm-mesa-ficha",
    version: 1,
    character: { name: ch.name, template: ch.template, data: ch.data, avatar: ch.avatar ? await toDataUrl(ch.avatar) : undefined },
    templateDef: t.builtin ? undefined : t,
  };
  download(ch.name, file);
}

/** Ficha em texto para ler (.txt); a do Nightfall volta pelo importar do Diário. */
export function exportCharacterText(ch: Character, t: SheetTemplate) {
  download(ch.name, sheetText(ch, t), "txt");
}

export function exportTemplate(t: SheetTemplate) {
  const file: TemplateFile = { type: "dm-mesa-modelo", version: 1, template: t };
  download(`modelo-${t.name}`, file);
}

/** Garante o modelo na campanha; devolve o id a usar. */
function ensureTemplate(def: SheetTemplate): string {
  const custom = game.get().colls.templates;
  if (BUILTIN.some((b) => b.id === def.id)) return def.id;
  const same = Object.values(custom).find((x) => x.id === def.id || (x.name === def.name && JSON.stringify(x.sections) === JSON.stringify(def.sections)));
  if (same) return same.id;
  const id = newId();
  api.create("templates", { ...def, id, builtin: undefined } as SheetTemplate);
  return id;
}

function createCharacter(name: string, template: string, data: Record<string, unknown>, avatar?: string) {
  const { role, playerId } = game.get();
  api.create("characters", {
    id: newId(), name, template, data, avatar,
    controlledBy: role === "gm" ? [] : [playerId!], shared: false,
  });
}

export async function importFile(file: File): Promise<string> {
  const text = await file.text();
  if (isOldSheet(text)) {
    // ficha do criador antigo do Nightfall (.html ou .txt): vira ficha Nightfall, atualizável no criador
    const s = text.trimStart().startsWith("<") ? parseOldHtml(text) : parseOldTxt(text);
    const name = s.nome || "Personagem";
    createCharacter(name, "nightfall", toData(s));
    return `Ficha "${name}" importada para o Nightfall. Use o botão Criador na ficha para atualizar.`;
  }
  if (isBoxSheet(text)) {
    // ficha Nightfall em texto com seções "══ TÍTULO ══": PV e CA como estão escritos, ataques viram linhas
    const { state: s, data: extra, hp } = parseBoxTxt(text);
    const data = toData(s, extra);
    const formula = data.hp_max;
    if (hp) Object.assign(data, { hp: hp.value, hp_max: hp.max });
    const name = s.nome || "Personagem";
    createCharacter(name, "nightfall", data);
    const notes = [
      !s.raca && "raça não reconhecida",
      !s.classe && "classe não reconhecida",
      hp && hp.max !== formula && `PV ${hp.max} mantido da ficha (a fórmula do Nightfall daria ${formula})`,
    ].filter(Boolean);
    return `Ficha "${name}" importada para o Nightfall.${notes.length ? ` Atenção: ${notes.join("; ")}.` : ""}`;
  }
  if (/\.html?$/i.test(file.name) || text.trimStart().startsWith("<")) {
    const sheet = parseSheetHtml(text);
    if (!sheet) throw new Error("Esse HTML não é uma ficha do criador de personagens.");
    createCharacter(sheet.name, sheet.template, sheet.data);
    return `Ficha "${sheet.name}" importada. Confira e complete o que faltar (CA, dano das armas…).`;
  }
  const json = JSON.parse(text);
  if (json?.type === "dm-mesa-modelo" && json.template?.sections) {
    if (game.get().role !== "gm") throw new Error("Só o mestre importa modelos.");
    ensureTemplate(json.template);
    return `Modelo "${json.template.name}" importado.`;
  }
  if (json?.type !== "dm-mesa-ficha" || !json.character) throw new Error("Arquivo não é uma ficha ou modelo do DM Mesa.");
  const c = json.character as CharacterFile["character"];
  let template = c.template;
  if (json.templateDef?.sections) {
    if (game.get().role === "gm") template = ensureTemplate(json.templateDef);
    else if (!game.get().colls.templates[template]) template = "free";
  }
  let avatar: string | undefined;
  if (typeof c.avatar === "string" && c.avatar.startsWith("data:image/")) {
    const blob = await (await fetch(c.avatar)).blob();
    avatar = await uploadFile(blob, `avatar.${blob.type.split("/")[1] || "png"}`);
  }
  createCharacter(String(c.name || "Personagem"), template, c.data ?? {}, avatar);
  return `Ficha "${c.name}" importada.`;
}
