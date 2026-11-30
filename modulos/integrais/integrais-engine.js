/* =========================================================
   MOTOR — INTEGRAÇÃO (Aula 4)
   Responsável: Josiany Alves
   - Integração simbólica por padrões: constante, potência,
     soma/subtração, exponencial, trigonométrica, substituição
   - Expansão polinomial, regra de Simpson e teste de continuidade
   ========================================================= */
(() => {
  const { N, V, B, Neg, F, isNum, numNode } = CDI._;
  const { hasVar, ev, str, simp, fmtNum } = CDI;

  /* ---------- Polinômios (para expansão) ---------- */
  function toPoly(n) {
    switch (n.type) {
      case 'num': return { 0: n.v };
      case 'var': return { 1: 1 };
      case 'neg': { const p = toPoly(n.a); if (!p) return null; const r = {}; for (const k in p) r[k] = -p[k]; return r; }
      case 'add': case 'sub': {
        const p = toPoly(n.a), q = toPoly(n.b); if (!p || !q) return null;
        const r = { ...p }; const s = n.type === 'add' ? 1 : -1;
        for (const k in q) r[k] = (r[k] || 0) + s * q[k];
        return r;
      }
      case 'mul': {
        const p = toPoly(n.a), q = toPoly(n.b); if (!p || !q) return null;
        const r = {};
        for (const i in p) for (const j in q) { const k = +i + +j; r[k] = (r[k] || 0) + p[i] * q[j]; }
        return r;
      }
      case 'div': {
        if (hasVar(n.b)) return null;
        const p = toPoly(n.a); if (!p) return null; const c = ev(n.b, 0);
        const r = {}; for (const k in p) r[k] = p[k] / c; return r;
      }
      case 'pow': {
        if (hasVar(n.b)) return null;
        const e = ev(n.b, 0);
        if (!Number.isInteger(e) || e < 0 || e > 12) return null;
        const p = toPoly(n.a); if (!p) return null;
        let r = { 0: 1 };
        for (let k = 0; k < e; k++) r = toPoly(B('mul', polyNode(r, 'x'), polyNode(p, 'x')));
        return r;
      }
      case 'fn': return hasVar(n) ? null : { 0: ev(n, 0) };
    }
    return null;
  }
  function polyNode(p, v) {
    const ks = Object.keys(p).map(Number).filter(k => Math.abs(p[k]) > 1e-12).sort((a, b) => b - a);
    if (!ks.length) return N(0);
    let node = null;
    for (const k of ks) {
      const term = k === 0 ? N(p[k]) : B('mul', N(p[k]), k === 1 ? V(v) : B('pow', V(v), N(k)));
      node = node ? B('add', node, term) : term;
    }
    return node;
  }
  function linear(u) {
    const p = toPoly(u); if (!p) return null;
    const deg = Math.max(...Object.keys(p).map(Number).filter(k => Math.abs(p[k]) > 1e-12), 0);
    if (deg !== 1) return null;
    return { a: p[1], b: p[0] || 0 };
  }

  /* ---------- Integração simbólica com registro de regras ---------- */
  // Regras exigidas: constante, potência, soma/subtração, exponencial, trigonométrica, substituição
  function integrate(tree, v = 'x') {
    const rules = new Set(), steps = [];
    const log = (rule, text) => { rules.add(rule); if (steps.length < 40) steps.push({ rule, text }); };
    const X = V(v);
    function divBy(node, a) { return Math.abs(a - 1) < 1e-12 ? node : B('div', node, numNode(a)); }

    // antiderivada de g(u) em relação a u, para padrões básicos
    function basic(n) {
      const pat = outerPattern(n);
      if (!pat) return null;
      const lin = pat.u.type === 'var' ? { a: 1, b: 0 } : linear(pat.u);
      if (!lin) return null;
      if (pat.u.type !== 'var') log('Substituição', `Substituição u = ${str(pat.u)}, du = ${fmtNum(lin.a)}·d${v} ⇒ divide-se por ${fmtNum(lin.a)}`);
      return divBy(pat.G(pat.u), lin.a);
    }
    // identifica g(u) e devolve sua antiderivada G(u)
    function outerPattern(n) {
      if (n.type === 'fn') {
        const u = n.a;
        if (n.f === 'sin') return { u, G: u2 => { log('Trigonométrica', `∫sin(u)du = -cos(u)`); return Neg(F('cos', u2)); } };
        if (n.f === 'cos') return { u, G: u2 => { log('Trigonométrica', `∫cos(u)du = sin(u)`); return F('sin', u2); } };
        if (n.f === 'exp') return { u, G: u2 => { log('Exponencial', `∫e^u du = e^u`); return F('exp', u2); } };
        if (n.f === 'sqrt') return { u, G: u2 => { log('Potência', `∫u^(1/2)du = u^(3/2)/(3/2) = (2/3)·u^(3/2)`); return B('mul', B('div', N(2), N(3)), B('pow', u2, B('div', N(3), N(2)))); } };
        return null;
      }
      if (n.type === 'pow') {
        if (hasVar(n.a) && !hasVar(n.b)) {
          const k = ev(n.b, 0), u = n.a;
          if (Math.abs(k + 1) < 1e-12) return { u, G: u2 => { log('Logarítmica (1/u)', `∫u^(-1)du = ln|u|`); return F('ln', F('abs', u2)); } };
          return { u, G: u2 => { log('Potência', `Regra da potência: ∫u^n du = u^(n+1)/(n+1), n = ${fmtNum(k)}`); return B('div', B('pow', u2, numNode(k + 1)), numNode(k + 1)); } };
        }
        if (!hasVar(n.a) && hasVar(n.b)) {
          const base = n.a, u = n.b;
          if (base.name === 'e') return { u, G: u2 => { log('Exponencial', `∫e^u du = e^u`); return F('exp', u2); } };
          const c = ev(base, 0);
          if (!(c > 0) || c === 1) return null;
          return { u, G: u2 => { log('Exponencial', `∫a^u du = a^u/ln(a), a = ${str(base)}`); return B('div', B('pow', base, u2), F('ln', base)); } };
        }
        return null;
      }
      if (n.type === 'div' && !hasVar(n.a) && hasVar(n.b)) {
        // c/u  →  c·ln|u|
        const c = n.a, u = n.b;
        return { u, G: u2 => { log('Logarítmica (1/u)', `∫1/u du = ln|u|`); return B('mul', c, F('ln', F('abs', u2))); } };
      }
      if (n.type === 'var') return { u: n, G: u2 => { log('Potência', `Regra da potência: ∫${v} d${v} = ${v}²/2`); return B('div', B('pow', u2, N(2)), N(2)); } };
      return null;
    }

    function I(n) {
      if (!hasVar(n)) { log('Constante', `Regra da constante: ∫${str(n)} d${v} = ${str(n)}·${v}`); return isNum(n, 1) ? X : B('mul', n, X); }
      switch (n.type) {
        case 'add': case 'sub': {
          log('Soma/Subtração', `Regra da ${n.type === 'add' ? 'soma' : 'subtração'}: integra-se cada parcela separadamente`);
          const a = I(n.a), b = I(n.b); if (!a || !b) return null;
          return B(n.type, a, b);
        }
        case 'neg': { const a = I(n.a); return a && Neg(a); }
        case 'mul':
          if (!hasVar(n.a)) { log('Múltiplo constante', `Constante sai da integral: ∫${str(n.a)}·f = ${str(n.a)}·∫f`); const r = I(n.b); return r && B('mul', n.a, r); }
          if (!hasVar(n.b)) { log('Múltiplo constante', `Constante sai da integral: ∫f·${str(n.b)} = ${str(n.b)}·∫f`); const r = I(n.a); return r && B('mul', n.b, r); }
          break;
        case 'div':
          if (!hasVar(n.b)) { log('Múltiplo constante', `Divisão por constante: ∫f/${str(n.b)} = (1/${str(n.b)})·∫f`); const r = I(n.a); return r && B('div', r, n.b); }
          break;
      }
      // padrões diretos (com substituição linear)
      const b = basic(n);
      if (b) return b;
      // expansão polinomial: (x+1)(x-2), (2x+1)^3 ...
      const p = toPoly(n);
      if (p) {
        log('Soma/Subtração', `Expansão algébrica: ${str(n)} = ${str(simp(polyNode(p, v)))}; integra-se termo a termo`);
        return I(simp(polyNode(p, v)));
      }
      // substituição geral: k·u'(x)·g(u(x))
      if (n.type === 'mul' || n.type === 'div') {
        const cands = n.type === 'mul' ? [[n.a, n.b], [n.b, n.a]] : [[B('div', N(1), n.b), n.a]];
        for (const [outer, other] of cands) {
          const pat = outerPattern(outer);
          if (!pat || pat.u.type === 'var') continue;
          if (!CDI.derive) continue; // a substituição geral usa o módulo de Derivadas
          const du = simp(CDI.derive(pat.u).result);
          const pts = [0.37, 0.81, 1.23, 1.77, 2.31];
          const ratios = pts.map(x => ev(other, x) / ev(du, x)).filter(isFinite);
          if (ratios.length < 3) continue;
          const k = ratios[0];
          if (ratios.every(r => Math.abs(r - k) < 1e-9 * Math.max(1, Math.abs(k)))) {
            log('Substituição', `Substituição u = ${str(pat.u)}, du = (${str(du)})d${v}; o fator ${str(other)} = ${fmtNum(k)}·du`);
            const G = pat.G(pat.u);
            return Math.abs(k - 1) < 1e-12 ? G : B('mul', numNode(k), G);
          }
        }
      }
      return null;
    }
    const r = I(tree);
    return r ? { result: simp(simp(r)), rules: [...rules], steps } : { result: null, rules: [...rules], steps };
  }

  /* ---------- Integral numérica (Simpson 1/3) ---------- */
  function simpson(f, a, b, n = 2000) {
    if (n % 2) n++;
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }
  function continuousOn(f, a, b, n = 4000) {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    let prev = f(lo);
    if (!isFinite(prev)) return false;
    for (let i = 1; i <= n; i++) {
      const y = f(lo + (hi - lo) * i / n);
      if (!isFinite(y)) return false;
      if (Math.abs(y) > 1e7) return false;
      prev = y;
    }
    return true;
  }

  Object.assign(CDI, { toPoly, integrate, simpson, continuousOn });
})();
