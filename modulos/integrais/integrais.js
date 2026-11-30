/* =========================================================
   MÓDULO AULA 4 — INTEGRAIS
   Responsável: Josiany Alves
   - Calculadora de integrais: antiderivada + C, integral definida
     pelo Teorema Fundamental, conferência por Simpson, área ∫|f|
   - Cartão "Aprenda": somas de Riemann + tabela de regras + quiz
   O módulo se registra com GPL.register(); o núcleo (base/app.js)
   cria a aba, a seção e chama init().
   ========================================================= */
(() => {
  const { $, css, br, esc, show, num, parsePoint, fmtPt, reduced, fillPresets, C1, C2, C3, C4 } = GPL.h;
  const { ruleBadges, stepsHTML } = UI;

  /* ======================= AULA 4 — INTEGRAIS ======================= */
  const I_RULES = ['Constante', 'Potência', 'Soma/Subtração', 'Exponencial', 'Trigonométrica', 'Substituição'];
  const I_EXTRA = ['Múltiplo constante', 'Logarítmica (1/u)'];
  const IN_PRESETS = [
    { n: 'Distância com aceleração v(t) = 2 + 3t (constante, potência, soma)', e: '2 + 3t', a: '0', b: '4', i: 'v(t) é a velocidade em m/s. A integral de 0 a 4 s é a distância percorrida em metros — a área sob o gráfico da velocidade.' },
    { n: 'Dano de veneno D(t) = 20e^(−0,5t) (exponencial)', e: '20e^(-0.5t)', a: '0', b: '6', i: 'D(t) é o dano por segundo, que enfraquece com o tempo. A integral é o dano total causado pelo veneno durante o efeito.' },
    { n: 'Plataforma oscilante v(t) = 3cos(2t) (trigonométrica)', e: '3cos(2t)', a: '0', b: '3.1416', i: 'Em um período completo o deslocamento líquido é ≈ 0 (a plataforma volta ao início), mas a distância total percorrida — integral de |v| — é positiva.' },
    { n: 'Vórtice 2t·cos(t²) (substituição)', e: '2t*cos(t^2)', a: '0', b: '2', i: 'Com u = t², du = 2t·dt, a integral vira ∫cos(u)du. É a técnica de substituição aplicada à rotação de um vórtice.' },
    { n: 'Energia acumulada t·e^(t²) (substituição)', e: 't*e^(t^2)', a: '0', b: '1', i: 'Taxa de recarga de energia que acelera rapidamente. A integral dá a energia total acumulada no intervalo.' },
    { n: 'Pulo com velocidade 12 − 9,8t (deslocamento)', e: '12 - 9.8t', a: '0', b: '2', i: 'A integral da velocidade vertical é o deslocamento: parte positiva é a subida, parte negativa a descida. O saldo diz a altura final em relação ao início.' },
    { n: 'Combo (2t + 1)³ (substituição linear)', e: '(2t+1)^3', a: '0', b: '1', i: 'Pontuação por segundo que cresce em potência. Com u = 2t + 1 a integral sai pela regra da potência dividida por 2.' },
    { n: 'Recarga 2^t (exponencial de base qualquer)', e: '2^t', a: '0', b: '3', i: 'A taxa dobra a cada segundo; a integral ∫2ᵗ dt = 2ᵗ/ln 2 dá o total recarregado.' },
  ];
  let inPlot;
  function calcInteg() {
    try {
      const P = CDI.parse($('in-expr').value), a = num('in-a', 'Limite inferior'), b = num('in-b', 'Limite superior'), v = P.v;
      if (a === b) throw new CDI.MathError('Os limites a e b devem ser diferentes (com a = b a integral é 0).');
      show($('in-err'), false); show($('in-out'));
      const f = CDI.compile(P.tree), I = CDI.integrate(P.tree, v);
      $('in-rules').innerHTML = ruleBadges(I_RULES, I_EXTRA, I.rules);
      const cont = CDI.continuousOn(f, a, b);
      show($('in-warn'), !cont);
      if (!cont) $('in-warn').textContent = `f(${v}) não é contínua (ou não está definida) em todo o intervalo [${br(a)}; ${br(b)}]. O Teorema Fundamental do Cálculo não se aplica diretamente: é uma integral imprópria e pode divergir.`;
      let tfc = NaN;
      if (I.result) {
        const F = CDI.compile(I.result);
        $('in-res').innerHTML = `<span class="mathv">∫ <span class="par">(</span>${MathView.html(P.tree)}<span class="par">)</span> d<i>${v}</i> = ${MathView.html(I.result)} + C</span><div class="copy">para digitar: <code>${esc(CDI.str(I.result).replace(/·/g, '*'))}</code></div>`;
        tfc = F(b) - F(a);
        I._F = F;
      } else {
        $('in-res').innerHTML = `∫ (${esc(CDI.str(P.tree))}) d${v}: <small>antiderivada fora das regras implementadas — usando apenas o método numérico.</small>`;
      }
      const simp = cont ? CDI.simpson(f, a, b) : NaN;
      const absA = cont ? CDI.simpson(x => Math.abs(f(x)), a, b, 4000) : NaN;
      const val = cont ? (isFinite(tfc) ? tfc : simp) : NaN;
      $('in-verdict').className = 'verdict' + (cont ? '' : ' no');
      $('in-verdict').innerHTML = cont ? `∫<sub style="font-size:12px">${br(a)}</sub><sup style="font-size:12px">${br(b)}</sup> f(${v}) d${v} = ${br(val, 6)}<small>${isFinite(tfc) ? `TFC: F(${br(b)}) − F(${br(a)}) = ${br(I._F(b), 4)} − ${br(I._F(a), 4)}` : 'Resultado pela regra de Simpson (n = 2000).'}</small>` : 'Integral imprópria<small>Função descontínua no intervalo.</small>';
      const err = isFinite(tfc) && isFinite(simp) ? Math.abs(tfc - simp) : NaN;
      $('in-kv').innerHTML = [
        ['Teorema Fundamental', isFinite(tfc) && cont ? br(tfc, 8) : '—'],
        ['Simpson (numérico)', isFinite(simp) ? br(simp, 8) : '—'],
        ['Diferença', isFinite(err) ? `${err < 1e-6 ? '< 0,000001 ✓' : br(err, 8)}` : '—'],
        ['Área total ∫|f| (distância)', isFinite(absA) ? br(absA, 4) : '—'],
      ].map(([k, val]) => `<div><b>${esc(k)}</b><span>${esc(val)}</span></div>`).join('');
      $('in-steps').innerHTML = stepsHTML(I.steps);
      const lo = Math.min(a, b), hi = Math.max(a, b), m = (hi - lo) * 0.25;
      inPlot.draw({ xmin: lo - m, xmax: hi + m, xname: v, xlabel: v,
        series: [{ f, color: C4(), label: `f(${v})` }, ...(I._F && cont ? [{ f: x => I._F(x) - I._F(lo), color: css('--muted'), dash: [5, 4], width: 1.5, label: `F(${v}) − F(a)`, noFit: true }] : [])],
        shade: cont ? { f, a: lo, b: hi, pos: 'rgba(169,139,255,.32)', neg: 'rgba(255,107,107,.30)' } : null,
        vlines: [{ x: lo, color: 'rgba(169,139,255,.7)', label: 'a' }, { x: hi, color: 'rgba(169,139,255,.7)', label: 'b' }] });
      const pre = IN_PRESETS.find(p => p.e === $('in-expr').value);
      show($('in-interp'), cont);
      if (cont) $('in-interp').innerHTML = (pre ? `<b>No jogo:</b> ${esc(pre.i)} ` : '') + `A área roxa conta positivo e a vermelha negativo: o saldo é ${br(val, 4)}${Math.abs(absA - Math.abs(val)) > 1e-6 ? `, enquanto a área total (sem sinal) é ${br(absA, 4)}` : ''}.`;
    } catch (err) { $('in-err').textContent = err.message; show($('in-err')); show($('in-out'), false); show($('in-interp'), false); }
  }


  /* ---------- gráfico das somas de Riemann (cartão Aprenda) ---------- */
  let rmPlot;
  function riemannPlot(f, a, b, rects) {
    rmPlot = rmPlot || new Plot($('rm-plot'));
    const m = (b - a) * 0.08;
    rmPlot.draw({ xmin: a - m, xmax: b + m, xname: 'x', xlabel: 'x', series: [{ f, color: C4(), label: 'f(x)' }], rects });
  }

  /* ======================= CARTÃO "APRENDA" ======================= */
  function aprenda() {
    // ---- Integrais: somas de Riemann
    const RF = [['x^2', 0, 3], ['2 + 3x', 0, 4], ['sin(x)', 0, Math.PI]];
    $('rm-f').innerHTML = RF.map((r, i) => `<option value="${i}">f(x) = ${r[0].replace('sin', 'sen')}, de ${br(r[1])} a ${r[2] === Math.PI ? 'π' : br(r[2])}</option>`).join('');
    const runRm = () => {
      const [e, a, b] = RF[+$('rm-f').value], P = CDI.parse(e), f = CDI.compile(P.tree);
      const n = +$('rm-n').value, mode = $('rm-m').value, dx = (b - a) / n;
      $('rm-n-out').textContent = n;
      const rects = []; let S = 0;
      for (let i = 0; i < n; i++) {
        const x0 = a + i * dx, xs = mode === 'esq' ? x0 : mode === 'dir' ? x0 + dx : x0 + dx / 2;
        const y = f(xs); S += y * dx; rects.push({ x0, x1: x0 + dx, y });
      }
      const I = CDI.integrate(P.tree, P.v), F = CDI.compile(I.result), exact = F(b) - F(a);
      $('rm-s').textContent = br(S); $('rm-ex').textContent = br(exact); $('rm-er').textContent = br(Math.abs(S - exact));
      riemannPlot(f, a, b, rects);
    };
    ['rm-f', 'rm-m'].forEach(id => $(id).onchange = runRm); $('rm-n').oninput = runRm; runRm();
    const I_TABLE = [
      ['Constante', '∫k dx = k·x + C', '5'], ['Potência', '∫xⁿ dx = xⁿ⁺¹/(n+1) + C', 'x^4'], ['Soma/Subtração', '∫(f ± g) dx = ∫f dx ± ∫g dx', '3x^2 + 4x'],
      ['Exponencial', '∫eˣ dx = eˣ + C', 'e^x'], ['Trigonométrica', '∫cos x dx = sen x + C', 'cos(x)'], ['Substituição', '∫f(g(x))·g′(x) dx = F(g(x)) + C', '2x*cos(x^2)'],
    ];
    $('rules-i').innerHTML = I_TABLE.map(r => `<div class="rule-card"><b>${r[0]}</b><div class="mathv">${r[1]}</div><button type="button" class="mini" data-e="${esc(r[2])}">Exemplo: ${MathView.html(CDI.parse(r[2]).tree, true)} →</button></div>`).join('');
    $('rules-i').querySelectorAll('button').forEach(b => b.onclick = () => GPL.load('in', b.dataset.e));
    UI.quiz($('q-int'), [
      { q: '∫ 3x² dx é igual a:', o: ['6x + C', 'x³ + C', '3x³ + C', 'x² + C'], c: 1, e: 'Potência: 3·x³/3 = x³, mais a constante C.' },
      { q: 'Por que somamos “+ C” na integral indefinida?', o: ['Por costume', 'Porque a derivada de uma constante é zero', 'Para arredondar', 'Porque C = 1'], c: 1, e: 'Infinitas funções (F + C) têm a mesma derivada f.' },
      { q: 'Se v(t) é a velocidade, ∫ v(t) dt de 0 a 5 representa:', o: ['a aceleração', 'o deslocamento em 5 s', 'a velocidade média', 'o tempo'], c: 1, e: 'A área sob o gráfico da velocidade é o deslocamento.' },
      { q: 'Aumentar o número de retângulos na soma de Riemann…', o: ['piora a aproximação', 'aproxima a soma do valor exato', 'não muda nada', 'sempre dá zero'], c: 1, e: 'Com n → ∞ a soma converge para a integral definida (é um limite!).' },
    ]);
  }

  /* ======================= HTML DA SEÇÃO ======================= */
  const HTML = `
  <div class="mod-head"><span class="mod-badge">AULA 4</span><div>
    <h2>Integrais: somando o que acontece ao longo do tempo</h2>
    <p>Integrar a velocidade dá a distância; integrar o dano por segundo dá o dano total. O app encontra a antiderivada, aplica o Teorema Fundamental do Cálculo e confere com a regra de Simpson.</p>
  </div></div>

  <details class="card learn" open>
    <summary><h3>📘 Aprenda: integral é área (e é soma de retângulos)</h3></summary>
    <p>A integral definida soma infinitos pedacinhos f(x)·Δx. Com poucos retângulos temos uma aproximação; quando o número de retângulos tende ao infinito, a soma vira a <b>integral exata</b>. O <b>Teorema Fundamental do Cálculo</b> dá um atalho: ∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a), onde F′ = f.</p>
    <div class="grid2">
      <div>
        <div class="fields">
          <label class="f wide">Função<select id="rm-f"></select></label>
          <label class="f">Altura do retângulo<select id="rm-m"><option value="esq">Ponta esquerda</option><option value="meio" selected>Ponto médio</option><option value="dir">Ponta direita</option></select></label>
          <label class="f">Retângulos n = <b id="rm-n-out" class="mono"></b><input type="range" id="rm-n" min="1" max="80" step="1" value="4" aria-label="Número de retângulos"></label>
        </div>
        <div class="kv"><div><b>Soma dos retângulos</b><span id="rm-s"></span></div><div><b>Integral exata (TFC)</b><span id="rm-ex"></span></div><div><b>Erro</b><span id="rm-er"></span></div></div>
        <p class="m-msg">Aumente n e veja o erro encolher.</p>
      </div>
      <div><div class="plot"><canvas id="rm-plot"></canvas><div class="tip"></div></div></div>
    </div>
    <h4 class="sec-h">As 6 regras de integração (toque no exemplo para calcular)</h4>
    <div class="rules-grid" id="rules-i"></div>
    <div class="quiz" id="q-int"></div>
  </details>
  <div class="card">
    <h3>Calculadora de integrais <span class="tag">indefinida + definida</span></h3>
    <div class="grid2">
      <div>
        <div class="fields">
          <label class="f wide">Exemplo de jogo<select id="in-preset"></select></label>
          <label class="f wide">f(x) =<input id="in-expr"></label>
          <label class="f">Limite inferior a<input id="in-a" value="0" inputmode="decimal"></label>
          <label class="f">Limite superior b<input id="in-b" value="4" inputmode="decimal"></label>
        </div>
        <div class="row"><button id="in-go">Integrar</button></div>
        <div id="in-err" class="error hidden"></div>
        <div id="in-out" class="hidden">
          <div class="rules" id="in-rules"></div>
          <div class="formula" id="in-res"></div>
          <div id="in-warn" class="warn hidden"></div>
          <div class="verdict" id="in-verdict"></div>
          <div class="kv" id="in-kv"></div>
        </div>
      </div>
      <div><div class="plot"><canvas id="in-plot"></canvas><div class="tip"></div></div></div>
    </div>
    <div class="interp hidden" id="in-interp"></div>
    <details id="in-det"><summary>Passo a passo das regras aplicadas</summary><ol class="steps" id="in-steps"></ol></details>
  </div>
`;

  GPL.register({
    id: 'integrais', ordem: 4, aba: 'Integrais', numero: '04', cor: 'var(--c4)', mod: '4',
    card: { k: 'AULA 4', titulo: 'Integrais', resumo: 'Integrais indefinidas e definidas com verificação numérica.', itens: ['Constante, potência, soma/subtração', 'Exponencial, trigonométrica, substituição', 'Área sob a curva = distância percorrida'] },
    html: HTML,
    init() {
      inPlot = new Plot($('in-plot'));
      fillPresets('in-preset', IN_PRESETS, p => { $('in-expr').value = p.e; $('in-a').value = p.a; $('in-b').value = p.b; calcInteg(); });
      $('in-expr').value = IN_PRESETS[0].e; $('in-a').value = IN_PRESETS[0].a; $('in-b').value = IN_PRESETS[0].b;
      $('in-go').onclick = calcInteg;
      ['in-expr', 'in-a', 'in-b'].forEach(id => $(id).addEventListener('keydown', e => e.key === 'Enter' && calcInteg()));
      $('in-expr').addEventListener('input', () => $('in-preset').value = '-1');
      UI.enhance($('in-expr'));
      aprenda();
    },
    onShow: calcInteg,
    loaders: { in: expr => { $('in-expr').value = expr; $('in-preset').value = '-1'; if (+$('in-a').value === +$('in-b').value) $('in-b').value = 2; calcInteg(); $('in-expr').closest('.card').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); } },
  });
})();
