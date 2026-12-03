/* =========================================================
   MÓDULO ACESSIBILIDADE — guia de escrita matemática
   Responsável: Josiany Alves
   - Ajustes de leitura: tamanho da letra, alto contraste,
     reduzir animações, leitura espaçada, voz
   - Guia de sinais (caderno → computador) e ordem das operações
   - Tradutor de expressões com resolução passo a passo
   - Laboratório de potências, armadilhas comuns e desafio
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const br = MathView.br;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const tryParse = s => { try { return CDI.parse(s); } catch (e) { return null; } };


  const { C1, C2 } = GPL.h;

  /* =================== CONFIGURAÇÕES DE ACESSIBILIDADE =================== */
  const PREFS_KEY = 'gpl-a11y';
  let prefs = { font: 1, hc: false, rm: false, sp: false };
  try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') }; } catch (e) { /* sem armazenamento */ }
  function applyPrefs() {
    document.documentElement.style.fontSize = [87.5, 100, 115, 130][prefs.font] + '%';
    document.body.classList.toggle('hc', prefs.hc);
    document.body.classList.toggle('rm', prefs.rm);
    document.body.classList.toggle('sp', prefs.sp);
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* ok */ }
    const fl = $('a11y-font-lbl'); if (fl) fl.textContent = ['Pequena', 'Normal', 'Grande', 'Muito grande'][prefs.font];
    ['hc', 'rm', 'sp'].forEach(k => { const el = $('a11y-' + k); if (el) { el.setAttribute('aria-pressed', prefs[k]); el.classList.toggle('on', prefs[k]); } });
    GPL.redrawAll();
  }


  /* =================== ABA ACESSIBILIDADE =================== */
  const OPS = [
    { nome: 'Adição', sinal: '+', digite: '+', ex: '3 + x', obs: 'Igual ao caderno.' },
    { nome: 'Subtração', sinal: '−', digite: '-', ex: 'x - 4', obs: 'Use o hífen do teclado (-). Também serve para números negativos: -2.' },
    { nome: 'Multiplicação', sinal: '×', digite: '*', ex: '3*x', obs: 'Pode ficar implícita entre número e letra: 3x é o mesmo que 3*x. Não use a letra x como “vezes”!' },
    { nome: 'Divisão / fração', sinal: '÷', digite: '/', ex: '(x+1)/(x-1)', obs: 'Coloque o numerador e o denominador inteiros entre parênteses.' },
    { nome: 'Potência', sinal: 'xⁿ', digite: '^', ex: 'x^3', obs: 'O acento circunflexo ^ (Shift + 6 no teclado ABNT). Expoente com mais de um termo vai entre parênteses: 2^(x+1).' },
    { nome: 'Raiz quadrada', sinal: '√', digite: 'sqrt( )', ex: 'sqrt(x+9)', obs: 'Também vale x^(1/2).' },
    { nome: 'Raiz cúbica', sinal: '∛', digite: '^(1/3)', ex: 'x^(1/3)', obs: 'Raiz de índice n é a potência 1/n.' },
    { nome: 'Parênteses', sinal: '( )', digite: '( )', ex: '2(x+3)', obs: 'Agrupam o que deve ser feito primeiro. Colchetes [ ] também são aceitos.' },
    { nome: 'Módulo', sinal: '|x|', digite: 'abs( )', ex: 'abs(x-5)', obs: 'Distância até zero: nunca é negativa.' },
    { nome: 'Seno, cosseno, tangente', sinal: 'sen', digite: 'sin( ) ou cos( ) ou tan( )', ex: 'sen(2x)', obs: 'Ângulos em radianos. “sen” e “tg” em português também funcionam.' },
    { nome: 'Exponencial', sinal: 'eˣ', digite: 'e^( ) ou exp( )', ex: 'e^(2x)', obs: 'e ≈ 2,71828 é o número de Euler.' },
    { nome: 'Logaritmos', sinal: 'log', digite: 'ln( ) ou log( )', ex: 'ln(x)/ln(2)', obs: 'ln é base e; log é base 10. Para base b: ln(x)/ln(b).' },
    { nome: 'Constantes', sinal: 'π', digite: 'pi ou e', ex: '2pi', obs: 'π ≈ 3,14159.' },
    { nome: 'Números decimais', sinal: '2,5', digite: '2.5 ou 2,5', ex: '2,5x', obs: 'Vírgula e ponto são aceitos como separador decimal.' },
  ];
  const TRAPS = [
    { a: '-x^2', b: '(-x)^2', e: 'A potência é feita antes do sinal de menos. Em −x² só o x é elevado ao quadrado; para elevar o “−x”, use parênteses.' },
    { a: 'x^2+1', b: 'x^(2+1)', e: 'Sem parênteses o expoente é só o primeiro número. x^2+1 = x² + 1, mas x^(2+1) = x³.' },
    { a: '1/2x', b: '1/(2x)', e: 'Multiplicação e divisão são feitas da esquerda para a direita: 1/2x = (1/2)·x. Para dividir por 2x, use parênteses.' },
    { a: 'e^2x', b: 'e^(2x)', e: 'e^2x é e² vezes x. Para o expoente ser 2x inteiro, coloque-o entre parênteses.' },
    { a: 'sin(x)^2', b: 'sin(x^2)', e: 'sen(x)² eleva o resultado do seno; sen(x²) calcula o seno de x².' },
    { a: '2^3^2', b: '(2^3)^2', e: 'Potências em sequência são resolvidas da direita para a esquerda: 2^3^2 = 2^9 = 512, enquanto (2³)² = 64.' },
  ];
  const CHALLENGES = [
    { t: 'x^2 + 3x - 5', h: 'Potência com ^ e a multiplicação 3x pode ficar junta.' },
    { t: '2^5', h: 'Base 2, expoente 5: 2^5.' },
    { t: 'sqrt(x+1)', h: 'Raiz: sqrt( ... ) com tudo que está embaixo da raiz dentro dos parênteses.' },
    { t: '(x+1)/(x-1)', h: 'Fração: (numerador)/(denominador).' },
    { t: '-x^2 + 4', h: 'O menos fica fora: -x^2 + 4.' },
    { t: 'e^(2x)', h: 'Expoente com mais de um símbolo vai entre parênteses.' },
    { t: 'sin(3x)', h: 'Use sin( ) ou sen( ).' },
    { t: 'abs(x-4)', h: 'Módulo: abs( ).' },
    { t: '1/x^2', h: 'Pode ser 1/x^2 ou x^(-2).' },
    { t: '2^(x+1)', h: 'Expoente x+1 entre parênteses.' },
    { t: 'x^(1/3)', h: 'Raiz cúbica = potência 1/3, entre parênteses.' },
    { t: '3(x-2)^2', h: 'Parênteses para o (x−2) e ^2 depois deles.' },
  ];

  function buildAccessibility() {
    // guia de sinais
    $('ops-grid').innerHTML = OPS.map((o, i) => {
      const P = tryParse(o.ex);
      return `<div class="op-card"><div class="op-sign" aria-hidden="true">${esc(o.sinal)}</div>
        <div class="op-body"><h4>${esc(o.nome)}</h4>
        <div class="op-type">Digite: ${o.digite.split(' ou ').map(d => `<kbd>${esc(d)}</kbd>`).join(' ou ')}</div>
        <div class="op-ex"><code>${esc(o.ex)}</code> → ${P ? MathView.box(P.tree) : ''}</div>
        <p>${esc(o.obs)}</p>
        <button type="button" class="mini try" data-ex="${esc(o.ex)}">Experimentar ↓</button></div></div>`;
    }).join('');
    $('ops-grid').querySelectorAll('.try').forEach(b => b.onclick = () => { $('tr-in').value = b.dataset.ex; $('tr-in').dispatchEvent(new Event('input')); $('tradutor').scrollIntoView({ behavior: prefs.rm ? 'auto' : 'smooth' }); });

    // tradutor
    UI.enhance($('tr-in'), { open: true });
    const runTr = () => {
      const out = $('tr-out');
      try {
        const P = CDI.parse($('tr-in').value);
        const xv = Number(String($('tr-x').value).replace(',', '.'));
        if (!isFinite(xv)) throw new CDI.MathError('O valor de x precisa ser um número.');
        const S = MathView.steps(P.tree, xv);
        out.innerHTML = `<h4>Ordem das operações com ${P.v} = ${br(xv)}</h4>` + (S.steps.length ? `<ol class="steps">${S.steps.map(s => `<li><em>${s.op}</em> — <span class="mathv">${s.html}</span> = <b>${isFinite(s.v) ? br(s.v) : 'indefinido'}</b></li>`).join('')}</ol>` : '<p class="muted">Não há operações: é só um número ou a variável.</p>') +
          `<div class="verdict" style="font-size:1.4rem">Resultado: ${isFinite(S.value) ? br(S.value) : 'indefinido'}${isFinite(S.value) ? '' : '<small>Algum passo saiu do domínio (divisão por zero, raiz de negativo ou log de número ≤ 0).</small>'}</div>`;
        miniPlot(CDI.compile(P.tree), P.v, xv);
      } catch (e) { out.innerHTML = `<div class="error">${esc(e.message)}</div>`; }
    };
    $('tr-in').addEventListener('input', runTr); $('tr-x').addEventListener('input', runTr);
    runTr();

    // laboratório de potências
    const EXPS = [['−2', -2], ['−1', -1], ['0', 0], ['1/3', 1 / 3], ['1/2', 0.5], ['1', 1], ['2', 2], ['3', 3], ['4', 4]];
    let exp = 2;
    $('pw-exps').innerHTML = EXPS.map(([l, v]) => `<button type="button" class="chip${v === exp ? ' on' : ''}" data-v="${v}" aria-label="expoente ${l}">${l}</button>`).join('');
    const runPw = () => {
      const b = Number($('pw-b').value);
      $('pw-b-out').textContent = br(b);
      const eLbl = EXPS.find(e => e[1] === exp)[0].replace('−', '-');
      const typed = exp >= 0 && Number.isInteger(exp) ? `${b < 0 ? `(${br(b)})` : br(b)}^${eLbl}` : `${b < 0 ? `(${br(b)})` : br(b)}^(${eLbl})`;
      const P = tryParse(typed.replace(/,/g, '.'));
      const v = P ? CDI.ev(P.tree, 0) : NaN;
      let mean;
      const B = b < 0 ? `(${br(b)})` : br(b);
      if (exp === 0) mean = b === 0 ? '0⁰ é uma indeterminação; por convenção em programação vale 1.' : `Todo número diferente de zero elevado a 0 vale 1.`;
      else if (Number.isInteger(exp) && exp > 0) mean = `${Array(exp).fill(B).join(' · ')} = ${br(v)}  (${exp} fator${exp > 1 ? 'es' : ''} iguais a ${br(b)})`;
      else if (Number.isInteger(exp)) mean = b === 0 ? 'Divisão por zero: 0 elevado a expoente negativo não existe.' : `Expoente negativo inverte: ${B}^${exp} = 1 / ${B}^${-exp} = ${br(v)}`;
      else if (exp === 0.5) mean = b < 0 ? 'Não existe raiz quadrada real de número negativo.' : `Expoente 1/2 é raiz quadrada: √${br(b)} = ${br(v)}`;
      else mean = `Expoente 1/3 é raiz cúbica: ∛${B} = ${br(v)} (existe também para negativos).`;
      $('pw-typed').textContent = typed.replace(/,/g, '.');
      $('pw-math').innerHTML = P ? MathView.box(P.tree) : '';
      $('pw-mean').textContent = mean;
      $('pw-val').textContent = isFinite(v) ? br(v) : 'não existe';
      $('pw-read').textContent = P ? '“' + MathView.speak(P.tree) + '”' : '';
      powerPlot(exp, b);
    };
    $('pw-b').oninput = runPw;
    $('pw-exps').querySelectorAll('.chip').forEach(c => c.onclick = () => { exp = +c.dataset.v; $('pw-exps').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); runPw(); });
    runPw();

    // armadilhas
    const runTraps = () => {
      const x = Number($('tp-x').value); $('tp-x-out').textContent = br(x);
      $('traps').innerHTML = TRAPS.map(T => {
        const A = CDI.parse(T.a), Bp = CDI.parse(T.b), va = CDI.ev(A.tree, x), vb = CDI.ev(Bp.tree, x);
        const same = Math.abs(va - vb) < 1e-9;
        return `<div class="trap"><div class="trap-pair">
          <div><code>${esc(T.a)}</code><div class="mathv big">${MathView.html(A.tree)}</div><b>= ${isFinite(va) ? br(va) : 'indef.'}</b></div>
          <div class="trap-vs ${same ? 'eq' : 'ne'}">${same ? '=' : '≠'}</div>
          <div><code>${esc(T.b)}</code><div class="mathv big">${MathView.html(Bp.tree)}</div><b>= ${isFinite(vb) ? br(vb) : 'indef.'}</b></div>
        </div><p>${esc(T.e)}</p></div>`;
      }).join('');
    };
    $('tp-x').oninput = runTraps; runTraps();

    // desafio
    let ci = 0, score = 0, tried = false;
    UI.enhance($('ch-in'));
    const showCh = () => {
      const C = CHALLENGES[ci];
      $('ch-target').innerHTML = MathView.box(CDI.parse(C.t).tree);
      $('ch-n').textContent = `${ci + 1}/${CHALLENGES.length}`;
      $('ch-bar').style.width = (100 * ci / CHALLENGES.length) + '%';
      $('ch-in').value = ''; $('ch-in').dispatchEvent(new Event('input'));
      $('ch-fb').innerHTML = ''; tried = false;
      $('ch-score').textContent = `⭐ ${score}`;
    };
    const check = () => {
      const C = CHALLENGES[ci];
      const U = tryParse($('ch-in').value);
      if (!U) { $('ch-fb').innerHTML = '<div class="error">A expressão tem um erro de digitação — veja a dica embaixo do campo.</div>'; return; }
      const T = CDI.parse(C.t);
      const pts = [-2.3, -1.1, -0.4, 0.6, 1.3, 2.2, 3.7];
      let cmp = 0, ok = true;
      for (const x of pts) {
        const a = CDI.ev(T.tree, x), b = CDI.ev(U.tree, x);
        if (!isFinite(a) && !isFinite(b)) continue;
        if (!isFinite(a) || !isFinite(b) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(a))) { ok = false; break; }
        cmp++;
      }
      ok = ok && cmp >= 3;
      if (ok) {
        if (!tried) score++;
        $('ch-fb').innerHTML = `<div class="okbox">✅ <b>Perfeito!</b> Você digitou <code>${esc($('ch-in').value)}</code>, que é exatamente ${MathView.box(T.tree)}.</div>`;
        $('ch-score').textContent = `⭐ ${score}`;
        if (!prefs.rm) $('ch-target').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 350 });
      } else {
        tried = true;
        $('ch-fb').innerHTML = `<div class="error">❌ Quase! O programa entendeu ${MathView.box(U.tree)}, que é diferente do alvo.<br>💡 ${esc(C.h)}</div>`;
      }
    };
    $('ch-check').onclick = check;
    $('ch-in').addEventListener('keydown', e => e.key === 'Enter' && check());
    $('ch-hint').onclick = () => { tried = true; $('ch-fb').innerHTML = `<div class="warn">💡 ${esc(CHALLENGES[ci].h)}</div>`; };
    $('ch-show').onclick = () => { tried = true; $('ch-fb').innerHTML = `<div class="warn">Uma resposta possível: <code>${esc(CHALLENGES[ci].t)}</code></div>`; };
    $('ch-next').onclick = () => {
      ci++;
      if (ci >= CHALLENGES.length) { $('ch-bar').style.width = '100%'; $('ch-fb').innerHTML = `<div class="okbox">🏁 Fim do desafio! Você fez <b>${score}</b> de ${CHALLENGES.length} pontos de primeira. <button type="button" class="mini" id="ch-restart">Jogar de novo</button></div>`; $('ch-restart').onclick = () => { ci = 0; score = 0; showCh(); }; ci = CHALLENGES.length - 1; return; }
      showCh();
    };
    showCh();

    // configurações
    $('a11y-font-dn').onclick = () => { prefs.font = Math.max(0, prefs.font - 1); applyPrefs(); };
    $('a11y-font-up').onclick = () => { prefs.font = Math.min(3, prefs.font + 1); applyPrefs(); };
    ['hc', 'rm', 'sp'].forEach(k => $('a11y-' + k).onclick = () => { prefs[k] = !prefs[k]; applyPrefs(); });
    $('a11y-voice').textContent = MathView.canSpeak ? 'Disponível: use os botões 🔊 Ouvir.' : 'Seu navegador não oferece leitura em voz alta; a leitura por extenso continua aparecendo em texto.';
    $('a11y-test').onclick = () => MathView.say('Bem-vindo ao Game Physics Lab. Xis ao quadrado mais três vezes xis.');
    if (!MathView.canSpeak) $('a11y-test').disabled = true;
  }


  /* ---------- gráficos do tradutor e do laboratório de potências ---------- */
  let trPlot, pwPlot;
  function miniPlot(f, v, x0) {
    trPlot = trPlot || new Plot($('tr-plot'));
    const y0 = f(x0);
    trPlot.draw({ xmin: x0 - 5, xmax: x0 + 5, xname: v, xlabel: v, series: [{ f, color: C1(), label: `f(${v})` }], points: isFinite(y0) ? [{ x: x0, y: y0, color: C2(), label: `(${br(x0)}; ${br(y0)})` }] : [] });
  }
  function powerPlot(e, b) {
    pwPlot = pwPlot || new Plot($('pw-plot'));
    const f = x => CDI.ev({ type: 'pow', a: { type: 'var', n: 'x' }, b: { type: 'num', v: e } }, x);
    const yb = f(b);
    pwPlot.draw({ xmin: -4, xmax: 4, ymin: -6, ymax: 10, xname: 'x', xlabel: 'x', series: [{ f, color: C1(), label: 'y = x^' + br(e) }], points: isFinite(yb) ? [{ x: b, y: yb, color: C2(), label: `base ${br(b)}` }] : [] });
  }

  const HTML = `
  <div class="mod-head"><span class="mod-badge">♿ GUIA</span><div>
    <h2>Acessibilidade e guia de escrita matemática</h2>
    <p>No caderno escrevemos x², √x e frações empilhadas; no computador usamos sinais do teclado. Aqui você aprende a “traduzir” uma coisa na outra — e ajusta o site para ficar confortável para você.</p>
  </div></div>

  <div class="card" id="a11y-settings">
    <h3>⚙ Ajustes de leitura</h3>
    <p class="sub">As escolhas ficam salvas neste navegador.</p>
    <div class="settings">
      <div class="set"><b>Tamanho da letra</b><div class="row" style="margin:6px 0 0"><button type="button" class="ghost" id="a11y-font-dn" aria-label="Diminuir letra">A−</button><span id="a11y-font-lbl" class="mono" aria-live="polite">Normal</span><button type="button" class="ghost" id="a11y-font-up" aria-label="Aumentar letra">A+</button></div></div>
      <div class="set"><b>Alto contraste</b><button type="button" class="toggle" id="a11y-hc" aria-pressed="false"><span></span>Cores mais fortes</button></div>
      <div class="set"><b>Reduzir animações</b><button type="button" class="toggle" id="a11y-rm" aria-pressed="false"><span></span>Sem movimento</button></div>
      <div class="set"><b>Leitura espaçada</b><button type="button" class="toggle" id="a11y-sp" aria-pressed="false"><span></span>Mais espaço entre letras e linhas</button></div>
      <div class="set"><b>Leitura em voz alta</b><span class="muted" id="a11y-voice" style="font-size:.85rem"></span><button type="button" class="ghost" id="a11y-test" style="margin-top:6px">🔊 Testar voz</button></div>
    </div>
    <p class="muted" style="margin:12px 0 0;font-size:.85rem">Todo o site pode ser usado só com o teclado (Tab para avançar, Enter para ativar). Os gráficos têm descrição para leitores de tela e cada expressão é lida por extenso.</p>
  </div>

  <div class="card">
    <h3>📖 Guia de sinais: caderno → computador</h3>
    <p class="sub">Toque em “Experimentar” para enviar o exemplo ao tradutor logo abaixo.</p>
    <div class="ops-grid" id="ops-grid"></div>
  </div>

  <div class="card">
    <h3>🧮 Ordem das operações</h3>
    <p class="sub">O computador segue sempre a mesma ordem — igual à que aprendemos na escola:</p>
    <div class="order">
      <div><span>1</span><b>( )</b>Parênteses e funções</div>
      <div><span>2</span><b>^ √</b>Potências e raízes</div>
      <div><span>3</span><b>× ÷</b>Multiplicação e divisão<small>da esquerda para a direita</small></div>
      <div><span>4</span><b>+ −</b>Adição e subtração<small>da esquerda para a direita</small></div>
    </div>
  </div>

  <div class="card" id="tradutor">
    <h3>🔎 Tradutor de expressões <span class="tag">interativo</span></h3>
    <p class="sub">Digite (ou use o teclado matemático). O programa mostra como entendeu, lê por extenso e resolve passo a passo, na ordem correta.</p>
    <div class="grid2">
      <div>
        <div class="fields">
          <label class="f wide">Expressão<input id="tr-in" value="2 + 3x^2" aria-describedby="tr-out"></label>
          <label class="f">Valor de x (ou t)<input id="tr-x" value="2" inputmode="decimal"></label>
        </div>
      </div>
      <div>
        <div id="tr-out" aria-live="polite"></div>
        <div class="plot"><canvas id="tr-plot"></canvas><div class="tip"></div></div>
      </div>
    </div>
  </div>

  <div class="card">
    <h3>⚡ Laboratório de potências</h3>
    <p class="sub">Escolha a base e o expoente e veja o que a potência significa: repetição, inverso ou raiz.</p>
    <div class="grid2">
      <div>
        <label class="f">Base: <b id="pw-b-out" class="mono"></b><input type="range" id="pw-b" min="-4" max="4" step="0.5" value="2" aria-label="Base da potência"></label>
        <div style="margin-top:12px;font-size:.8rem;color:var(--muted)">Expoente:</div>
        <div class="chips" id="pw-exps" style="margin:6px 0 10px"></div>
        <div class="kv">
          <div><b>Você digita</b><span id="pw-typed"></span></div>
          <div><b>No caderno</b><span id="pw-math"></span></div>
          <div><b>Valor</b><span id="pw-val"></span></div>
        </div>
        <div class="interp"><b>Significa:</b> <span id="pw-mean"></span><div class="muted" id="pw-read" style="margin-top:4px"></div></div>
      </div>
      <div><div class="plot"><canvas id="pw-plot"></canvas><div class="tip"></div></div></div>
    </div>
  </div>

  <div class="card">
    <h3>🪤 Armadilhas comuns</h3>
    <p class="sub">Expressões parecidas que dão resultados diferentes. Mova o valor de x e compare.</p>
    <label class="f" style="max-width:360px">x = <b id="tp-x-out" class="mono"></b><input type="range" id="tp-x" min="-3" max="3" step="0.5" value="2" aria-label="Valor de x nas armadilhas"></label>
    <div class="traps" id="traps"></div>
  </div>

  <div class="card" id="desafio">
    <h3>🎮 Desafio: digite como o computador entende</h3>
    <p class="sub">Escreva a expressão mostrada. Vale qualquer forma equivalente (por exemplo, x^(1/2) ou sqrt(x)). Acertar de primeira vale ⭐.</p>
    <div class="ch-top"><span id="ch-n" class="mono"></span><div class="bar"><div id="ch-bar"></div></div><span id="ch-score" class="mono"></span></div>
    <div class="ch-target" id="ch-target" aria-live="polite"></div>
    <label class="f">Sua resposta<input id="ch-in" placeholder="digite aqui…"></label>
    <div class="row"><button type="button" id="ch-check">Verificar</button><button type="button" class="ghost" id="ch-hint">💡 Dica</button><button type="button" class="ghost" id="ch-show">Ver resposta</button><button type="button" class="ghost" id="ch-next">Próximo →</button></div>
    <div id="ch-fb" aria-live="polite"></div>
  </div>
`;

  GPL.register({
    id: 'acessibilidade', ordem: 0, aba: 'Acessibilidade', numero: '♿', cor: '#7cc4ff', mod: 'a',
    card: { k: '♿ COMECE POR AQUI', titulo: 'Acessibilidade', resumo: 'Não sabe como digitar x², √ ou uma fração? Guia de sinais, teclado matemático, tradutor com leitura em voz alta, laboratório de potências e desafio de digitação. Também dá para aumentar a letra, usar alto contraste e reduzir animações.' },
    html: HTML,
    init() { applyPrefs(); buildAccessibility(); },
  });
})();
