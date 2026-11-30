# 🎮 Game Physics Lab — Simulador de Física para Jogos

**Projeto Final de Cálculo Diferencial e Integral (AP2)** · Engenharia de Software · UNICATÓLICA RN · 2026.2

Aplicação **web** que usa Funções, Limites, Derivadas e Integrais para simular mecânicas de videogame: trajetória de projéteis, escala de vida dos inimigos, nível por experiência, itens flutuantes, velocidade terminal em queda livre, velocidade/aceleração e distância percorrida.

---

## 1. Problema e objetivos

**Problema:** o designer de um jogo precisa prever onde um projétil cai, qual a velocidade máxima de queda de um personagem, como o HP dos inimigos escala por nível e quanta distância/dano é acumulada ao longo do tempo. Além disso, precisa ter certeza de que as contas estão corretas.

**Objetivos:**
- Modelar mecânicas de jogo com **8 tipos de funções**, identificando domínio, imagem, entradas e saídas.
- Calcular **limites** (laterais, infinitos, no infinito) e identificar quando o limite **não existe**.
- **Derivar simbolicamente** expressões aplicando 6 regras de derivação e mostrar o passo a passo.
- **Integrar simbolicamente** (indefinida) e calcular integrais **definidas** pelo Teorema Fundamental do Cálculo, conferindo com a regra de Simpson.
- Validar tudo com **testes automatizados** e tratar entradas inválidas.

## 2. Integrantes e divisão do trabalho

| Integrante | Nome | Matrícula | Responsável por |
|-----------|------|-----------|-----------------|
| 1 | José Humberto Da Silva Filho | 2026203509 | Base do site (leitura de expressões, gráficos, navegação, propriedades, testes) + **Funções (Aula 1)** |
| 2 | Maria Clara dos Santos Freitas | 2026203516 | **Limites (Aula 2)** |
| 3 | Herik Ricardo de Oliveira Filho | 2026203558 | **Derivadas (Aula 3)** |
| 4 | Josiany Alves de Paiva | 2026203550 | **Integrais (Aula 4)** + aba **Acessibilidade** + versão em arquivo único |

## 3. Tecnologia

- HTML5, CSS3 e **JavaScript puro** (sem bibliotecas externas).
- Gráficos desenhados com **Canvas 2D**.
- Motor matemático próprio: parser de expressões, simplificador, derivação e integração simbólicas.
- Testes executáveis no navegador (aba **Testes**) e no terminal com **Node.js**.

## 4. Instalação e execução

Não há dependências para instalar.

```bash
git clone <URL-do-repositório>
cd <pasta-do-repositório>
```

- **Abrir o app:** dê dois cliques em `index.html` (abre no navegador).
- **Versão em arquivo único:** `dist/index.html` (CSS e JS embutidos) — gerada com `python3 build.py`.
- **Rodar os testes no terminal** (requer Node.js 18+):

```bash
node tests/run-node.js
```

Saída esperada: `74/74 testes passaram.`

## 5. Arquitetura

O projeto é dividido em uma **base** e **módulos independentes**. Cada módulo se registra sozinho com `GPL.register(...)`; o núcleo cria a aba, a seção, o cartão da página inicial e a área de Propriedades. Se um módulo ainda não estiver no projeto, o site continua funcionando sem ele.

```
index.html                       # Página: cabeçalho, Início, Testes e a lista de arquivos
build.py                         # Gera dist/index.html (arquivo único)
base/                            # ── José Humberto
  base.css                       #   estilos gerais
  engine.js                      #   motor: tokenização, parser, avaliação, simplificação
  mathview.js                    #   escrita matemática (x², frações), leitura por extenso, voz
  plot.js                        #   gráficos em Canvas
  ui.js                          #   teclado matemático, pré-visualização, quiz, regras
  app.js                         #   registro de módulos, abas, navegação, aba Testes
  props.js                       #   renderizador da área Propriedades + verificações
modulos/
  funcoes/                       # ── José Humberto (Aula 1)
    funcoes.js  funcoes-props.js  funcoes.css
  limites/                       # ── Maria Clara (Aula 2)
    limites-engine.js  limites.js  limites-props.js  limites.css
  derivadas/                     # ── Herik (Aula 3)
    derivadas-engine.js  derivadas.js  derivadas-props.js
  integrais/                     # ── Josiany (Aula 4)
    integrais-engine.js  integrais.js  integrais-props.js
  acessibilidade/                # ── Josiany
    acessibilidade.js  acessibilidade.css
tests/
  runner.js  run-node.js  test-base.js     # José Humberto
  test-limites.js                          # Maria Clara
  test-derivadas.js                        # Herik
  test-integrais.js                        # Josiany
dist/index.html                  # versão em arquivo único (Josiany)
```

**Fluxo entrada → processamento → saída:**

1. **Entrada:** o usuário digita uma expressão (`3x^2 + 2sin(x)`) ou parâmetros físicos (massa, ângulo, velocidade…).
2. **Processamento:**
   - `base/engine.js` — `normalize` / `tokenize` / `parse` transformam o texto em uma **árvore sintática**; `ev` avalia; `simp` simplifica.
   - `modulos/limites/limites-engine.js` — limites laterais (h = 10⁻¹ … 10⁻⁸) e no infinito (x = 10 … 10⁸), com classificação.
   - `modulos/derivadas/derivadas-engine.js` — derivação simbólica recursiva, registrando a regra usada em cada nó.
   - `modulos/integrais/integrais-engine.js` — integração por padrões, expansão polinomial e regra de Simpson.
3. **Saída:** cada módulo mostra resultado, regras usadas, passo a passo, tabela, gráfico interativo e **interpretação no contexto do jogo**.

**Dependências entre módulos:** todos dependem da base. A substituição geral nas Integrais (ex.: ∫2x·cos(x²)dx) usa o módulo de Derivadas.

## 6. Proposta educacional e acessibilidade

O app foi pensado para **ensinar**, não só calcular:

- **Aba Acessibilidade (guia de escrita matemática):**
  - *Guia de sinais*: para cada operação (adição, subtração, multiplicação, divisão, potência, raízes, parênteses, módulo, trigonométricas, exponencial, logaritmos, constantes, decimais) mostra o sinal do caderno, o que digitar, um exemplo e um botão “Experimentar”.
  - *Ordem das operações*: parênteses → potências/raízes → multiplicação/divisão → adição/subtração.
  - *Tradutor de expressões*: mostra como o programa entendeu (em notação matemática), lê a expressão por extenso (com voz, quando o navegador permite) e resolve **passo a passo na ordem das operações**.
  - *Laboratório de potências*: base e expoente ajustáveis; explica expoente inteiro (repetição), zero, negativo (inverso) e fracionário (raízes), com gráfico de y = xⁿ.
  - *Armadilhas comuns*: −x² × (−x)², x^2+1 × x^(2+1), 1/2x × 1/(2x), e^2x × e^(2x), sen(x)² × sen(x²), 2^3^2 × (2³)².
  - *Desafio de digitação*: 12 expressões para digitar, com correção automática por equivalência numérica, dicas e pontuação.
  - *Ajustes*: tamanho da letra, alto contraste, reduzir animações, leitura espaçada e teste de voz (salvos no navegador).
- **Teclado matemático virtual** e **pré-visualização ao digitar** em todos os campos de expressão: o aluno vê “Entendi: …” e a leitura por extenso antes de calcular; erros vêm com dica de correção. O app também aceita a escrita “de caderno” (x², ÷, ×, sen, tg, vírgula decimal) e avisa o que foi convertido.
- **Cartões “Aprenda” em cada módulo**, com teoria curta, demonstração interativa e quiz com explicação:
  - Funções: *máquina de função* (entrada → regra → saída) mostrando quando a entrada está fora do domínio.
  - Limites: aproximação pela esquerda e pela direita com h cada vez menor.
  - Derivadas: reta **secante virando tangente** quando h → 0; tabela das 6 regras com exemplos clicáveis.
  - Integrais: **somas de Riemann** com n retângulos convergindo para o valor exato; tabela das 6 regras.
- **Área PROPRIEDADES no final de cada módulo** (discreta, recolhida por padrão; 92 propriedades no total), com filtro por categoria, busca e um controle para testar com outro valor. Cada propriedade mostra a fórmula, quando usar (com exemplo do jogo) e uma **verificação numérica feita pelo app**:
  - Funções (30): potências, exponenciais e logaritmos, módulo, trigonometria, afim e quadrática (Δ, Bhaskara, vértice, forma fatorada). Os dois lados da igualdade são calculados no x escolhido.
  - Limites (19): propriedades operatórias (soma, produto, quociente, potência, substituição direta), existência via limites laterais, limites fundamentais (sen x/x, (1+1/x)ˣ, (eˣ−1)/x), limites no infinito e técnicas para indeterminações (fatorar, racionalizar, confronto). O limite é calculado numericamente e comparado com o valor dado pela propriedade.
  - Derivadas (22): tabela de derivadas imediatas, linearidade, produto, quociente, cadeia e interpretação (crescimento, ponto crítico, concavidade, reta tangente, movimento). A derivada simbólica do app é comparada com a fórmula da tabela.
  - Integrais (21): integrais imediatas (conferidas derivando a primitiva), propriedades da integral definida (linearidade, intervalo nulo, inversão, aditividade, comparação, funções par/ímpar, valor médio) e TFC/substituição, conferidas com Simpson.
- Navegação por teclado, link “pular para o conteúdo”, foco visível, descrições (`aria-label`) nos gráficos e regiões `aria-live` para leitores de tela.

## 7. Os quatro módulos e justificativas matemáticas

### Aula 1 — Funções (8 tipos)

| Tipo | Mecânica no jogo | Lei | Domínio no jogo | Imagem no jogo |
|------|------------------|-----|-----------------|----------------|
| Constante | Gravidade do mundo | g(t) = 9,8 | t ∈ [0; T] | {9,8} |
| Linear | Moedas por inimigo | M(n) = k·n | n ∈ {0,…,N} | {0, k, …, kN} |
| Afim | Posição andando | x(t) = x₀ + v·t | t ∈ [0; T] | [x₀; x₀+vT] |
| Quadrática | Trajetória do projétil | y(x) = ax² + bx + c | x ∈ [0; alcance] | [0; h_máx] |
| Exponencial | HP por nível | HP(n) = HP₀·(1+r)ⁿ | n ∈ {0,…,N} | [HP₀; HP₀(1+r)ᴺ] |
| Logarítmica | Nível por XP | L = 1 + log_b(xp/xp₀) | xp > 0 | [1; …] |
| Modular | Distância ao checkpoint | d(x) = \|x − c\| | x ∈ [0; L] | [0; máx(c, L−c)] |
| Trigonométrica | Moeda flutuante | y = y₀ + A·sen(2πft) | t ∈ [0; T] | [y₀−A; y₀+A] |

Para a trajetória: eliminando t de x = v₀cosθ·t e y = h₀ + v₀senθ·t − gt²/2, obtém-se y(x) = h₀ + tanθ·x − g·x²/(2v₀²cos²θ). O vértice é a altura máxima e a raiz positiva é o alcance.

**Exemplo verificável:** v₀ = 20 m/s, θ = 45°, g = 9,8 → alcance = 40,8163 m, altura máx. = 10,2041 m.

### Aula 2 — Limites

**Velocidade terminal (limite no infinito):** com arrasto linear, m·dv/dt = mg − kv ⇒ v(t) = (mg/k)(1 − e^(−kt/m)).
Como e^(−kt/m) → 0 quando t → ∞:  **lim v(t) = mg/k**.
Exemplo: m = 80 kg, k = 12 kg/s, g = 9,8 → **65,333 m/s**. Sem ar, lim g·t = ∞.
Também há o modelo quadrático: v(t) = v_T·tanh(gt/v_T), v_T = √(mg/c).

**Calculadora de limites** com casos de existência e inexistência:

| Limite | Resultado | Classificação |
|--------|-----------|---------------|
| (x²−4)/(x−2), x→2 | 4 | descontinuidade removível |
| \|x\|/x, x→0 | não existe (−1 ≠ 1) | salto |
| 1/x², x→0 | +∞ | assíntota vertical |
| 1/x, x→0 | não existe (−∞ e +∞) | infinita |
| sin(x)/x, x→0 | 1 | removível |
| sin(1/x), x→0 | não existe | oscila |
| (3x²+1)/(x²+2), x→∞ | 3 | assíntota horizontal |

### Aula 3 — Derivadas (6 regras obrigatórias + extras)

Regras implementadas: **constante, potência, soma/subtração, produto, quociente e cadeia** (+ múltiplo constante, exponencial, logarítmica, trigonométrica). Cada resultado é conferido com a **diferença central** (f(x+h) − f(x−h))/2h.

| f(x) | f'(x) | Regras |
|------|-------|--------|
| 3x² − 2x + 7 | 6x − 2 | constante, potência, soma |
| x²·sin(x) | 2x·sin(x) + x²·cos(x) | produto |
| (x²+1)/(x−1) | (2x(x−1) − (x²+1))/(x−1)² | quociente |
| sin(3x²) | 6x·cos(3x²) | cadeia |
| ln(x²+1) | 2x/(x²+1) | cadeia + log |

**Aplicação:** y(t) = h₀ + v₀senθ·t − (g/2)t² ⇒ y'(t) = v₀senθ − g·t (velocidade) ⇒ y''(t) = −g. O pico ocorre quando y'(t) = 0.

### Aula 4 — Integrais (6 regras obrigatórias + extras)

Regras implementadas: **constante, potência, soma/subtração, exponencial, trigonométrica e substituição** (+ múltiplo constante, ∫1/u = ln|u|, expansão polinomial). A antiderivada é conferida derivando numericamente F e comparando com f; a integral definida é conferida com **Simpson**.

| f(x) | ∫f(x)dx | Regras |
|------|---------|--------|
| 3x² + 2x − 5 | x³ + x² − 5x + C | soma, potência, constante |
| e^(2x) | e^(2x)/2 + C | exponencial, substituição |
| sin(3x) | −cos(3x)/3 + C | trigonométrica, substituição |
| 2x·cos(x²) | sin(x²) + C | substituição (u = x²) |
| (2x+1)³ | (2x+1)⁴/8 + C | substituição linear |

**Aplicações:** distância = ∫v(t)dt (ex.: ∫₀⁴(2 + 3t)dt = 32 m); dano total de veneno ∫₀⁶ 20e^(−0,5t)dt; deslocamento × distância total (∫v vs ∫|v|). O app detecta funções descontínuas no intervalo (ex.: ∫₋₁¹ 1/x) e avisa que é integral imprópria.

## 8. Testes e tratamento de entradas inválidas

São **74 testes** em `tests/` (aba *Testes* no app ou `node tests/run-node.js`):
- Funções: alcance, altura máxima, valores de exponencial, logaritmo, modular e seno; logaritmo fora do domínio.
- Limites: 9 casos (existe, infinito, laterais diferentes, oscilação, continuidade, velocidade terminal).
- Derivadas: 12 expressões, comparando com diferença central em 4 pontos e checando as regras usadas.
- Integrais: 15 antiderivadas (F' = f) + 4 integrais definidas com valor exato + detecção de descontinuidade.
- Validação: 9 entradas inválidas rejeitadas com mensagem clara (`2x+`, `y+1`, `sin x`, `(x+1`, `x + t`, `3..2`…), 11 entradas válidas aceitas (incluindo `x²`, `6÷2`, `sen(x)`, `2,5x`) e 5 testes de precedência (−x² , 2^3^2, 1/2x…).

Parâmetros físicos também são validados (massa > 0, 0° < θ < 90°, base do log > 0 e ≠ 1, etc.).

## 9. Exemplos e capturas

Capturas de cada aba do app (salvas em `docs/`):

**Início**
![Início](docs/01-inicio.jpg)

**Funções**
![Funções](docs/02-funcoes.jpg)

**Limites**
![Limites](docs/03-limites.jpg)

**Derivadas**
![Derivadas](docs/04-derivadas.jpg)

**Integrais**
![Integrais](docs/05-integrais.jpg)

**Acessibilidade**
![Acessibilidade](docs/06-acessibilidade.jpg)

**Testes**
![Testes](docs/07-testes.jpg)
