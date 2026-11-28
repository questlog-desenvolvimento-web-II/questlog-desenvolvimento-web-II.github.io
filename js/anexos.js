
let banco;
let conexaoBanco;

export function abrirBanco() {
  if (banco) {
    return Promise.resolve(banco);
  }

  if (conexaoBanco) {
    return conexaoBanco;
  }

  conexaoBanco = new Promise(function (resolve, reject) {
    let requisicao = indexedDB.open("QuestlogDB", 1);

    requisicao.onupgradeneeded = function (e) {
      let db = e.target.result;

      if (!db.objectStoreNames.contains("anexos")) {
        db.createObjectStore("anexos", {
          keyPath: "id",
          autoIncrement: true
        });
      }
    };

    requisicao.onsuccess = function (e) {
      banco = e.target.result;
      resolve(banco);
    };

    requisicao.onerror = function () {
      conexaoBanco = null;
      reject(requisicao.error);
    };
  });

  return conexaoBanco;
}

export async function salvarAnexo(arquivo, tarefaId) {
  let db = await abrirBanco();
  return new Promise(function (resolve, reject) {
    let transacao = db.transaction("anexos", "readwrite");
    let armazenamento = transacao.objectStore("anexos");
    let anexo = {
      tarefaId: tarefaId,
      nome: arquivo.name,
      tipo: arquivo.type,
      tamanho: arquivo.size,
      arquivo: arquivo
    };
    let requisicao = armazenamento.add(anexo);
    let idAnexo;
    requisicao.onsuccess = function () {
      idAnexo = requisicao.result;
    };
    transacao.oncomplete = function () {
      resolve(idAnexo);
    };
    transacao.onerror = function () {
      reject(transacao.error || requisicao.error);
    };
    transacao.onabort = function () {
      reject(transacao.error || requisicao.error);
    };
  });
}

export async function buscarAnexo(id) {
  let db = await abrirBanco();

  return new Promise(function(resolve, reject) {
    let transacao = db.transaction("anexos", "readonly");
    let armazenamento = transacao.objectStore("anexos");

    let requisicao = armazenamento.get(id);

    requisicao.onsuccess = function() {
      resolve(requisicao.result);
    };

    requisicao.onerror = function() {
      reject(requisicao.error);
    };

    transacao.onabort = function() {
      reject(transacao.error);
    };
  });
}

export async function excluirAnexo(id) {
  let db = await abrirBanco();

  return new Promise(function(resolve, reject) {
    let transacao = db.transaction("anexos", "readwrite");
    let armazenamento = transacao.objectStore("anexos");

    armazenamento.delete(id);

    transacao.oncomplete = function() {
      resolve();
    };

    transacao.onerror = function() {
      reject(transacao.error);
    };

    transacao.onabort = function() {
      reject(transacao.error);
    };
  });
}

export async function buscarAnexosDaTarefa(tarefaId) {
  let db = await abrirBanco();

  return new Promise(function (resolve, reject) {
    let transacao = db.transaction("anexos", "readonly");
    let armazenamento = transacao.objectStore("anexos");

    let requisicao = armazenamento.getAll();

    requisicao.onsuccess = function () {
      let anexos = requisicao.result.filter(function (anexo) {
        return anexo.tarefaId === tarefaId;
      });

      resolve(anexos);
    };

    requisicao.onerror = function () {
      reject(requisicao.error);
    };
  });
}

export async function limparTodosAnexos() {
  let db = await abrirBanco();

  return new Promise(function(resolve, reject) {
    let transacao = db.transaction("anexos", "readwrite");
    let armazenamento = transacao.objectStore("anexos");

    armazenamento.clear();

    transacao.oncomplete = function() {
      resolve();
    };

    transacao.onerror = function() {
      reject(transacao.error);
    };

    transacao.onabort = function() {
      reject(transacao.error);
    };
  });
}