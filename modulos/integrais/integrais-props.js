/* =========================================================
   PROPRIEDADES — INTEGRAIS
   Responsável: Josiany Alves
   Cada item: t = título, f = fórmula (HTML), d = quando usar,
   c = verificação numérica feita pelo app (ver base/props.js).
   ========================================================= */
(() => {
  const { fr, lim, I, S, fn, br } = PROPS.h;
  PROPS.register('integrais', {
      sub: 'Tabela de integrais imediatas e propriedades da integral definida. As igualdades são conferidas com a regra de Simpson para o valor de b escolhido.',
      slider: { min: 0.5, max: 3, step: 0.25, val: 2, label: 'Testar com b =' },
      cats: {
        'Integrais imediatas': [
          { t: 'Constante', f: '∫k dx = k·x + C', d: 'Velocidade constante gera posição linear.', c: { k: 'anti', f: '5', r: '5x' } },
          { t: 'Potência', f: `∫xⁿ dx = ${fr('xⁿ⁺¹', 'n + 1')} + C  (n ≠ −1)`, d: 'Aumenta o expoente e divide pelo novo expoente.', c: { k: 'anti', f: 'x^3', r: 'x^4/4' } },
          { t: 'Inverso', f: `∫${fr('1', 'x')} dx = ln|x| + C`, d: 'O caso n = −1 da potência vira logaritmo.', c: { k: 'anti', f: '1/x', r: 'ln(abs(x))' } },
          { t: 'Exponencial natural', f: '∫eˣ dx = eˣ + C', d: 'eˣ é sua própria primitiva.', c: { k: 'anti', f: 'e^x', r: 'e^x' } },
          { t: 'Exponencial de base a', f: `∫aˣ dx = ${fr('aˣ', 'ln a')} + C`, d: 'Recarga que dobra a cada segundo: ∫2ᵗ dt.', c: { k: 'anti', f: '2^x', r: '2^x/ln(2)' } },
          { t: 'Seno', f: '∫sen x dx = −cos x + C', d: 'Note o sinal negativo.', c: { k: 'anti', f: 'sin(x)', r: '-cos(x)' } },
          { t: 'Cosseno', f: '∫cos x dx = sen x + C', d: 'Deslocamento de uma plataforma que oscila.', c: { k: 'anti', f: 'cos(x)', r: 'sin(x)' } },
          { t: 'Exponencial com k', f: `∫e<sup>kx</sup> dx = ${fr('e<sup>kx</sup>', 'k')} + C`, d: 'Substituição linear u = kx. Dano total de veneno 20e<sup>−0,5t</sup>.', c: { k: 'anti', f: 'e^(3x)', r: 'e^(3x)/3' } },
        ],
        'Propriedades da integral': [
          { t: 'Linearidade', f: `∫(a·f + b·g) dx = a∫f dx + b∫g dx`, d: 'Constantes saem e integrais de somas se separam.', c: { k: 'def', L: b => S('3x^2 + 2cos(x)', 0, b), R: b => 3 * S('x^2', 0, b) + 2 * S('cos(x)', 0, b), lt: `${I('0', 'b', '(3x² + 2cos x) dx')}`, rt: `3${I('0', 'b', 'x² dx')} + 2${I('0', 'b', 'cos x dx')}` } },
          { t: 'Constante na integral definida', f: `${I('a', 'b', 'k dx')} = k·(b − a)`, d: 'Área de um retângulo: base × altura.', c: { k: 'def', L: b => S('4', 0, b), R: b => 4 * b, lt: I('0', 'b', '4 dx'), rt: '4·b' } },
          { t: 'Intervalo nulo', f: `${I('a', 'a', 'f(x) dx')} = 0`, d: 'Sem largura não há área.', c: { k: 'def', L: b => S('x^2 + 1', b, b), R: () => 0, lt: I('b', 'b', '(x² + 1) dx'), rt: '0' } },
          { t: 'Inversão dos limites', f: `${I('a', 'b', 'f dx')} = −${I('b', 'a', 'f dx')}`, d: 'Trocar a ordem dos limites troca o sinal.', c: { k: 'def', L: b => S('x^2', 0, b), R: b => -S('x^2', b, 0), lt: I('0', 'b', 'x² dx'), rt: `−${I('b', '0', 'x² dx')}` } },
          { t: 'Aditividade', f: `${I('a', 'c', 'f')} + ${I('c', 'b', 'f')} = ${I('a', 'b', 'f')}`, d: 'Distância total = soma das distâncias de cada trecho do percurso.', c: { k: 'def', L: b => S('2 + 3x', 0, 0.5) + S('2 + 3x', 0.5, b), R: b => S('2 + 3x', 0, b), lt: `${I('0', '0,5', 'v')} + ${I('0,5', 'b', 'v')}`, rt: I('0', 'b', 'v dt') } },
          { t: 'Comparação', f: `f ≤ g em [a, b] ⇒ ${I('a', 'b', 'f')} ≤ ${I('a', 'b', 'g')}`, d: 'Quem tem mais velocidade o tempo todo percorre mais distância.', c: { k: 'defle', L: b => S('x^2', 0, b), R: b => S('x^2 + 1', 0, b), lt: I('0', 'b', 'x² dx'), rt: I('0', 'b', '(x² + 1) dx') } },
          { t: 'Função ímpar', f: `f(−x) = −f(x) ⇒ ${I('−a', 'a', 'f dx')} = 0`, d: 'As áreas positiva e negativa se cancelam.', c: { k: 'def', L: b => S('x^3', -b, b), R: () => 0, lt: I('−b', 'b', 'x³ dx'), rt: '0' } },
          { t: 'Função par', f: `f(−x) = f(x) ⇒ ${I('−a', 'a', 'f')} = 2${I('0', 'a', 'f')}`, d: 'O gráfico é simétrico: basta calcular metade.', c: { k: 'def', L: b => S('x^2', -b, b), R: b => 2 * S('x^2', 0, b), lt: I('−b', 'b', 'x² dx'), rt: `2${I('0', 'b', 'x² dx')}` } },
          { t: 'Valor médio', f: `f<sub>méd</sub> = ${fr('1', 'b − a')}${I('a', 'b', 'f(x) dx')}`, d: 'Velocidade média = distância ÷ tempo.', c: { k: 'def', L: b => S('2 + 3x', 0, b) / b, R: b => 2 + 1.5 * b, lt: `(1/b)${I('0', 'b', '(2 + 3t) dt')}`, rt: 'média de v(0) e v(b) (v é afim)' } },
        ],
        'Teorema Fundamental e técnicas': [
          { t: 'TFC — parte 2', f: `${I('a', 'b', 'f(x) dx')} = F(b) − F(a),  com F′ = f`, d: 'Troca uma soma infinita por uma subtração.', c: { k: 'def', L: b => S('x^2', 0, b), R: b => b ** 3 / 3, lt: I('0', 'b', 'x² dx'), rt: 'b³/3 − 0³/3' } },
          { t: 'TFC — parte 1', f: `${fr('d', 'dx')}${I('a', 'x', 'f(t) dt')} = f(x)`, d: 'Derivar a área acumulada devolve a função: integral e derivada são inversas.', c: { k: 'def', L: b => (S('cos(x)', 0, b + 1e-4) - S('cos(x)', 0, b - 1e-4)) / 2e-4, R: b => Math.cos(b), lt: `d/db ${I('0', 'b', 'cos t dt')}`, rt: 'cos(b)' } },
          { t: 'Substituição', f: '∫f(g(x))·g′(x) dx = ∫f(u) du,  u = g(x)', d: 'Ex.: u = x², du = 2x dx; os limites também mudam: x = b ⇒ u = b².', c: { k: 'def', L: b => S('2x*cos(x^2)', 0, b), R: b => S('cos(x)', 0, b * b), lt: I('0', 'b', '2x·cos(x²) dx'), rt: I('0', 'b²', 'cos u du') } },
          { t: 'Constante de integração', f: '∫f dx = F(x) + C', d: 'Todas as primitivas diferem por uma constante, pois (C)′ = 0. Na integral definida o C se cancela.', c: { k: 'def', L: b => (b ** 3 / 3 + 10) - (0 + 10), R: b => b ** 3 / 3, lt: '[F(b) + 10] − [F(0) + 10]', rt: 'F(b) − F(0)' } },
        ],
      },
    });
})();
