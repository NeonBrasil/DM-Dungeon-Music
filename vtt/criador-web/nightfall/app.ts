// Criador web do Nightfall (vira artefato do claude.ai). Regras e conteúdo vêm do VTT (client/nightfall);
// bagagem, limites e a ficha em texto vêm de logic.ts. Sem framework: estado único e render por string.
import {
  ALIGNMENTS, ATTRS, ATTR_ABBR, ATTR_NAME, BACKGROUNDS, CLASSES, ERAS, GROUPS, LORE, ORIGINS, RACES, XP_TABLE,
  classBan, mod, totalPoints, traitLine, type Attr, type RaceGroup,
} from "../../client/nightfall/rules.ts";
import { derived, newState, originLabel, pickRace } from "../../client/nightfall/state.ts";
import { NATIONS, TERRAS, type Terra } from "../../client/nightfall/world.ts";
import {
  KIT, SLOT_NAME, TIERS, applyKit, armorClass, attacks, bagProblems, canAdd, comprar, cozinhar, dinheiro, epiteto, itemBan, itemWarn, kitText, limits,
  motivoCompra, motivoCozinhar, nationItem, newUid, precoAgora, raceItemNotes, sheetText, shownFormula, sign, startQty, targets, used,
  type Catalog, type Slot, type WebState,
} from "./logic.ts";
import { INGREDIENTES, RECEITAS, RESTAURANTES, TIPO_NOME, custoReceita, mercadoDe, precoEm, type Tipo } from "../../shared/culinaria.ts";
import type { CItem } from "./types.ts";

const CAT: Catalog = Object.fromEntries((JSON.parse(document.getElementById("nf-itens")!.textContent!) as CItem[]).map((i) => [i.id, i]));
// v1 guardava rascunhos que nasceram da antiga ficha de exemplo (Gorran): a chave nova descarta todos
const KEY = "nightfall-criador-v2";

type Step = "raca" | "classe" | "origem" | "atributos" | "itens" | "historia" | "ficha";
const STEPS: [Step, string][] = [
  ["raca", "Raça"], ["classe", "Classe"], ["origem", "Origem"], ["atributos", "Atributos"], ["itens", "Itens"], ["historia", "História"], ["ficha", "Ficha pronta"],
];
type Tab = "arma" | "protecao" | "consumivel" | "equip" | "magico" | "mercado" | "receitas";
const TABS: [Tab, string][] = [
  ["arma", "Armas"], ["protecao", "Armaduras e escudos"], ["consumivel", "Consumíveis"], ["equip", "Equipamento"], ["magico", "Mágicos"], ["mercado", "Mercado"], ["receitas", "Receitas"],
];

const ui = { step: "raca" as Step, group: "todas" as RaceGroup | "todas", tab: "arma" as Tab, terra: "superior" as Terra, q: "", reset: false, copied: "", saved: "", restored: false };
let S: WebState = load() ?? fresh();
// rascunho salvo neste navegador: avisa e oferece começar do zero
ui.restored = !!(S.raca || S.classe || S.nome.trim());
let downloads: { save(r: { filename: string; data: string }): Promise<unknown> } | null = null;

// ─── estado ─────────────────────────────────────────────────────────────────

function fresh(): WebState {
  return { ...newState(), itens: [] };
}

function load(): WebState | null {
  try {
    localStorage.removeItem("nightfall-criador-v1");
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as WebState & { exemplo?: boolean };
    // a primeira versão abria com uma ficha de exemplo salva: essa não volta
    if (!s || typeof s !== "object" || !s.atributos || s.exemplo) return null;
    return { ...fresh(), ...s, itens: (s.itens ?? []).filter((b) => CAT[b.id]) };
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch { /* sem armazenamento: o criador segue funcionando */ }
}

function set(patch: Partial<WebState>, full = true) {
  S = { ...S, ...patch };
  save();
  if (full) render();
  else renderLive();
}

// ─── helpers ────────────────────────────────────────────────────────────────

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const att = (k: string, v: string | number) => ` data-${k}="${esc(v)}"`;
const list = (items: string[], cls = "") => (items.length ? `<ul class="lines ${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "");

function regNumber(): string {
  let h = 7;
  for (const c of S.nome || "?") h = (h * 31 + c.charCodeAt(0)) % 9973;
  return String(h).padStart(4, "0");
}

function stepState(st: Step): "ok" | "todo" | "warn" {
  const d = derived(S);
  switch (st) {
    case "raca": return S.raca ? "ok" : "todo";
    case "classe": return !S.classe ? "todo" : classBan(S.raca, S.classe) ? "warn" : "ok";
    case "origem":
      if (!S.origem) return "todo";
      return (S.origem === "chegado" ? S.era : S.nacao) ? "ok" : "todo";
    case "atributos": return d.livres === 0 ? "ok" : d.livres < 0 ? "warn" : "todo";
    case "itens": return bagProblems(S, CAT).length ? "warn" : S.itens.length ? "ok" : "todo";
    case "historia": return S.nome.trim() ? "ok" : "todo";
    case "ficha": return warnings().length ? "warn" : "ok";
  }
}

function warnings(): string[] {
  const d = derived(S);
  const w: string[] = [];
  if (!S.raca) w.push("Escolha uma raça.");
  if (!S.classe) w.push("Escolha uma classe.");
  else if (classBan(S.raca, S.classe)) w.push(`${CLASSES[S.classe].nome}: ${classBan(S.raca, S.classe)}.`);
  if (!S.origem) w.push("Escolha a origem.");
  if (S.origem === "chegado" && !S.era) w.push("Escolha de que época o personagem caiu.");
  if ((S.origem === "superior" || S.origem === "inferior") && !S.nacao) w.push("Escolha a nação onde o personagem nasceu.");
  if (d.livres > 0) w.push(`Sobram ${d.livres} ponto(s) de atributo.`);
  if (d.livres < 0) w.push(`${-d.livres} ponto(s) de atributo além do permitido.`);
  for (const p of bagProblems(S, CAT)) w.push(p);
  if (!S.nome.trim()) w.push("Dê um nome ao personagem.");
  return w;
}

// ─── render ─────────────────────────────────────────────────────────────────

const root = document.getElementById("app")!;

function render() {
  root.innerHTML = `
    <header class="top">
      <div class="wrap top-in">
        <div class="brand">
          <span class="mark">Nightfall</span>
          <span class="doc">Registro de chegada nº <b class="num" id="reg">${regNumber()}</b> · data: fora do tempo</span>
        </div>
        <div class="ident">
          <label class="fld grow"><span>Personagem</span><input id="f-nome" data-bind="nome" value="${esc(S.nome)}" placeholder="Nome do personagem" autocomplete="off"></label>
          <label class="fld"><span>Jogador</span><input id="f-jogador" data-bind="jogador" value="${esc(S.jogador)}" placeholder="Seu nome" autocomplete="off"></label>
          <label class="fld small"><span>Nível</span><select id="f-nivel" data-bind="nivel">${Array.from({ length: 20 }, (_, i) => `<option${S.nivel === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select></label>
        </div>
      </div>
      <nav class="steps wrap" aria-label="Etapas">${STEPS.map(([id, label], i) => `
        <button class="step ${ui.step === id ? "on" : ""} st-${stepState(id)}"${att("act", "step")}${att("v", id)}><i>${i + 1}</i>${label}</button>`).join("")}
      </nav>
    </header>
    ${ui.restored ? `<div class="wrap"><p class="banner">Você está continuando a ficha que estava fazendo (fica salva neste navegador).
      <button class="btn sm"${att("act", "zerar-sim")}>Começar do zero</button> <button class="btn sm ghost"${att("act", "continuar")}>Continuar</button></p></div>` : ""}
    <div class="wrap layout">
      <main class="stage" id="stage">${stage()}</main>
      <aside class="ficha" id="side" aria-label="Resumo da ficha">${side()}</aside>
    </div>`;
}

/** Atualiza só o que depende do texto digitado (sem perder o foco do campo). */
function renderLive() {
  document.getElementById("side")!.innerHTML = side();
  document.getElementById("reg")!.textContent = regNumber();
  for (const el of root.querySelectorAll<HTMLElement>(".step")) {
    el.classList.remove("st-ok", "st-todo", "st-warn");
    el.classList.add(`st-${stepState(el.dataset.v as Step)}`);
  }
  const pre = document.getElementById("txt");
  if (pre) pre.textContent = sheetText(S, CAT);
}

function stage(): string {
  switch (ui.step) {
    case "raca": return raceStep();
    case "classe": return classStep();
    case "origem": return originStep();
    case "atributos": return attrStep();
    case "itens": return itemStep();
    case "historia": return storyStep();
    case "ficha": return sheetStep();
  }
}

function next(label = "Próximo") {
  const i = STEPS.findIndex(([id]) => id === ui.step);
  const n = STEPS[i + 1];
  return n ? `<div class="next"><button class="btn"${att("act", "step")}${att("v", n[0])}>${label}: ${n[1]}</button></div>` : "";
}

// ─── raça ───

function raceStep(): string {
  const r = RACES[S.raca];
  const cards = Object.entries(RACES).filter(([, x]) => ui.group === "todas" || x.grupo === ui.group).map(([id, x]) => `
    <button class="card ${S.raca === id ? "on" : ""}"${att("act", "raca")}${att("v", id)}>
      <b>${esc(x.nome)}</b><small>${esc(x.desloc)}${x.classes ? " · só Cavalo" : ""}</small>
    </button>`).join("");
  return `
    <h1>Raça</h1>
    <p class="lead">A raça dá os atributos iniciais e decide quais classes e itens você pode ter. Trocar de raça recomeça os atributos.</p>
    <div class="chips" role="group" aria-label="Grupos">
      ${[["todas", "Todas"] as [string, string], ...GROUPS].map(([g, n]) => `<button class="chip ${ui.group === g ? "on" : ""}"${att("act", "grupo")}${att("v", g)}>${esc(n)}</button>`).join("")}
    </div>
    <div class="grid">${cards}</div>
    ${r ? `
    <section class="detail">
      <h2>${esc(r.nome)} <span class="tag">${esc(r.desloc)}</span></h2>
      <div class="attrs-base">${ATTRS.map((a) => `<span><em>${ATTR_ABBR[a]}</em>${r.base[a]}</span>`).join("")}</div>
      <div class="cols">
        <div><h3>Vantagens</h3>${list(r.vantagens.map(traitLine), "plus")}</div>
        <div><h3>Fraquezas</h3>${list(r.fraquezas.map(traitLine), "minus")}</div>
      </div>
      ${r.classes ? `<p class="rule">Só pode ser: ${esc(r.classes.map((c) => CLASSES[c]?.nome ?? c).join(", "))}</p>` : ""}
      ${r.proibidas.length ? `<p class="rule">Não pode ser: ${esc(r.proibidas.map((c) => CLASSES[c]?.nome ?? c).join(", "))}</p>` : ""}
      ${raceItemNotes(S.raca).map((n) => `<p class="rule item">${esc(n)}</p>`).join("")}
    </section>${next()}` : ""}`;
}

// ─── classe ───

function classStep(): string {
  const race = RACES[S.raca];
  const c = CLASSES[S.classe];
  const cards = Object.entries(CLASSES).map(([id, x]) => {
    const ban = race ? classBan(S.raca, id) : x.racas ? `Só para ${x.racas.map((r) => RACES[r]?.nome).join(", ")}` : "";
    return `<button class="card ${S.classe === id ? "on" : ""}"${ban ? " disabled" : ""}${att("act", "classe")}${att("v", id)} title="${esc(ban || x.lema)}">
      <span class="tag">${x.mana ? "Mana" : "Sem mana"} · ${ATTR_ABBR[x.chave]}</span><b>${esc(x.nome)}</b><small>${esc(ban || x.lema)}</small></button>`;
  }).join("");
  return `
    <h1>Classe</h1>
    ${race ? `<p class="lead">Classes que ${esc(race.nome)} não pode ter aparecem apagadas, com o motivo.</p>` : `<p class="lead warn">Escolha a raça antes: algumas classes são proibidas para certas raças.</p>`}
    <div class="grid wide">${cards}</div>
    ${c ? `
    <section class="detail">
      <h2>${esc(c.nome)}</h2>
      <p class="motto">${esc(c.lema)}</p>
      <div class="chips static">
        <span class="chip">Atributo-chave: ${ATTR_NAME[c.chave]}</span>
        <span class="chip">${c.mana ? "Usa mana" : "Sem mana"}</span>
        <span class="chip">Resistências: ${c.resist.map((a) => ATTR_ABBR[a]).join(" e ")}</span>
      </div>
      <h3>Habilidades</h3>
      <ol class="abil">${c.habilidades.map((h) => {
        const locked = h.nivel > S.nivel;
        const dano = typeof h.dano === "function" ? h.dano(S.nivel) : h.dano;
        const nums = [h.teste && `Teste ${shownFormula(h.teste, S)}`, dano && `Dano/cura ${shownFormula(dano, S)}`].filter(Boolean).join(" · ");
        return `<li class="${locked ? "locked" : ""}"><span class="lvl">nv ${h.nivel}</span><div><b>${esc(h.nome)}</b> <small>${esc(h.custo)}</small><p>${esc(h.efeito)}</p>${nums && !locked ? `<p class="num">${esc(nums)}</p>` : ""}</div></li>`;
      }).join("")}</ol>
    </section>${next()}` : ""}`;
}

// ─── origem ───

function nationOptions(): string {
  const terras: Terra[] = S.origem === "superior" || S.origem === "inferior" ? [S.origem] : ["superior", "inferior"];
  return `<option value="">Escolha</option>${terras.map((t) => `<optgroup label="${esc(TERRAS[t].nome)}">${Object.entries(NATIONS).filter(([, n]) => n.terra === t)
    .map(([id, n]) => `<option value="${esc(id)}"${S.nacao === id ? " selected" : ""}>${esc(n.nome)}${n.genero ? ` (${esc(n.genero)})` : ""}</option>`).join("")}</optgroup>`).join("")}`;
}

function originStep(): string {
  const n = NATIONS[S.nacao];
  const eras = S.origem === "chegado" ? `
    <h2>De que época você caiu?</h2>
    <div class="grid wide">${Object.entries(ERAS).map(([id, e]) => `
      <button class="card ${S.era === id ? "on" : ""}"${att("act", "era")}${att("v", id)}>
        ${e.genero ? `<span class="tag">${esc(e.genero)}</span>` : ""}<b>${esc(e.nome)}</b><small>${esc(e.periodo)}</small>
      </button>`).join("")}</div>
    ${S.era === "outra" ? `<label class="fld"><span>Qual época?</span><input id="f-eraOutra" data-bind="eraOutra" value="${esc(S.eraOutra)}" placeholder="Japão feudal, Atlântida, 2340…"></label>` : ""}
    ${ERAS[S.era] && S.era !== "outra" ? `
    <section class="detail">
      <h3>${esc(ERAS[S.era].nome)}</h3>
      <p class="motto">${esc(ERAS[S.era].lema)}</p>
      <div class="cols">
        <div><h3>Kit da era</h3>${list(ERAS[S.era].equipamento.map((x) => (KIT[S.era] ?? []).some(([k]) => k === x) ? `${x} (vira item com dano/CA)` : x))}</div>
        <div><h3>Vantagem e fraqueza</h3>${list(ERAS[S.era].vantagens.map(traitLine), "plus")}${list(ERAS[S.era].fraquezas.map(traitLine), "minus")}</div>
      </div>
    </section>` : ""}` : "";
  const fac = n ? (Object.keys(n.faccoes).length
    ? `<label class="fld"><span>Facção</span><select id="f-faccao" data-bind="faccao"><option value="">Nenhuma</option>${Object.entries(n.faccoes).map(([id, f]) => `<option value="${esc(id)}"${S.faccao === id ? " selected" : ""}>${esc(f.nome)}</option>`).join("")}</select></label>`
    : n.faccaoLivre ? `<label class="fld"><span>Facção</span><input id="f-faccaoOutra" data-bind="faccaoOutra" value="${esc(S.faccaoOutra)}" placeholder="${esc(n.faccaoLivre)}"></label>` : "") : "";
  return `
    <h1>Origem</h1>
    <p class="lead">${esc(LORE)}</p>
    <div class="grid three">${Object.entries(ORIGINS).map(([id, o]) => `
      <button class="card tall ${S.origem === id ? "on" : ""}"${att("act", "origem")}${att("v", id)}>
        <b>${esc(o.nome)}</b><small>${esc(o.lema)}</small>
        ${list(o.vantagens.map(traitLine), "plus")}${list(o.fraquezas.map(traitLine), "minus")}
      </button>`).join("")}</div>
    ${eras}
    ${S.origem ? `
    <h2>${S.origem === "chegado" ? "Onde vive agora" : "Onde nasceu"}</h2>
    <p class="note">Clique numa nação no mapa para ver o que ela dá e quanto custa comer lá.</p>
    ${mapa()}
    <div class="row">
      <label class="fld grow"><span>Nação</span><select id="f-nacao" data-bind="nacao">${nationOptions()}</select></label>
      ${fac}
    </div>
    ${n ? `<p class="note">${esc(n.resumo)}${n.detalhes ? ` <b>Horror:</b> ${esc(n.detalhes.horror)}` : ""}</p>` : ""}
    ${n ? nationGift() : ""}
    ${n ? mercadoHtml() : ""}${next()}` : ""}`;
}

/** Mapa da Terra Superior ou Inferior com a área de cada nação clicável (posições do world.ts do VTT). */
function mapa(): string {
  const terras: Terra[] = S.origem === "superior" || S.origem === "inferior" ? [S.origem] : ["superior", "inferior"];
  const t = NATIONS[S.nacao] && terras.includes(NATIONS[S.nacao].terra) && !terras.includes(ui.terra) ? NATIONS[S.nacao].terra : terras.includes(ui.terra) ? ui.terra : terras[0];
  const toggle = terras.length > 1 ? `<div class="chips">${terras.map((x) => `<button class="chip ${x === t ? "on" : ""}"${att("act", "terra")}${att("v", x)}>${esc(TERRAS[x].nome)}</button>`).join("")}</div>` : "";
  const pins = Object.entries(NATIONS).filter(([, x]) => x.terra === t).map(([id, x]) =>
    `<button class="pin ${S.nacao === id ? "on" : ""} ${x.rotulo ? "named" : ""}" style="left:${x.pos[0]}%;top:${x.pos[1]}%"${att("act", "nacao")}${att("v", id)} title="${esc(x.nome)}" aria-label="${esc(x.nome)}">${x.rotulo ? esc(x.nome) : ""}</button>`).join("");
  return `${toggle}<div class="mapa"><img src="terra-${t}.webp" alt="Mapa da ${esc(TERRAS[t].nome)}" draggable="false">${pins}</div>`;
}

/** Preços da nação (ingredientes, receitas do Cozinheiro) e o restaurante dela. */
function mercadoHtml(): string {
  const m = mercadoDe(S.nacao);
  const tipos = (l: Tipo[] | undefined) => (l ?? []).map((t) => TIPO_NOME[t]).join(", ");
  const r = RESTAURANTES[S.nacao];
  return `<section class="detail mercado">
    <h3>Mercado de ${esc(NATIONS[S.nacao]?.nome ?? "lugar nenhum")}${m.mult !== 1 ? ` <span class="tag">preços ×${m.mult.toLocaleString("pt-BR")}</span>` : ""}</h3>
    <p class="note">${esc(m.nota)}${m.barato?.length ? ` Pela metade: ${esc(tipos(m.barato))}.` : ""}${m.caro?.length ? ` O dobro: ${esc(tipos(m.caro))}.` : ""}${m.falta?.length ? ` Em falta: ${esc(tipos(m.falta))}.` : ""}</p>
    <div class="precos">${Object.entries(INGREDIENTES).map(([id, i]) => {
      const p = precoEm(S.nacao, id);
      return `<span class="preco ${p === null ? "off" : ""}" title="${esc(i.desc)}">${esc(i.nome)} <b class="num">${p === null ? "em falta" : `${p} PO`}</b></span>`;
    }).join("")}</div>
    <p class="note"><b>Receitas do Cozinheiro aqui:</b> ${Object.entries(RECEITAS).map(([id, rc]) => `${esc(rc.nome)} ${custoReceita(S.nacao, id) ?? "sem ingredientes"}${custoReceita(S.nacao, id) === null ? "" : " PO"}`).join(" · ")}</p>
    ${r ? `<h3>Restaurante: ${esc(r.nome)}</h3><p class="note">${esc(r.desc)}</p>${list(r.pratos.map((p) => `${p.nome}: ${p.preco} PO, cura ${p.cura} PV. ${p.desc}`))}` : `<p class="note">Esta nação ainda não tem restaurante.</p>`}
  </section>`;
}

/** O que a nação dá, de graça, a quem nasceu ou vive nela. */
function nationGift(): string {
  const it = nationItem(S.nacao, CAT);
  if (!it) return `<p class="rule">Esta nação ainda não tem item próprio.</p>`;
  const ban = itemBan(S, it, true);
  return `<p class="rule item-nacao"><b>Item da nação:</b> ${esc(it.nome)}${it.dano ? ` (${esc(it.dano)} ${esc(it.tipo)}${it.municao ? `, ${startQty(it)} de munição` : ""})` : ""}${it.cat === "consumivel" ? ` (x${startQty(it)}, ${esc(it.efeito)} PV)` : ""}. ${esc(it.desc)}${ban ? ` <span class="err">${esc(ban)}: fica de fora.</span>` : ""}</p>`;
}

// ─── atributos ───

function attrStep(): string {
  const d = derived(S);
  const base = d.base;
  return `
    <h1>Atributos</h1>
    <p class="lead">A raça dá a base. Você tem 4 pontos na criação e ganha mais 1 nos níveis 3, 6, 9, 12, 15 e 18. Modificador = (valor − 10) ÷ 2, para baixo.</p>
    <p class="points ${d.livres < 0 ? "bad" : d.livres === 0 ? "good" : ""}"><b class="num">${d.livres}</b> de ${totalPoints(S.nivel)} pontos livres</p>
    <div class="attr-table">${ATTRS.map((a) => `
      <div class="attr">
        <span class="an">${ATTR_NAME[a]}<em>base ${base[a]}</em></span>
        <button class="pm"${att("act", "menos")}${att("v", a)}${S.atributos[a] <= base[a] ? " disabled" : ""} aria-label="Tirar ponto de ${ATTR_NAME[a]}">−</button>
        <b class="num val">${S.atributos[a]}</b>
        <button class="pm"${att("act", "mais")}${att("v", a)}${d.livres <= 0 ? " disabled" : ""} aria-label="Pôr ponto em ${ATTR_NAME[a]}">+</button>
        <span class="num mod">${sign(mod(S.atributos[a]))}</span>
      </div>`).join("")}
    </div>
    <p class="note">PV = 7 + mod. CON + 3 por nível. Mana (só classes com mana) = 3 + mod. do atributo-chave + 2 por nível. Destino = 1 + mod. SOR (se positivo) + 1 a cada 5 níveis.</p>${next()}`;
}

// ─── itens ───

function itemInfo(it: CItem): string {
  if (it.cat === "arma") return [it.dano && `${it.dano} ${it.tipo ?? ""}`, it.alcance, it.props].filter(Boolean).join(" · ");
  if (it.cat === "armadura" || it.cat === "escudo") return it.props ?? "";
  if (it.cat === "consumivel") return `${it.efeito} ${it.recurso} · ${it.uso}`;
  return it.desc ?? "";
}

function itemStep(): string {
  if (ui.tab === "receitas" && S.classe !== "cozinheiro") ui.tab = "mercado";
  const L = limits(S);
  const U = used(S, CAT);
  const nextTier = TIERS.find(([, n]) => n > S.nivel);
  const chips = (Object.keys(SLOT_NAME) as Slot[]).map((k) => `<span class="lim ${U[k] > L[k] ? "bad" : U[k] === L[k] ? "full" : ""}">${SLOT_NAME[k]} <b class="num">${U[k]}/${L[k]}</b></span>`).join("");
  const bag = S.itens.map((b) => {
    const it = CAT[b.id];
    if (!it) return "";
    const alvo = b.alvo ? S.itens.find((x) => x.uid === b.alvo) : undefined;
    const ban = itemBan(S, it, b.kit);
    // munição vem com a arma e só o mestre dá mais; o que se compra no Mercado muda pagando ou devolvendo;
    // consumível da loja muda dentro do limite; comida feita e kit não mudam
    const pm = (a: string, b2: string) => `<span class="qty"><button class="pm sm"${att("act", a)}${att("v", b.uid)} aria-label="Menos">−</button><b class="num">${b.qtd}</b><button class="pm sm"${att("act", b2)}${att("v", b.uid)} aria-label="Mais">+</button></span>`;
    const qty = it.municao ? `<span class="qty"><b class="num">${b.qtd}</b><small>de munição</small></span>`
      : (it.ing || it.restaurante) && !b.feito ? pm("devolver", "maisum")
      : b.feito ? `<span class="qty"><b class="num">${b.qtd}</b><small>porções</small></span>`
      : it.cat === "consumivel" && !b.kit ? `
      <span class="qty"><button class="pm sm"${att("act", "qmenos")}${att("v", b.uid)} aria-label="Menos">−</button><b class="num">${b.qtd}</b><button class="pm sm"${att("act", "qmais")}${att("v", b.uid)} aria-label="Mais">+</button></span>`
      : it.cat === "consumivel" ? `<span class="qty"><b class="num">${b.qtd}</b></span>` : "";
    return `<li class="${ban ? "bad" : ""}">
      <div><b>${esc(b.nome ?? it.nome)}</b>${b.kit ? ` <span class="tag">${esc(b.fonte ?? "kit")}</span>` : ""}${it.raridade ? ` <span class="rar r-${esc(it.raridade.replace(" ", "-"))}">${esc(it.raridade)}</span>` : ""}
      <small>${alvo ? `em ${esc(alvo.nome ?? CAT[alvo.id]?.nome)} · ` : ""}${esc(itemInfo(it))}</small>${ban ? `<small class="err">${esc(ban)}</small>` : ""}</div>
      ${qty}<button class="x"${att("act", "tirar")}${att("v", b.uid)} aria-label="Tirar ${esc(b.nome ?? it.nome)}">Tirar</button>
    </li>`;
  }).join("");
  const inTab = (it: CItem) => ui.tab === "protecao" ? it.cat === "armadura" || it.cat === "escudo" : it.cat === ui.tab;
  const q = ui.q.trim().toLowerCase();
  const rows = Object.values(CAT).filter((it) => inTab(it) && !it.origem && !it.classe && !it.restaurante && !it.receita && (!q ||`${it.nome} ${it.sub ?? ""} ${it.props ?? ""}`.toLowerCase().includes(q))).map((it) => {
    const why = canAdd(S, it, CAT);
    const warn = !why ? itemWarn(S, it) : "";
    const tg = it.alvo ? targets(S, it, CAT) : [];
    return `<li class="${why ? "off" : ""}">
      <div><b>${esc(it.nome)}</b>${it.raridade ? ` <span class="rar r-${esc(it.raridade.replace(" ", "-"))}">${esc(it.raridade)}</span>` : ""}${(it.nivel ?? 1) > 1 ? ` <span class="tag">nv ${it.nivel}+</span>` : ""}
      <small>${esc(itemInfo(it))}</small>${it.cat !== "magico" && it.desc && it.cat !== "equip" ? `<small class="desc">${esc(it.desc)}</small>` : ""}
      ${why ? `<small class="err">${esc(why)}</small>` : warn ? `<small class="warn">${esc(warn)}</small>` : ""}</div>
      ${tg.length && !why ? `<select id="alvo-${esc(it.id)}" aria-label="Encantar qual item">${tg.map((b) => `<option value="${esc(b.uid)}">${esc(b.nome ?? CAT[b.id].nome)}</option>`).join("")}</select>` : ""}
      <button class="btn sm"${att("act", "pegar")}${att("v", it.id)}${why ? " disabled" : ""}>Pegar</button>
    </li>`;
  }).join("");
  return `
    <h1>Itens</h1>
    <p class="lead">Cada um carrega o que dá conta. Armas viram linhas de ataque com acerto e dano somados; armadura e escudo entram na CA. Item mágico só a partir do nível 4, um espaço a mais a cada 4 níveis.</p>
    <div class="limits">${chips}</div>
    <p class="note">${L.magico ? `Mágicos até <b>${esc(L.topo)}</b>${L.magico > 1 ? ` (só 1 ${esc(L.topo)} por vez)` : ""}.` : "Sem item mágico ainda."}${nextTier ? ` Itens ${esc(nextTier[0] === "incomum" ? "incomuns" : `${nextTier[0]}s`)} no nível ${nextTier[1]}.` : ""} O kit da era e o item da nação não contam no limite. Arma de fogo e besta já vêm com munição; mais munição, só com o mestre.</p>
    <h2>Bagagem</h2>
    ${S.itens.length ? `<ul class="bag">${bag}</ul>` : `<p class="empty">Nada na bagagem ainda. Escolha abaixo.</p>`}
    <div class="tabs" role="tablist">${TABS.filter(([t]) => t !== "receitas" || S.classe === "cozinheiro").map(([t, n]) => `<button role="tab" aria-selected="${ui.tab === t}" class="tab ${ui.tab === t ? "on" : ""}"${att("act", "aba")}${att("v", t)}>${n}</button>`).join("")}</div>
    ${ui.tab === "mercado" ? mercadoTab() : ui.tab === "receitas" ? receitasTab() : `
    <label class="fld search"><span>Procurar</span><input id="f-q" data-ui="q" value="${esc(ui.q)}" placeholder="espada, poção, rifle…" autocomplete="off"></label>
    <ul class="shop">${rows || `<li class="empty">Nada com esse nome nesta aba.</li>`}</ul>`}
    ${next()}`;
}

/** Aba Mercado: ingredientes pelo preço da nação onde está e os pratos do restaurante dela. Gasta dinheiro. */
function mercadoTab(): string {
  const $ = dinheiro(S);
  const n = NATIONS[S.nacao];
  const row = (it: CItem, info: string) => {
    const why = motivoCompra(S, it, CAT);
    const p = precoAgora(S, it);
    return `<li class="${why ? "off" : ""}"><div><b>${esc(it.nome)}</b><small>${esc(info)}</small>${why ? `<small class="err">${esc(why)}</small>` : ""}</div>
      <span class="num price">${p === null ? "—" : `${p} PO`}</span>
      <button class="btn sm"${att("act", "comprar")}${att("v", it.id)}${why ? " disabled" : ""}>Comprar</button></li>`;
  };
  const ings = Object.values(CAT).filter((it) => it.cat === "ingrediente");
  const pratos = Object.values(CAT).filter((it) => it.restaurante === S.nacao);
  return `
    <p class="money"><b class="num">${$.resta} PO</b> de ${$.inicial} PO <span class="note">(50 PO no nível 1 e mais 50 por nível; dinheiro só serve aqui no Mercado)</span></p>
    <p class="note">${n ? `Preços de ${esc(n.nome)}: ${esc(mercadoDe(S.nacao).nota)}` : "Sem nação escolhida: preço padrão e nenhum restaurante. Escolha onde vive na etapa Origem."}</p>
    <h3>Ingredientes</h3>
    <ul class="shop">${ings.map((it) => row(it, `${it.sub ?? ""} · ${it.desc ?? ""}`)).join("")}</ul>
    ${pratos.length ? `<h3>Restaurante: ${esc(RESTAURANTES[S.nacao].nome)}</h3>
    <ul class="shop">${pratos.map((it) => row(it, `cura ${it.efeito} PV · ${it.desc ?? ""} · conta como consumível`)).join("")}</ul>` : ""}`;
}

/** Aba Receitas (só Cozinheiro): gasta os ingredientes da bagagem e põe as porções prontas. */
function receitasTab(): string {
  return `
    <p class="note">Comida grande leva 3 turnos e cada porção cura um valor garantido. Ingredientes se compram na aba Mercado; o que você cozinhar aqui já sai pronto na ficha e não ocupa espaço de consumível.</p>
    <ul class="shop">${Object.entries(RECEITAS).map(([id, r]) => {
      const why = motivoCozinhar(S, id);
      const custo = custoReceita(S.nacao, id);
      return `<li class="${why ? "off" : ""}"><div><b>${esc(r.nome)}</b> <span class="tag">${r.grande ? "comida grande" : "comida de verdade"}</span>
        <small>${r.porcoes} porções · cura ${esc(r.cura)} PV cada${r.extra ? ` ${esc(r.extra)}` : ""} · ${r.turnos} turno${r.turnos > 1 ? "s" : ""} · ${custo === null ? "ingredientes em falta aqui" : `${custo} PO de ingredientes aqui`}</small>
        <small>${esc(Object.entries(r.ingredientes).map(([ing, q]) => `${q > 1 ? `${q}× ` : ""}${INGREDIENTES[ing].nome}`).join(", "))}</small>
        ${why ? `<small class="err">${esc(why)}</small>` : ""}</div>
        <button class="btn sm"${att("act", "cozinhar")}${att("v", id)}${why ? " disabled" : ""}>Cozinhar</button></li>`;
    }).join("")}</ul>`;
}

// ─── história ───

function storyStep(): string {
  const area = (k: keyof WebState, label: string, hint: string) =>
    `<label class="fld"><span>${label}</span><textarea id="f-${String(k)}" data-bind="${String(k)}" rows="3" placeholder="${esc(hint)}">${esc(S[k])}</textarea></label>`;
  return `
    <h1>História</h1>
    <div class="row">
      <label class="fld"><span>Alinhamento</span><select id="f-alinhamento" data-bind="alinhamento">${ALIGNMENTS.map((a) => `<option${S.alinhamento === a ? " selected" : ""}>${esc(a)}</option>`).join("")}</select></label>
      <label class="fld grow"><span>Antecedente</span><input id="f-antecedente" data-bind="antecedente" list="bgs" value="${esc(S.antecedente)}" placeholder="Escolha ou escreva"><datalist id="bgs">${BACKGROUNDS.map((b) => `<option value="${esc(b)}">`).join("")}</datalist></label>
      <label class="fld small"><span>Idade</span><input id="f-idade" data-bind="idade" value="${esc(S.idade)}"></label>
      <label class="fld small"><span>Peso</span><input id="f-peso" data-bind="peso" value="${esc(S.peso)}"></label>
      <label class="fld small"><span>XP</span><input id="f-xp" data-bind="xp" type="number" min="0" value="${S.xp}"></label>
    </div>
    ${area("ideais", "Ideais", "Uma linha por ideal")}
    ${area("tracos", "Traços de personalidade", "Manias, jeito de falar, medos")}
    ${area("historia", "História", "De onde veio, o que quer, o que deixou para trás")}
    ${area("fraquezasExtra", "Outras fraquezas", "Traumas, maldições, dívidas")}
    ${area("inventario", "Outras coisas que carrega", "Cartas, fotos, lembranças (sem efeito em jogo)")}
    ${next()}`;
}

// ─── ficha pronta ───

function sheetStep(): string {
  const w = warnings();
  return `
    <h1>Ficha pronta</h1>
    ${w.length ? `<div class="alert"><b>Falta resolver:</b>${list(w)}</div>` : `<p class="ok">Tudo certo. A ficha está dentro das regras.</p>`}
    <div class="actions">
      ${downloads ? `<button class="btn"${att("act", "baixar")}>Baixar .txt</button>` : ""}
      <button class="btn ghost"${att("act", "copiar")}>Copiar texto</button>
      <span class="msg" role="status">${esc(ui.copied || ui.saved)}</span>
    </div>
    <p class="note">No VTT: abra o Diário, use o botão de importar ficha e escolha o .txt. Raça, classe, origem, nação, armas (com fórmula), poções e inventário entram sozinhos.${downloads ? "" : " Para salvar: copie o texto e cole num arquivo .txt."}</p>
    <pre class="sheet" id="txt" tabindex="0">${esc(sheetText(S, CAT))}</pre>
    <p class="danger">${ui.reset ? `Apagar esta ficha e começar do zero? <button class="btn sm bad"${att("act", "zerar-sim")}>Sim, apagar</button> <button class="btn sm ghost"${att("act", "zerar-nao")}>Cancelar</button>` : `<button class="link"${att("act", "zerar")}>Começar outra ficha do zero</button>`}</p>`;
}

// ─── resumo lateral ───

function side(): string {
  const d = derived(S);
  const ac = armorClass(S, CAT);
  const race = RACES[S.raca];
  const cls = CLASSES[S.classe];
  const atq = d.bt + mod(S.atributos[cls?.chave ?? "int"]);
  const w = warnings();
  const stat = (k: string, v: string | number, sub = "") => `<div class="stat"><span>${k}</span><b class="num">${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  const atks = attacks(S, CAT);
  return `
    <p class="epi">${esc(epiteto(S, CAT) || "Escolha raça e classe")}</p>
    <h2 class="who">${esc(S.nome || "Sem nome")}</h2>
    <p class="sub">${esc([cls?.nome, race?.nome, `nível ${S.nivel}`].filter(Boolean).join(" · "))}${originLabel(S) ? `<br>${esc(originLabel(S))}` : ""}</p>
    <div class="stats">
      ${stat("PV", d.hpMax)}${stat("CA", ac.total)}${stat("Inic.", sign(d.init))}
      ${stat("Destino", d.destinoMax)}${d.manaMax ? stat("Mana", d.manaMax) : stat("Desloc.", race?.desloc ?? "9 m")}${stat("CD", 8 + atq, `ataque ${sign(atq)}`)}
    </div>
    <p class="ca-parts">CA: ${esc(ac.parts.join(" · "))}</p>
    <p class="ca-parts">Dinheiro: <b class="num">${dinheiro(S).resta} PO</b> de ${dinheiro(S).inicial}</p>
    <div class="mini">${ATTRS.map((a: Attr) => `<span><em>${ATTR_ABBR[a]}</em><b class="num">${S.atributos[a]}</b><small class="num">${sign(mod(S.atributos[a]))}</small></span>`).join("")}</div>
    <h3>Ataques</h3>
    ${atks.length ? `<ul class="atk">${atks.map((a) => `<li><b>${esc(a.nome)}</b><span class="num">${sign(a.acerto)} · ${esc(a.total)}${a.tipo ? ` ${esc(a.tipo)}` : ""}</span><small>${esc(a.alcance)}${a.qtd ? ` · ${a.qtd} tiros` : ""}</small></li>`).join("")}</ul>` : `<p class="empty">Nenhuma arma. Pegue na etapa Itens.</p>`}
    ${kitText(S) ? `<p class="kit">${esc(kitText(S))}</p>` : ""}
    <h3>Avisos <span class="count ${w.length ? "bad" : "good"}">${w.length}</span></h3>
    ${w.length ? list(w, "warns") : `<p class="ok">Dentro das regras.</p>`}`;
}

// ─── eventos ───

root.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  if (!el || (el as HTMLButtonElement).disabled) return;
  const v = el.dataset.v ?? "";
  switch (el.dataset.act) {
    case "step": ui.step = v as Step; ui.copied = ""; render(); window.scrollTo({ top: 0 }); return;
    case "grupo": ui.group = v as RaceGroup | "todas"; render(); return;
    case "raca": S = applyKit({ ...pickRace(S, v), itens: S.itens }, CAT); set({}); return;
    case "classe": S = applyKit({ ...S, classe: v }, CAT); set({}); return;
    case "origem": S = applyKit({ ...S, origem: v, era: v === "chegado" ? S.era : "", nacao: "", faccao: "", faccaoOutra: "" }, CAT); set({}); return;
    case "era": S = applyKit({ ...S, era: v }, CAT); set({}); return;
    case "mais": set({ atributos: { ...S.atributos, [v]: S.atributos[v as Attr] + 1 } }); return;
    case "menos": set({ atributos: { ...S.atributos, [v]: S.atributos[v as Attr] - 1 } }); return;
    case "aba": ui.tab = v as Tab; render(); return;
    case "terra": ui.terra = v as Terra; render(); return;
    case "nacao": ui.terra = NATIONS[v]?.terra ?? ui.terra; S = applyKit({ ...S, nacao: v, faccao: "", faccaoOutra: "" }, CAT); set({}); return;
    case "comprar":
    case "maisum": {
      const it = CAT[el.dataset.act === "comprar" ? v : S.itens.find((b) => b.uid === v)?.id ?? ""];
      if (it && !motivoCompra(S, it, CAT)) set(comprar(S, it));
      return;
    }
    case "devolver": return devolver(v);
    case "cozinhar": set(cozinhar(S, v)); return;
    case "pegar": return take(v);
    case "tirar": set({ itens: S.itens.filter((b) => b.uid !== v && b.alvo !== v) }); return;
    case "qmais":
    case "qmenos": return qty(v, el.dataset.act === "qmais" ? 1 : -1);
    case "copiar": return copy();
    case "baixar": return download();
    case "zerar": ui.reset = true; ui.step = "ficha"; render(); return;
    case "zerar-nao": ui.reset = false; render(); return;
    case "zerar-sim": ui.reset = false; ui.restored = false; ui.step = "raca"; S = fresh(); save(); render(); return;
    case "continuar": ui.restored = false; render(); return;
  }
});

function take(id: string) {
  const it = CAT[id];
  if (!it || canAdd(S, it, CAT)) return;
  const have = S.itens.find((b) => b.id === id && it.cat === "consumivel");
  if (have) return set({ itens: S.itens.map((b) => (b === have ? { ...b, qtd: b.qtd + 1 } : b)) });
  const alvo = it.alvo ? (document.getElementById(`alvo-${id}`) as HTMLSelectElement | null)?.value : undefined;
  set({ itens: [...S.itens, { uid: newUid(), id, qtd: startQty(it), ...(alvo ? { alvo } : {}) }] });
}

/** Devolve uma unidade comprada no Mercado (o dinheiro volta). */
function devolver(uid: string) {
  const b = S.itens.find((x) => x.uid === uid);
  if (!b) return;
  if (b.qtd <= 1) return set({ itens: S.itens.filter((x) => x !== b) });
  const each = (b.pago ?? 0) / b.qtd;
  set({ itens: S.itens.map((x) => (x === b ? { ...x, qtd: x.qtd - 1, pago: (x.pago ?? 0) - each } : x)) });
}

function qty(uid: string, delta: number) {
  const b = S.itens.find((x) => x.uid === uid);
  if (!b) return;
  const it = CAT[b.id];
  if (delta > 0 && it.cat === "consumivel" && used(S, CAT).consumivel >= limits(S).consumivel) return;
  const n = b.qtd + delta;
  if (n <= 0 && it.cat === "consumivel") return set({ itens: S.itens.filter((x) => x !== b) });
  set({ itens: S.itens.map((x) => (x === b ? { ...x, qtd: Math.max(1, n) } : x)) });
}

function fileName() {
  const base = (S.nome.trim() || "personagem").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  return `${base || "personagem"}-nightfall.txt`;
}

function copy() {
  const text = sheetText(S, CAT);
  const done = (msg: string) => { ui.copied = msg; const m = root.querySelector(".msg"); if (m) m.textContent = msg; };
  navigator.clipboard.writeText(text).then(() => done("Texto copiado."), () => {
    const pre = document.getElementById("txt");
    if (pre) getSelection()?.selectAllChildren(pre);
    done("Texto selecionado: use Ctrl+C.");
  });
}

function download() {
  if (!downloads) return;
  downloads.save({ filename: fileName(), data: sheetText(S, CAT) }).then(
    () => { ui.saved = "Ficha salva."; render(); },
    (err: { code?: string }) => {
      ui.saved = err?.code === "declined" ? "Download cancelado." : "Não deu para baixar aqui. Use Copiar texto.";
      render();
    },
  );
}

root.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.dataset.ui === "q") {
    ui.q = el.value;
    const pos = el.selectionStart;
    document.getElementById("stage")!.innerHTML = stage();
    const again = document.getElementById("f-q") as HTMLInputElement;
    again.focus();
    again.setSelectionRange(pos, pos);
    return;
  }
  const k = el.dataset.bind as keyof WebState | undefined;
  if (!k || el.tagName === "SELECT") return;
  set({ [k]: k === "xp" ? Math.max(0, Number(el.value) || 0) : el.value } as Partial<WebState>, false);
});

root.addEventListener("change", (e) => {
  const el = e.target as HTMLSelectElement;
  const k = el.dataset.bind;
  if (!k || el.tagName !== "SELECT") return;
  if (k === "nivel") {
    const nivel = Math.max(1, Math.min(20, Number(el.value) || 1));
    return set({ nivel, xp: Math.max(S.xp, XP_TABLE[nivel]) });
  }
  if (k === "nacao") {
    S = applyKit({ ...S, nacao: el.value, faccao: "", faccaoOutra: "" }, CAT);
    return set({});
  }
  set({ [k]: el.value } as Partial<WebState>);
});

render();

// downloads: só no visualizador do claude.ai; fora dele fica o Copiar
const claude = (window as unknown as { claude?: { use?(n: string): Promise<unknown> } }).claude;
claude?.use?.("downloads").then((d) => {
  downloads = d as typeof downloads;
  if (downloads && ui.step === "ficha") render();
}, () => {});
