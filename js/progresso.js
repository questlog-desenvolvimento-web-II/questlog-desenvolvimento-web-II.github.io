export function calcularXP(penalidadesAtuais){
    if(penalidadesAtuais === 0){
    return 100;
  }
  else if(penalidadesAtuais === 1){
    return 60;
  }
  else{
    return 30;
  }
}

export function atualizarXp(xp, el){
    let nivelAtual = Math.floor(xp / 1000) + 1;
    let xpAtual = xp % 1000;
    let porcentagem = (xpAtual / 1000) * 100;
    el.nivel.textContent = `Nível ${nivelAtual}`;
    el.xpTexto.textContent = `${xpAtual}/1000 XP`;
    el.barraXp.value = porcentagem;
}

export function atualizarPenalidades(penalidadesAtuais, el){
  if(penalidadesAtuais === 0){
    el.penalidades.innerHTML = "";
    return;
  }
  let desconto = penalidadesAtuais === 1 ? 40 : 70;

  el.penalidades.innerHTML = `
                              <span class="penalidade__icone">⚠</span>
                              <span>-${desconto}% XP</span>`;
}