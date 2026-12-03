/* Testes — Integrais
   Responsável: Josiany Alves */
Testes.add('Integrais', ({ ok, close, numDeriv, f4 }) => {
  /* ---- Aula 4: Integrais ---- */
  const icases = [
    ['7', ['Constante']], ['x^3', ['Potência']], ['3x^2 + 2x - 5', ['Soma/Subtração', 'Potência']],
    ['e^(2x)', ['Exponencial', 'Substituição']], ['4e^x', ['Exponencial']], ['sin(3x)', ['Trigonométrica', 'Substituição']],
    ['cos(x)', ['Trigonométrica']], ['2x*cos(x^2)', ['Substituição']], ['x*e^(x^2)', ['Substituição']],
    ['1/x', ['Logarítmica (1/u)']], ['(2x+1)^3', ['Substituição']], ['(x+1)*(x-2)', ['Soma/Subtração']],
    ['20e^(-0.5x)', ['Exponencial']], ['sqrt(x)', ['Potência']], ['2^x', ['Exponencial']],
  ];
  for (const [e, need] of icases) {
    const p = CDI.parse(e), I = CDI.integrate(p.tree, p.v);
    if (!I.result) { ok('Integrais', `∫ ${e} dx`, 'antiderivada', 'não encontrada', false); continue; }
    const f = CDI.compile(p.tree), F = CDI.compile(I.result);
    const pts = [0.4, 0.9, 1.6, 2.3];
    const good = pts.every(x => close(numDeriv(F, x), f(x), 1e-4));
    ok('Integrais', `∫ ${e} dx  [${need.join(', ')}]`, 'F\'(x) = f(x)', CDI.str(I.result) + ' + C', good && need.every(n => I.rules.includes(n)));
  }
  const defs = [['x^2', 0, 2, 8 / 3], ['sin(x)', 0, Math.PI, 2], ['e^x', 0, 1, Math.E - 1], ['2+3x', 0, 4, 32]];
  for (const [e, a, b, exp] of defs) {
    const p = CDI.parse(e), I = CDI.integrate(p.tree, p.v), F = CDI.compile(I.result);
    const tfc = F(b) - F(a), num = CDI.simpson(CDI.compile(p.tree), a, b);
    ok('Integrais', `∫[${f4(a)}, ${f4(b)}] ${e} (TFC e Simpson)`, f4(exp), `${f4(tfc)} | ${f4(num)}`, close(tfc, exp, 1e-9) && close(num, exp, 1e-8));
  }
  ok('Integrais', '∫[−1, 1] 1/x: descontínua no intervalo', 'detectado', CDI.continuousOn(x => 1 / x, -1, 1) ? 'não detectado' : 'detectado', !CDI.continuousOn(x => 1 / x, -1, 1));

});
