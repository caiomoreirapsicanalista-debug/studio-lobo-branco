/* Pista visual da corda do sino. Só lê o estado do jogo. */
(function (global) {
  'use strict';
  const C = (typeof module === 'object' ? require('./vento.js') : global.Ventos).constants;

  // Projeção discreta do voo ao manter →. Usa a mesma tangente de drop(),
  // a aceleração horizontal de freeMotion() e o passo de 60 Hz do Matter.
  // Uma previsão por quadro de ida, sem criar outro mundo ou mudar a partida.
  function chegaAMargem(g) {
    const praia = g.islands[2];
    let vx = g.omega * (g.ropeLength + 43) * Math.cos(g.angle);
    let vy = -g.omega * (g.ropeLength + 61) * Math.sin(g.angle);
    let x = g.x, y = g.y;
    const gravidade = g.engine.gravity.y * g.engine.gravity.scale * (1000/60) ** 2;
    for (let i=0; i<90; i++) {
      vx = vx < 5.85 ? Math.min(5.85, vx + .64) : vx * .997;
      x += vx;
      y += (vy += gravidade);
      if (vy > 0 && y + C.height/2 >= praia.y) {
        // Encostar na quina com um pé não garante o terceiro ponto seguro.
        return x >= praia.l && x < praia.r - 10;
      }
    }
    return false;
  }

  function sinalSino(g) {
    if (g.mode !== 'playing' || g.hold !== 'rope' || g.ropeIndex !== 0 || !g.bell) return '';
    if (g.move !== 1) return 'direita';
    if (!g.windAided || g.gustReady || g.omega <= 0) return 'esperar';
    if (g.angle < .25) return 'preparar';
    // No alto, uma segunda passagem rente à quina pode durar só um passo.
    // Conservar apenas a primeira faixa firme evita um segundo piscar da seta.
    if (g.ropeLength < 228 && g.angle > .875) return 'esperar';
    if (chegaAMargem(g)) return 'soltar';
    return g.angle < .68 ? 'preparar' : 'esperar';
  }
  if (typeof module === 'object') module.exports = {sinalSino};
  else global.sinalSino = sinalSino;
})(globalThis);
