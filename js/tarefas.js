import { buscarAnexo } from "./anexos.js";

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

function liberarUrlsAnexos(lista) {
    lista.querySelectorAll("[data-object-url]").forEach(function (item) {
        let player = item.querySelector("audio, video");

        if (player) {
            player.pause();
            player.removeAttribute("src");
            player.load();
        }

        URL.revokeObjectURL(item.dataset.objectUrl);
    });

    lista.innerHTML = "";
}

export function renderizarTarefas(tarefas, el, acoes) {
    liberarUrlsAnexos(el.listaPendentes);
    liberarUrlsAnexos(el.listaAtrasadas);
    liberarUrlsAnexos(el.listaConcluidas);

    let pendentes = 0;
    let atrasadas = 0;
    let concluidas = 0;

    for (let tarefa of tarefas) {
        let cartao = el.tplTarefa.content.cloneNode(true);
        let btnOuvir = cartao.querySelector('[data-acao="ouvir"]');
        let tituloCartao = cartao.querySelector('[data-campo="titulo"]');
        let prazoCartao = cartao.querySelector('[data-campo="prazo"]');
        let checkbox = cartao.querySelector('[data-campo="check"]');
        let btnExcluir = cartao.querySelector('[data-acao="excluir"]');
        let anexosCartao = cartao.querySelector('[data-campo="anexos"]');
        let btnCopiar = cartao.querySelector('[data-acao="copiar"]');

        renderizarAnexosTarefa(tarefa, anexosCartao);

        tituloCartao.textContent = tarefa.titulo;
        prazoCartao.textContent = formatarPrazo(tarefa.prazo);
        checkbox.checked = tarefa.concluida;

        checkbox.addEventListener("change", function () {
            acoes.alterarConclusao(tarefa, checkbox.checked);
        });

        btnExcluir.addEventListener("click", function () {
            acoes.excluir(tarefa.id);
        });

        btnOuvir.addEventListener("click", function () {
            acoes.falar(tarefa.titulo, btnOuvir);
        });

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

        btnCopiar.addEventListener("click", function () {
            acoes.copiar(tarefa.titulo)
        });
    }

    el.contPendentes.textContent = pendentes;
    el.contAtrasadas.textContent = atrasadas;
    el.contConcluidas.textContent = concluidas;

    el.vazioPendentes.hidden = pendentes > 0;
    el.vazioAtrasadas.hidden = atrasadas > 0;
    el.vazioConcluidas.hidden = concluidas > 0;
}

async function renderizarAnexosTarefa(tarefa, container) {

    container.innerHTML = "";
    container.classList.add("anexos-lista");

    for (let id of tarefa.anexos) {
        try {
            let anexo = await buscarAnexo(id);
            if (!anexo || !container.isConnected) continue;
            let url = URL.createObjectURL(anexo.arquivo);
            let card = document.createElement("div");
            card.classList.add("anexo-card");
            card.dataset.objectUrl = url;
            let linha = document.createElement("div");
            linha.classList.add("anexo-card__linha");
            if (anexo.tipo.startsWith("image/")) {
                let imagem = document.createElement("img");
                imagem.src = url;
                imagem.alt = `Prévia de ${anexo.nome}`;
                imagem.classList.add("anexo-card__icone");
                linha.appendChild(imagem);
            } else {
                let icone = document.createElement("span");
                icone.classList.add("anexo-card__icone");
                let extensao = anexo.nome.split(".").pop().toUpperCase();
                icone.textContent = extensao.slice(0, 3);
                linha.appendChild(icone);
            }
            let informacoes = document.createElement("div");
            informacoes.classList.add("anexo-card__info");
            let nome = document.createElement("span");
            nome.classList.add("anexo-card__nome");
            nome.textContent = anexo.nome;
            let tamanho = document.createElement("span");
            tamanho.classList.add("anexo-card__tamanho");
            let tamanhoMB = anexo.tamanho / (1024 * 1024);
            tamanho.textContent = tamanhoMB >= 1
                ? `${tamanhoMB.toFixed(1)} MB`
                : `${(anexo.tamanho / 1024).toFixed(1)} KB`;
            informacoes.appendChild(nome);
            informacoes.appendChild(tamanho);
            linha.appendChild(informacoes);
            let baixar = document.createElement("a");
            baixar.classList.add("anexo-card__baixar");
            baixar.href = url;
            baixar.download = anexo.nome;
            baixar.textContent = "Baixar ↓";
            linha.appendChild(baixar);
            card.appendChild(linha);

            if (anexo.tipo.startsWith("audio/")) {
                card.classList.add("anexo-card--audio");
                let player = document.createElement("audio");
                player.controls = true;
                player.preload = "metadata";
                player.src = url;
                player.classList.add("anexo-card__audio");
                card.appendChild(player);
            }
            if (anexo.tipo.startsWith("video/")) {
                card.classList.add("anexo-card--video");
                let player = document.createElement("video");
                player.controls = true;
                player.preload = "metadata";
                player.playsInline = true;
                player.src = url;
                player.classList.add("anexo-card__video");
                card.appendChild(player);
            }
            container.appendChild(card);
        } catch (erro) {
            console.error("Erro ao carregar anexo:", erro);
        }
    }
}

function formatarPrazo(prazo) {
    if (!prazo) {
        return "Sem prazo definido";
    }

    let data = new Date(prazo);

    if (Number.isNaN(data.getTime())) {
        return prazo;
    }

    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(data).replace(",", " às");
}