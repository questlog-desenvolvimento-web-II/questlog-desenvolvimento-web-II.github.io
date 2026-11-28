export function salvarDados(dados){
  localStorage.setItem("questlog", JSON.stringify(dados));
}

export function carregarDados(){
  let dadosSalvos = localStorage.getItem("questlog");

  if(dadosSalvos){
    return JSON.parse(dadosSalvos);
  }

  return null;
}