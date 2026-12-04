// Lista de palavras do dia a dia organizadas do nível mais fácil para o mais difícil (5 trechos)
const trechosDaCorrida = [
  {
    palavra: "Water",
    correta: "Água",
    opcoes: ["Água", "Fogo", "Terra", "Vento"],
    explicacao: "'Water' significa 'Água' (como em 'drinking water', água para beber)."
  },
  {
    palavra: "Street",
    correta: "Rua",
    opcoes: ["Ponte", "Rua", "Prédio", "Praça"],
    explicacao: "'Street' significa 'Rua' — onde nosso carro está correndo agora!"
  },
  {
    palavra: "Fast",
    correta: "Rápido",
    opcoes: ["Devagar", "Pesado", "Rápido", "Antigo"],
    explicacao: "'Fast' significa 'Rápido' (o contrário de 'slow', devagar)."
  },
  {
    palavra: "Always",
    correta: "Sempre",
    opcoes: ["Nunca", "Talvez", "Ontem", "Sempre"],
    explicacao: "'Always' significa 'Sempre', usada para falar de coisas que fazemos todos os dias."
  },
  {
    palavra: "Bridge",
    correta: "Ponte",
    opcoes: ["Túnel", "Ponte", "Estrada", "Esquina"],
    explicacao: "'Bridge' significa 'Ponte', a estrutura que passa por cima de rios ou avenidas."
  }
];

// Variáveis de estado da partida
let rodadaAtual = 0;
let pontos = 0;
let vidas = 3;
let tempoInicio = 0;
let jogoEmAndamento = false;
let bloqueadoParaResposta = false;

// Elementos da tela
const textoRodada = document.getElementById("textoRodada");
const textoPontos = document.getElementById("textoPontos");
const textoVidas = document.getElementById("textoVidas");
const palavraIngles = document.getElementById("palavraIngles");
const mensagemFeedback = document.getElementById("mensagemFeedback");
const gradeOpcoes = document.getElementById("gradeOpcoes");
const carroJogador = document.getElementById("carroJogador");
const faixasPista = document.getElementById("faixasPista");
const linhaChegada = document.getElementById("linhaChegada");
const botaoTema = document.getElementById("botaoTema");

// Envia a altura atual do jogo para o portal
function avisarAlturaPortal() {
  const alturaDocumento = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: alturaDocumento }, "*");
}

// Alterna entre tema claro e escuro
function aplicarTema(claro) {
  if (claro) {
    document.body.classList.add("tema-claro");
    botaoTema.textContent = "🌙";
  } else {
    document.body.classList.remove("tema-claro");
    botaoTema.textContent = "☀️";
  }
  avisarAlturaPortal();
}

botaoTema.addEventListener("click", () => {
  const estaClaro = document.body.classList.contains("tema-claro");
  aplicarTema(!estaClaro);
});

// Atualiza o placar no topo da telafgg
function atualizarPainelSuperior() {
  const numeroExibido = Math.min(rodadaAtual + 1, trechosDaCorrida.length);
  textoRodada.textContent = `${numeroExibido} / ${trechosDaCorrida.length}`;
  textoPontos.textContent = pontos;
  textoVidas.textContent = vidas > 0 ? "⛽".repeat(vidas) : "🪫";
  textoVidas.setAttribute("aria-label", `${vidas} vidas restantes`);
}

// Inicia ou reinicia a corrida
function iniciarJogo() {
  rodadaAtual = 0;
  pontos = 0;
  vidas = 3;
  tempoInicio = Date.now();
  jogoEmAndamento = true;
  bloqueadoParaResposta = false;

  carroJogador.style.left = "14%";
  carroJogador.classList.remove("turbo", "batida");
  linhaChegada.classList.remove("visivel");
  faixasPista.classList.add("correndo");

  atualizarPainelSuperior();
  carregarRodada();
}

// Mostra a palavra e os botões da rodada atual
function carregarRodada() {
  bloqueadoParaResposta = false;
  carroJogador.classList.remove("turbo", "batida");

  const dadosRodada = trechosDaCorrida[rodadaAtual];
  palavraIngles.textContent = dadosRodada.palavra;

  // Avança a posição visual do carro conforme o progresso
  const progresso = 14 + (rodadaAtual * 11);
  carroJogador.style.left = `${progresso}%`;

  if (rodadaAtual === trechosDaCorrida.length - 1) {
    linhaChegada.classList.add("visivel");
  }

  mensagemFeedback.className = "mensagem-feedback";
  mensagemFeedback.textContent = `Trecho ${rodadaAtual + 1}: qual é a tradução de "${dadosRodada.palavra}"?`;

  gradeOpcoes.innerHTML = "";
  gradeOpcoes.classList.add("duas-colunas");

  dadosRodada.opcoes.forEach((opcaoTexto) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-opcao";
    botao.textContent = opcaoTexto;
    botao.addEventListener("click", () => verificarResposta(opcaoTexto));
    gradeOpcoes.appendChild(botao);
  });

  atualizarPainelSuperior();
  avisarAlturaPortal();
}

// Confere se o jogador clicou na tradução certa
function verificarResposta(escolhaDoJogador) {
  if (!jogoEmAndamento || bloqueadoParaResposta) return;
  bloqueadoParaResposta = true;

  const dadosRodada = trechosDaCorrida[rodadaAtual];
  const botoes = gradeOpcoes.querySelectorAll("button");
  botoes.forEach((btn) => { btn.disabled = true; });

  if (escolhaDoJogador === dadosRodada.correta) {
    pontos += 100;
    carroJogador.classList.add("turbo");
    mensagemFeedback.className = "mensagem-feedback acerto";
    mensagemFeedback.textContent = `Turbo ativado! ${dadosRodada.explicacao}`;
  } else {
    vidas -= 1;
    carroJogador.classList.add("batida");
    mensagemFeedback.className = "mensagem-feedback erro";
    mensagemFeedback.textContent = `Bateu no obstáculo! ${dadosRodada.explicacao}`;
  }

  atualizarPainelSuperior();

  // Aguarda um pouco para o jogador ler a explicação
  setTimeout(() => {
    if (vidas <= 0) {
      encerrarJogo(false);
      return;
    }

    rodadaAtual += 1;
    if (rodadaAtual >= trechosDaCorrida.length) {
      encerrarJogo(true);
    } else {
      carregarRodada();
    }
  }, 1900);
}

// Finaliza a partida (vitória ou derrota) e avisa o portal
function encerrarJogo(venceu) {
  jogoEmAndamento = false;
  faixasPista.classList.remove("correndo");
  carroJogador.classList.remove("turbo");

  const tempoTotalMs = Date.now() - tempoInicio;
  const pontuacaoMaxima = trechosDaCorrida.length * 100;

  if (venceu) {
    carroJogador.style.left = "76%";
    palavraIngles.textContent = "VITÓRIA! 🏆";
    mensagemFeedback.className = "mensagem-feedback acerto";
    mensagemFeedback.textContent = `Você cruzou a linha de chegada com ${pontos} de ${pontuacaoMaxima} pontos!`;
  } else {
    palavraIngles.textContent = "FIM DE JOGO";
    mensagemFeedback.className = "mensagem-feedback erro";
    mensagemFeedback.textContent = `Acabou o combustível! Você fez ${pontos} pontos. Tente novamente!`;
  }

  gradeOpcoes.innerHTML = "";
  gradeOpcoes.classList.remove("duas-colunas");

  const botaoJogarNovamente = document.createElement("button");
  botaoJogarNovamente.type = "button";
  botaoJogarNovamente.className = "botao-principal";
  botaoJogarNovamente.textContent = "Correr Novamente 🔄";
  botaoJogarNovamente.addEventListener("click", iniciarJogo);
  gradeOpcoes.appendChild(botaoJogarNovamente);

  // Contrato obrigatório de finalização com o portal
  window.parent.postMessage({
    type: "vrgame:finish",
    score: pontos,
    maxScore: pontuacaoMaxima,
    timeMs: tempoTotalMs,
    detail: { jogo: "turbo-english" }
  }, "*");

  avisarAlturaPortal();
}

// Botão inicial
document.getElementById("botaoIniciar").addEventListener("click", iniciarJogo);

// Escuta mensagens enviadas pelo portal (tema e tela cheia)
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const temaClaro = dados.theme === "light" || dados.value === "light";
    aplicarTema(temaClaro);
  }

  if (dados.type === "vrgame:fullscreen") {
    const container = document.getElementById("containerJogo");
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {});
    }
  }
});

// Avisos de carregamento e redimensionamento
window.addEventListener("resize", avisarAlturaPortal);
window.addEventListener("load", () => {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  avisarAlturaPortal();
});