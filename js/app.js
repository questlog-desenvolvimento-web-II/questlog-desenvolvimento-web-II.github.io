import { salvarDados, carregarDados, limparDados } from "./armazenamento.js";
import { calcularXP, atualizarPenalidades, atualizarXp } from "./progresso.js";
import { adicionarTarefa, renderizarTarefas } from "./tarefas.js";
import { abrirBanco, salvarAnexo, excluirAnexo, limparTodosAnexos } from "./anexos.js";

const el = {
  nivel: document.getElementById('nivel'),
  xpTexto: document.getElementById('xp-texto'),
  barraXp: document.getElementById('barra-xp'),
  penalidades: document.getElementById('penalidades'),
  form: document.getElementById('form-tarefa'),
  titulo: document.getElementById('titulo-tarefa'),
  prazo: document.getElementById('prazo-tarefa'),
  anexosRascunho: document.getElementById('anexos-rascunho'),
  inputArquivo: document.getElementById('input-arquivo'),
  btnDitar: document.getElementById('btn-ditar'),
  btnGravarVideo: document.getElementById('btn-gravar-video'),
  btnGravarAudio: document.getElementById('btn-gravar-audio'),
  btnArquivo: document.getElementById('btn-arquivo'),
  btnColar: document.getElementById('btn-colar'),
  btnDesenhar: document.getElementById('btn-desenhar'),
  listaPendentes: document.getElementById('lista-pendentes'),
  listaAtrasadas: document.getElementById('lista-atrasadas'),
  listaConcluidas: document.getElementById('lista-concluidas'),
  contPendentes: document.getElementById('contador-pendentes'),
  contAtrasadas: document.getElementById('contador-atrasadas'),
  contConcluidas: document.getElementById('contador-concluidas'),
  tplTarefa: document.getElementById('tpl-tarefa'),
  dlgGravacao: document.getElementById('dialogo-gravacao'),
  previewVideo: document.getElementById('preview-video'),
  cronometro: document.getElementById('cronometro'),
  btnPararGravacao: document.getElementById('btn-parar-gravacao'),
  btnCancelarGravacao: document.getElementById('btn-cancelar-gravacao'),
  dlgDesenho: document.getElementById('dialogo-desenho'),
  canvas: document.getElementById('canvas-desenho'),
  infoPonteiro: document.getElementById('info-ponteiro'),
  btnLimparDesenho: document.getElementById('btn-limpar-desenho'),
  btnCancelarDesenho: document.getElementById('btn-cancelar-desenho'),
  btnSalvarDesenho: document.getElementById('btn-salvar-desenho'),
  snackbar: document.getElementById('snackbar'),
  btnAdicionar: document.getElementById('btn-adicionar'),
  vazioPendentes: document.getElementById('vazio-pendentes'),
  vazioAtrasadas: document.getElementById('vazio-atrasadas'),
  vazioConcluidas: document.getElementById('vazio-concluidas'),
  btnAbrirCalendario: document.getElementById('btn-abrir-calendario'),
  dlgCalendario: document.getElementById('dialogo-calendario'),
  mesAnterior: document.getElementById('mes-anterior'),
  mesProximo: document.getElementById('mes-proximo'),
  mesAno: document.getElementById('mes-ano'),
  calendarioDias: document.getElementById('calendario-dias'),
  horaPrazo: document.getElementById('hora-prazo'),
  btnLimparPrazo: document.getElementById('btn-limpar-prazo'),
  btnHojePrazo: document.getElementById('btn-hoje-prazo'),
  btnConfirmarPrazo: document.getElementById('btn-confirmar-prazo'),
  horaSeletor: document.getElementById('hora-seletor'),
  minutoSeletor: document.getElementById('minuto-seletor'),
  btnResetGeral: document.getElementById('btn-reset-geral'),
  dlgReset: document.getElementById('dialogo-reset'),
  btnCancelarReset: document.getElementById('btn-cancelar-reset'),
  btnConfirmarReset: document.getElementById('btn-confirmar-reset'),
};

let tarefas = [];
let proximoId = 1;
let xp = 0;
let penalidadesAtuais = 0;
let anexosRascunho = [];
let bancoPronto = abrirBanco();
let botaoFalaAtual = null;
let streamGravacao = null;
let tipoGravacao = null;
let gravador = null;
let partesGravacao = [];
let inicioGravacao = 0;
let intervaloCronometro = null;
let cancelarGravacao = false;
let contextoDesenho = el.canvas.getContext("2d");
let desenhando = false;
let temDesenho = false;
let reconhecimentoVoz = null;
let ditadoAtivo = false;
let mesCalendario = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1
);

let dataSelecionada = null;

function renderizarCalendario() {
  let ano = mesCalendario.getFullYear();
  let mes = mesCalendario.getMonth();
  el.mesAno.textContent = new Date(ano, mes, 1)
    .toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric"
    });

  el.calendarioDias.innerHTML = "";
  let primeiroDia = new Date(ano, mes, 1).getDay();
  let totalDias = new Date(ano, mes + 1, 0).getDate();
  for (let i = 0; i < primeiroDia; i++) {
    let vazio = document.createElement("span");
    vazio.classList.add("calendario__vazio");

    el.calendarioDias.appendChild(vazio);
  }
  let hoje = new Date();
  for (let dia = 1; dia <= totalDias; dia++) {
    let botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = dia;
    botao.classList.add("calendario__dia");
    if (
      dia === hoje.getDate() &&
      mes === hoje.getMonth() &&
      ano === hoje.getFullYear()
    ) {
      botao.classList.add("calendario__dia--hoje");
    }
    if (
      dataSelecionada &&
      dia === dataSelecionada.getDate() &&
      mes === dataSelecionada.getMonth() &&
      ano === dataSelecionada.getFullYear()
    ) {
      botao.classList.add("calendario__dia--selecionado");
    }
    botao.addEventListener("click", function () {
      dataSelecionada = new Date(ano, mes, dia);
      renderizarCalendario();
    });
    el.calendarioDias.appendChild(botao);
  }
}

async function resetarQuestlog() {
  try {
    await bancoPronto;

    await limparTodosAnexos();
    limparDados();

    if (gravador && gravador.state !== "inactive") {
      cancelarGravacao = true;
      gravador.stop();
    } else {
      liberarCaptura();
    }

    window.speechSynthesis.cancel();

    if (reconhecimentoVoz) {
      reconhecimentoVoz.stop();
    }

    tarefas = [];
    proximoId = 1;
    xp = 0;
    penalidadesAtuais = 0;
    anexosRascunho = [];

    el.form.reset();
    el.inputArquivo.value = "";
    renderizarAnexosRascunho();

    dataSelecionada = null;
    el.prazo.value = "";
    el.btnAbrirCalendario.textContent = "Selecionar data e horário";
    definirHoraPrazo("12:00");

    atualizarXp(xp, el);
    atualizarPenalidades(penalidadesAtuais, el);
    renderizarTarefas(tarefas, el, acoes);

    el.dlgReset.close();

    mostrarSnackbar("Questlog reiniciado com sucesso!");

  } catch (erro) {
    console.error("Erro ao reiniciar Questlog:", erro);
    mostrarSnackbar("Não foi possível reiniciar o Questlog.");
  }
}

function preencherSeletorHorario() {
  for (let hora = 0; hora < 24; hora++) {
    let opcao = document.createElement("option");
    let valor = String(hora).padStart(2, "0");
    opcao.value = valor;
    opcao.textContent = valor;
    el.horaSeletor.appendChild(opcao);
  }
  for (let minuto = 0; minuto < 60; minuto++) {
    let opcao = document.createElement("option");
    let valor = String(minuto).padStart(2, "0");
    opcao.value = valor;
    opcao.textContent = valor;
    el.minutoSeletor.appendChild(opcao);
  }
  definirHoraPrazo("12:00");
}

function sincronizarHoraPrazo() {
  el.horaPrazo.value =
    `${el.horaSeletor.value}:${el.minutoSeletor.value}`;
}

function definirHoraPrazo(horario) {
  let [hora, minuto] = horario.split(":");
  el.horaSeletor.value = hora;
  el.minutoSeletor.value = minuto;
  sincronizarHoraPrazo();
}

el.horaSeletor.addEventListener("change", sincronizarHoraPrazo);
el.minutoSeletor.addEventListener("change", sincronizarHoraPrazo);

preencherSeletorHorario();

function verificarPrazos() {
  let houveAlteracao = false;
  for (let tarefa of tarefas) {
    let atrasada = tarefa.prazo && new Date(tarefa.prazo) < new Date();
    if (atrasada && !tarefa.concluida && !tarefa.penalizada) {
      tarefa.penalizada = true;
      penalidadesAtuais++;
      houveAlteracao = true;
    }
  }
  if (houveAlteracao) {
    atualizarPenalidades(penalidadesAtuais, el);
    renderizarTarefas(tarefas, el, acoes);
    salvarDados({ tarefas, proximoId, xp, penalidadesAtuais });
  }
}

function iniciarDitadoTitulo() {
  let Reconhecimento = window.SpeechRecognition ||
    window.webkitSpeechRecognition;
  if (!Reconhecimento) {
    mostrarSnackbar("Reconhecimento de voz não disponível neste navegador.");
    return;
  }
  if (ditadoAtivo && reconhecimentoVoz) {
    reconhecimentoVoz.stop();
    return;
  }
  reconhecimentoVoz = new Reconhecimento();
  reconhecimentoVoz.lang = "pt-BR";
  reconhecimentoVoz.continuous = false;
  reconhecimentoVoz.interimResults = false;
  reconhecimentoVoz.maxAlternatives = 1;
  reconhecimentoVoz.onstart = function () {
    ditadoAtivo = true;
    el.btnDitar.textContent = "Parar ditado";
    mostrarSnackbar("Pode falar o título!");
  };

  reconhecimentoVoz.onresult = function (event) {
    let texto = event.results[0][0].transcript.trim();
    if (texto) {
      el.titulo.value = texto;
      el.titulo.focus();
      mostrarSnackbar("Título reconhecido!");
    }
  };
  reconhecimentoVoz.onerror = function (event) {
    console.error("Erro no reconhecimento:", event.error);
    if (event.error === "not-allowed") {
      mostrarSnackbar("Permita o acesso ao microfone.");
    } else if (event.error === "no-speech") {
      mostrarSnackbar("Nenhuma fala foi detectada.");
    } else {
      mostrarSnackbar("Erro ao reconhecer a voz.");
    }
  };

  reconhecimentoVoz.onend = function () {
    ditadoAtivo = false;
    el.btnDitar.textContent = "Ditar título";
    reconhecimentoVoz = null;
  };

  try {
    reconhecimentoVoz.start();
  } catch (erro) {
    console.error("Erro ao iniciar reconhecimento:", erro);
    ditadoAtivo = false;
    reconhecimentoVoz = null;
    mostrarSnackbar("Não foi possível iniciar o ditado.");
  }
}

function alterarConclusao(tarefa, concluida) {
  if (concluida) {
    let atrasada = tarefa.prazo && new Date(tarefa.prazo) < new Date();

    if (atrasada && !tarefa.penalizada) {
      tarefa.penalizada = true;
      penalidadesAtuais++;
      atualizarPenalidades(penalidadesAtuais, el);
    }

    if (!tarefa.xpRecebido && !atrasada) {
      xp += calcularXP(penalidadesAtuais);
      tarefa.xpRecebido = true;
      penalidadesAtuais = 0;

      atualizarXp(xp, el);
      atualizarPenalidades(penalidadesAtuais, el);
    }
  }
  tarefa.concluida = concluida;
  renderizarTarefas(tarefas, el, acoes);
  salvarDados({ tarefas, proximoId, xp, penalidadesAtuais });
  if (concluida) {
    mostrarSnackbar("Tarefa concluída!");
  } else {
    mostrarSnackbar("Tarefa reaberta!");
  }
}

const acoes = {
  alterarConclusao: alterarConclusao,
  excluir: excluirTarefa,
  copiar: copiarTexto,
  falar: falarTexto
};

let dadosSalvos = carregarDados();
if (dadosSalvos) {
  tarefas = dadosSalvos.tarefas;
  proximoId = dadosSalvos.proximoId;
  xp = dadosSalvos.xp;
  penalidadesAtuais = dadosSalvos.penalidadesAtuais;
}

function falarTexto(texto, botao) {
  if (!("speechSynthesis" in window)) {
    mostrarSnackbar("Seu navegador não suporta leitura de voz.");
    return;
  }
  let sintese = window.speechSynthesis;
  if (botaoFalaAtual === botao && sintese.speaking) {
    sintese.cancel();
    botao.textContent = "Ouvir";
    botaoFalaAtual = null;
    mostrarSnackbar("Leitura interrompida!");
    return;
  }
  sintese.cancel();
  if (botaoFalaAtual) {
    botaoFalaAtual.textContent = "Ouvir";
  }
  let fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = 1;
  fala.pitch = 1;
  botaoFalaAtual = botao;
  botao.textContent = "Parar";

  fala.onend = function () {
    if (botaoFalaAtual === botao) {
      botao.textContent = "Ouvir";
      botaoFalaAtual = null;
    }
  };
  fala.onerror = function () {
    if (botaoFalaAtual === botao) {
      botao.textContent = "Ouvir";
      botaoFalaAtual = null;
    }
  };
  sintese.speak(fala);
}

function prepararCanvas() {
  let retangulo = el.canvas.getBoundingClientRect();
  let escala = window.devicePixelRatio || 1;

  el.canvas.width = retangulo.width * escala;
  el.canvas.height = retangulo.height * escala;
  contextoDesenho.setTransform(escala, 0, 0, escala, 0, 0);
  contextoDesenho.fillStyle = "#ffffff";
  contextoDesenho.fillRect(0, 0, retangulo.width, retangulo.height);
  contextoDesenho.strokeStyle = "#087f83";
  contextoDesenho.lineWidth = 3;
  contextoDesenho.lineCap = "round";
  contextoDesenho.lineJoin = "round";
  temDesenho = false;
}

function obterPosicao(e) {
  let retangulo = el.canvas.getBoundingClientRect();

  return {
    x: e.clientX - retangulo.left,
    y: e.clientY - retangulo.top
  };
}

// Quando o usuário começa a desenhar
el.canvas.addEventListener("pointerdown", function (e) {
  e.preventDefault();

  if (e.pointerType === "mouse" && e.button !== 0) return;

  desenhando = true;
  temDesenho = true;

  // Continuar recebendo eventos mesmo se o ponteiro sair do Canvas
  el.canvas.setPointerCapture(e.pointerId);

  let posicao = obterPosicao(e);

  contextoDesenho.beginPath();
  contextoDesenho.arc(
    posicao.x,
    posicao.y,
    contextoDesenho.lineWidth / 2,
    0,
    Math.PI * 2
  );
  contextoDesenho.fillStyle = contextoDesenho.strokeStyle;
  contextoDesenho.fill();

  contextoDesenho.beginPath();
  contextoDesenho.moveTo(posicao.x, posicao.y);
});

el.canvas.addEventListener("pointermove", function (e) {
  if (!desenhando) return;
  e.preventDefault();
  let posicao = obterPosicao(e);
  contextoDesenho.lineTo(posicao.x, posicao.y);
  contextoDesenho.stroke();
});

function finalizarDesenho(e) {
  desenhando = false;
  if (el.canvas.hasPointerCapture(e.pointerId)) {
    el.canvas.releasePointerCapture(e.pointerId);
  }
}
el.canvas.addEventListener("pointerup", finalizarDesenho);
el.canvas.addEventListener("pointercancel", finalizarDesenho);

async function abrirGravacao(tipo) {
  try {
    tipoGravacao = tipo;
    if (!navigator.mediaDevices?.getUserMedia) {
      mostrarSnackbar("Captura de mídia não disponível neste navegador.");
      return;
    }
    let configuracao = tipo === "video"
      ? { video: true, audio: true }
      : { audio: true };
    streamGravacao = await navigator.mediaDevices.getUserMedia(configuracao);
    el.previewVideo.hidden = tipo !== "video";
    if (tipo === "video") {
      el.previewVideo.srcObject = streamGravacao;
      await el.previewVideo.play();
    }
    el.dlgGravacao.showModal();
    iniciarGravacao();
  } catch (erro) {
    console.error("Erro ao acessar câmera ou microfone:", erro);
    liberarCaptura();
    mostrarSnackbar("Não foi possível acessar câmera ou microfone.");
  }
}

function renderizarAnexosRascunho() {
  el.anexosRascunho.innerHTML = "";
  for (let i = 0; i < anexosRascunho.length; i++) {
    let arquivo = anexosRascunho[i];
    let item = document.createElement("div");
    item.classList.add("anexo-card", "anexo-card--rascunho");
    if (arquivo.type.startsWith("image/")) {
      let imagem = document.createElement("img");
      imagem.classList.add("anexo-card__icone");
      imagem.alt = `Prévia de ${arquivo.name}`;
      let leitor = new FileReader();
      leitor.onload = function () {
        imagem.src = leitor.result;
      };
      leitor.onerror = function () {
        console.error("Erro ao visualizar arquivo:", arquivo.name);
      };
      leitor.readAsDataURL(arquivo);
      item.appendChild(imagem);
    } else {
      let icone = document.createElement("span");
      icone.classList.add("anexo-card__icone");
      let extensao = arquivo.name.includes(".")
        ? arquivo.name.split(".").pop().toUpperCase()
        : "FILE";
      icone.textContent = extensao.slice(0, 3);
      item.appendChild(icone);
    }
    let informacoes = document.createElement("div");
    informacoes.classList.add("anexo-card__info");
    let nome = document.createElement("span");
    nome.classList.add("anexo-card__nome");
    nome.textContent = arquivo.name;
    let tamanho = document.createElement("span");
    tamanho.classList.add("anexo-card__tamanho");
    let tamanhoMB = arquivo.size / (1024 * 1024);
    tamanho.textContent = tamanhoMB >= 1
      ? `${tamanhoMB.toFixed(1)} MB`
      : `${(arquivo.size / 1024).toFixed(1)} KB`;
    informacoes.appendChild(nome);
    informacoes.appendChild(tamanho);
    item.appendChild(informacoes);
    let btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.classList.add("anexo-card__remover");
    btnRemover.textContent = "×";
    btnRemover.setAttribute("aria-label", `Remover ${arquivo.name}`);

    btnRemover.addEventListener("click", function () {
      anexosRascunho.splice(i, 1);
      renderizarAnexosRascunho();
    });
    item.appendChild(btnRemover);
    el.anexosRascunho.appendChild(item);
  }
}


el.btnArquivo.addEventListener("click", function () {
  el.inputArquivo.click();
});

el.inputArquivo.addEventListener("change", function () {
  let arquivos = Array.from(el.inputArquivo.files);

  anexosRascunho.push(...arquivos);
  renderizarAnexosRascunho();
  el.inputArquivo.value = "";
});

async function excluirTarefa(id) {
  try {
    let tarefa = tarefas.find(function (item) {
      return item.id === id;
    });
    if (tarefa && tarefa.anexos) {
      for (let idAnexo of tarefa.anexos) {
        await excluirAnexo(idAnexo);

      }
    }
    tarefas = tarefas.filter(function (item) {
      return item.id !== id;
    });
    renderizarTarefas(tarefas, el, acoes);
    salvarDados({ tarefas, proximoId, xp, penalidadesAtuais });
    mostrarSnackbar("Tarefa excluída!");
  } catch (erro) {
    console.error("Erro ao excluir tarefa e anexos:", erro);
    mostrarSnackbar("Não foi possível excluir a tarefa.");
  }
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrarSnackbar("Título copiado!");
  } catch (erro) {
    console.error("Erro ao copiar texto:", erro);
    mostrarSnackbar("Não foi possível copiar o texto.");
  }
}

function liberarCaptura() {
  if (streamGravacao) {
    streamGravacao.getTracks().forEach(function (track) {
      track.stop();
    });

    streamGravacao = null;
  }

  el.previewVideo.pause();
  el.previewVideo.srcObject = null;
}


function iniciarGravacao() {
  partesGravacao = [];
  cancelarGravacao = false;
  try {
    gravador = new MediaRecorder(streamGravacao);
  } catch (erro) {
    console.error("Erro ao iniciar gravador:", erro);
    mostrarSnackbar("Não foi possível iniciar a gravação.");
    liberarCaptura();
    el.dlgGravacao.close();
    return;
  }
  gravador.addEventListener("dataavailable", function (e) {
    if (e.data.size > 0) {
      partesGravacao.push(e.data);
    }
  });
  gravador.addEventListener("stop", function () {
    clearInterval(intervaloCronometro);
    let duracao = Date.now() - inicioGravacao;
    if (!cancelarGravacao) {
      if (tipoGravacao === "audio" && duracao < 3000) {
        mostrarSnackbar("A gravação precisa ter pelo menos 3 segundos!");
      } else if (partesGravacao.length === 0) {
        mostrarSnackbar("Não foi possível gerar o arquivo.");
      } else {
        let tipoArquivo = gravador.mimeType ||
          partesGravacao[0].type ||
          (tipoGravacao === "video" ? "video/webm" : "audio/webm");
        let blob = new Blob(partesGravacao, {
          type: tipoArquivo
        });
        let extensao = "webm";
        if (tipoArquivo.includes("mp4")) {
          extensao = tipoGravacao === "audio" ? "m4a" : "mp4";
        } else if (tipoArquivo.includes("ogg")) {
          extensao = "ogg";
        }
        let arquivo = new File(
          [blob],
          `gravacao-${tipoGravacao}-${Date.now()}.${extensao}`,
          { type: tipoArquivo }
        );
        anexosRascunho.push(arquivo);
        renderizarAnexosRascunho();
        mostrarSnackbar(
          tipoGravacao === "video"
            ? "Vídeo adicionado aos anexos!"
            : "Áudio adicionado aos anexos!"
        );
      }
    }
    clearInterval(intervaloCronometro);
    intervaloCronometro = null;
    liberarCaptura();
    gravador = null;
    partesGravacao = [];
    cancelarGravacao = false;

    if (el.dlgGravacao.open) {
      el.dlgGravacao.close();
    }
  });
  inicioGravacao = Date.now();
  el.cronometro.textContent = "00:00";
  gravador.start();
  intervaloCronometro = setInterval(function () {
    let segundos = Math.floor((Date.now() - inicioGravacao) / 1000);

    let minutos = Math.floor(segundos / 60);
    let segundosRestantes = segundos % 60;
    el.cronometro.textContent =
      `${String(minutos).padStart(2, "0")}:${String(segundosRestantes).padStart(2, "0")}`;

  }, 250);
}


let temporizadorSnackbar;

function mostrarSnackbar(mensagem) {
  clearTimeout(temporizadorSnackbar);
  el.snackbar.textContent = mensagem;
  el.snackbar.classList.add("snackbar--visivel");
  temporizadorSnackbar = setTimeout(function () {
    el.snackbar.classList.remove("snackbar--visivel");
  }, 2500);
}

el.form.addEventListener("submit", async function (e) {
  e.preventDefault();
  let titulo = el.titulo.value.trim();
  if (!titulo) {
    mostrarSnackbar("Digite um título para a tarefa!");
    el.titulo.focus();
    return;
  }
  let prazo = el.prazo.value;
  if (prazo && Number.isNaN(new Date(prazo).getTime())) {
    mostrarSnackbar("Selecione um prazo válido!");
    return;
  }
  let idTarefa = proximoId;
  let anexosSalvos = [];
  let tarefaCriada = null;
  try {
    await bancoPronto;
    for (let arquivo of anexosRascunho) {
      let idAnexo = await salvarAnexo(arquivo, idTarefa);
      anexosSalvos.push(idAnexo);
    }
    proximoId = adicionarTarefa(titulo, prazo, tarefas, proximoId);
    tarefaCriada = tarefas.find(function (tarefa) {
      return tarefa.id === idTarefa;
    });
    tarefaCriada.anexos = anexosSalvos;
    salvarDados({ tarefas, proximoId, xp, penalidadesAtuais });
  } catch (erro) {
    console.error("Erro ao salvar tarefa:", erro);
    for (let idAnexo of anexosSalvos) {
      try {
        await excluirAnexo(idAnexo);
      } catch (erroExclusao) {
        console.error("Erro ao desfazer anexo:", erroExclusao);
      }
    }
    if (tarefaCriada) {
      tarefas = tarefas.filter(function (tarefa) {
        return tarefa.id !== idTarefa;
      });
    }
    proximoId = idTarefa;
    mostrarSnackbar("Não foi possível salvar a tarefa e seus anexos.");
    return;
  }
  anexosRascunho = [];
  renderizarAnexosRascunho();
  el.titulo.value = "";
  el.prazo.value = "";
  el.btnAbrirCalendario.textContent = "Selecionar data e horário";
  verificarPrazos();
  renderizarTarefas(tarefas, el, acoes);
  mostrarSnackbar("Tarefa adicionada com sucesso!");
  console.log(tarefas);
});

el.btnColar.addEventListener("click", async function () {
  try {
    let texto = await navigator.clipboard.readText();
    if (!texto.trim()) {
      console.log("A área de tranferência está vazia.")
      return;
    }
    el.titulo.value = texto.trim();
    el.titulo.focus();
  } catch (erro) {
    console.error("Erro ao acessar a área de tranferência:", erro);
  }
});

el.btnGravarVideo.addEventListener("click", function () {
  abrirGravacao("video");
});

el.btnGravarAudio.addEventListener("click", function () {
  abrirGravacao("audio");
});

el.btnCancelarGravacao.addEventListener("click", function () {
  cancelarGravacao = true;
  if (gravador && gravador.state !== "inactive") {
    gravador.stop();
  } else {
    liberarCaptura();
    el.dlgGravacao.close();
  }
});

el.dlgGravacao.addEventListener("close", function () {
  if (gravador && gravador.state !== "inactive") {
    cancelarGravacao = true;
    gravador.stop();
  } else {
    liberarCaptura();
  }
});

el.btnPararGravacao.addEventListener("click", function () {
  if (gravador && gravador.state !== "inactive") {
    gravador.stop();
  }
});

el.btnDesenhar.addEventListener("click", function () {
  el.dlgDesenho.showModal();
  prepararCanvas();
});

el.btnLimparDesenho.addEventListener("click", function () {
  prepararCanvas();
  mostrarSnackbar("Desenho limpo!");
});

el.btnCancelarDesenho.addEventListener("click", function () {
  el.dlgDesenho.close();
});

el.btnSalvarDesenho.addEventListener("click", function () {
  if (!temDesenho) {
    mostrarSnackbar("Faça um desenho primeiro!");
    return;
  }
  el.canvas.toBlob(function (blob) {
    if (!blob) {
      mostrarSnackbar("Erro ao gerar imagem.");
      return;
    }
    let arquivo = new File(
      [blob],
      `desenho-${Date.now()}.png`,
      { type: "image/png" }
    );
    anexosRascunho.push(arquivo);
    renderizarAnexosRascunho();
    mostrarSnackbar("Desenho adicionado aos anexos!");
    el.dlgDesenho.close();
  }, "image/png");
});

el.btnDitar.addEventListener("click", function () {
  iniciarDitadoTitulo();
});

el.mesAnterior.addEventListener("click", function () {
  mesCalendario = new Date(
    mesCalendario.getFullYear(),
    mesCalendario.getMonth() - 1,
    1
  );

  renderizarCalendario();
});

el.mesProximo.addEventListener("click", function () {
  mesCalendario = new Date(
    mesCalendario.getFullYear(),
    mesCalendario.getMonth() + 1,
    1
  );
  renderizarCalendario();
});

el.btnAbrirCalendario.addEventListener("click", function () {
  if (el.prazo.value) {
    let partes = el.prazo.value.split("T");
    let [ano, mes, dia] = partes[0].split("-").map(Number);
    dataSelecionada = new Date(ano, mes - 1, dia);
    definirHoraPrazo(partes[1] || "12:00");
    mesCalendario = new Date(ano, mes - 1, 1);
  } else {
    dataSelecionada = null;
    let hoje = new Date();
    mesCalendario = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      1
    );
    definirHoraPrazo("12:00");
  }
  renderizarCalendario();
  el.dlgCalendario.showModal();
});

el.btnHojePrazo.addEventListener("click", function () {
  dataSelecionada = new Date();
  mesCalendario = new Date(
    dataSelecionada.getFullYear(),
    dataSelecionada.getMonth(),
    1
  );
  renderizarCalendario();
});

el.btnConfirmarPrazo.addEventListener("click", function () {
  if (!dataSelecionada) {
    mostrarSnackbar("Selecione uma data!");
    return;
  }
  let ano = dataSelecionada.getFullYear();
  let mes = String(dataSelecionada.getMonth() + 1).padStart(2, "0");
  let dia = String(dataSelecionada.getDate()).padStart(2, "0");
  sincronizarHoraPrazo();
  let hora = el.horaPrazo.value;
  el.prazo.value = `${ano}-${mes}-${dia}T${hora}`;
  el.btnAbrirCalendario.textContent =
    `${dia}/${mes}/${ano} às ${hora}`;
  el.dlgCalendario.close();
});

el.btnLimparPrazo.addEventListener("click", function () {
  dataSelecionada = null;
  el.prazo.value = "";
  definirHoraPrazo("12:00");
  el.btnAbrirCalendario.textContent = "Selecionar data e horário";
  el.dlgCalendario.close();
});

el.form.addEventListener("reset", function () {
  anexosRascunho = [];
  renderizarAnexosRascunho();
  dataSelecionada = null;
  el.prazo.value = "";
  el.btnAbrirCalendario.textContent = "Selecionar data e horário";
  definirHoraPrazo("12:00");
});

el.btnResetGeral.addEventListener("click", function() {
  el.dlgReset.showModal();
});

el.btnCancelarReset.addEventListener("click", function() {
  el.dlgReset.close();
});

el.btnConfirmarReset.addEventListener("click", function() {
  resetarQuestlog();
});

atualizarXp(xp, el);
atualizarPenalidades(penalidadesAtuais, el);
verificarPrazos();
renderizarTarefas(tarefas, el, acoes);
setInterval(verificarPrazos, 60000);
