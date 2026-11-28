export function salvarDados(dados) {
  try {
    localStorage.setItem("questlog", JSON.stringify(dados));
  } catch (erro) {
    console.error("Erro ao salvar os dados:", erro);
    throw erro;
  }
}

export function carregarDados() {
  try {
    let dadosSalvos = localStorage.getItem("questlog");

    if (!dadosSalvos) {
      return null;
    }

    return JSON.parse(dadosSalvos);

  } catch (erro) {
    console.error("Erro ao carregar os dados:", erro);
    return null;
  }
}

export function limparDados() {
  try {
    localStorage.removeItem("questlog");
  } catch (erro) {
    console.error("Erro ao limpar dados:", erro);
    throw erro;
  }
}