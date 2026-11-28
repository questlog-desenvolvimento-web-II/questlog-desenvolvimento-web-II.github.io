
export function adicionarTarefa(titulo, prazo, tarefas, proximoId) {
  let novaTarefa = {
    id: proximoId,
    titulo: titulo,
    prazo: prazo,
    concluida: false,
    anexos: [],
    penalizada: false,
    xpRecebido: false
  };

  tarefas.push(novaTarefa);

  return proximoId + 1;
}

export function renderizarTarefas(tarefas, el, acoes) {
  el.listaPendentes.innerHTML = "";
  el.listaAtrasadas.innerHTML = "";
  el.listaConcluidas.innerHTML = "";

  let pendentes = 0;
  let atrasadas = 0;
  let concluidas = 0;

  for (let tarefa of tarefas) {
    let cartao = el.tplTarefa.content.cloneNode(true);

    let tituloCartao = cartao.querySelector('[data-campo="titulo"]');
    let prazoCartao = cartao.querySelector('[data-campo="prazo"]');
    let checkbox = cartao.querySelector('[data-campo="check"]');
    let btnExcluir = cartao.querySelector('[data-acao="excluir"]');

    tituloCartao.textContent = tarefa.titulo;
    prazoCartao.textContent = tarefa.prazo || "Sem prazo definido";
    checkbox.checked = tarefa.concluida;

    // Evento de conclusão
    checkbox.addEventListener("change", function() {
      acoes.alterarConclusao(tarefa, checkbox.checked);
    });

    // Evento de exclusão
    btnExcluir.addEventListener("click", function() {
      acoes.excluir(tarefa.id);
    });

    // Posicionar cartão na lista correspondente
    if (tarefa.concluida) {
      el.listaConcluidas.appendChild(cartao);
      concluidas++;
    } else if (tarefa.prazo && new Date(tarefa.prazo) < new Date()) {
      el.listaAtrasadas.appendChild(cartao);
      atrasadas++;
    } else {
      el.listaPendentes.appendChild(cartao);
      pendentes++;
    }
  }

  // Atualizar contadores
  el.contPendentes.textContent = pendentes;
  el.contAtrasadas.textContent = atrasadas;
  el.contConcluidas.textContent = concluidas;

  // Atualizar mensagens de lista vazia
  el.vazioPendentes.hidden = pendentes > 0;
  el.vazioAtrasadas.hidden = atrasadas > 0;
  el.vazioConcluidas.hidden = concluidas > 0;
}
