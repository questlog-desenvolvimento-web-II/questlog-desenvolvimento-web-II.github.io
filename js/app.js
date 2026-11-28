import { salvarDados, carregarDados } from "./armazenamento.js";
import { calcularXP, atualizarPenalidades, atualizarXp } from "./progresso.js";
import { adicionarTarefa, renderizarTarefas } from "./tarefas.js";


const el = {
  // topo
  nivel: document.getElementById('nivel'),
  xpTexto: document.getElementById('xp-texto'),
  barraXp: document.getElementById('barra-xp'),
  penalidades: document.getElementById('penalidades'),

  // formulário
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

  // listas, contadores e mensagens de lista vazia
  listaPendentes: document.getElementById('lista-pendentes'),
  listaAtrasadas: document.getElementById('lista-atrasadas'),
  listaConcluidas: document.getElementById('lista-concluidas'),
  contPendentes: document.getElementById('contador-pendentes'),
  contAtrasadas: document.getElementById('contador-atrasadas'),
  contConcluidas: document.getElementById('contador-concluidas'),

  // template do cartão de tarefa
  tplTarefa: document.getElementById('tpl-tarefa'),

  // diálogo de gravação
  dlgGravacao: document.getElementById('dialogo-gravacao'),
  previewVideo: document.getElementById('preview-video'),
  cronometro: document.getElementById('cronometro'),
  btnPararGravacao: document.getElementById('btn-parar-gravacao'),
  btnCancelarGravacao: document.getElementById('btn-cancelar-gravacao'),

  // diálogo de desenho
  dlgDesenho: document.getElementById('dialogo-desenho'),
  canvas: document.getElementById('canvas-desenho'),
  infoPonteiro: document.getElementById('info-ponteiro'),
  btnLimparDesenho: document.getElementById('btn-limpar-desenho'),
  btnCancelarDesenho: document.getElementById('btn-cancelar-desenho'),
  btnSalvarDesenho: document.getElementById('btn-salvar-desenho'),

  // mensagens
  snackbar: document.getElementById('snackbar'),

  // adicionar
  btnAdicionar: document.getElementById('btn-adicionar'),

  vazioPendentes: document.getElementById('vazio-pendentes'),
  vazioAtrasadas: document.getElementById('vazio-atrasadas'),
  vazioConcluidas: document.getElementById('vazio-concluidas')
};

let tarefas = [];
let proximoId = 1;
let xp = 0;
let penalidadesAtuais = 0;

function verificarPrazos(){
  let houveAlteracao = false;
  for (let tarefa of tarefas){
    let atrasada = tarefa.prazo && new Date(tarefa.prazo) < new Date();
    if(atrasada && !tarefa.concluida && !tarefa.penalizada){
      tarefa.penalizada = true;
      penalidadesAtuais++;
      houveAlteracao = true;
    }
  }
  if(houveAlteracao){
    atualizarPenalidades(penalidadesAtuais, el);
    renderizarTarefas(tarefas, el, acoes);
    salvarDados({tarefas, proximoId, xp, penalidadesAtuais});
  }
}

function alterarConclusao(tarefa, concluida){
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
  salvarDados({tarefas, proximoId, xp, penalidadesAtuais});
}

function excluirTarefa(id) {
  tarefas = tarefas.filter(function(item) {
    return item.id !== id;
  });
  renderizarTarefas(tarefas, el, acoes);
  salvarDados({tarefas, proximoId, xp, penalidadesAtuais});
}

const acoes = {
  alterarConclusao: alterarConclusao,
  excluir: excluirTarefa
};

let dadosSalvos = carregarDados();
  if(dadosSalvos){
    tarefas = dadosSalvos.tarefas;
    proximoId = dadosSalvos.proximoId;
    xp = dadosSalvos.xp;
    penalidadesAtuais = dadosSalvos.penalidadesAtuais;
  }

el.form.addEventListener("submit", function(e){
  e.preventDefault();
  proximoId = adicionarTarefa(el.titulo.value, el.prazo.value, tarefas, proximoId)
  el.titulo.value = "";
  el.prazo.value = "";
  verificarPrazos();
  renderizarTarefas(tarefas, el, acoes);
  salvarDados({tarefas, proximoId, xp, penalidadesAtuais});

  console.log(tarefas)
})

atualizarXp(xp, el);
atualizarPenalidades(penalidadesAtuais, el);
verificarPrazos();
renderizarTarefas(tarefas, el, acoes);
setInterval(verificarPrazos, 60000);