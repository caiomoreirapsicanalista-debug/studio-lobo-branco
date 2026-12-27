// A reportagem permanece legível sem script. Os quadros ilustram uma jogada real.
const links = [...document.querySelectorAll('.sumario a')];
const titulos = links.map(link => document.querySelector(link.hash));
const barra = document.querySelector('.topo');
const progresso = document.querySelector('.progresso');

function indicarLeitura() {
  const limite = document.documentElement.scrollHeight - innerHeight;
  const posicao = limite > 0 ? Math.min(1, Math.max(0, scrollY / limite)) : 0;
  progresso.style.transform = 'scaleX(' + posicao + ')';
  let atual = 0;
  const margem = barra.offsetHeight + 70;
  titulos.forEach((titulo, i) => {
    if (titulo.getBoundingClientRect().top <= margem) atual = i;
  });
  if (posicao >= 0.998) atual = links.length - 1;
  links.forEach((link, i) => {
    if (i === atual) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', indicarLeitura, { passive: true });
addEventListener('resize', indicarLeitura);
addEventListener('load', indicarLeitura);
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', indicarLeitura));
indicarLeitura();

const quadros = [
  ['Antes do gesto', 'A cobra segue para a direita. O placar está em zero.', 'Simular o deslize', 'A cobra vai para a direita. Há uma casa vazia entre a cabeça e o leão acima dela.'],
  ['Direção registrada', 'Você levantou o dedo. A próxima direção é para cima. A cabeça ainda está na mesma casa.', 'Avançar uma casa', 'A seta azul indica a próxima direção. A posição da cobra ainda é a mesma.'],
  ['A primeira curva', 'A cabeça sobe uma casa e a cauda avança. A cobra ainda tem sete partes e nenhum ponto.', 'Chegar ao leão', 'A cabeça virou para cima e está uma casa abaixo do leão.'],
  ['O primeiro ponto', 'A cobra alcança o leão. A cauda fica no lugar, o corpo cresce e o placar marca um ponto.', 'Ver de novo', 'A cobra chegou à casa do leão e agora tem oito partes.']
];

const quadro = document.querySelector('#quadro');
const anterior = document.querySelector('#anterior');
const avancar = document.querySelector('#avancar');
let etapa = 0;
function exibir(n) {
  etapa = n;
  const [momento, legenda, acao, alt] = quadros[n];
  quadro.src = quadro.getAttribute('data-passo-' + n) || 'arquivos/passo-' + n + '.svg';
  quadro.alt = alt;
  document.querySelector('#valor').textContent = n === 3 ? '001' : '000';
  document.querySelector('#etapa').textContent = (n + 1) + '/4';
  document.querySelector('#momento').textContent = momento;
  document.querySelector('#legenda').textContent = legenda;
  avancar.querySelector('span').textContent = acao;
  if (n === 0 && document.activeElement === anterior) avancar.focus({ preventScroll: true });
  anterior.disabled = n === 0;
}
anterior.addEventListener('click', () => exibir(Math.max(etapa - 1, 0)));
avancar.addEventListener('click', () => exibir((etapa + 1) % quadros.length));
document.querySelector('.botoes').hidden = false;
