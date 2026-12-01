// Gera os criadores web (artefatos do claude.ai), cada um num HTML só, com as regras embutidas.
// Uso: node criador-web/build.ts  →  ../artefatos/criador-nightfall.html e criador-starwars.html
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";
import { catalog } from "./nightfall/itens.ts";

const here = (p: string) => new URL(p, import.meta.url);
const out = here("../../artefatos/");
mkdirSync(out, { recursive: true });

async function bundle(entry: string): Promise<string> {
  const { output } = await build({
    input: fileURLToPath(here(entry)),
    transform: { define: { "process.env.NODE_ENV": '"production"' } },
    output: { format: "iife", minify: true },
    write: false,
  });
  return output[0].code.replace(/<\/script/gi, "<\\/script");
}

function page(template: string, parts: Record<string, string>, file: string) {
  let html = readFileSync(here(template), "utf8");
  for (const [k, v] of Object.entries(parts)) html = html.replace(`/*${k}*/`, () => v);
  writeFileSync(new URL(file, out), html);
  console.log(`${file}: ${(html.length / 1024).toFixed(0)} KB`);
}

// JSON dentro de <script>: cada < vira <
const itens = JSON.stringify(catalog()).replace(/</g, "\\u003c");
page("./nightfall/page.html", { ITENS: itens, APP: await bundle("./nightfall/app.ts") }, "criador-nightfall.html");
// os mapas das nações vão ao lado da página (publicados junto com ela)
for (const t of ["superior", "inferior"]) copyFileSync(here(`../client/public/nightfall/terra-${t}.webp`), new URL(`terra-${t}.webp`, out));
page("./starwars/page.html", { APP: await bundle("./starwars/main.tsx") }, "criador-starwars.html");
