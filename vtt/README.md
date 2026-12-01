# DM Mesa — mesa virtual do DM - Dungeon Music

Mesa virtual no estilo Roll20/HubRPG, com geradores de mapa no estilo Watabou. Roda no PC do mestre; os jogadores entram pelo navegador, sem instalar nada.

## Como abrir

1. Instale o [Node.js](https://nodejs.org) (versão 22 ou mais nova).
2. Dê dois cliques em `start.bat`.
   - Na primeira vez ele instala as dependências (precisa de internet).
   - O navegador abre como **mestre**. O link de mestre também aparece na janela preta. Não feche essa janela durante a sessão.
3. Crie uma campanha e clique em **Abrir mesa**.

Na primeira vez, o Windows pode pedir permissão de rede para o Node: aceite em **redes privadas** para quem está na mesma rede/VPN conseguir entrar.

## Como os jogadores entram

Botão **Convidar** (dentro da mesa) ou o campo de convite no card da campanha:

- **Pela internet:** clique em *Gerar link público*. Isso abre um túnel grátis da Cloudflare (sem conta) e cria um endereço `https://….trycloudflare.com`. Na primeira vez ele baixa o `cloudflared` oficial (~60 MB). O endereço muda toda vez que você liga.
- **Mesma rede ou VPN (Radmin, Hamachi, ZeroTier):** use um dos links de rede.

O jogador abre o link, digita o nome e escolhe uma cor. Se alguém entrar com um nome que já existe, volta como aquele jogador (pensado para mesa entre amigos).

## O que tem

| Área | Recursos |
|------|----------|
| Mesa | Páginas, grade, zoom, tokens arrastáveis com encaixe, camadas **Mapa / Tokens / Mestre**, régua compartilhada, ping (segure o clique; Shift+segurar puxa a visão de todos), iniciativa com destaque do token da vez. **Desfazer/refazer**, seleção em área (Shift+arrastar), copiar, colar e duplicar |
| Névoa | Pincel, retângulo ou **sala por clique** (mapas gerados); jogadores veem preto, o mestre vê translúcido |
| Iluminação | Paredes e portas (trancada, secreta, grade), visão e luz por token (tocha, lanterna…), visão no escuro, áreas já exploradas em penumbra. O jogador só vê o que o token dele enxerga e não atravessa parede. Masmorras e cavernas geradas já vêm com paredes e portas |
| Desenho e áreas | Traço livre, linha, retângulo, elipse e texto. Moldes de magia (círculo, cone, linha, quadrado) marcam as células atingidas; começando o arrasto sobre um token, o molde sai do centro dele (Alt = ponto livre). Jogadores também desenham |
| Tokens | Condições com ícone (as do SRD e extras como concentração e sangrando), auras, luz, visão, e **vida própria** para vários monstros da mesma ficha |
| Chat e dados | `/r 2d20kh1+5 Ataque`, `/gr` (secreto), `/w Nome msg`, `/me`, `/desc` (mestre), `[[1d8+3]]` no meio do texto, bandeja de dados. Quem rola é o servidor. **Dados 3D** na tela (caixa "3D" no chat liga/desliga) |
| Macros | Barra de macros (do mestre e de cada jogador), perguntas `?{Bônus\|0\|2\|5}`, valores de ficha `@{Thorin\|athletics}` e `&{tracker}` para mandar o resultado para a iniciativa |
| Fichas | Ficha livre, **D&D 5e** (personagem e monstro), **SW5e**, **Call of Cthulhu 7e** (com dados de bônus/penalidade), **Ordem Paranormal** e **Tormenta20**, e modelos próprios no editor. Clique para rolar, vantagem/desvantagem e rolagem secreta. O botão **? Fórmulas** em qualquer ficha explica como somar Força, Destreza, Sorte… ao dano e ao acerto (`@{for_mod}`, `@{des_mod}`), com os códigos e valores daquela ficha. Exporta e importa ficha ou modelo (`.json`). O dono da ficha (e o mestre) tem o botão **Baixar** na ficha e na lista: texto para ler (`.txt`; o do Nightfall sai em caixa e volta pelo importar) ou `.json` |
| Corpo e cicatrizes | **Boneco do corpo** nas fichas Nightfall, D&D 5e e SW (personagem e criatura): cabeça, tronco, braços e pernas ficam inteiros, feridos, aleijados, arrancados ou com **prótese** (improvisada, mecânica, cibernética, mágica). Muda sozinho CA, iniciativa, acerto (braço aleijado dá desvantagem com arma; olho perdido, −2 à distância) e mostra o deslocamento. Token com vida própria tem o boneco dele. No ataque dá para **mirar numa parte** (cabeça −4, membros −2, tronco −1): acertou, a parte piora; crítico mirado pode arrancar. **Crítico** sem mirar rola o local no d20. No Nightfall, **Rolar cicatriz** rola 1d20 (quanto menor, melhor), põe a cicatriz na lista, marca a parte no boneco e aplica Destino, CA e iniciativa (`[ca+1]`, `[init-1]` no efeito) |
| Textos | Notas e imagens para todos, só para alguns jogadores ou só para o mestre |
| Compêndio | **Bestiário e itens só do mestre** (o servidor recusa jogadores), em pastas **D&D 5e** (334 monstros e 578 itens do SRD, alguns com ataques a mais; as 33 armas mágicas já dão acerto e dano: escolha a arma-base e use *Dar como ataque*; mais 39 criaturas da mesa em *NPCs por nível*, *Sombrio e punk* e *Clássicas extras*, 26 armas exóticas, de fogo e punk, 9 ataques naturais e 12 poderes e sopros) e **Star Wars** (99 criaturas da Era da República: droides, clones, Jedi, Nightsisters, Sith, mercenários, mandalorianos e feras; e 112 itens: blasters, sabres, armas brancas, armaduras, explosivos, ataques naturais e poderes da Força). Poder com salvaguarda (sopro, onda da Força) entra na ficha sem acerto e usa a CD da ficha. Arraste um monstro para a mesa e ele vira token com ficha. Item vira ataque ou entra no equipamento da ficha. 319 magias do SRD para todos, que rolam o dano e entram na ficha |
| Cartas | Baralho comum (54), tarô (22) ou personalizado (cartas de texto ou imagens, verso próprio). Comprar, dar para um jogador, jogar na mesa aberta ou virada, mostrar no chat, descartar e recolher. O monte e a mão dos outros ficam escondidos |
| Clima e cena | Chuva, tempestade, neve, névoa, brasas, cinzas, folhas e areia por página. Cada página pode ter a sua trilha, que toca quando você leva os jogadores para lá |
| Geradores | **Masmorra** (One Page Dungeon), **Caverna**, **Cidade/Vila** (Medieval Fantasy City) e **Região** (Perilous Shores), mais três lugares para combate: **Interior** (taverna, casa, loja, capela, quartel, mansão), **Natureza** (floresta, pântano, deserto, neve, campina, com trilha, rio, acampamento e ruínas) e **Navio** (veleiro, caravela, galeão; dia, tempestade ou noite; convés e **porão**, ligados pelas escotilhas). Na Natureza, com *Iluminação dinâmica*, árvores, pedras grandes, ruínas e tendas bloqueiam a vista e o caminho. Semente, estilos, exportar PNG ou **Enviar para a mesa**. **Editar mapa** em todos os geradores: mover, girar, redimensionar, renomear e tirar o que foi gerado (árvores, canhões, casas, vilas…), pôr objetos novos, pintar o terreno (na caverna a rocha vira parede de verdade), desenhar paredes e portas e escrever textos; na masmorra e no interior também salas e portas. As edições ficam guardadas na campanha (só o mestre vê) e voltam ao reabrir o lugar; botão direito na aba da página → *Editar mapa no gerador* → *Atualizar a página* troca a imagem, as paredes e as portas sem mexer nos tokens. **Mundo interligado**: povoados, ruínas e cavernas da região, e castelo, catedral e esgotos da cidade abrem o gerador naquele lugar |
| Música | Músicas e efeitos sincronizados para todos, com volume próprio de cada jogador. Importa a biblioteca do DM Dungeon Music |
| Backup | Backup da campanha inteira em `.zip` e importação. Cópias automáticas ao abrir a mesa e de hora em hora (ficam as últimas 24), com botão de restaurar |
| Celular | Layout próprio: ferramentas embaixo, painel lateral recolhível, fichas em tela cheia, pinça para zoom e toque duplo |

### Enviar mapa para a mesa

O botão cria uma página nova com o mapa na camada do mapa. Números das salas, armadilhas (`!`) e portas secretas (`S`) vão para a **camada do mestre**. A descrição da masmorra vira um **texto** só seu, no diário. A névoa já começa cobrindo tudo, com a ferramenta *Sala* pronta para revelar.

### Fichas e tokens

Arraste uma ficha do diário para o tabuleiro para criar o token dela. A barra de vida do token fica ligada ao campo `hp` da ficha, nos dois sentidos.

### Mundo interligado

Gere uma **região** e mande para a mesa. Cada povoado, ruína e caverna ganha um marcador dourado na camada do mestre. Dê dois cliques no marcador para abrir o gerador naquele lugar, com o mesmo nome. Na cidade, o castelo, a catedral e o mercado (esgotos) abrem a masmorra de cada um. O caminho (região › cidade › masmorra) aparece no topo do gerador para voltar. Depois que o lugar vai para a mesa, o marcador passa a levar direto à página dele.

Para pôr os locais à mão, desmarque *Criar locais automáticos* ao enviar e clique com o botão direito no mapa → **Adicionar local aqui**. Dê um nome e escolha para onde ele leva: um lugar novo (cidade, masmorra, caverna ou região, gerado com esse nome) ou uma página que já existe. Funciona em qualquer página, até num mapa seu.

### Iluminação

Masmorras e cavernas geradas trazem paredes e portas: marque *Iluminação dinâmica* antes de enviar, ou ligue depois na ferramenta **Paredes** (`W`), onde também dá para desenhar paredes e portas à mão. Arrastar a ficha de um jogador para a mesa já cria o token com visão. Dê luz ao token no painel dele, ou use *Tocha para os jogadores*.

### Atalhos

`V` selecionar · `R` régua · `D` desenhar · `T` áreas de magia · `F` névoa (mestre) · `W` paredes (mestre) · setas movem o token · `Delete` apaga · `Ctrl+Z` / `Ctrl+Y` desfaz e refaz · `Ctrl+C` / `Ctrl+V` / `Ctrl+D` copia, cola e duplica · `Ctrl+A` seleciona a camada (mestre) · `Shift`+arrastar seleciona em área · `Alt` ao soltar desliga o encaixe na grade · botão direito arrasta a visão ou abre o menu do token.

## Dados

Tudo fica em `~/.dm_dungeon_music/mesa/`: o `config.json` com a chave do mestre e a porta, e uma pasta por campanha em `campaigns/<id>/` (`campaign.json` + arquivos enviados + `snapshots/` com as cópias automáticas). Campanhas excluídas vão para `campaigns/_lixeira_…`.

No saguão, **Backup (.zip)** baixa a campanha inteira (fichas, mapas, imagens e músicas) e **Importar backup** cria uma campanha nova a partir dele, em outro PC por exemplo. **Cópias automáticas** volta a campanha para um momento anterior. O estado atual também vira cópia, então dá para desfazer.

## Créditos

Monstros, itens e magias de D&D do compêndio: *System Reference Document 5.1*, da Wizards of the Coast, sob a licença [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/), via [5e-bits/5e-database](https://github.com/5e-bits/5e-database). Os textos estão em inglês. As criaturas, armas, ataques naturais e poderes D&D fora do SRD (ids `mesa-…`) foram escritos para esta mesa pelas regras do 5e. As criaturas e os itens de Star Wars foram escritos para esta mesa no estilo do SW5e (não oficial, números aproximados). Star Wars é da Lucasfilm. Os geradores foram inspirados nos de [watabou](https://watabou.github.io), mas o código é próprio.

## Desenvolvimento

```bash
npm install
npm test           # testes (dados, permissões, fichas, visão, backup)
npm run typecheck
npm run build      # gera dist/
npm start          # servidor na porta 7777 (PORT=... para trocar)
node scripts/build-srd.ts   # refaz as magias (client/data) e o bestiário/itens D&D (server/compendium) a partir do SRD (já vêm prontos; precisa de internet)
```

O servidor é Node + TypeScript direto (sem compilar), em `server/`. A interface é React + Canvas em `client/`, e o código compartilhado (tipos, dados, protocolo) fica em `shared/`.
