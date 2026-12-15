/* ==========================================================================
   微分方程式アトラス (Differential Equations Atlas) — Curated Learning Dataset
   12 Chapters · 11 Method Maps · 15 Laplace Formulas · 6 Pitfalls · 20 Quiz · 48 Glossary
   ========================================================================== */

(function (global) {
  "use strict";

  const CHAPTERS = [
    {
      id: "ch1",
      num: "01",
      stage: 1,
      stageName: "Stage I · 1階ODEと幾何学的直感",
      title: "微分方程式とは何か・方向場と解の一意性",
      en: "What Is a Differential Equation? Slope Fields & Uniqueness",
      summary: "変化率の法則から関数そのものを復元する発想、方向場による幾何学的読解、初期値問題と一意性定理。",
      intuition:
        "代数方程式 $x^2 - 5x + 6 = 0$ の答えは「数」だが、微分方程式の答えは「関数 $y(x)$（曲線そのもの）」。自然界の法則（ニュートンの運動方程式、熱の拡散、感染症の拡大、回路の電流）は、現在の状態に対する次の瞬間の変化（導関数）として記述される。$y' = f(x, y)$ は、平面上の各点 $(x, y)$ に「ここを通る解曲線は傾き $f(x, y)$ で進め」という小さな矢印（方向場）を敷き詰めた地図",
      formulas: [
        {
          label: "1階常微分方程式の初期値問題 (IVP)",
          tex: "$$\\frac{dy}{dx} = f(x, y), \\qquad y(x_0) = y_0$$"
        },
        {
          label: "ピカール–リンデレーフの存在と一意性定理",
          tex: "$$f(x, y) \\text{ と } \\frac{\\partial f}{\\partial y} \\text{ が } (x_0, y_0) \\text{ の近傍で連続} \\implies \\text{局所解が一意に存在}$$"
        }
      ],
      example: {
        problem: "初期値問題 $y' = 2x, \\ y(1) = 4$ を解き、一般解と特殊解の違いを確認せよ。",
        steps: [
          "両辺を $x$ で積分すると、任意定数 $C$ を含む一般解 $y(x) = \\int 2x\\,dx = x^2 + C$ が得られる。",
          "幾何学的には、一般解は放物線 $y = x^2$ を上下に平行移動した無限の曲線族（1パラメータ族）を表す。",
          "初期条件 $y(1) = 4$ を代入すると $1^2 + C = 4 \\implies C = 3$ が一意に定まる。"
        ],
        answer: "特殊解：$y(x) = x^2 + 3$"
      },
      applications: [
        "古典力学：力から加速度が決まり、初期位置と初速度から未来の軌道が一意に定まる（決定論の基礎）。",
        "気象・流体：速度ベクトル場が描く流線（Streamlines）がまさに方向場の積分曲線。",
        "解の非一意性の例：$y' = 3y^{2/3},\\ y(0)=0$ では $\\partial f/\\partial y$ が $y=0$ で発散し、$y=0$ と $y=x^3$ の両方が解になる。"
      ],
      pitfall:
        "「階数（Order）」は最も高い微分の回数、「次数（Degree）」は最高階導関数のべき乗。たとえば $(y'')^3 + (y')^5 = 0$ は 5階ではなく「2階3次」",
      labTarget: "lab-slope"
    },
    {
      id: "ch2",
      num: "02",
      stage: 1,
      stageName: "Stage I · 1階ODEと幾何学的直感",
      title: "変数分離形・同次形・ロジスティック方程式",
      en: "Separable Equations, Homogeneous Form & Logistic Growth",
      summary: "最も基本かつ実用的な変数分離法、比 $u=y/x$ による変数変換、環境収容力を持つロジスティックモデル。",
      intuition:
        "右辺が「$x$ だけの関数」と「$y$ だけの関数」の積 $g(x)h(y)$ に分解できるとき、$y$ を左辺、$x$ を右辺に集めて両辺を積分すれば解ける。マルサスモデル $y' = ry$ は無限に発散するが、資源の限界 $K$ を導入したロジスティック方程式 $y' = ry(1 - y/K)$ も変数分離形で厳密に解け、個体群成長・感染症普及・技術普及の S字カーブを生む",
      formulas: [
        {
          label: "変数分離形とその解法",
          tex: "$$\\frac{dy}{dx} = g(x)h(y) \\implies \\int \\frac{dy}{h(y)} = \\int g(x)\\,dx + C \\quad (h(y) \\neq 0)$$"
        },
        {
          label: "ロジスティック方程式と厳密解",
          tex: "$$\\frac{dy}{dt} = r y\\left(1 - \\frac{y}{K}\\right) \\implies y(t) = \\frac{K}{1 + \\left(\\frac{K}{y_0} - 1\\right)e^{-rt}}$$"
        }
      ],
      example: {
        problem: "同次形 $y' = \\frac{x + y}{x}$ （$x > 0$）を $u = y/x$ と置いて解け。",
        steps: [
          "$y = ux$ より積の微分則で $y' = u + x\\frac{du}{dx}$。",
          "方程式に代入すると $u + x\\frac{du}{dx} = 1 + u \\implies x\\frac{du}{dx} = 1$。",
          "変数分離して積分すると $u = \\ln x + C$。$u = y/x$ を戻す。"
        ],
        answer: "$y(x) = x(\\ln x + C)$"
      },
      applications: [
        "放射性炭素年代測定：$N' = -\\lambda N$ と半減期 $T_{1/2} = \\ln 2 / \\lambda$。",
        "ニュートンの冷却法則：$T' = -k(T - T_{\\text{env}})$ による温度変化・法医学の時刻推定。",
        "ロジスティック曲線：生態学の個体数推移、機械学習のシグモイド関数の母体。"
      ],
      pitfall:
        "$h(y)$ で両辺を割る際に、$h(y)=0$ となる定数解（平衡解・特異解）を落としがち。最後に $h(y)=0$ が一般解に含まれるか個別に確認する",
      labTarget: "lab-slope"
    },
    {
      id: "ch3",
      num: "03",
      stage: 1,
      stageName: "Stage I · 1階ODEと幾何学的直感",
      title: "1階線形方程式・積分因子・ベルヌーイ型・完全形",
      en: "First-Order Linear ODEs, Integrating Factors, Bernoulli & Exact",
      summary: "積の微分則を逆算する積分因子の魔法、定数変化法、非線形を線形へ帰着させるベルヌーイ型、保存量と完全微分。",
      intuition:
        "$y' + P(x)y = Q(x)$ の左辺は、積の微分 $(uy)' = u y' + u' y$ の形に少し足りない。両辺に積分因子 $\\mu(x) = e^{\\int P(x)dx}$ を掛けると $\\mu'(x) = \\mu(x)P(x)$ となり、左辺が単一の微分 $(\\mu y)'$ にまとまる。あとは1回積分するだけ",
      formulas: [
        {
          label: "1階線形微分方程式と積分因子",
          tex: "$$y' + P(x)y = Q(x), \\quad \\mu(x) = e^{\\int P(x)\\,dx} \\implies y(x) = \\frac{1}{\\mu(x)}\\left(\\int \\mu(x)Q(x)\\,dx + C\\right)$$"
        },
        {
          label: "完全微分方程式の判定条件",
          tex: "$$M(x,y)\\,dx + N(x,y)\\,dy = 0 \\text{ が完全} \\iff \\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x} \\implies F(x,y) = C$$"
        }
      ],
      example: {
        problem: "RL直列回路の方程式 $L\\frac{dI}{dt} + RI = E$（初期電流 $I(0)=0$）を積分因子で解け。",
        steps: [
          "標準形 $\\frac{dI}{dt} + \\frac{R}{L}I = \\frac{E}{L}$ に整理し、積分因子 $\\mu(t) = e^{(R/L)t}$ を掛ける。",
          "左辺が $\\frac{d}{dt}\\left(e^{(R/L)t} I\\right) = \\frac{E}{L} e^{(R/L)t}$ とまとまる。",
          "両辺を積分して $e^{(R/L)t} I = \\frac{E}{R} e^{(R/L)t} + C$。$I(0)=0$ より $C = -E/R$。"
        ],
        answer: "$I(t) = \\frac{E}{R}\\left(1 - e^{-(R/L)t}\\right)$（時定数 $\\tau = L/R$）"
      },
      applications: [
        "電気回路（RC/RL過渡応答）：スイッチ投入後の充電・電流立ち上がり波形。",
        "薬物動態学（コンパートメントモデル）：点滴投与と代謝排泄の血中濃度バランス。",
        "ベルヌーイ型 $y' + P(x)y = Q(x)y^n$：$v = y^{1-n}$ の置換で1階線形方程式に帰着（ロジスティックも $n=2$ の特例）。"
      ],
      pitfall:
        "標準形 $y' + P(x)y = Q(x)$ に直す前に積分因子を計算するミスが多い。$y'$ の係数を $1$ に割り直してから $P(x)$ を読み取る",
      labTarget: "lab-slope"
    },
    {
      id: "ch4",
      num: "04",
      stage: 2,
      stageName: "Stage II · 2階線形方程式と振動・共振",
      title: "2階同次線形方程式と特性方程式・減衰振動の3分類",
      en: "2nd-Order Homogeneous Linear ODEs & Characteristic Equation",
      summary: "重ね合わせの原理、ロンスキアンによる1次独立判定、特性根の3パターンが支配する物理振動。",
      intuition:
        "ばね質量ダンパー系 $m\\ddot{x} + c\\dot{x} + kx = 0$ のような定数係数の線形方程式では、微分しても形が変わらない指数関数 $x(t) = e^{\\lambda t}$ を試すだけで、2次方程式（特性方程式 $m\\lambda^2 + c\\lambda + k = 0$）に帰着する。判別式 $D = c^2 - 4mk$ の符号が、過減衰・臨界減衰・減衰振動の3つの挙動を分ける",
      formulas: [
        {
          label: "特性方程式と3つの一般解パターン",
          tex: "$$a\\lambda^2 + b\\lambda + c = 0 \\implies \\begin{cases} C_1 e^{\\lambda_1 t} + C_2 e^{\\lambda_2 t} & (\\text{異なる実解}) \\\\ (C_1 + C_2 t) e^{\\lambda t} & (\\text{重解}) \\\\ e^{\\alpha t}(C_1 \\cos\\beta t + C_2 \\sin\\beta t) & (\\lambda = \\alpha \\pm i\\beta) \\end{cases}$$"
        },
        {
          label: "ロンスキアン（Wronskian）による1次独立性",
          tex: "$$W(y_1, y_2)(t) = \\begin{vmatrix} y_1 & y_2 \\\\ y_1' & y_2' \\end{vmatrix} = y_1 y_2' - y_1' y_2 \\neq 0$$"
        }
      ],
      example: {
        problem: "減衰振動子 $x'' + 2x' + 5x = 0,\\ x(0)=1,\\ x'(0)=0$ を解け。",
        steps: [
          "特性方程式 $\\lambda^2 + 2\\lambda + 5 = 0$ より $\\lambda = -1 \\pm 2i$（複素共役解）。",
          "一般解は $x(t) = e^{-t}(C_1 \\cos 2t + C_2 \\sin 2t)$。",
          "$x(0) = C_1 = 1$。微分して $x'(0) = -C_1 + 2C_2 = 0 \\implies C_2 = \\frac{1}{2}$。"
        ],
        answer: "$x(t) = e^{-t}\\left(\\cos 2t + \\frac{1}{2}\\sin 2t\\right)$"
      },
      applications: [
        "自動車のサスペンション・ドアクローザー：振動せず最速で静止する「臨界減衰 ($\\zeta = 1$)」の設計。",
        "RLC直列共振回路：$L\\ddot{q} + R\\dot{q} + \\frac{1}{C}q = 0$ はばね質量系と数学的に完全同型。",
        "オイラー–コーシー方程式 $x^2 y'' + ax y' + b y = 0$：$y = x^r$（または $t = \\ln x$）で定数係数に帰着。"
      ],
      pitfall:
        "重解のとき $C_1 e^{\\lambda t} + C_2 e^{\\lambda t} = (C_1+C_2)e^{\\lambda t}$ とすると解空間が1次元に潰れる。第2の独立解 $t e^{\\lambda t}$ を忘れない",
      labTarget: "lab-osc"
    },
    {
      id: "ch5",
      num: "05",
      stage: 2,
      stageName: "Stage II · 2階線形方程式と振動・共振",
      title: "非同次方程式・未定係数法・定数変化法・共振現象",
      en: "Nonhomogeneous ODEs, Undetermined Coefficients, Variation & Resonance",
      summary: "一般解＝同次解＋特殊解の構造、未定係数法の重複ルール、万能の定数変化法、うなりと共振のメカニズム。",
      intuition:
        "外力 $f(t)$ が働く非同次線形方程式 $L[y] = f(t)$ の解は、外力ゼロのときの自然な減衰・振動（同次一般解 $y_h$）と、外力に引きずられて定常的に動く解（特殊解 $y_p$）の和 $y = y_h + y_p$ で尽くされる。外力の周波数 $\\omega$ が固有角振動数 $\\omega_0 = \\sqrt{k/m}$ に一致すると、毎周期エネルギーが同位相で注入され続け、振幅が大きく増大する「共振」が起こる",
      formulas: [
        {
          label: "非同次線形方程式の解の構造",
          tex: "$$y(t) = y_h(t) + y_p(t) \\quad (L[y_h] = 0,\\; L[y_p] = f(t))$$"
        },
        {
          label: "定数変化法（2階一般公式）",
          tex: "$$y_p(t) = -y_1 \\int \\frac{y_2 f(t)}{W}\\,dt + y_2 \\int \\frac{y_1 f(t)}{W}\\,dt$$"
        },
        {
          label: "強制振動の定常振幅倍率（共振曲線）",
          tex: "$$A(\\omega) = \\frac{F_0}{\\sqrt{(k - m\\omega^2)^2 + (c\\omega)^2}}$$"
        }
      ],
      example: {
        problem: "無減衰の共振方程式 $x'' + \\omega_0^2 x = F_0 \\cos(\\omega_0 t)$ の特殊解を求めよ。",
        steps: [
          "同次解は $x_h = C_1\\cos\\omega_0 t + C_2\\sin\\omega_0 t$ であり、外力 $\\cos\\omega_0 t$ が同次解と完全に重複している。",
          "重複ルールにより $t$ を1乗掛けて $x_p = t(A\\cos\\omega_0 t + B\\sin\\omega_0 t)$ と仮定する。",
          "$x_p'' + \\omega_0^2 x_p = -2A\\omega_0\\sin\\omega_0 t + 2B\\omega_0\\cos\\omega_0 t = F_0\\cos\\omega_0 t$ より $A=0, B=\\frac{F_0}{2\\omega_0}$。"
        ],
        answer: "$x_p(t) = \\frac{F_0}{2\\omega_0} t \\sin(\\omega_0 t)$（時間 $t$ に比例して振幅が発散＝純粋共振！）"
      },
      applications: [
        "建築・橋梁の耐震・制振設計：固有振動数を地震や風の卓越周波数からずらし、ダンパーで共振ピークを抑える",
        "ラジオ・無線チューナー・MRI：特定の共振周波数だけを選択的に増幅・検出する。",
        "うなり（Beats）：無減衰で $\\omega \\approx \\omega_0$ のとき、振幅がゆっくり脈打つ現象。"
      ],
      pitfall:
        "未定係数法が使えるのは右辺が多項式・指数・三角関数（およびその積）に限られる。$\\tan t$ や $1/t$ のような外力には「定数変化法」を使う",
      labTarget: "lab-osc"
    },
    {
      id: "ch6",
      num: "06",
      stage: 2,
      stageName: "Stage II · 2階線形方程式と振動・共振",
      title: "ラプラス変換と伝達関数・インパルス応答",
      en: "Laplace Transform, Transfer Functions & Impulse Response",
      summary: "微分を代数的な s の掛け算に変える変換魔法、不連続入力・デルタ関数への強さ、畳み込みと制御工学の基盤。",
      intuition:
        "ラプラス変換 $\\mathcal{L}\\{f(t)\\} = F(s)$ は、時間領域 $t$ の微分方程式を複素周波数領域 $s$ の代数方程式（掛け算・割り算）に変換する。初期値 $y(0), y'(0)$ が変換式に自動で組み込まれ、スイッチのオンオフ（単位ステップ関数 $u_c(t)$）や瞬間的な衝撃（ディラックのデルタ関数 $\\delta(t-c)$）のような不連続外力も一度に解ける",
      formulas: [
        {
          label: "ラプラス変換の定義と微分法則",
          tex: "$$F(s) = \\int_0^\\infty e^{-st} f(t)\\,dt, \\qquad \\mathcal{L}\\{y''\\} = s^2 Y(s) - s y(0) - y'(0)$$"
        },
        {
          label: "伝達関数と畳み込み定理",
          tex: "$$Y(s) = G(s) U(s) \\iff y(t) = (g * u)(t) = \\int_0^t g(t-\\tau) u(\\tau)\\,d\\tau$$"
        }
      ],
      example: {
        problem: "初期値問題 $y'' + 4y = \\delta(t - \\pi),\\ y(0)=0,\\ y'(0)=0$ をラプラス変換で解け。",
        steps: [
          "両辺をラプラス変換すると $(s^2 + 4)Y(s) = e^{-\\pi s}$。",
          "したがって $Y(s) = e^{-\\pi s} \\cdot \\frac{1}{2} \\cdot \\frac{2}{s^2 + 4}$。",
          "第2移動定理 $\\mathcal{L}^{-1}\\{e^{-cs} F(s)\\} = u_c(t) f(t-c)$ により逆変換する。"
        ],
        answer: "$y(t) = \\frac{1}{2} u_\\pi(t) \\sin(2(t - \\pi)) = \\frac{1}{2} u_\\pi(t)\\sin(2t)$（時刻 $\\pi$ の衝撃で初めて振動開始）"
      },
      applications: [
        "自動制御工学（PID制御）：伝達関数 $G(s)$ の極（分母=0 の根）が左半平面 $\\operatorname{Re}(s)<0$ にあれば系は安定。",
        "信号処理・フィルタ設計：インパルス応答 $g(t)$ さえわかれば、任意の入力に対する出力が畳み込みで求まる。",
        "アナログ回路解析：$s$ 領域でコンデンサを $1/(sC)$、コイルを $sL$ のインピーダンスとしてオームの法則だけで解ける。"
      ],
      pitfall:
        "逆変換時に、部分分数分解の係数や移動定理のシフト $(t - c)$ を $t$ のまま書くミスが定番。$u_c(t)$ の後ろの関数は引数を $(t-c)$ に揃える",
      labTarget: "lab-osc"
    },
    {
      id: "ch7",
      num: "07",
      stage: 3,
      stageName: "Stage III · 連立ODE・相平面・非線形力学系",
      title: "連立1階線形微分方程式と行列指数関数",
      en: "Systems of Linear ODEs & Matrix Exponential",
      summary: "高階ODEをすべて1階ベクトル系へ統一する視点、固有値・固有ベクトルによる対角化、行列指数関数 $e^{At}$。",
      intuition:
        "どんな $n$ 階微分方程式も、状態変数 $x_1=y, x_2=y', \\dots, x_n=y^{(n-1)}$ を並べれば1階ベクトル方程式 $\\dot{\\mathbf{x}} = A\\mathbf{x}$ に統一できる。スカラー方程式 $\\dot{x} = ax$ の解 $x(t) = e^{at}x_0$ と同じ形で、ベクトル系の解は行列指数関数 $\\mathbf{x}(t) = e^{At}\\mathbf{x}_0$ と書ける。固有ベクトル方向では成分が絡まず、それぞれ独立に $e^{\\lambda_i t}$ で伸縮する",
      formulas: [
        {
          label: "連立線形系の一般解と行列指数関数",
          tex: "$$\\dot{\\mathbf{x}} = A\\mathbf{x} \\implies \\mathbf{x}(t) = e^{At}\\mathbf{x}_0 = \\left(\\sum_{k=0}^{\\infty} \\frac{t^k}{k!} A^k\\right)\\mathbf{x}_0$$"
        },
        {
          label: "対角化可能な場合の展開（固有値 $\\lambda_i$・固有ベクトル $\\mathbf{v}_i$）",
          tex: "$$\\mathbf{x}(t) = c_1 e^{\\lambda_1 t}\\mathbf{v}_1 + c_2 e^{\\lambda_2 t}\\mathbf{v}_2 + \\cdots + c_n e^{\\lambda_n t}\\mathbf{v}_n$$"
        }
      ],
      example: {
        problem: "連立系 $\\dot{\\mathbf{x}} = \\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\end{pmatrix}\\mathbf{x}$ の一般解を求めよ。",
        steps: [
          "固有多項式 $\\det(A - \\lambda I) = (1-\\lambda)^2 - 4 = (\\lambda - 3)(\\lambda + 1) = 0$ より $\\lambda_1 = 3,\\ \\lambda_2 = -1$。",
          "固有ベクトルは $\\lambda_1=3 \\Rightarrow \\mathbf{v}_1 = \\binom{1}{1}$、$\\lambda_2=-1 \\Rightarrow \\mathbf{v}_2 = \\binom{1}{-1}$。",
          "重ね合わせて一般解を構成する（原点付近は鞍点になる）。"
        ],
        answer: "$\\mathbf{x}(t) = c_1 e^{3t}\\binom{1}{1} + c_2 e^{-t}\\binom{1}{-1}$"
      },
      applications: [
        "現代制御理論（状態空間表現）：$\\dot{\\mathbf{x}} = A\\mathbf{x} + B\\mathbf{u}$ によるロケット姿勢制御・ロボット制御。",
        "連成振動子（基準振動モード）：固有ベクトルが分子振動や橋梁の基準モードを表す。",
        "多区画の化学反応速度論・連続時間マルコフ連鎖（マスター方程式）。"
      ],
      pitfall:
        "行列 $A, B$ が可換（$AB = BA$）でない限り $e^{A+B} \\neq e^A e^B$。$A$ が対角化不能（固有ベクトルが不足）な場合は、一般化固有ベクトルを用いたジョルダン標準形（$t e^{\\lambda t}$ 項）が必要",
      labTarget: "lab-phase"
    },
    {
      id: "ch8",
      num: "08",
      stage: 3,
      stageName: "Stage III · 連立ODE・相平面・非線形力学系",
      title: "相平面解析とトレース-行列式図 (Trace-Det Plane)",
      en: "Phase Plane Analysis & Trace-Determinant Classification",
      summary: "時間を消去して軌道の幾何学を一望する相平面、ヌルクライン、トレース $\\tau$ と行列式 $\\Delta$ による完全分類。",
      intuition:
        "2次元系 $\\dot{x}=ax+by,\\ \\dot{y}=cx+dy$ の挙動は、4つの成分すべてを見なくても、2つの不変量（トレース $\\tau = a+d = \\lambda_1+\\lambda_2$ と行列式 $\\Delta = ad-bc = \\lambda_1\\lambda_2$）だけで決まる。横軸に $\\tau$、縦軸に $\\Delta$ をとった平面に放物線 $\\Delta = \\tau^2/4$ を引くと、すべての2次元線形系の挙動（鞍点・節点・渦状点・渦心点）が一枚の地図に収まる",
      formulas: [
        {
          label: "トレースと行列式による固有値公式",
          tex: "$$\\lambda^2 - \\tau \\lambda + \\Delta = 0 \\implies \\lambda = \\frac{\\tau \\pm \\sqrt{\\tau^2 - 4\\Delta}}{2}$$"
        },
        {
          label: "安定性の完全判定（2次元線形系）",
          tex: "$$\\text{原点が漸近安定} \\iff \\tau < 0 \\;\\text{かつ}\\; \\Delta > 0$$"
        }
      ],
      example: {
        problem: "$A = \\begin{pmatrix} -1 & -2 \\\\ 2 & -1 \\end{pmatrix}$ の相平面の型と安定性を判定せよ。",
        steps: [
          "トレース $\\tau = -1 + (-1) = -2 < 0$、行列式 $\\Delta = (-1)(-1) - (-2)(2) = 5 > 0$。",
          "判別式 $\\tau^2 - 4\\Delta = 4 - 20 = -16 < 0$ なので固有値は複素共役 $\\lambda = -1 \\pm 2i$。",
          "実部が負かつ虚部が非ゼロなので、軌道は原点へ反時計回り（$(1,0)$ で $\\dot{y}=2>0$）に渦を巻きながら吸い込まれる。"
        ],
        answer: "安定渦状点（Stable Spiral / 漸近安定）"
      },
      applications: [
        "ヌルクライン（$\\dot{x}=0, \\dot{y}=0$ の曲線）：解を明示的に求めずとも、相平面の領域ごとの流れの向きを即座に把握できる。",
        "リアプノフ関数 $V(\\mathbf{x})$：エネルギー的な関数が時間とともに減少する（$\\dot{V} < 0$）ことを示し、非線形系の安定性を証明する。",
        "生態系やマクロ経済の均衡点安定性分析。"
      ],
      pitfall:
        "回転方向（時計回りか反時計回りか）は $\\tau$ や $\\Delta$ だけでは決まらない。点 $(1, 0)$ での速度ベクトル $(a, c)$ の $y$ 成分 $c$ の符号を見ればわかる",
      labTarget: "lab-phase"
    },
    {
      id: "ch9",
      num: "09",
      stage: 3,
      stageName: "Stage III · 連立ODE・相平面・非線形力学系",
      title: "非線形力学系・リミットサイクル・分岐・カオス",
      en: "Nonlinear Dynamics, Limit Cycles, Bifurcations & Chaos",
      summary: "ヤコビ行列による局所線形化、孤立した周期軌道（リミットサイクル）、パラメータによる構造変化（分岐）、ローレンツカオス。",
      intuition:
        "自然界の現象の多くは非線形。非線形系では重ね合わせの原理が崩れ、複数の平衡点、初期値に依存しない自律振動（リミットサイクル：心臓の拍動や発振回路）、パラメータをわずかに変えると質的構造が一変する「分岐（Bifurcation）」が現れる。3次元以上では、決定論的でありながら長期予測が不可能な「カオス（ストレンジ・アトラクター）」も生じる",
      formulas: [
        {
          label: "平衡点 $\\mathbf{x}^*$ 周りの線形化（ヤコビ行列）",
          tex: "$$J(\\mathbf{x}^*) = \\begin{pmatrix} \\partial f / \\partial x & \\partial f / \\partial y \\\\ \\partial g / \\partial x & \\partial g / \\partial y \\end{pmatrix}_{\\mathbf{x}^*}$$"
        },
        {
          label: "ローレンツ方程式（決定論的カオスの象徴）",
          tex: "$$\\dot{x} = \\sigma(y - x), \\quad \\dot{y} = x(\\rho - z) - y, \\quad \\dot{z} = xy - \\beta z$$"
        }
      ],
      example: {
        problem: "減衰なし単振り子 $\\dot{\\theta}=\\omega,\\ \\dot{\\omega}=-\\sin\\theta$ の平衡点 $(0,0)$ と $(\\pi,0)$ を線形化で分類せよ。",
        steps: [
          "ヤコビ行列は $J(\\theta,\\omega) = \\begin{pmatrix} 0 & 1 \\\\ -\\cos\\theta & 0 \\end{pmatrix}$。",
          "$(\\pi, 0)$（真上の静止点）では $J = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$、固有値 $\\pm 1$ $\\implies$ 不安定な「鞍点」。",
          "$(0, 0)$（最下点）では $J = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix}$、固有値 $\\pm i$。エネルギー $E = \\frac{1}{2}\\omega^2 - \\cos\\theta$ が保存されるため真の「渦心点」。"
        ],
        answer: "$(0,0)$ は渦心点（安定な振動中心）、$(\\pm\\pi, 0)$ は鞍点（倒立の不安定平衡）。"
      },
      applications: [
        "神経科学（ホジキン–ハクスリー / フィッツヒュー–南雲モデル）：興奮性ニューロンのスパイク発火とホップ分岐。",
        "気象予測とバタフライ効果：ローレンツ系（$\\sigma=10, \\rho=28, \\beta=8/3$）の正のリアプノフ指数による予測限界。",
        "生態系ロトカ–ヴォルテラモデルと電子発振回路（ファン・デル・ポール振動子）。"
      ],
      pitfall:
        "ハートマン–グロブマンの定理が保証するのは「双曲型平衡点（固有値の実部がすべて非ゼロ）」のみ。線形化で純虚数固有値（渦心点）が出た場合、微小な非線形項が安定渦状点にも不安定渦状点にも変え得る",
      labTarget: "lab-lorenz"
    },
    {
      id: "ch10",
      num: "10",
      stage: 4,
      stageName: "Stage IV · 数値解法・級数解・偏微分方程式",
      title: "数値解法：オイラー法・ホイン法・4次ルンゲ-クッタ法",
      en: "Numerical Methods: Euler, Heun & 4th-Order Runge-Kutta (RK4)",
      summary: "初等関数で解けない大多数の微分方程式をコンピュータで高精度に解く技術、打ち切り誤差の次数、硬い方程式と安定性。",
      intuition:
        "現実の微分方程式の99%以上は閉じた式にできない。そこで時間を刻み幅 $h$ に分割して1歩ずつ進む数値解法を使う。現在の傾きだけで直進する「オイラー法」は誤差が $O(h)$ と大きい。区間の始点・中点・終点の4つの傾きを $1:2:2:1$ で重み付け平均する「4次ルンゲ-クッタ法（RK4）」は、刻み幅 $h$ を半分にすると誤差が $1/16$ になる",
      formulas: [
        {
          label: "4次ルンゲ-クッタ法 (RK4) — 大域誤差 $O(h^4)$",
          tex: "$$y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$$"
        },
        {
          label: "RK4 の4つの傾き評価",
          tex: "$$k_1 = f(x_n, y_n),\\; k_2 = f\\!\\left(x_n+\\tfrac{h}{2}, y_n+\\tfrac{h}{2}k_1\\right),\\; k_3 = f\\!\\left(x_n+\\tfrac{h}{2}, y_n+\\tfrac{h}{2}k_2\\right),\\; k_4 = f(x_n+h, y_n+h k_3)$$"
        }
      ],
      example: {
        problem: "$y' = y,\\ y(0)=1$ を刻み幅 $h=0.5$ で1歩だけ進め、真の値 $e^{0.5} \\approx 1.64872$ と比較せよ。",
        steps: [
          "オイラー法：$y_1 = 1 + 0.5 \\times 1 = 1.50000$（誤差 $0.1487$）。",
          "ホイン法（2次）：$k_1=1,\\ k_2=1.5 \\implies y_1 = 1 + 0.25(1+1.5) = 1.62500$（誤差 $0.0237$）。",
          "RK4（4次）：$k_1=1,\\ k_2=1.25,\\ k_3=1.3125,\\ k_4=1.65625 \\implies y_1 = 1 + \\frac{0.5}{6}(7.78125) = 1.64844$（誤差わずか $0.00028$！）。"
        ],
        answer: "同じ刻み幅 $h=0.5$ でも、RK4 はオイラー法の約 500 倍以上正確。"
      },
      applications: [
        "宇宙機軌道計算・ゲーム物理エンジン・回路シミュレーター（SPICE）。",
        "適応刻み幅制御（Dormand-Prince / RK45）：誤差推定に応じて $h$ を自動調整する現代標準（SciPy `solve_ivp`）。",
        "硬い方程式（Stiff ODE）：速い減衰成分を含む系では陽解法が不安定になるため、後退オイラーやBDFなどの陰解法を使う。"
      ],
      pitfall:
        "テスト方程式 $y' = -\\lambda y\\ (\\lambda>0)$ に対し、陽的オイラー法は $|1 - h\\lambda| < 1$（すなわち $h < 2/\\lambda$）を超えると数値的に振動発散する。刻み幅は系の最速時定数に合わせて選ぶ",
      labTarget: "lab-slope"
    },
    {
      id: "ch11",
      num: "11",
      stage: 4,
      stageName: "Stage IV · 数値解法・級数解・偏微分方程式",
      title: "べき級数解・フロベニウス法・特殊関数と境界値問題",
      en: "Power Series Solutions, Frobenius Method & Sturm-Liouville Theory",
      summary: "変数係数ODEを無限級数で解く発想、ベッセル関数・ルジャンドル多項式の誕生、スツルム–リウヴィル境界値問題。",
      intuition:
        "円形の太鼓の振動を極座標で、水素原子のシュレーディンガー方程式を球座標で書くと、係数が変数 $x$ を含む2階ODE（ベッセル方程式・ルジャンドル方程式）が現れる。初等関数では表せないが、解を無限べき級数 $\\sum a_n x^n$ と仮定して係数の漸化式を求めると、物理学のあらゆる場面に現れる「特殊関数」が得られる",
      formulas: [
        {
          label: "通常点でのべき級数解と確定特異点でのフロベニウス解",
          tex: "$$y(x) = \\sum_{n=0}^{\\infty} a_n (x - x_0)^n, \\qquad y(x) = (x - x_0)^r \\sum_{n=0}^{\\infty} a_n (x - x_0)^n$$"
        },
        {
          label: "スツルム–リウヴィル固有値問題（直交関数の統一理論）",
          tex: "$$-\\frac{d}{dx}\\!\\left[p(x)\\frac{dy}{dx}\\right] + q(x)y = \\lambda w(x)y \\implies \\int_a^b y_m(x)y_n(x)w(x)\\,dx = 0 \\; (m \\neq n)$$"
        }
      ],
      example: {
        problem: "境界値問題 $y'' + \\lambda y = 0,\\ y(0)=0,\\ y(L)=0$ の固有値と固有関数を求めよ。",
        steps: [
          "$\\lambda \\le 0$ のときは境界条件を満たす非自明解が存在しない。",
          "$\\lambda = k^2 > 0$ とおくと一般解 $y = A\\cos kx + B\\sin kx$。$y(0)=0$ より $A=0$。",
          "$y(L) = B\\sin(kL) = 0$ より非自明解（$B \\neq 0$）が存在する条件は $kL = n\\pi\\ (n = 1, 2, 3, \\dots)$。"
        ],
        answer: "固有値 $\\lambda_n = \\left(\\frac{n\\pi}{L}\\right)^2$、固有関数 $y_n(x) = \\sin\\!\\left(\\frac{n\\pi x}{L}\\right)$（フーリエ正弦級数の基底！）"
      },
      applications: [
        "ベッセル関数 $J_\\nu(x)$：円形膜（太鼓）の振動モード、光ファイバーの電磁波モード、円柱内の熱伝導。",
        "ルジャンドル多項式 $P_\\ell(x)$：球面調和関数を通じて地球重力場・原子軌道（$s, p, d, f$ 軌道）を記述。",
        "量子力学の離散エネルギー準位：境界値問題の「固有値」そのものがエネルギーの量子化を生む。"
      ],
      pitfall:
        "初期値問題（1点 $x_0$ で $y, y'$ を指定）と異なり、境界値問題（両端 $a, b$ で条件を指定）は解が「存在しない」「一意」「無限に存在」のいずれも起こり得る",
      labTarget: "lab-pde"
    },
    {
      id: "ch12",
      num: "12",
      stage: 4,
      stageName: "Stage IV · 数値解法・級数解・偏微分方程式",
      title: "偏微分方程式（PDE）入門：熱方程式・波動方程式・ラプラス方程式",
      en: "Introduction to PDEs: Heat, Wave & Laplace Equations",
      summary: "空間と時間の両方で変化する場の方程式、3大古典PDEの物理的個性、変数分離法とフーリエ級数展開。",
      intuition:
        "棒の温度分布 $u(x, t)$ や弦の揺れ $u(x, t)$ のように、複数の独立変数（位置と時間）に依存する関数を支配するのが偏微分方程式（PDE）。2階線形PDEは3つに分類される——尖った分布を滑らかに均す「放物型（熱方程式）」、形を保ったまま有限速度 $c$ で伝播・反射する「双曲型（波動方程式）」、境界値から内部の平衡状態を一意に決める「楕円型（ラプラス方程式）」",
      formulas: [
        {
          label: "1次元熱方程式（放物型）とフーリエ変数分離解",
          tex: "$$\\frac{\\partial u}{\\partial t} = \\alpha \\frac{\\partial^2 u}{\\partial x^2} \\implies u(x,t) = \\sum_{n=1}^{\\infty} b_n e^{-\\alpha (n\\pi/L)^2 t} \\sin\\!\\left(\\frac{n\\pi x}{L}\\right)$$"
        },
        {
          label: "1次元波動方程式（双曲型）とダランベールの解",
          tex: "$$\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\frac{\\partial^2 u}{\\partial x^2} \\implies u(x,t) = F(x - ct) + G(x + ct)$$"
        },
        {
          label: "2次元ラプラス方程式（楕円型・定常状態）",
          tex: "$$\\nabla^2 u = \\frac{\\partial^2 u}{\\partial x^2} + \\frac{\\partial^2 u}{\\partial y^2} = 0$$"
        }
      ],
      example: {
        problem: "熱方程式 $u_t = \\alpha u_{xx}$ の解で、高周波成分ほど速く消える理由を式から読み解け。",
        steps: [
          "変数分離 $u(x,t)=X(x)T(t)$ を代入すると $\\frac{T'}{\\alpha T} = \\frac{X''}{X} = -\\lambda_n = -\\left(\\frac{n\\pi}{L}\\right)^2$。",
          "時間部の解は $T_n(t) = e^{-\\alpha (n\\pi/L)^2 t}$ となり、減衰率が波数 $n$ の「2乗」に比例する。",
          "たとえば第3高調波（$n=3$）は基本モード（$n=1$）の $3^2 = 9$ 倍の速さで減衰し、角張った矩形波も即座に滑らかな正弦波に丸くなる"
        ],
        answer: "減衰時定数 $\\tau_n \\propto 1/n^2$ により、拡散は強力なローパスフィルタ（平滑化作用）として働く。"
      },
      applications: [
        "熱拡散・金融工学（ブラック–ショールズ方程式は変数変換で熱方程式そのものに帰着！）。",
        "音響・楽器の弦と管・地震波・マクスウェルの電磁波方程式（波動方程式）。",
        "静電ポテンシャル・重力ポテンシャル・非圧縮ポテンシャル流・画像修復（ラプラス／ポアソン方程式）。"
      ],
      pitfall:
        "PDEを陽的差分で数値計算するときは安定条件が重要。熱方程式の陽解法は $\\alpha\\Delta t / \\Delta x^2 \\le 1/2$、波動方程式は CFL条件 $c\\Delta t / \\Delta x \\le 1$ を破ると発散する（本サイトのLab 5では無条件安定なクランク–ニコルソン法とCFL自動分割を採用）",
      labTarget: "lab-pde"
    }
  ];

  const METHODS = [
    {
      cat: "1階ODE",
      name: "変数分離形",
      form: "$y' = g(x)h(y)$",
      cue: "右辺が $x$ の式と $y$ の式の積に因数分解できる",
      strategy: "$\\int \\frac{dy}{h(y)} = \\int g(x)\\,dx + C$ を積分。$h(y)=0$ の定数解を必ず別確認。",
      model: "放射性崩壊・ロジスティック成長・ニュートン冷却"
    },
    {
      cat: "1階ODE",
      name: "同次形 (Homogeneous)",
      form: "$y' = F\\!\\left(\\frac{y}{x}\\right)$",
      cue: "分子・分母のすべての項が $(x,y)$ について同じ次数",
      strategy: "$u = y/x$（$y=ux,\\ y'=u+xu'$）と置換し、変数分離形へ帰着。",
      model: "相似曲線・幾何学的軌道問題"
    },
    {
      cat: "1階ODE",
      name: "1階線形微分方程式",
      form: "$y' + P(x)y = Q(x)$",
      cue: "$y$ と $y'$ が1次式のみで現れる",
      strategy: "積分因子 $\\mu(x) = e^{\\int P(x)dx}$ を掛けて $(\\mu y)' = \\mu Q$ とし両辺積分。",
      model: "RL/RC回路・混合タンク・薬物血中濃度"
    },
    {
      cat: "1階ODE",
      name: "ベルヌーイ方程式",
      form: "$y' + P(x)y = Q(x)y^n$",
      cue: "1階線形の右辺に $y^n$（$n \\neq 0,1$）が掛かっている",
      strategy: "$v = y^{1-n}$ と置換すると $v' + (1-n)Pv = (1-n)Q$ の1階線形へ帰着。",
      model: "ロジスティック方程式（$n=2$）・非線形抵抗"
    },
    {
      cat: "1階ODE",
      name: "完全微分方程式",
      form: "$M(x,y)dx + N(x,y)dy = 0$",
      cue: "完全条件 $\\partial M / \\partial y = \\partial N / \\partial x$ を満たす",
      strategy: "$\\partial F/\\partial x = M,\\ \\partial F/\\partial y = N$ からポテンシャル $F(x,y)=C$ を復元。",
      model: "保存力場の等ポテンシャル線・熱力学状態量"
    },
    {
      cat: "2階ODE",
      name: "定数係数2階同次線形",
      form: "$ay'' + by' + cy = 0$",
      cue: "係数がすべて定数で右辺が $0$",
      strategy: "特性方程式 $a\\lambda^2 + b\\lambda + c = 0$ の根（実2解／重解／複素共役）から即座に構成。",
      model: "ばね質量ダンパー系・RLC回路の自由振動"
    },
    {
      cat: "2階ODE",
      name: "非同次線形（未定係数法）",
      form: "$ay'' + by' + cy = f(x)$",
      cue: "右辺が多項式・$e^{kx}$・$\\sin/\\cos$ の線形結合",
      strategy: "右辺と同型の試行解を仮定（同次解と重複したら $x^s$ を掛ける）。一般解は $y_h + y_p$。",
      model: "強制振動・共振・うなり・交流回路定常応答"
    },
    {
      cat: "2階ODE",
      name: "非同次線形（定数変化法）",
      form: "$y'' + p(x)y' + q(x)y = f(x)$",
      cue: "右辺が $\\tan x, 1/x$ 等で未定係数法が使えない、または変数係数",
      strategy: "同次基本解 $y_1, y_2$ とロンスキアン $W$ から $y_p = u_1(x)y_1 + u_2(x)y_2$ を積分で構成。",
      model: "一般外力に対する応答・グリーン関数の基礎"
    },
    {
      cat: "2階ODE",
      name: "ラプラス変換法",
      form: "定数係数線形＋初期条件・不連続入力",
      cue: "ステップ関数・デルタ関数（衝撃）・初期値問題を一括処理したい",
      strategy: "$s$ 領域で代数的に $Y(s)$ を解き、部分分数分解と変換表で逆変換する。",
      model: "制御工学の伝達関数・スイッチ切替回路"
    },
    {
      cat: "連立・非線形",
      name: "連立線形 ＆ 相平面・線形化",
      form: "$\\dot{\\mathbf{x}} = A\\mathbf{x}$ / $\\dot{\\mathbf{x}} = \\mathbf{f}(\\mathbf{x})$",
      cue: "複数の状態変数が相互作用する系",
      strategy: "固有値・固有ベクトル（$\\tau$-$\\Delta$ 分類）や平衡点周りのヤコビ行列で定性解析＋RK4数値積分。",
      model: "捕食-被食系・大振幅振り子・カオス力学系"
    },
    {
      cat: "PDE",
      name: "変数分離法 ＆ フーリエ級数",
      form: "$u_t = \\alpha u_{xx}$ / $u_{tt} = c^2 u_{xx}$",
      cue: "線形PDE＋単純な領域（区間・矩形・円板）と斉次境界条件",
      strategy: "$u(x,t)=X(x)T(t)$ と積に分離して固有値問題を解き、初期条件をフーリエ級数で重ね合わせ。",
      model: "熱伝導・弦の振動・量子井戸ポテンシャル"
    }
  ];

  const LAPLACE_TABLE = [
    { name: "定数（単位ステップ）", cat: "基本関数", formula: "$\\mathcal{L}\\{1\\} = \\dfrac{1}{s}$", note: "$s > 0$" },
    { name: "べき関数", cat: "基本関数", formula: "$\\mathcal{L}\\{t^n\\} = \\dfrac{n!}{s^{n+1}}$", note: "$n = 0, 1, 2, \\dots$" },
    { name: "指数関数", cat: "基本関数", formula: "$\\mathcal{L}\\{e^{at}\\} = \\dfrac{1}{s - a}$", note: "$s > a$" },
    { name: "正弦関数", cat: "三角関数", formula: "$\\mathcal{L}\\{\\sin(\\omega t)\\} = \\dfrac{\\omega}{s^2 + \\omega^2}$", note: "単振動の極は純虚軸上 $\\pm i\\omega$" },
    { name: "余弦関数", cat: "三角関数", formula: "$\\mathcal{L}\\{\\cos(\\omega t)\\} = \\dfrac{s}{s^2 + \\omega^2}$", note: "$s > 0$" },
    { name: "減衰正弦波", cat: "減衰振動", formula: "$\\mathcal{L}\\{e^{at}\\sin(\\omega t)\\} = \\dfrac{\\omega}{(s-a)^2 + \\omega^2}$", note: "第1移動定理（$s \\to s-a$）" },
    { name: "減衰余弦波", cat: "減衰振動", formula: "$\\mathcal{L}\\{e^{at}\\cos(\\omega t)\\} = \\dfrac{s-a}{(s-a)^2 + \\omega^2}$", note: "減衰振動の逆変換で頻出" },
    { name: "1階微分法則", cat: "演算則", formula: "$\\mathcal{L}\\{f'(t)\\} = s F(s) - f(0)$", note: "初期値が自動組込" },
    { name: "2階微分法則", cat: "演算則", formula: "$\\mathcal{L}\\{f''(t)\\} = s^2 F(s) - s f(0) - f'(0)$", note: "2階ODEの代数化の要" },
    { name: "積分法則", cat: "演算則", formula: "$\\mathcal{L}\\left\\{\\int_0^t f(\\tau)\\,d\\tau\\right\\} = \\dfrac{F(s)}{s}$", note: "積分は $1/s$ の乗算" },
    { name: "単位ステップ関数", cat: "不連続入力", formula: "$\\mathcal{L}\\{u_c(t)\\} = \\dfrac{e^{-cs}}{s}$", note: "時刻 $t=c$ で $0 \\to 1$ に切替" },
    { name: "第2移動定理（時間遅延）", cat: "不連続入力", formula: "$\\mathcal{L}\\{u_c(t)f(t-c)\\} = e^{-cs} F(s)$", note: "遅延系の必須公式" },
    { name: "ディラックのデルタ関数", cat: "不連続入力", formula: "$\\mathcal{L}\\{\\delta(t - c)\\} = e^{-cs}$", note: "$c=0$ のとき $\\mathcal{L}\\{\\delta(t)\\}=1$" },
    { name: "畳み込み定理", cat: "演算則", formula: "$\\mathcal{L}\\{(f * g)(t)\\} = F(s) G(s)$", note: "時間領域の畳み込み＝$s$ 領域の積" },
    { name: "周波数微分（$t$ 倍）", cat: "演算則", formula: "$\\mathcal{L}\\{t f(t)\\} = -F'(s)$", note: "共振項 $t\\sin\\omega t$ の変換に便利" }
  ];

  const PITFALLS = [
    {
      myth: "落とし穴 01 · 変数分離",
      title: "h(y) で割った瞬間に「特異解・平衡解」を消してしまう",
      desc: "変数分離で $dy/h(y) = g(x)dx$ と変形できるのは $h(y) \\neq 0$ の領域だけ。定数解 $y = c$（$h(c)=0$）は一般解の任意定数で表せない場合がある",
      counter: "例：$y' = y^2$ の一般解は $y = -\\frac{1}{x+C}$ だが、定数解 $y \\equiv 0$ はどんな有限な $C$ でも得られないため明示的に併記が必要"
    },
    {
      myth: "落とし穴 02 · 線形性",
      title: "非線形方程式に「重ね合わせの原理」を使ってしまう",
      desc: "2つの解 $y_1, y_2$ の和 $y_1 + y_2$ が再び解になるのは同次線形方程式だけ。非線形項や非同次項があると成立しない",
      counter: "反例：$y' = y^2$ の解 $y_1 = -1/x$ を2倍した $2y_1 = -2/x$ は $(2y_1)' = 2/x^2 \\neq 4/x^2 = (2y_1)^2$ で解にならない。"
    },
    {
      myth: "落とし穴 03 · 未定係数法",
      title: "外力が同次解と重複しているのに $x$ を掛け忘れる",
      desc: "右辺の外力が同次解の項と一致（共鳴型）するとき、そのまま試行解を置くと左辺が単純に $0$ になり成立しない",
      counter: "例：$y'' - y = e^x$ では $e^x$ が同次解に含まれるため、$y_p = Ae^x$ ではなく $y_p = A x e^x$ と置く（重根なら $x^2$ 倍）。"
    },
    {
      myth: "落とし穴 04 · 1階線形",
      title: "y' の係数を 1 にせず積分因子を計算する",
      desc: "積分因子 $\\mu = e^{\\int P(x)dx}$ は標準形 $y' + P(x)y = Q(x)$ に対してのみ成立する。先頭に係数 $a(x)$ を残したまま積分すると完全に誤答になる",
      counter: "例：$x y' + 2y = x^3$ で $P=2$ とするのは誤り。まず $x$ で割り $y' + \\frac{2}{x}y = x^2$ とし、$\\mu = e^{\\int (2/x)dx} = x^2$ を得る"
    },
    {
      myth: "落とし穴 05 · 非線形線形化",
      title: "線形化で「渦心点」が出たから非線形でも周期軌道と断定する",
      desc: "ヤコビ行列の固有値が純虚数（$\\operatorname{Re}(\\lambda)=0$）の平衡点は非双曲型で、線形化では判定できない。高次の微妙な非線形項が安定性を左右する",
      counter: "例：$\\dot{x}=-y-x^3,\\ \\dot{y}=x-y^3$ は線形化すると渦心点だが、実際は $\\frac{d}{dt}(x^2+y^2) = -2(x^4+y^4) < 0$ で安定渦状点になる"
    },
    {
      myth: "落とし穴 06 · 数値計算",
      title: "陽的オイラー法に大きな刻み幅を入れて数値発散させる",
      desc: "真の解が減衰していても、陽的オイラー法は刻み幅 $h$ が安定限界を超えるとオーバーシュートを繰り返して振動発散する",
      counter: "例：$y' = -10y$ にオイラー法を $h=0.25$ で適用すると $y_{n+1} = (1 - 2.5)y_n = -1.5 y_n$ となり、減衰系なのに振動発散する"
    }
  ];

  const QUIZ = [
    {
      id: "q1",
      cat: "1階ODE",
      difficulty: "基礎",
      question: "微分方程式 $(y'')^3 + 4(y')^5 - x y = \\sin x$ の階数（Order）と線形性の正しい組み合わせはどれか？",
      options: ["5階・非線形", "2階・非線形", "2階・線形", "3階・非線形"],
      answer: 1,
      explanation: "最高階の微分は $y''$ なので2階。$(y'')^3$ や $(y')^5$ のように導関数のべき乗を含むため非線形（2階3次の非線形ODE）"
    },
    {
      id: "q2",
      cat: "1階ODE",
      difficulty: "基礎",
      question: "変数分離形 $\\frac{dy}{dx} = 2xy$（初期条件 $y(0) = 3$）の特殊解はどれか？",
      options: ["$y = 3e^{x^2}$", "$y = 3e^{2x}$", "$y = x^2 + 3$", "$y = 3e^{x^2/2}$"],
      answer: 0,
      explanation: "$\\frac{dy}{y} = 2x\\,dx$ を積分して $\\ln|y| = x^2 + C \\implies y = A e^{x^2}$。$y(0)=3$ より $A=3$ で $y = 3e^{x^2}$"
    },
    {
      id: "q3",
      cat: "1階ODE",
      difficulty: "標準",
      question: "1階線形方程式 $x y' + 3y = x^2$（$x > 0$）の標準形に対する積分因子 $\\mu(x)$ はどれか？",
      options: ["$e^{3x}$", "$x^3$", "$3\\ln x$", "$x^{-3}$"],
      answer: 1,
      explanation: "まず $x$ で割って標準形 $y' + \\frac{3}{x}y = x$ にする。積分因子は $\\mu(x) = e^{\\int (3/x)dx} = e^{3\\ln x} = x^3$。掛けると $(x^3 y)' = x^4$ になる"
    },
    {
      id: "q4",
      cat: "1階ODE",
      difficulty: "標準",
      question: "ロジスティック方程式 $\\frac{dy}{dt} = r y\\left(1 - \\frac{y}{K}\\right)$（$r, K > 0$）で、成長速度 $\\frac{dy}{dt}$ が最大になる個体数 $y$ はいくつか？",
      options: ["$y = 0$", "$y = K$", "$y = K / 2$", "$y = K / e$"],
      answer: 2,
      explanation: "右辺 $f(y) = r y - \\frac{r}{K}y^2$ は上に凸の2次関数で、頂点（変曲点）の $y = K/2$ で成長率 $dy/dt$ が最大値 $rK/4$ をとる"
    },
    {
      id: "q5",
      cat: "1階ODE",
      difficulty: "発展",
      question: "微分方程式 $(2xy + 3)dx + (x^2 + 4y)dy = 0$ が完全微分方程式であることを確認したうえで、一般解 $F(x,y) = C$ として正しいものはどれか？",
      options: ["$x^2 y + 3x + 2y^2 = C$", "$x^2 y + 3x + 4y^2 = C$", "$2x^2 y + 3x + 2y^2 = C$", "$x y^2 + 3x + 2y^2 = C$"],
      answer: 0,
      explanation: "$\\partial M/\\partial y = 2x = \\partial N/\\partial x$ より完全形。$F_x = 2xy + 3$ を $x$ で積分して $F = x^2y + 3x + g(y)$。$F_y = x^2 + g'(y) = x^2 + 4y$ より $g(y) = 2y^2$"
    },
    {
      id: "q6",
      cat: "2階・ラプラス",
      difficulty: "基礎",
      question: "2階同次線形方程式 $y'' - 4y' + 4y = 0$ の一般解として正しいものはどれか？",
      options: ["$C_1 e^{2x} + C_2 e^{-2x}$", "$(C_1 + C_2 x)e^{2x}$", "$e^{2x}(C_1 \\cos 2x + C_2 \\sin 2x)$", "$C_1 e^{4x} + C_2$"],
      answer: 1,
      explanation: "特性方程式 $\\lambda^2 - 4\\lambda + 4 = (\\lambda - 2)^2 = 0$ は重解 $\\lambda = 2$ を持つので、一般解は $(C_1 + C_2 x)e^{2x}$"
    },
    {
      id: "q7",
      cat: "2階・ラプラス",
      difficulty: "標準",
      question: "ばね質量ダンパー系 $m\\ddot{x} + c\\dot{x} + kx = 0$ で $m=1,\\ k=9$ のとき、「臨界減衰」となる減衰係数 $c$ はいくつか？",
      options: ["$c = 3$", "$c = 6$", "$c = 9$", "$c = 18$"],
      answer: 1,
      explanation: "臨界減衰は特性方程式の判別式 $c^2 - 4mk = 0$（減衰比 $\\zeta = 1$）。よって $c = 2\\sqrt{mk} = 2\\sqrt{1 \\times 9} = 6$"
    },
    {
      id: "q8",
      cat: "2階・ラプラス",
      difficulty: "標準",
      question: "非同次方程式 $y'' + 9y = \\cos(3x)$ に対して未定係数法で仮定すべき正しい特殊解の形はどれか？",
      options: ["$A\\cos 3x + B\\sin 3x$", "$x(A\\cos 3x + B\\sin 3x)$", "$x^2(A\\cos 3x + B\\sin 3x)$", "$A e^{3x}$"],
      answer: 1,
      explanation: "特性根は $\\pm 3i$ で、外力 $\\cos 3x$ が同次解と1重に重複（共鳴）する。$x$ を1回掛けた $x(A\\cos 3x + B\\sin 3x)$ を仮定する"
    },
    {
      id: "q9",
      cat: "2階・ラプラス",
      difficulty: "標準",
      question: "ラプラス変換 $\\mathcal{L}\\{e^{-2t}\\sin(3t)\\}$ の結果として正しいものはどれか？",
      options: ["$\\dfrac{3}{(s+2)^2 + 9}$", "$\\dfrac{s+2}{(s+2)^2 + 9}$", "$\\dfrac{3}{(s-2)^2 + 9}$", "$\\dfrac{3}{s^2 + 4s + 3}$"],
      answer: 0,
      explanation: "$\\mathcal{L}\\{\\sin 3t\\} = \\frac{3}{s^2+9}$ に第1移動定理（$e^{-2t}$ による $s \\to s+2$ のシフト）を適用して $\\frac{3}{(s+2)^2 + 9}$"
    },
    {
      id: "q10",
      cat: "2階・ラプラス",
      difficulty: "発展",
      question: "初期条件 $y(0)=2,\\ y'(0)=-1$ のもとで $y''$ をラプラス変換した $\\mathcal{L}\\{y''\\}$ はどれか？",
      options: ["$s^2 Y(s) - 2s + 1$", "$s^2 Y(s) - 2s - 1$", "$s^2 Y(s) + 2s - 1$", "$s^2 Y(s) - s + 2$"],
      answer: 0,
      explanation: "公式 $\\mathcal{L}\\{y''\\} = s^2 Y(s) - s y(0) - y'(0)$ に $y(0)=2,\\ y'(0)=-1$ を代入すると $s^2 Y(s) - 2s - (-1) = s^2 Y(s) - 2s + 1$"
    },
    {
      id: "q11",
      cat: "連立・非線形",
      difficulty: "基礎",
      question: "2次元線形系 $\\dot{\\mathbf{x}} = A\\mathbf{x}$ で、行列式 $\\det(A) < 0$ のとき、原点の平衡点の型は必ずどれになるか？",
      options: ["安定節点", "鞍点（サドル）", "安定渦状点", "渦心点（センター）"],
      answer: 1,
      explanation: "$\\det(A) = \\lambda_1 \\lambda_2 < 0$ は2つの固有値が異符号の実数であることを意味する。一方向に吸引され別方向に反発されるため必ず鞍点（不安定）"
    },
    {
      id: "q12",
      cat: "連立・非線形",
      difficulty: "標準",
      question: "2次元線形系 $\\dot{\\mathbf{x}} = A\\mathbf{x}$ の原点が「漸近安定」となるためのトレース $\\tau$ と行列式 $\\Delta$ の必要十分条件はどれか？",
      options: ["$\\tau > 0$ かつ $\\Delta > 0$", "$\\tau < 0$ かつ $\\Delta > 0$", "$\\tau < 0$ かつ $\\Delta < 0$", "$\\tau^2 - 4\\Delta < 0$ のみ"],
      answer: 1,
      explanation: "すべての固有値の実部が負となる条件は、和 $\\tau = \\lambda_1 + \\lambda_2 < 0$ かつ積 $\\Delta = \\lambda_1 \\lambda_2 > 0$（ラウス–フルビッツ条件の2次元版）"
    },
    {
      id: "q13",
      cat: "連立・非線形",
      difficulty: "標準",
      question: "ファン・デル・ポール振動子 $x'' - \\mu(1 - x^2)x' + x = 0$（$\\mu > 0$）が相平面上で示す特徴的な挙動はどれか？",
      options: [
        "すべての軌道が原点に吸い込まれる",
        "初期値によらず孤立した1本の閉軌道（リミットサイクル）に収束する",
        "エネルギー保存により無数の同心円状の周期軌道が入れ子になる",
        "有限時間で無限大に発散する"
      ],
      answer: 1,
      explanation: "$|x|<1$ では負の減衰（エネルギー供給）で外向き、$|x|>1$ では正の減衰で内向きに働くため、内外から安定な極限周期軌道（リミットサイクル）へ収束する"
    },
    {
      id: "q14",
      cat: "連立・非線形",
      difficulty: "標準",
      question: "連続時間自律系（Autonomous ODE）において、決定論的カオスが発生するために必要な最小の相空間次元はいくつか？（ポアンカレ–ベンディクソンの定理）",
      options: ["1次元", "2次元", "3次元", "4次元"],
      answer: 2,
      explanation: "2次元平面では解の一意性から軌道が交差できず、有界な軌道は平衡点か閉軌道に収束する（ポアンカレ–ベンディクソンの定理）。軌道が折り畳まれてカオスを生むには、ローレンツ系のような3次元以上が必要"
    },
    {
      id: "q15",
      cat: "連立・非線形",
      difficulty: "発展",
      question: "ローレンツ方程式（$\\sigma=10, \\rho=28, \\beta=8/3$）で、初期値差が微小 $\\Delta_0$ の2つの軌道が時間とともに指数関数的に離れていく現象を特徴づける指標はどれか？",
      options: ["ロンスキアンがゼロ", "正の最大リアプノフ指数", "行列式が負", "フーリエ係数の収束"],
      answer: 1,
      explanation: "初期値鋭敏性（バタフライ効果）は $\\|\\Delta\\mathbf{r}(t)\\| \\sim \\Delta_0 e^{\\lambda_{\\max} t}$ で定量化され、最大リアプノフ指数 $\\lambda_{\\max} > 0$（ローレンツ古典値で約 $0.906$）がカオスの指標"
    },
    {
      id: "q16",
      cat: "数値解法・PDE",
      difficulty: "基礎",
      question: "4次ルンゲ-クッタ法（RK4）で刻み幅 $h$ を半分（$h/2$）にしたとき、大域打ち切り誤差はおおよそ何分の1になるか？",
      options: ["約 $1/2$", "約 $1/4$", "約 $1/8$", "約 $1/16$"],
      answer: 3,
      explanation: "RK4 の大域誤差は $O(h^4)$ なので、$h \\to h/2$ で $(1/2)^4 = 1/16$ に減る（オイラー法は $1/2$、ホイン法は $1/4$）"
    },
    {
      id: "q17",
      cat: "数値解法・PDE",
      difficulty: "標準",
      question: "テスト方程式 $y' = -\\lambda y$（$\\lambda > 0$）を陽的オイラー法で解くとき、数値解が発散せず減衰する絶対安定条件はどれか？",
      options: ["$h < 1/\\lambda$", "$h < 2/\\lambda$", "$h < \\pi/\\lambda$", "任意の $h > 0$ で常に安定"],
      answer: 1,
      explanation: "$y_{n+1} = (1 - h\\lambda)y_n$ なので、$|1 - h\\lambda| < 1 \\iff 0 < h\\lambda < 2 \\iff h < 2/\\lambda$ が絶対安定条件。後退（陰的）オイラー法なら任意の $h>0$ で安定"
    },
    {
      id: "q18",
      cat: "数値解法・PDE",
      difficulty: "基礎",
      question: "次の3つの偏微分方程式：①熱方程式 $u_t=\\alpha u_{xx}$、②波動方程式 $u_{tt}=c^2 u_{xx}$、③ラプラス方程式 $u_{xx}+u_{yy}=0$ の分類（放物型・双曲型・楕円型）の正しい順はどれか？",
      options: [
        "①放物型・②双曲型・③楕円型",
        "①双曲型・②放物型・③楕円型",
        "①楕円型・②双曲型・③放物型",
        "①放物型・②楕円型・③双曲型"
      ],
      answer: 0,
      explanation: "2階線形PDE $Au_{xx}+2Bu_{xy}+Cu_{yy}+\\dots=0$ の判別式 $B^2-AC$ が $0$ なら放物型（熱）、正なら双曲型（波動）、負なら楕円型（ラプラス）"
    },
    {
      id: "q19",
      cat: "数値解法・PDE",
      difficulty: "標準",
      question: "両端固定（$u(0,t)=u(L,t)=0$）の1次元熱方程式 $u_t = \\alpha u_{xx}$ において、第2モード $\\sin(2\\pi x/L)$ は第1モード $\\sin(\\pi x/L)$ に比べて何倍の速さで指数減衰するか？",
      options: ["同じ速さ（1倍）", "2倍", "4倍", "8倍"],
      answer: 2,
      explanation: "第 $n$ モードの時間因子は $e^{-\\alpha(n\\pi/L)^2 t}$ で、減衰率は $n^2$ に比例する。$n=2$ は $2^2 = 4$ 倍速く減衰"
    },
    {
      id: "q20",
      cat: "数値解法・PDE",
      difficulty: "発展",
      question: "1次元波動方程式 $u_{tt} = c^2 u_{xx}$ の陽的差分スキームで、数値波速が物理波速 $c$ 以上を捉えるための安定条件（CFL条件）はどれか？",
      options: ["$\\dfrac{c\\Delta t}{\\Delta x} \\le 1$", "$\\dfrac{c\\Delta t}{\\Delta x} \\ge 1$", "$\\dfrac{c\\Delta t}{(\\Delta x)^2} \\le \\dfrac{1}{2}$", "$c\\Delta t \\cdot \\Delta x \\le 1$"],
      answer: 0,
      explanation: "クーラン数 $r = c\\Delta t/\\Delta x \\le 1$ が波動方程式のCFL（Courant–Friedrichs–Lewy）条件。数値的な依存領域が物理的な伝播領域を含む必要がある"
    }
  ];

  const GLOSSARY = [
    // 基礎・1階 (9)
    { term: "常微分方程式 (ODE)", en: "Ordinary Differential Equation", cat: "基礎・1階", def: "独立変数が1つだけの未知関数とその導関数を含む方程式。", formula: "$F(x, y, y', \\dots, y^{(n)}) = 0$" },
    { term: "偏微分方程式 (PDE)", en: "Partial Differential Equation", cat: "基礎・1階", def: "複数の独立変数を持つ未知関数とその偏導関数を含む方程式。", formula: "$u_t = \\alpha u_{xx},\\; u_{tt} = c^2 u_{xx}$" },
    { term: "階数 (Order)", en: "Order of ODE", cat: "基礎・1階", def: "方程式に現れる最高階の導関数の階数。一般解に含まれる任意定数の個数と一致する", formula: "$y^{(n)}$ が最高階 $\\implies n$ 階" },
    { term: "初期値問題 (IVP)", en: "Initial Value Problem", cat: "基礎・1階", def: "微分方程式に加え、ある1点 $x_0$ での関数値と導関数値を指定して解を一意に定める問題", formula: "$y' = f(x,y),\\; y(x_0) = y_0$" },
    { term: "境界値問題 (BVP)", en: "Boundary Value Problem", cat: "基礎・1階", def: "区間の両端など異なる2点以上で条件を指定する問題。固有値問題と密接に結びつく", formula: "$y''+\\lambda y=0,\\; y(0)=y(L)=0$" },
    { term: "方向場（勾配場）", en: "Slope Field / Direction Field", cat: "基礎・1階", def: "1階ODE $y'=f(x,y)$ について、平面上の各点に傾き $f(x,y)$ の短い線分を描いた図", formula: "点 $(x,y)$ での接線の傾き $= f(x,y)$" },
    { term: "変数分離形", en: "Separable ODE", cat: "基礎・1階", def: "右辺が $x$ のみの関数と $y$ のみの関数の積に分解でき、両辺の積分で解ける1階ODE", formula: "$\\frac{dy}{h(y)} = g(x)\\,dx$" },
    { term: "積分因子", en: "Integrating Factor", cat: "基礎・1階", def: "両辺に掛けて左辺を完全な積の微分（または完全微分）に変える補助関数", formula: "$\\mu(x) = e^{\\int P(x)\\,dx}$" },
    { term: "特異解", en: "Singular Solution", cat: "基礎・1階", def: "一般解の任意定数 $C$ にどの値（$\\pm\\infty$ 含む）を入れても得られない特別な解。包絡線として現れることも多い", formula: "例：クレロー方程式の包絡線解" },

    // 1階発展・定理 (7)
    { term: "ピカール–リンデレーフの定理", en: "Picard–Lindelöf Theorem", cat: "基礎・1階", def: "$f(x,y)$ が連続かつ $y$ についてリプシッツ連続なら、初期値問題の局所解が一意に存在することを保証する基本定理", formula: "$|f(x,y_1)-f(x,y_2)| \\le L|y_1-y_2|$" },
    { term: "ロジスティック方程式", en: "Logistic Equation", cat: "基礎・1階", def: "環境収容力 $K$ の制約下で個体数や普及率がS字状に成長する非線形1階ODE", formula: "$y' = ry(1 - y/K)$" },
    { term: "ベルヌーイ方程式", en: "Bernoulli Equation", cat: "基礎・1階", def: "非線形項 $y^n$ を持つが、置換 $v = y^{1-n}$ で1階線形方程式に帰着できる方程式", formula: "$y' + P(x)y = Q(x)y^n$" },
    { term: "完全微分方程式", en: "Exact Differential Equation", cat: "基礎・1階", def: "2変数関数 $F(x,y)$ の全微分 $dF=0$ に一致する方程式。$F(x,y)=C$ が陰関数解になる", formula: "$\\partial M/\\partial y = \\partial N/\\partial x$" },
    { term: "自律系 (Autonomous)", en: "Autonomous System", cat: "基礎・1階", def: "右辺に独立変数（時間 $t$）を陽に含まない方程式。時間並進対称性を持ち、相平面解析ができる", formula: "$\\dot{\\mathbf{x}} = \\mathbf{f}(\\mathbf{x})$" },
    { term: "同次形 (1階)", en: "Homogeneous 1st-Order ODE", cat: "基礎・1階", def: "右辺が比 $y/x$ のみの関数で表される1階ODE。$u = y/x$ の置換で変数分離形になる", formula: "$y' = F(y/x)$" },
    { term: "時定数", en: "Time Constant", cat: "基礎・1階", def: "指数減衰 $e^{-t/\\tau}$ が元の値の $1/e \\approx 36.8\\%$ まで減るのに要する特性時間", formula: "$\\tau = RC,\\; \\tau = L/R$" },

    // 2階線形・振動 (9)
    { term: "重ね合わせの原理", en: "Superposition Principle", cat: "2階・振動", def: "同次線形微分方程式の任意の解の線形結合もまた解になるという線形空間の基本性質", formula: "$L[c_1 y_1 + c_2 y_2] = c_1 L[y_1] + c_2 L[y_2] = 0$" },
    { term: "ロンスキアン", en: "Wronskian", cat: "2階・振動", def: "複数の関数とその導関数から作る行列式。線形ODEの解集合が1次独立（基本解系）か判定する", formula: "$W(y_1, y_2) = y_1 y_2' - y_1' y_2$" },
    { term: "特性方程式", en: "Characteristic Equation", cat: "2階・振動", def: "定数係数線形ODEに $y=e^{\\lambda x}$ を代入して得る代数方程式。その根が解の型を決める", formula: "$a\\lambda^2 + b\\lambda + c = 0$" },
    { term: "減衰比 (ζ)", en: "Damping Ratio", cat: "2階・振動", def: "振動系の減衰の強さを表す無次元量。$\\zeta<1$ で減衰振動、$\\zeta=1$ で臨界減衰、$\\zeta>1$ で過減衰", formula: "$\\zeta = \\dfrac{c}{2\\sqrt{mk}}$" },
    { term: "臨界減衰", en: "Critical Damping", cat: "2階・振動", def: "特性根が実重解（$\\zeta=1$）となる境界状態。オーバーシュートせず最短時間で平衡位置へ収束する", formula: "$c^2 = 4mk,\\; x(t)=(C_1+C_2 t)e^{-\\omega_0 t}$" },
    { term: "共振 (Resonance)", en: "Resonance", cat: "2階・振動", def: "周期外力の周波数が系の固有振動数付近に一致し、振幅が極大化（無減衰では時間比例で発散）する現象", formula: "$\\omega = \\omega_0 = \\sqrt{k/m}$" },
    { term: "うなり (Beats)", en: "Beats", cat: "2階・振動", def: "無減衰振動子に固有振動数に近い外力を加えたとき、振幅がゆっくり周期的に増減する現象", formula: "$\\cos\\omega_0 t - \\cos\\omega t = 2\\sin\\!\\frac{\\omega-\\omega_0}{2}t\\sin\\!\\frac{\\omega+\\omega_0}{2}t$" },
    { term: "未定係数法", en: "Method of Undetermined Coefficients", cat: "2階・振動", def: "右辺が多項式・指数・三角関数のとき、同型の試行解を代入して係数を比較する特殊解の求め方", formula: "$y_p$ が同次解と重複時は $x^s$ 倍" },
    { term: "定数変化法", en: "Variation of Parameters", cat: "2階・振動", def: "同次一般解の任意定数を関数 $u_1(x), u_2(x)$ に置き換え、任意の右辺 $f(x)$ に対する特殊解を構成する手法", formula: "$y_p = u_1(x)y_1 + u_2(x)y_2$" },

    // ラプラス変換 (6)
    { term: "ラプラス変換", en: "Laplace Transform", cat: "ラプラス変換", def: "時間領域 $t \\ge 0$ の関数を複素周波数 $s$ の関数へ写し、微分方程式を代数方程式に変換する積分変換", formula: "$F(s) = \\int_0^\\infty e^{-st}f(t)\\,dt$" },
    { term: "伝達関数", en: "Transfer Function", cat: "ラプラス変換", def: "ゼロ初期条件での出力と入力のラプラス変換の比。系の入出力特性と安定性を極・零点で表す", formula: "$G(s) = Y(s)/U(s)$" },
    { term: "単位ステップ関数", en: "Heaviside Step Function", cat: "ラプラス変換", def: "時刻 $t=c$ で $0$ から $1$ に不連続に立ち上がる関数。スイッチ投入や区分的定義関数を表す", formula: "$u_c(t) = \\begin{cases} 0 & (t \\lt c) \\\\ 1 & (t \\ge c) \\end{cases}$" },
    { term: "ディラックのデルタ関数", en: "Dirac Delta Distribution", cat: "ラプラス変換", def: "1点に無限大の鋭いピークを持ち全積分が $1$ となる超関数。瞬間的な衝撃力（インパルス）をモデル化する", formula: "$\\int_{-\\infty}^{\\infty} f(t)\\delta(t-c)\\,dt = f(c)$" },
    { term: "畳み込み (Convolution)", en: "Convolution", cat: "ラプラス変換", def: "インパルス応答と任意入力を重ね合わせる積分演算。ラプラス領域では単純な掛け算になる", formula: "$(f*g)(t) = \\int_0^t f(t-\\tau)g(\\tau)\\,d\\tau$" },
    { term: "グリーン関数", en: "Green's Function", cat: "ラプラス変換", def: "点源（デルタ関数）入力に対する基本応答。一般の外力に対する解を積分重ね合わせで表せる", formula: "$L[G(x,\\xi)] = \\delta(x-\\xi)$" },

    // 連立・相平面・非線形 (9)
    { term: "行列指数関数", en: "Matrix Exponential", cat: "連立・非線形", def: "行列 $A$ の指数級数による定義。連立1階線形系 $\\dot{\\mathbf{x}}=A\\mathbf{x}$ の基本解行列（状態遷移行列）を与える", formula: "$e^{At} = \\sum_{k=0}^{\\infty} \\frac{t^k}{k!} A^k$" },
    { term: "相平面 (Phase Plane)", en: "Phase Plane", cat: "連立・非線形", def: "状態変数 $(x, y)$（位置と速度など）を座標軸とし、時間経過に伴う軌道とベクトル場を描く平面", formula: "軌道 $(x(t), y(t))$ の幾何学的地図" },
    { term: "ヌルクライン", en: "Nullcline", cat: "連立・非線形", def: "相平面上で $\\dot{x}=0$（垂直流）または $\\dot{y}=0$（水平流）となる曲線。交点が平衡点", formula: "$f(x,y)=0,\\; g(x,y)=0$" },
    { term: "平衡点（不動点）", en: "Equilibrium / Fixed Point", cat: "連立・非線形", def: "速度ベクトルがゼロ $\\mathbf{f}(\\mathbf{x}^*)=\\mathbf{0}$ となり、系が静止し続ける状態点", formula: "$\\dot{\\mathbf{x}} = \\mathbf{0}$" },
    { term: "リミットサイクル", en: "Limit Cycle", cat: "連立・非線形", def: "非線形系に現れる孤立した閉軌道。周辺の軌道が引き寄せられる安定型は自律振動子（心拍・時計等）の本質", formula: "例：ファン・デル・ポール振動子" },
    { term: "リアプノフ安定性", en: "Lyapunov Stability", cat: "連立・非線形", def: "平衡点付近から出発した軌道がずっと近くに留まる性質。平衡点へ収束するなら漸近安定", formula: "$V(\\mathbf{x})>0,\\; \\dot{V}(\\mathbf{x}) \\le 0$" },
    { term: "分岐 (Bifurcation)", en: "Bifurcation", cat: "連立・非線形", def: "パラメータを連続的に変えたとき、臨界値で平衡点の個数・安定性・周期軌道が急変する現象", formula: "サドルノード・ピッチフォーク・ホップ分岐" },
    { term: "ストレンジ・アトラクター", en: "Strange Attractor", cat: "連立・非線形", def: "カオス系で軌道が引き寄せられるフラクタル次元の集合。ローレンツの蝶型アトラクターが代表例", formula: "フラクタル次元 $D \\approx 2.06$（ローレンツ）" },
    { term: "リアプノフ指数", en: "Lyapunov Exponent", cat: "連立・非線形", def: "近接する2軌道間の距離が時間とともに指数的に離れる（または近づく）平均速度。正ならカオス的鋭敏性を示す", formula: "$|\\delta\\mathbf{r}(t)| \\approx |\\delta\\mathbf{r}(0)| e^{\\lambda t}$" },

    // 数値解法・PDE・特殊関数 (8)
    { term: "オイラー法", en: "Euler Method", cat: "数値・PDE", def: "現在の接線方向に刻み幅 $h$ だけ直進する最も単純な1次の数値解法。実装は容易だが大域誤差 $O(h)$ が大きい", formula: "$y_{n+1} = y_n + h f(x_n, y_n)$" },
    { term: "4次ルンゲ-クッタ法 (RK4)", en: "4th-Order Runge-Kutta", cat: "数値・PDE", def: "1ステップ内の4箇所の傾きを重み $1:2:2:1$ で平均する古典的な高精度数値解法。大域誤差 $O(h^4)$", formula: "$y_{n+1} = y_n + \\frac{h}{6}(k_1+2k_2+2k_3+k_4)$" },
    { term: "硬い方程式 (Stiff ODE)", en: "Stiff Equation", cat: "数値・PDE", def: "極端に異なる時間スケール（速い減衰と遅い変化）が混在し、陽解法では極小の刻み幅が必要になる方程式", formula: "対策：後退オイラー・BDF等の陰解法" },
    { term: "スツルム–リウヴィル理論", en: "Sturm–Liouville Theory", cat: "数値・PDE", def: "2階線形境界値問題の固有値が実数・離散で、固有関数系が重み付き直交基底を成すことを示す理論", formula: "$-(p y')' + qy = \\lambda w y$" },
    { term: "熱方程式（拡散方程式）", en: "Heat / Diffusion Equation", cat: "数値・PDE", def: "温度や濃度の時間変化が空間2階微分（曲率）に比例する放物型PDE。不可逆な平滑化を生む", formula: "$u_t = \\alpha \\nabla^2 u$" },
    { term: "波動方程式", en: "Wave Equation", cat: "数値・PDE", def: "加速度が空間曲率（復元力）に比例する双曲型PDE。有限速度 $c$ での伝播・反射・干渉を記述する", formula: "$u_{tt} = c^2 \\nabla^2 u$" },
    { term: "ラプラス方程式", en: "Laplace Equation", cat: "数値・PDE", def: "定常熱分布・静電ポテンシャル・理想流体を支配する楕円型PDE。解（調和関数）は平均値性質を満たす", formula: "$\\nabla^2 u = 0$" },
    { term: "CFL条件", en: "Courant–Friedrichs–Lewy Condition", cat: "数値・PDE", def: "双曲型PDEの陽的差分法が数値的に安定であるための必要条件。1ステップで波が1格子を超えて進まないこと", formula: "$r = c\\Delta t / \\Delta x \\le 1$" }
  ];

  const VIDEOS = [
    {
      id: "00-atlas-overview",
      cat: "総覧",
      badge: "OVERVIEW",
      title: "微分方程式アトラス 総覧：変化の法則から未来を描く",
      desc: "方向場・強制共振・ローレンツカオス・熱と波動PDEの4大テーマを一望するオープニング動画。",
      duration: "0:16",
      src: "./videos/00-atlas-overview.mp4",
      poster: "./videos/posters/00-atlas-overview.webp"
    },
    {
      id: "ch01-slope-field",
      cat: "全12章解説",
      badge: "CH.01",
      chapterId: "ch1",
      labTarget: "lab-slope",
      title: "第1章：方向場と解の一意性・ピカール–リンデレーフ",
      desc: "y'=x-y の方向場と一意な解曲線族、そして y'=3y^(2/3) で原点から解が分岐する非一意性の反例を対比。",
      duration: "0:16",
      src: "./videos/ch01-slope-field.mp4",
      poster: "./videos/posters/ch01-slope-field.webp"
    },
    {
      id: "ch02-separable-logistic",
      cat: "全12章解説",
      badge: "CH.02",
      chapterId: "ch2",
      labTarget: "lab-slope",
      title: "第2章：変数分離形とロジスティック成長曲線",
      desc: "マルサス指数爆発とロジスティック S 字成長の対比、変曲点 y=K/2 と相直線による安定平衡解析。",
      duration: "0:16",
      src: "./videos/ch02-separable-logistic.mp4",
      poster: "./videos/posters/ch02-separable-logistic.webp"
    },
    {
      id: "ch03-integrating-factor",
      cat: "全12章解説",
      badge: "CH.03",
      chapterId: "ch3",
      labTarget: "lab-slope",
      title: "第3章：1階線形方程式・積分因子と RL 回路過渡応答",
      desc: "積分因子 μ(x) が左辺を積の微分 (μy)' に折りたたむ手順と、RL回路の時定数 τ=L/R ごとの応答曲線。",
      duration: "0:16",
      src: "./videos/ch03-integrating-factor.mp4",
      poster: "./videos/posters/ch03-integrating-factor.webp"
    },
    {
      id: "ch04-damped-oscillation",
      cat: "全12章解説",
      badge: "CH.04",
      chapterId: "ch4",
      labTarget: "lab-osc",
      title: "第4章：2階同次線形と減衰振動の 3 分類",
      desc: "減衰比 ζ を連続変化させ、複素平面上の特性根 λ₁, λ₂ の移動と不足・臨界・過減衰の波形変化を同時追跡。",
      duration: "0:16",
      src: "./videos/ch04-damped-oscillation.mp4",
      poster: "./videos/posters/ch04-damped-oscillation.webp"
    },
    {
      id: "ch05-resonance-beats",
      cat: "全12章解説",
      badge: "CH.05",
      chapterId: "ch5",
      labTarget: "lab-osc",
      title: "第5章：強制振動・うなり（Beats）・共振現象",
      desc: "共振曲線 A(ω) を ω→ω₀ へ掃引し、うなり・減衰強制共振・無減衰の純粋共振 t sin(ω₀t) の発散を比較。",
      duration: "0:16",
      src: "./videos/ch05-resonance-beats.mp4",
      poster: "./videos/posters/ch05-resonance-beats.webp"
    },
    {
      id: "ch06-laplace-impulse",
      cat: "全12章解説",
      badge: "CH.06",
      chapterId: "ch6",
      labTarget: "lab-osc",
      title: "第6章：ラプラス変換・伝達関数の極とインパルス応答",
      desc: "s 平面の極の位置による安定性判定と、時刻 t=π のディラック・デルタ衝撃 δ(t-π) による振動起動。",
      duration: "0:16",
      src: "./videos/ch06-laplace-impulse.mp4",
      poster: "./videos/posters/ch06-laplace-impulse.webp"
    },
    {
      id: "ch07-matrix-exponential",
      cat: "全12章解説",
      badge: "CH.07",
      chapterId: "ch7",
      labTarget: "lab-phase",
      title: "第7章：連立線形 ODE と行列指数関数 e^(At)",
      desc: "単位円と格子が行列指数関数 e^(At) によって固有ベクトル方向へ独立伸縮する幾何学的変形。",
      duration: "0:16",
      src: "./videos/ch07-matrix-exponential.mp4",
      poster: "./videos/posters/ch07-matrix-exponential.webp"
    },
    {
      id: "ch08-trace-det-plane",
      cat: "全12章解説",
      badge: "CH.08",
      chapterId: "ch8",
      labTarget: "lab-phase",
      title: "第8章：相平面解析とトレース-行列式図 (τ–Δ Plane)",
      desc: "τ–Δ 平面を横断しながら、鞍点・安定節点・縮退節点・安定渦状点・渦心点・不安定渦状点へ連続変形。",
      duration: "0:16",
      src: "./videos/ch08-trace-det-plane.mp4",
      poster: "./videos/posters/ch08-trace-det-plane.webp"
    },
    {
      id: "ch09-nonlinear-chaos",
      cat: "全12章解説",
      badge: "CH.09",
      chapterId: "ch9",
      labTarget: "lab-lorenz",
      title: "第9章：非線形力学系・リミットサイクルとカオス",
      desc: "ファン・デル・ポール振動子の安定リミットサイクルと、3次元ローレンツ・ストレンジアトラクターの対比。",
      duration: "0:16",
      src: "./videos/ch09-nonlinear-chaos.mp4",
      poster: "./videos/posters/ch09-nonlinear-chaos.webp"
    },
    {
      id: "ch10-numerical-rk4",
      cat: "全12章解説",
      badge: "CH.10",
      chapterId: "ch10",
      labTarget: "lab-slope",
      title: "第10章：数値解法 — Euler・Heun・RK4 精度比較",
      desc: "y'=y-x²+1 に対しオイラー法・ホイン法・4次ルンゲ-クッタ法（RK4）を比較し、刻み幅縮小で誤差が 1/16 になる様子を可視化。",
      duration: "0:16",
      src: "./videos/ch10-numerical-rk4.mp4",
      poster: "./videos/posters/ch10-numerical-rk4.webp"
    },
    {
      id: "ch11-series-sturm-liouville",
      cat: "全12章解説",
      badge: "CH.11",
      chapterId: "ch11",
      labTarget: "lab-pde",
      title: "第11章：べき級数解・特殊関数とスツルム–リウヴィル理論",
      desc: "ベッセル関数 J₀(x) へのべき級数部分和の収束と、境界値問題の直交固有関数 sin(nπx/L) の振動モード。",
      duration: "0:16",
      src: "./videos/ch11-series-sturm-liouville.mp4",
      poster: "./videos/posters/ch11-series-sturm-liouville.webp"
    },
    {
      id: "ch12-pde-heat-wave",
      cat: "全12章解説",
      badge: "CH.12",
      chapterId: "ch12",
      labTarget: "lab-pde",
      title: "第12章：偏微分方程式 — 熱方程式 vs 波動方程式",
      desc: "同一の矩形パルスから出発し、熱方程式の不可逆な平滑化と波動方程式の左右分裂・反転反射を並べて比較。",
      duration: "0:16",
      src: "./videos/ch12-pde-heat-wave.mp4",
      poster: "./videos/posters/ch12-pde-heat-wave.webp"
    },
    {
      id: "lab01-convergence-order",
      cat: "実験室デモ",
      badge: "LAB 1",
      labTarget: "lab-slope",
      title: "Lab 1 解説：刻み幅 h と誤差次数 O(h), O(h²), O(h⁴)",
      desc: "刻み幅 h を連続的に縮小しながら、両対数グラフ log|誤差| vs log(h) に現れる傾き 1・2・4 を確認。",
      duration: "0:16",
      src: "./videos/lab01-convergence-order.mp4",
      poster: "./videos/posters/lab01-convergence-order.webp"
    },
    {
      id: "lab02-spring-mass-damper",
      cat: "実験室デモ",
      badge: "LAB 2",
      labTarget: "lab-osc",
      title: "Lab 2 解説：ばね質量ダンパー機械モデルと相空間",
      desc: "ばね・ダンパー・外力矢印の物理アニメーション、時間波形 x(t)、相空間 (x, x') 軌道のリアルタイム連動。",
      duration: "0:16",
      src: "./videos/lab02-spring-mass-damper.mp4",
      poster: "./videos/posters/lab02-spring-mass-damper.webp"
    },
    {
      id: "lab03-nonlinear-portraits",
      cat: "実験室デモ",
      badge: "LAB 3",
      labTarget: "lab-phase",
      title: "Lab 3 解説：4大非線形力学系の相平面コレクション",
      desc: "減衰単振り子・ファン・デル・ポール・ロトカ–ヴォルテラ・ダフィング二重力井戸の4相平面を同時描画。",
      duration: "0:16",
      src: "./videos/lab03-nonlinear-portraits.mp4",
      poster: "./videos/posters/lab03-nonlinear-portraits.webp"
    },
    {
      id: "lab04-lorenz-butterfly",
      cat: "実験室デモ",
      badge: "LAB 4",
      labTarget: "lab-lorenz",
      title: "Lab 4 解説：ローレンツ・バタフライ効果とリアプノフ指数",
      desc: "初期値差 10⁻⁴ の双子軌道が指数的に分離していく3D回転映像と、対数距離グラフに現れるリアプノフ傾き。",
      duration: "0:16",
      src: "./videos/lab04-lorenz-butterfly.mp4",
      poster: "./videos/posters/lab04-lorenz-butterfly.webp"
    },
    {
      id: "lab05-pde-fourier-spectrum",
      cat: "実験室デモ",
      badge: "LAB 5",
      labTarget: "lab-pde",
      title: "Lab 5 解説：熱・波動 PDE とフーリエスペクトル解析",
      desc: "三角波のはじき分布に対する10モードのフーリエ振幅 |bₙ(t)| が、熱では高周波から消え、波では保存される様子。",
      duration: "0:16",
      src: "./videos/lab05-pde-fourier-spectrum.mp4",
      poster: "./videos/posters/lab05-pde-fourier-spectrum.webp"
    },
    {
      id: "ref01-pitfall-singular-linear",
      cat: "落とし穴・応用",
      badge: "PITFALL 01–02",
      title: "落とし穴動画①：特異解の消失と非線形の重ね合わせ破綻",
      desc: "y'=y² の一般解 y=-1/(x+C) に含まれない特異解 y≡0 と、2y₁ が方向場を横切って解にならない反例を視覚化。",
      duration: "0:16",
      src: "./videos/ref01-pitfall-singular-linear.mp4",
      poster: "./videos/posters/ref01-pitfall-singular-linear.webp"
    },
    {
      id: "ref02-pitfall-stability-cfl",
      cat: "落とし穴・応用",
      badge: "PITFALL 06 & CFL",
      title: "落とし穴動画②：陽的オイラー発散と CFL 条件破綻",
      desc: "安定限界 h > 2/λ を超えた陽的オイラー法の振動発散と、CFL条件 r > 1 を破った波動差分の格子爆発を比較。",
      duration: "0:16",
      src: "./videos/ref02-pitfall-stability-cfl.mp4",
      poster: "./videos/posters/ref02-pitfall-stability-cfl.webp"
    },
    {
      id: "extra01-lotka-volterra",
      cat: "落とし穴・応用",
      badge: "MODEL · ECOLOGY",
      labTarget: "lab-phase",
      title: "応用モデル：ロトカ–ヴォルテラ捕食–被食サイクル",
      desc: "被食者 x(t) と捕食者 y(t) の 1/4 周期位相ズレ振動と、相平面上の反時計回り保存閉軌道を同期解説。",
      duration: "0:16",
      src: "./videos/extra01-lotka-volterra.mp4",
      poster: "./videos/posters/extra01-lotka-volterra.webp"
    },
    {
      id: "extra02-bifurcation-diagram",
      cat: "落とし穴・応用",
      badge: "BIFURCATION",
      chapterId: "ch9",
      title: "分岐理論：ピッチフォーク分岐とダフィング二重力井戸",
      desc: "制御パラメータ μ が 0 を超える瞬間にポテンシャル井戸が2つに割れ、安定平衡点が分岐するダイナミクス。",
      duration: "0:16",
      src: "./videos/extra02-bifurcation-diagram.mp4",
      poster: "./videos/posters/extra02-bifurcation-diagram.webp"
    },
    {
      id: "extra03-laplace-2d-field",
      cat: "落とし穴・応用",
      badge: "ELLIPTIC PDE",
      chapterId: "ch12",
      title: "2次元ラプラス方程式 ∇²u = 0 の緩和と等電位・流線",
      desc: "境界温度から内部が周囲4点の平均へ緩和していくヒートマップ、勾配流線、中央断面の調和収束を可視化。",
      duration: "0:16",
      src: "./videos/extra03-laplace-2d-field.mp4",
      poster: "./videos/posters/extra03-laplace-2d-field.webp"
    },
    {
      id: "extra04-fourier-synthesis",
      cat: "落とし穴・応用",
      badge: "FOURIER",
      chapterId: "ch12",
      title: "フーリエ級数合成・回転エピサイクルとギブズ現象",
      desc: "奇数高調波を N=1 から 25 項へ足し合わせる回転エピサイクルと、不連続点に残る約 9% のギブズ現象。",
      duration: "0:16",
      src: "./videos/extra04-fourier-synthesis.mp4",
      poster: "./videos/posters/extra04-fourier-synthesis.webp"
    }
  ];

  global.DE_DATA = {
    CHAPTERS,
    METHODS,
    LAPLACE_TABLE,
    PITFALLS,
    QUIZ,
    GLOSSARY,
    VIDEOS
  };
})(window);
