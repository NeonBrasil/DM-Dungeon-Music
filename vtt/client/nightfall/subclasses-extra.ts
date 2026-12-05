// Subclasses das classes originais do Nightfall (3 cada). Evoluções nos níveis 3, 6, 10 e 14. Conteúdo original.
import { sub, subs, type Subclass } from "./subclassKit.ts";

export const SUBCLASSES_EXTRA: Record<string, Record<string, Subclass>> = {
  necromante: subs(
    sub("Mestre dos Ossos", "Exércitos de esqueletos: força em quantidade.", [
      ["Ossos Reforçados", "passiva", "Seus mortos-vivos ganham PV extras iguais ao seu nível e CA +1."],
      ["Legião Esquelética", "1/descanso", "Ergue até 4 esqueletos de uma vez com um único gasto de mana."],
      ["Muralha de Ossos", "ação", "Ergue uma parede de ossos de 6 m: cobertura total, e quem a atravessa sofre dano.", "3d6"],
      ["Dragão de Ossos", "1/sessão", "Funde os esqueletos num colosso por 1 minuto que luta por você.", "4d8 + @{int_mod}"],
    ]),
    sub("Ceifador de Almas", "Colhe a vida do inimigo e a devolve a si mesmo.", [
      ["Colheita", "passiva", "Ao matar uma criatura com magia, recupera PV iguais ao nível dela × 2."],
      ["Grilhões de Alma", "reação", "Aprisiona a alma de quem morreu a 9 m: ela sussurra segredos de uma pergunta."],
      ["Mortalha Sombria", "ação bônus", "Vira intangível por 1 turno: atravessa criaturas e objetos finos."],
      ["Ceifa Final", "1/sessão", "Um alvo com menos de 30 PV cai a 0 PV (resistência de CON anula).", "6d8"],
    ]),
    sub("Praga Viva", "Doença como arma: contágio e pestilência.", [
      ["Toque Pestilento", "passiva", "Seus ataques necróticos envenenam o alvo por 1 minuto (resistência de CON).", "1d4"],
      ["Surto de Peste", "ação", "Doença se alastra para criaturas a 3 m do alvo infectado."],
      ["Resistência à Praga", "passiva", "Imune a doenças e veneno comum. [res.con+2]"],
      ["Praga Devoradora", "1/sessão", "Uma criatura infectada faz resistência de CON a cada turno ou perde 10 PV; a praga salta.", "4d6"],
    ]),
  ),
  alquimista: subs(
    sub("Boticário", "Cura e vigor: poções que levantam mortos de um coma.", [
      ["Poção Estendida", "passiva", "Poções de cura que você faz recuperam +1d4 de PV.", "1d4"],
      ["Antídoto Universal", "ação", "Remove veneno e doença de uma criatura com uma dose."],
      ["Elixir de Resistência", "1 dose", "Concede resistência a um tipo de dano por 1 hora."],
      ["Panaceia", "1/descanso longo", "Cura todos os PV e todas as condições de uma criatura."],
    ]),
    sub("Bombardeiro", "Frascos explosivos, ácidos e fumaça: alcance e área.", [
      ["Frasco Mais Forte", "passiva", "Suas misturas explosivas causam +1d6 de dano e alcançam 9 m a mais.", "1d6"],
      ["Granada de Fumaça", "ação bônus", "Cria uma nuvem de 6 m: cobertura total para você e aliados."],
      ["Reação em Cadeia", "1/descanso", "Se uma bomba matar um alvo, ela explode de novo em 3 m."],
      ["Tempestade Alquímica", "1/sessão", "Lança dez frascos de uma vez em uma área de 9 m.", "6d6"],
    ]),
    sub("Transmutador", "Muda a matéria: ouro, chumbo, pedra e carne.", [
      ["Pedra do Filósofo Menor", "passiva", "Transforma um objeto pequeno em outro material (aço, vidro, pedra) por 1 hora."],
      ["Corpo Transmutado", "ação bônus", "Por 1 minuto, escolhe: pele de pedra (CA +2), visão no escuro ou velocidade dobrada."],
      ["Retirar Elementos", "ação", "Dissolve uma parede ou barreira não mágica de até 3 m."],
      ["Obra-Prima da Transmutação", "1/sessão", "Transforma uma criatura em pedra, fogo ou gás por 10 minutos."],
    ]),
  ),
  inventor: subs(
    sub("Armeiro", "Armadura mecânica que o torna o tanque da equipe.", [
      ["Armadura Mecânica", "passiva", "CA 14 + DES, FOR igual à sua INT para testes e uma ferramenta embutida. [ca+2]"],
      ["Modelo de Combate", "escolha", "Escolhe um modelo: Fantasma (invisibilidade) ou Sentinela (provoca e protege aliados)."],
      ["Ataque Extra", "passiva", "Ataca duas vezes quando usa a ação de atacar."],
      ["Armadura Perfeita", "passiva", "Soma metade do nível à CA e ganha resistência a um tipo de dano. [ca+1]"],
    ]),
    sub("Artilheiro", "Torres, canhões e tudo que dá para armar no campo.", [
      ["Canhão de Bolso", "ação bônus", "Cria um pequeno canhão por 1 hora: dispara chamas, balas ou protege aliados.", "2d8"],
      ["Reforço Explosivo", "passiva", "O canhão causa +1d8 contra alvos já feridos.", "1d8"],
      ["Posto Avançado", "ação", "Cria uma segunda torreta."],
      ["Fogo Cruzado", "1/descanso", "Os dois canhões disparam contra o mesmo alvo com vantagem.", "4d8"],
    ]),
    sub("Ferreiro de Autômatos", "Um exército de pequenos robôs de latão.", [
      ["Servo de Latão", "passiva", "Constrói um autômato (PV = 5 + nível) que ataca no seu turno.", "1d6 + @{int_mod}"],
      ["Rede de Autômatos", "ação bônus", "Os autômatos se juntam para uma ação: cobrir, curar, golpear ou remendar."],
      ["Mente Colmeia", "passiva", "Você vê o que seus autômatos veem."],
      ["Gigante de Aço", "1/sessão", "Funde todos os autômatos num gigante por 1 minuto.", "4d10"],
    ]),
  ),
  assassino: subs(
    sub("Lâmina Silenciosa", "Um golpe, uma morte. Sem testemunhas.", [
      ["Aproximação Silenciosa", "passiva", "Vantagem em Furtividade e ataques contra alvos que não te notaram."],
      ["Golpe Silencioso", "1/descanso", "O alvo atingido não pode gritar nem conjurar por 1 minuto."],
      ["Execução", "passiva", "Ataques surpresa são sempre críticos contra alvos com menos de metade dos PV."],
      ["Última Respiração", "1/sessão", "Um alvo desprevenido morre no golpe (resistência de CON de CD 18 anula).", "10d6"],
    ]),
    sub("Mestre do Veneno", "Dose certa, hora certa: ninguém sabe que morreu até cair.", [
      ["Estoque Variado", "passiva", "Carrega 3 doses de venenos diferentes e prepara novas em descanso curto."],
      ["Veneno Lento", "passiva", "O alvo só sofre os efeitos 1 minuto depois, dificultando achar o culpado."],
      ["Dose Letal", "1/descanso", "Um veneno causa o dobro de dano e a resistência é com desvantagem.", "4d6"],
      ["Veneno Perfeito", "passiva", "Ignora imunidade e resistência a veneno."],
    ]),
    sub("Sombra Disfarçada", "Muda de rosto, de nome e de papel.", [
      ["Mil Rostos", "1 hora", "Assume qualquer aparência humanoide; Enganação com vantagem para sustentá-la."],
      ["Voz de Outro", "passiva", "Imita vozes depois de ouvi-las por 1 minuto."],
      ["Identidade Adquirida", "passiva", "Ninguém desconfia de você sem teste; vantagem para entrar em lugares fechados."],
      ["Troca de Lugar", "1/sessão", "Troca de lugar e de aparência com um alvo adjacente por 1 hora."],
    ]),
  ),
  samurai: subs(
    sub("Caminho da Lâmina Única", "Iaijutsu extremo: um golpe, todo o treino.", [
      ["Postura de Bainha", "passiva", "Se começar o turno com a arma na bainha, o primeiro ataque tem +1d8 e crítico em 19–20.", "1d8"],
      ["Corte Contra-Ataque", "reação", "Ao ser atacado, golpeia antes e desvia o ataque (teste de FOR + treino)."],
      ["Golpe Perfeito", "1/descanso", "Um ataque que acertar é crítico automático.", "2d8"],
      ["Bainha Fechada", "passiva", "Quando guarda a arma, ganha 20 PV temporários e remove uma condição."],
    ]),
    sub("Caminho do Arqueiro Mudo (Kyudo)", "O arco como extensão do espírito: disparo longo e silencioso.", [
      ["Tiro Concentrado", "ação bônus", "Mira por um turno: o próximo disparo ignora cobertura parcial e tem alcance dobrado.", "1d10"],
      ["Disparo Fantasma", "passiva", "Seus disparos não revelam sua posição."],
      ["Chuva de Flechas", "1/descanso", "Dispara em até 6 alvos a 18 m."],
      ["Flecha Final", "1/sessão", "Um tiro que atravessa criaturas em linha de até 36 m.", "6d10"],
    ]),
    sub("Caminho do Ronin", "Sem mestre e sem bandeira: sobrevivência acima da honra.", [
      ["Duelista Errante", "passiva", "Vantagem em ataques contra uma criatura que o desafiou ou o escolheu como alvo."],
      ["Sobrevivente do Combate", "1/descanso", "Ao cair a 0 PV, volta com 1 e faz um ataque."],
      ["Truques de Campo", "passiva", "Luta com armas improvisadas como se fossem as suas e usa qualquer escudo."],
      ["Lenda Sem Dono", "1/sessão", "Por 1 minuto: um ataque extra por turno e resistência a todos os tipos de dano.", "2d6"],
    ]),
  ),
  pirata: subs(
    sub("Capitão de Navio", "Lidera uma tripulação: aliados lutam melhor por você.", [
      ["Voz de Comando", "ação bônus", "Um aliado a 18 m ganha +1d6 no próximo ataque ou resistência.", "1d6"],
      ["Tripulação Leal", "passiva", "Aliados próximos ganham +1 de CA enquanto você está no convés."],
      ["Fogo no Convés!", "1/descanso", "Todos os aliados fazem um ataque à distância como reação."],
      ["Lenda dos Sete Mares", "1/sessão", "Inimigos amedrontados com sua bandeira: resistência de SAB ou fogem por 1 minuto."],
    ]),
    sub("Corsário Canhoneiro", "Pólvora, balas e muita fumaça.", [
      ["Munição Especial", "passiva", "Escolhe munição: perfurante, explosiva ou de correntes."],
      ["Canhão de Mão", "ação", "Dispara um canhão pequeno: dano em área de 3 m.", "2d8"],
      ["Rajada de Fumaça", "ação bônus", "Cria cobertura de 6 m."],
      ["Navio Lendário", "1/sessão", "Uma barragem inteira: 4 canhões disparam em até 4 alvos a 36 m.", "4d10"],
    ]),
    sub("Contrabandista Sombrio", "Mercado negro, passagens secretas e favores devidos.", [
      ["Rotas Secretas", "passiva", "Sabe passagens ocultas em cidades; vantagem para fugir de perseguidores."],
      ["Bolso Fundo", "passiva", "Esconde objetos que nenhuma revista encontra."],
      ["Favor Devido", "1/sessão", "Chama um contato para um favor sem custo."],
      ["Mestre do Contrabando", "passiva", "Preços na compra caem pela metade e a venda dobra, em mercados negros."],
    ]),
  ),
  gladiador: subs(
    sub("Retiário", "Rede, tridente e jogo de controle.", [
      ["Rede de Combate", "ação", "Prende um alvo: resistência de FOR ou DES, ou fica contido.", "1d4"],
      ["Tridente Pesado", "passiva", "Seu tridente tem alcance 3 m e causa +1d4.", "1d4"],
      ["Puxão", "ação bônus", "Puxa o alvo contido até você."],
      ["Mestre da Rede", "1/descanso", "Uma rede atinge até 3 alvos de uma vez."],
    ]),
    sub("Mirmilão", "Escudo e espada: a muralha da arena.", [
      ["Escudo de Arena", "passiva", "Com escudo, soma +1 de CA e pode usar o escudo para derrubar. [ca+1]"],
      ["Bloquear Golpe", "reação", "Reduz o dano de um ataque em 1d10 + FOR.", "1d10 + @{for_mod}"],
      ["Muralha Viva", "1/descanso", "Aliados a 1,5 m têm cobertura parcial por 1 minuto."],
      ["Inquebrável", "passiva", "Quando o dano o deixaria a 0 PV, uma vez por combate fica com 1 PV."],
    ]),
    sub("Campeão do Povo", "Espetáculo e presença: o favorito da multidão.", [
      ["Aplausos", "passiva", "Cada inimigo derrotado dá +1 temporário em ataques e dano até o fim do combate."],
      ["Provocação Exibida", "ação bônus", "Um inimigo a 9 m faz resistência de SAB ou só ataca você."],
      ["Golpe de Efeito", "1/descanso", "Um ataque que causa dano máximo e derruba.", "máx"],
      ["Rei da Arena", "1/sessão", "Por 1 minuto, ataques de aliados no campo de visão causam +1d6.", "1d6"],
    ]),
  ),
  besta_selvagem: subs(
    sub("Alcateia", "Uma matilha de lobos que caça como uma só.", [
      ["Matilha Menor", "passiva", "Ganha dois filhotes de lobo; juntos têm Tática de Matilha."],
      ["Uivo de Caça", "ação bônus", "Alvo marcado: todos os aliados têm +1d4 contra ele.", "1d4"],
      ["Vínculo da Alcateia", "passiva", "Quando uma fera cai, as outras ficam com vantagem no próximo ataque."],
      ["Lobo Alfa", "1/sessão", "Convoca um lobo enorme por 1 hora."],
    ]),
    sub("Fera Alada", "Um falcão, uma coruja ou um grifo: a visão do alto.", [
      ["Olhos do Céu", "passiva", "Vê tudo que sua fera vê; vantagem em Percepção."],
      ["Mergulho", "ação bônus", "A fera mergulha em um alvo: ataque com vantagem e derruba.", "1d8"],
      ["Montaria Voadora", "passiva", "Monta a fera para voar com ela (deslocamento 18 m)."],
      ["Ataque do Céu", "1/descanso", "Choque aéreo: 4 ataques em um alvo, cada um com +1d8.", "1d8"],
    ]),
    sub("Fera Primordial", "Um monstro ancestral, enorme e temperamental.", [
      ["Presença Esmagadora", "passiva", "A fera é Grande e causa +1d6 de dano.", "1d6"],
      ["Carga Brutal", "ação", "Atropela criaturas em linha de 9 m."],
      ["Pele Grossa", "passiva", "A fera tem resistência a dano de armas não mágicas."],
      ["Sangue Antigo", "1/sessão", "A fera ruge: inimigos a 18 m fazem resistência de SAB ou ficam amedrontados."],
    ]),
  ),
  cacador: subs(
    sub("Escola do Lobo", "Equilíbrio e sinais: o caçador completo.", [
      ["Sinais Potentes", "passiva", "Seus Sinais causam +1d6 e duram o dobro do tempo.", "1d6"],
      ["Postura do Lobo", "ação bônus", "Por 1 minuto, ataques com prata ou aço ganham +1d4.", "1d4"],
      ["Mutagênico Refinado", "passiva", "Mutagênico não causa dano ao acabar."],
      ["Lobo Branco", "1/sessão", "Todos os golpes da rodada ignoram resistências."],
    ]),
    sub("Escola do Gato", "Velocidade e golpes picados: dança entre o inimigo.", [
      ["Pés de Gato", "passiva", "Deslocamento +3 m e não provoca ataque de oportunidade. [init+2]"],
      ["Golpes Picados", "ação bônus", "Ataca duas vezes com uma arma leve.", "1d6 + @{des_mod}"],
      ["Esquiva Felina", "reação", "Ataque contra você: impõe desvantagem."],
      ["Mil Cortes", "1/sessão", "Um ataque que acerta 6 vezes em 6 alvos próximos.", "2d6"],
    ]),
    sub("Escola do Urso", "Armadura pesada e arma pesada: caça a monstro enorme.", [
      ["Couraça Pesada", "passiva", "Soma +1 de CA com armadura pesada e FOR em vez de DES para atacar. [ca+1]"],
      ["Golpe de Urso", "ação", "Um golpe massivo que derruba o alvo.", "2d8"],
      ["Aguentar o Tranco", "reação", "Reduz o dano sofrido em 2d6.", "2d6"],
      ["Fúria do Urso", "1/sessão", "Por 1 minuto, resistência a todo dano e ataques causam +2d6.", "2d6"],
    ]),
  ),
  hemomante: subs(
    sub("Sanguinário", "O sangue vira lâmina e armadura.", [
      ["Lâmina de Sangue", "ação bônus", "Forja uma arma de sangue (1d8 + CON); ele gasta 2 PV seus.", "1d8 + @{con_mod}"],
      ["Armadura Carmesim", "passiva", "Gasta PV para ganhar PV temporários e CA +2. [ca+2]"],
      ["Açoite de Sangue", "ação", "Dispara uma chicotada de sangue em 6 m de linha.", "4d6"],
      ["Sede de Sangue", "1/descanso", "Um golpe cura metade do dano que causa."],
    ]),
    sub("Curandeiro de Sangue", "Doa a própria vitalidade para sanar as feridas dos outros.", [
      ["Transfusão Menor", "ação", "Transfere PV seus para um aliado."],
      ["Sangue Limpo", "passiva", "Seu sangue purifica: remove veneno e doença de quem receber dele."],
      ["Corrente Vital", "passiva", "Une até 3 aliados: o dano a um é dividido entre eles."],
      ["Renascimento Carmesim", "1/sessão", "Doa metade dos seus PV para ressuscitar um aliado que caiu há 1 minuto."],
    ]),
    sub("Vampiro", "A sede total: poder demais, e um preço alto.", [
      ["Presas", "ação bônus", "Morde um alvo: dano necrótico e você recupera o mesmo valor.", "1d6 + @{con_mod}"],
      ["Névoa Rubra", "reação", "Vira névoa e se move 9 m sem provocar."],
      ["Encanto Vampírico", "ação", "Um humanoide faz resistência de SAB ou fica enfeitiçado."],
      ["Sedento", "passiva", "Regenera 5 PV por turno em combate, mas só se beber sangue por dia."],
    ]),
  ),
  pistoleiro: subs(
    sub("Atirador de Elite", "Um tiro, uma morte, de muito longe.", [
      ["Mira Firme", "ação bônus", "Ignora cobertura parcial e dobra o alcance no próximo tiro."],
      ["Tiro Fatal", "passiva", "Crítico com 19–20 em tiros de longe."],
      ["Camuflagem", "passiva", "Vantagem em Furtividade em terreno aberto."],
      ["Tiro Impossível", "1/sessão", "Um tiro que ignora toda cobertura e resistência.", "6d10"],
    ]),
    sub("Fora da Lei", "Saque rápido e briga suja: vence quem puxa primeiro.", [
      ["Saque Fantasma", "passiva", "Vantagem em iniciativa e um ataque grátis no primeiro turno. [init+3]"],
      ["Bala nos Pés", "ação bônus", "Atira no chão perto de um alvo: ele precisa se mover ou sofre dano.", "1d6"],
      ["Escudo Humano", "reação", "Redireciona um ataque contra você para um alvo adjacente."],
      ["Fuga Impecável", "1/descanso", "Desengaja e se move o dobro do deslocamento."],
    ]),
    sub("Duelista de Duas Mãos", "Duas pistolas, duas direções, zero descanso.", [
      ["Duas Armas", "passiva", "Ataca com duas pistolas como ação bônus."],
      ["Tiro Cruzado", "ação", "Atira em dois alvos diferentes; um segundo tiro em quem se moveu.", "2d6"],
      ["Recarga Rápida", "passiva", "Recarrega como ação livre uma vez por turno."],
      ["Chuva de Balas", "1/sessão", "Seis tiros em qualquer combinação de alvos.", "2d8"],
    ]),
  ),
  xama: subs(
    sub("Xamã dos Ancestrais", "Chama os antepassados para guiar a mão e proteger.", [
      ["Voz dos Antepassados", "passiva", "Pode perguntar a um ancestral por 1 minuto; ele responde uma pergunta."],
      ["Escudo Ancestral", "reação", "Reduz o dano sofrido por aliado em 2d6.", "2d6"],
      ["Bênção de Gerações", "ação", "Aliados a 9 m ganham +1d4 em ataques e resistências por 1 minuto.", "1d4"],
      ["Exército de Espíritos", "1/sessão", "Seus ancestrais lutam por você por 1 minuto.", "4d8"],
    ]),
    sub("Xamã dos Espíritos Animais", "Companheiros espirituais com a forma de um animal.", [
      ["Espírito Totêmico", "passiva", "Um espírito animal (lobo, urso ou águia) o acompanha e o ajuda."],
      ["Forma Parcial", "ação bônus", "Assume traços do animal: garras, voo curto ou faro."],
      ["Matilha Espiritual", "1/descanso", "Conjura 3 espíritos animais para atacar."],
      ["Avatar do Animal", "1/sessão", "Assume completamente a forma do animal por 1 hora."],
    ]),
    sub("Xamã dos Mortos", "Cuida dos que partiram e conversa com eles.", [
      ["Falar com Mortos", "passiva", "Conversa com um cadáver recente sem teste."],
      ["Véu Entre Mundos", "ação bônus", "Torna-se etéreo por 1 turno."],
      ["Sussurro Fúnebre", "reação", "Impede um inimigo de curar e o amedronta.", "2d6"],
      ["Regresso Parcial", "1/sessão", "Traz uma alma de volta por 1 minuto para agir."],
    ]),
  ),
  netrunner: subs(
    sub("Invasor", "Ataca sistemas, drones e quem tiver implante.", [
      ["Vírus", "ação", "Um alvo digital sofre dano contínuo por 1 minuto.", "2d6"],
      ["Controle de Máquinas", "1/descanso", "Assume o controle de um drone ou mecanismo por 1 minuto."],
      ["Sobrecarga", "ação", "Um alvo com implante faz resistência de CON ou fica atordoado.", "3d8"],
      ["Colapso do Sistema", "1/sessão", "Desliga todos os dispositivos eletrônicos a 36 m por 1 minuto."],
    ]),
    sub("Defensor (ICE)", "Muralhas de dados: protege equipe e rede.", [
      ["Firewall Pessoal", "passiva", "Aliados a 9 m têm +1 em resistências contra efeitos mentais e digitais. [res.int+1]"],
      ["Contra-Ataque", "reação", "Quem hackeia você sofre dano psíquico.", "2d6"],
      ["Cura de Dados", "ação", "Restaura PV de construtos ou implantes."],
      ["Rede Impenetrável", "1/sessão", "Torna um aliado imune a efeitos digitais e mentais por 1 minuto."],
    ]),
    sub("Fantasma", "Silêncio, sombra e invisibilidade nas câmeras.", [
      ["Apagar Rastros", "passiva", "Fica invisível para câmeras e sensores."],
      ["Passo Fantasma", "ação bônus", "Vira intangível por 1 turno para qualquer sistema de segurança."],
      ["Clone Digital", "1/descanso", "Cria uma cópia sua em outro lugar por 1 minuto."],
      ["Existência Zero", "1/sessão", "Apaga a existência digital de uma criatura ou item por 24 horas."],
    ]),
  ),
  diesel: subs(
    sub("Mecânico de Tanque", "Blindagem e potência: o carro de guerra ambulante.", [
      ["Blindagem Extra", "passiva", "CA +2 e 10 PV temporários que se refazem em descanso curto. [ca+2]"],
      ["Canhão de Sucata", "ação", "Dispara estilhaços em cone de 6 m.", "3d6"],
      ["Motor Aprimorado", "passiva", "Deslocamento +3 m e vantagem em testes de resistir a empurrões. [init+1]"],
      ["Colosso de Aço", "1/sessão", "Por 1 minuto, CA 20, resistência a dano e ataques causam +2d6.", "2d6"],
    ]),
    sub("Piloto de Comboio", "Velocidade, manobras e motores que rugem.", [
      ["Pé na Tábua", "ação bônus", "Dobra o deslocamento e não provoca ataque de oportunidade."],
      ["Manobra Radical", "reação", "Esquiva automática de um ataque à distância."],
      ["Nitro", "1/descanso", "Salta até 18 m e atropela o que estiver no caminho.", "3d6"],
      ["Comboio Inteiro", "1/sessão", "Aliados a 18 m ganham velocidade dobrada por 1 minuto."],
    ]),
    sub("Ferreiro de Sucata", "Constrói armas e apetrechos com o lixo do mundo.", [
      ["Sucata Útil", "passiva", "Tira armas melhores de qualquer sucata em descanso curto."],
      ["Granada Improvisada", "ação", "Arremessa uma bomba de sucata.", "3d6"],
      ["Reparo Rápido", "ação bônus", "Conserta armaduras e armas: restaura 2d8 PV de construto ou item."],
      ["Obra de Ferro-Velho", "1/sessão", "Monta um golem de sucata por 1 hora."],
    ]),
  ),
  atomista: subs(
    sub("Fissão", "Explosões de energia concentrada.", [
      ["Fissão Controlada", "ação", "Raio gama que causa +1d8 de dano radiante.", "1d8"],
      ["Onda de Choque", "ação", "Explosão em área de 6 m que empurra e causa dano.", "4d6"],
      ["Núcleo Instável", "passiva", "Seus ataques radioativos ignoram resistência."],
      ["Detonação Nuclear", "1/sessão", "Uma explosão de 18 m em você mesmo que fere todos, inclusive aliados.", "10d6"],
    ]),
    sub("Fusão", "Calor controlado: forja, escudo e energia.", [
      ["Calor Interno", "passiva", "Imune a frio e a queimaduras comuns."],
      ["Escudo de Plasma", "reação", "Absorve 3d6 de dano de um ataque.", "3d6"],
      ["Soprador de Plasma", "ação", "Linha de fogo plasmático de 9 m.", "5d6"],
      ["Sol em Mãos", "1/sessão", "Ilumina e queima tudo a 18 m por 1 minuto.", "4d6"],
    ]),
    sub("Mutante", "A radiação como parte de você.", [
      ["Pele Radioativa", "passiva", "Quem te ataca de perto sofre 1d4 de dano.", "1d4"],
      ["Mutação Controlada", "ação bônus", "Ganha garras, asas curtas ou visão no escuro por 1 minuto."],
      ["Regeneração", "passiva", "Recupera 2 PV no início do turno quando está ferido. [pv+3]"],
      ["Forma Final", "1/sessão", "Assume forma mutante: +4 em FOR e CON por 1 minuto, sem controle total."],
    ]),
  ),
  sobrevivente: subs(
    sub("Saqueador Veterano", "Acha tudo que ainda presta.", [
      ["Olho de Saqueador", "passiva", "Vê o item mais valioso de qualquer cena."],
      ["Mochila Cheia", "passiva", "Carrega o dobro do peso e acha suprimentos para o grupo."],
      ["Barganha de Ruína", "passiva", "Vende itens por mais e compra por menos em mercados de sucata."],
      ["Achado Lendário", "1/sessão", "Encontra um item mágico em qualquer ruína."],
    ]),
    sub("Líder de Bando", "Mantém o grupo vivo e unido.", [
      ["Palavras de Campo", "ação bônus", "Um aliado ganha PV temporários.", "1d8 + @{sab_mod}"],
      ["Formação Defensiva", "ação", "Aliados a 3 m ganham +2 de CA por 1 minuto."],
      ["Segunda Chance", "reação", "Um aliado que cai a 0 PV volta com 1 PV."],
      ["Último Reduto", "1/sessão", "Todos os aliados a 18 m ficam com vantagem em tudo por 1 minuto."],
    ]),
    sub("Eremita dos Ermos", "Sozinho, descansado e imbatível.", [
      ["Camuflagem Natural", "passiva", "Vantagem em Furtividade em qualquer terreno natural."],
      ["Resistir ao Mundo", "passiva", "Ignora fome, sede e clima extremo. [res.con+1]"],
      ["Armadilhas Caseiras", "ação", "Monta armadilhas em 1 minuto que causam dano ou prendem.", "3d6"],
      ["Lenda dos Ermos", "1/sessão", "Por 1 hora, o terreno obedece: cura, esconde ou fere por você."],
    ]),
  ),
  andarilho: subs(
    sub("Cronomante", "Controla o tempo ao seu redor.", [
      ["Micro-Pausa", "reação", "Rerrola uma resistência sua ou de um aliado."],
      ["Acelerar", "ação bônus", "Um alvo ganha uma ação extra no turno."],
      ["Retrocesso", "1/descanso", "Desfaz os últimos 6 segundos: refaz seu turno."],
      ["Congelar o Momento", "1/sessão", "Pausa o tempo por 3 turnos: só você age."],
    ]),
    sub("Viajante de Eras", "Visitante de épocas: usa o que vê em cada tempo.", [
      ["Arma de Outra Era", "ação bônus", "Pega uma arma emprestada do futuro ou do passado por 1 minuto.", "2d6"],
      ["Conhecimento de Séculos", "passiva", "Soma 2 em testes de qualquer perícia de conhecimento."],
      ["Escapar Pelo Tempo", "reação", "Desaparece de um ataque e reaparece 9 m depois."],
      ["Lembrança de Outro Eu", "1/sessão", "Convoca uma versão sua de outra linha do tempo para lutar."],
    ]),
    sub("Eco do Instante", "Um fantasma de si mesmo, um segundo à frente.", [
      ["Eco", "ação bônus", "Cria um eco seu que repete seu último ataque.", "1d8"],
      ["Passo em Dobro", "passiva", "Move-se duas vezes por turno. [init+2]"],
      ["Dupla Presença", "reação", "Cria uma cópia que absorve um golpe por você."],
      ["Multiplicar-se", "1/sessão", "3 cópias suas atacam por 1 minuto.", "3d8"],
    ]),
  ),
  cavalo: subs(
    sub("Cavalo de Guerra", "Armadura, carga e coices trovejantes.", [
      ["Armadura de Guerra", "passiva", "CA +2 e vantagem contra ser derrubado. [ca+2]"],
      ["Carga Feroz", "ação", "Uma carga de 9 m que causa dano extra e derruba.", "3d8"],
      ["Coice Duplo", "passiva", "Ataca com dois coices por turno.", "2d6"],
      ["Estouro de Boiada", "1/sessão", "Atropela todos em linha de 18 m.", "6d6"],
    ]),
    sub("Cavalo Fantasma", "Uma montaria espectral que atravessa o mundo.", [
      ["Galope Espectral", "ação bônus", "Atravessa objetos finos e criaturas por 1 turno."],
      ["Relincho Gélido", "ação", "Inimigos a 6 m fazem resistência de SAB ou ficam amedrontados."],
      ["Passo entre Mundos", "1/descanso", "Atravessa o plano etéreo por 1 minuto."],
      ["Corcel dos Mortos", "1/sessão", "Convoca seus companheiros espectrais por 1 minuto."],
    ]),
    sub("Cavalo Druida", "Lembra do que já foi: pouca magia, muita sabedoria.", [
      ["Truque Druídico", "passiva", "Conjura dois truques de druida usando SAB."],
      ["Forma Antiga", "ação", "Volta à forma de druida por 1 minuto (sem montar)."],
      ["Palavras Selvagens", "passiva", "Fala com animais e plantas."],
      ["Circo Selvagem", "1/sessão", "Conjura Forma de Elemental sem custo."],
    ]),
    sub("Cavalo Unicórnio", "Alguém colou um chifre na testa e, por algum motivo, funcionou. Cura de verdade.", [
      ["Chifre Curativo", "ação", "Encosta o chifre num aliado: ele recupera PV e remove uma condição leve.", "1d8 + @{sab_mod}"],
      ["Galope Restaurador", "passiva", "Ao passar por um aliado durante o deslocamento, cura 1d6 PV dele sem gastar ação.", "1d6"],
      ["Pureza do Pasto", "ação", "Remove veneno, doença e maldição de todos os aliados a 3 m."],
      ["Arco-Íris de Cura", "1/sessão", "Um arco-íris cobre o grupo: todos os aliados a 18 m recuperam muitos PV e se livram de todas as condições.", "6d8 + @{sab_mod}"],
    ]),
    sub("Cavalo de Troia", "É literalmente uma estátua de madeira por dentro cheia de gente. Ninguém sabe como cabe tudo.", [
      ["Presente de Grego", "passiva", "Enquanto parado, parece uma estátua de madeira comum: surpresa garantida no primeiro turno e vantagem em Enganação sobre ser 'só um cavalo'."],
      ["Barriga Cheia de Gente", "ação", "Esconde até 3 aliados na barriga; eles saem de surpresa com um ataque com vantagem e o inimigo nunca entende de onde vieram."],
      ["Fiapo de Madeira", "reação", "Ao ser atingido, solta farpas em todos a 1,5 m (resistência de DES para metade).", "2d6"],
      ["Pônei Expresso", "1/sessão", "Abre a barriga e despeja um exército de 6 soldados que lutam por 1 minuto, brigam entre si por 1 turno e depois somem sem explicação.", "4d8"],
    ]),
  ),
  radialista: subs(
    sub("DJ de Guerra", "Música que embala, protege e quebra vidros.", [
      ["Batida Pesada", "ação", "Onda sonora de 9 m que causa dano e empurra.", "3d6"],
      ["Remix", "ação bônus", "Um aliado ganha +1d6 em ataques por 1 minuto.", "1d6"],
      ["Passo de Dança", "reação", "Move-se 6 m sem provocar quando uma música toca."],
      ["Show Final", "1/sessão", "Todos os inimigos a 18 m ficam em desvantagem por 1 minuto."],
    ]),
    sub("Âncora de Notícias", "A voz que todos ouvem: influencia a multidão.", [
      ["Boletim", "ação", "Faz uma notícia: aliados ganham vantagem em ações relacionadas."],
      ["Credibilidade", "passiva", "Vantagem em Persuasão e Enganação sobre multidões."],
      ["Furo de Reportagem", "1/descanso", "Descobre um segredo de um alvo com uma pergunta."],
      ["Edição Extra", "1/sessão", "A cidade inteira ouve sua mensagem: todos aceitam uma ordem simples."],
    ]),
    sub("Pirata de Ondas Curtas", "Interferência, falsa estação e fantasmas no rádio.", [
      ["Interferência", "ação", "Interrompe comunicação, magias de conjuração e dispositivos a 18 m."],
      ["Estação Fantasma", "ação bônus", "Cria vozes falsas que confundem inimigos (resistência de INT)."],
      ["Sinal Escondido", "passiva", "Ninguém localiza sua frequência ou sua posição."],
      ["Transmissão Fantasma", "1/sessão", "Sua voz é ouvida em todo lugar, e ordena que inimigos obedeçam por 1 turno."],
    ]),
  ),
  cozinheiro: subs(
    sub("Chef de Guerra", "Comida que enche o corpo de vigor para a batalha.", [
      ["Prato de Combate", "ação", "Um aliado ganha PV temporários e +1 em ataques por 1 hora.", "2d8 + @{sab_mod}"],
      ["Facão de Cozinha", "passiva", "Seu facão causa +1d6 e conta como arma mágica.", "1d6"],
      ["Marmita de Campo", "descanso curto", "Todo o grupo recupera mais PV ao descansar."],
      ["Banquete de Guerra", "1/sessão", "Todos recuperam PV, vigor e removem condições."],
    ]),
    sub("Boticário Gastronômico", "Temperos que curam, envenenam e confundem.", [
      ["Tempero Curativo", "ação bônus", "Um aliado remove uma condição leve ao comer.", "1d6"],
      ["Sopa Revigorante", "descanso curto", "Cura 2d8 por pessoa; ingredientes raros dão mais."],
      ["Ensopado Envenenado", "ação", "Alvo faz resistência de CON ou fica envenenado por 1 hora."],
      ["Receita Secreta", "1/sessão", "Um prato que desfaz qualquer maldição ou doença."],
    ]),
    sub("Pimenteiro", "Fogo na língua, e fogo nos inimigos.", [
      ["Pimenta Ardida", "ação", "Uma pimenta causa dano de fogo e cega o alvo por 1 turno.", "2d6"],
      ["Molho de Fogo", "ação bônus", "Sua arma causa +1d6 de fogo por 1 minuto.", "1d6"],
      ["Resistência ao Picante", "passiva", "Resistência a fogo e imunidade a veneno de ingestão. [res.con+2]"],
      ["Pimenta Final", "1/sessão", "Uma pimenta tão forte que explode em 6 m.", "8d6"],
    ]),
  ),
};
