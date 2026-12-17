import {
  ArrowLeft,
  ArrowRight,
  CakeSlice,
  ClipboardList,
  CalendarHeart,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Heart,
  LockKeyhole,
  LogOut,
  MapPin,
  MessageCircle,
  NotebookPen,
  X,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Truck,
  Wallet,
} from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import PoweredNukze from './PoweredNukze'
import './AgendaPassos.css'
import './Rita.css'

// Demo privada: Rita, tortas e bolos confeitados (12 anos no ramo).
// Encomenda com nome completo + CPF obrigatórios (pedido dela) e sinal de 50%
// no Pix pra confirmar. Sem preço divulgado: o valor a Rita confirma.
const FOTO = (n) => `/fotos/${n}.webp`
const TORTAS = [
  ['coracao', 'Coração com rosas', 'Capitonê, rosinhas e pérolas'],
  ['lacos', 'Rosa com laços', 'Corações e laços de cetim'],
  ['borboletas', 'Flores e borboletas', 'Topo "Happy Birthday"'],
  ['brahma', 'Tema boteco', 'Lata flutuando e papel de arroz'],
]
// Carrossel do cardápio. Cada torta tem a foto inteira e a fatia de verdade
// (<id>-fatia, recortada da foto cortada que o Daniel gerou no Flow): a fatia
// entra no cantinho no hover (computador) ou no card do meio (celular)
const CARDAPIO = [
  {
    id: 'coracao',
    cat: 'Confeitadas',
    tags: 'rosa branca rosinhas perolas coracao aniversario casamento morango chantilly',
  },
  {
    id: 'lacos',
    cat: 'Confeitadas',
    tags: 'rosa preto laco coracoes aniversario chocolate brigadeiro',
  },
  {
    id: 'borboletas',
    cat: 'Aniversário',
    tags: 'rosa lilas flores borboleta happy birthday topo aniversario ninho dourado',
  },
  {
    id: 'brahma',
    cat: 'Temáticas',
    tags: 'boteco cerveja bar vermelho branco masculino tema chocolate homem',
  },
].map((c) => {
  const [, n, d] = TORTAS.find((t) => t[0] === c.id)
  return { ...c, n, d }
})
const CATS = ['Todas', 'Confeitadas', 'Temáticas', 'Aniversário']
// sugestões rápidas embaixo da busca
const SUGESTOES = ['rosa', 'chocolate', 'aniversário', 'casamento', 'boteco']
// tira acento e caixa pra busca
const limpa = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
// Topo: alterna as tortas (e a foto da Rita, quando chegar) com fade
const RITA_FOTO = null // ex.: '/fotos/rita.webp'
const TOPO = [
  ['coracao', 'Torta em formato de coração com rosas cor de rosa'],
  ...(RITA_FOTO ? [[null, 'Rita, a confeiteira']] : []),
  ['lacos', 'Torta rosa com laços pretos'],
  ['borboletas', 'Torta com flores e borboletas'],
]
// Vídeo do topo (gerado no Flow). Quando chegar, entra no lugar das fotos.
const VIDEO = null // ex.: { mp4: '/fotos/hero.mp4', webm: '/fotos/hero.webm' }
const PALAVRAS = ['aniversário.', 'casamento.', 'chá de bebê.', 'sua festa.']
const FITA = [
  'massa fofinha',
  'recheio caprichado',
  'chantilly',
  'topo personalizado',
  'rosinhas de bico',
]
const FORMATOS = ['Redonda', 'Retangular', 'Coração']
// desenho de cada formato, com o nome escrito dentro
const FORMA = {
  Redonda: <circle cx="50" cy="40" r="35" />,
  Retangular: <rect x="6" y="12" width="88" height="56" rx="7" />,
  Coração: (
    <path d="M50 74C22 56 5 42 5 25 5 12 15 4 27 4c10 0 18 6 23 14C55 10 63 4 73 4c12 0 22 8 22 21 0 17-17 31-45 49Z" />
  ),
}
const LIMITE_RECHEIO = 2

// Calda de chocolate escorrendo na borda de baixo do bloco de chocolate
// [x do meio, meia largura, comprimento] de cada gota
const GOTAS = [
  [372, 9, 20],
  [318, 6, 10],
  [262, 10, 28],
  [204, 6, 12],
  [150, 9, 22],
  [96, 6, 14],
  [40, 10, 26],
]
// faixa de cima com 10 de altura (b); a calda fina (b = 2) é a que brota
// pra cima no bloco de chocolate, sem virar um degrau grosso
const caldaCom = (b) =>
  `M0 0H400V${b}` +
  GOTAS.map(
    ([x, w, l]) =>
      `L${x + w} ${b}C${x + w} ${b + l * 0.6} ${x + w * 0.9} ${b + l} ${x} ${b + l}C${x - w * 0.9} ${b + l} ${x - w} ${b + l * 0.6} ${x - w} ${b}`,
  ).join('') +
  `L0 ${b}Z`
const CALDA = caldaCom(10)
const CALDA_FINA = caldaCom(2)
// Tamanho pelo número de fatias (a Rita muda no painel)
const legendaTam = (tams, i) =>
  i === tams.length - 1 && tams.length > 1
    ? `${tams[i].f} fatias ou mais`
    : `até ${tams[i].f} fatias`
// Andares do desenho de lado [largura, altura]: cresce com as fatias,
// e de 50 fatias pra cima vira torta de 2 andares
function andaresDe(f) {
  if (f >= 50)
    return [
      [68, 24],
      [44, 20],
    ]
  return [[Math.min(66, 28 + f * 0.95), Math.min(32, 14 + f * 0.45)]]
}
function BoloTam({ f }) {
  const andares = andaresDe(f)
  let base = 58
  const partes = andares.map(([w, h], k) => {
    const x = 40 - w / 2
    const topo = base - h
    base = topo
    return (
      <g key={k}>
        <rect
          x={x}
          y={topo}
          width={w}
          height={h}
          rx="3"
          className="ri-bolo__massa"
        />
        <rect
          x={x}
          y={topo + h * 0.55}
          width={w}
          height="2.6"
          className="ri-bolo__recheio"
        />
        <rect
          x={x - 1}
          y={topo - 1}
          width={w + 2}
          height="6"
          rx="3"
          className="ri-bolo__cobertura"
        />
        {[0.2, 0.45, 0.72].map((p) => (
          <ellipse
            key={p}
            cx={x + w * p}
            cy={topo + 6}
            rx="2.2"
            ry="3.2"
            className="ri-bolo__cobertura"
          />
        ))}
      </g>
    )
  })
  const [wTopo] = andares[andares.length - 1]
  return (
    <svg className="ri-bolo" viewBox="0 -2 80 66" aria-hidden="true">
      <ellipse
        cx="40"
        cy="59.5"
        rx={andares[0][0] / 2 + 7}
        ry="3"
        className="ri-bolo__prato"
      />
      {partes}
      <g className="ri-bolo__vela">
        <rect x="38.8" y={base - 10} width="2.4" height="10" rx="1" />
        <ellipse cx="40" cy={base - 13} rx="2.2" ry="3.4" />
      </g>
      {wTopo > 40 &&
        [-1, 1].map((l) => (
          <circle
            key={l}
            cx={40 + (l * wTopo) / 4}
            cy={base + 2.5}
            r="1"
            className="ri-bolo__confeito"
          />
        ))}
    </svg>
  )
}

// Vista de cima: a torta no formato escolhido, já cortada nas fatias do tamanho
const CORACAO =
  'M50 74C22 56 5 42 5 25 5 12 15 4 27 4c10 0 18 6 23 14C55 10 63 4 73 4c12 0 22 8 22 21 0 17-17 31-45 49Z'
// Aumenta o caminho do coração mexendo nos números (sem transform),
// pra borda de confeito ficar do mesmo tamanho em toda torta
function escalaCaminho(d, k, x0, y0) {
  return d.replace(/([A-Za-z])([^A-Za-z]*)/g, (_, cmd, nums) => {
    const v = (nums.match(/-?[\d.]+/g) || []).map(Number)
    const abs = cmd === cmd.toUpperCase()
    return (
      cmd +
      v
        .map((n, i) => (abs ? n * k + (i % 2 ? y0 : x0) : n * k).toFixed(1))
        .join(' ')
    )
  })
}
function cortes(formato, f, s) {
  const cx = 110
  const cy = 84
  const linhas = []
  const aneis = []
  if (formato === 'Redonda') {
    const R = 74 * s
    const qtd =
      f <= 16
        ? [f]
        : f < 50
          ? [Math.round(f * 0.32), f - Math.round(f * 0.32)]
          : [
              Math.round(f * 0.15),
              Math.round(f * 0.32),
              f - Math.round(f * 0.15) - Math.round(f * 0.32),
            ]
    qtd.forEach((n, j) => {
      const r0 = j ? (R * j) / qtd.length : 0
      const r1 = (R * (j + 1)) / qtd.length
      if (j) aneis.push(r0)
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n + j * 0.35 - Math.PI / 2
        linhas.push([
          cx + r0 * Math.cos(a),
          cy + r0 * Math.sin(a),
          cx + r1 * Math.cos(a),
          cy + r1 * Math.sin(a),
        ])
      }
    })
    return { forma: <circle cx={cx} cy={cy} r={R} />, linhas, aneis, cx, cy }
  }
  if (formato === 'Retangular') {
    const W = 186 * s
    const H = W / 1.55
    let melhor = [1, f, Infinity]
    for (let r = 1; r <= 12; r++) {
      const c = Math.max(1, Math.round(f / r))
      const nota = Math.abs(r * c - f) * 3 + Math.abs(c / r - 1.55)
      if (nota < melhor[2]) melhor = [r, c, nota]
    }
    const [r, c] = melhor
    const x0 = cx - W / 2
    const y0 = cy - H / 2
    for (let i = 1; i < c; i++)
      linhas.push([x0 + (W * i) / c, y0, x0 + (W * i) / c, y0 + H])
    for (let i = 1; i < r; i++)
      linhas.push([x0, y0 + (H * i) / r, x0 + W, y0 + (H * i) / r])
    return {
      forma: <rect x={x0} y={y0} width={W} height={H} rx={8 * s} />,
      linhas,
      aneis,
      cx,
      cy,
    }
  }
  // coração: grade cortada no contorno do coração
  const k = 1.95 * s
  const x0 = cx - 50 * k
  const y0 = cy - 39 * k
  const lado = Math.sqrt((0.62 * 90 * k * 70 * k) / f)
  for (let x = x0 + 5 * k + lado; x < x0 + 95 * k; x += lado)
    linhas.push([x, y0, x, y0 + 76 * k])
  for (let y = y0 + 4 * k + lado; y < y0 + 74 * k; y += lado)
    linhas.push([x0, y, x0 + 100 * k, y])
  return {
    forma: <path d={escalaCaminho(CORACAO, k, x0, y0)} />,
    linhas,
    aneis,
    cx,
    cy,
  }
}
function TortaDeCima({ formato, tam }) {
  const id = useId()
  const f = tam?.f || 0
  const s = 0.6 + 0.4 * Math.min(1, (f || 25) / 60)
  const { forma, linhas, aneis, cx, cy } = cortes(formato, f || 1, s)
  return (
    <div className="ri-cima">
      <svg viewBox="0 0 220 168" aria-hidden="true">
        <defs>
          <clipPath id={id}>{forma}</clipPath>
        </defs>
        <ellipse
          cx={cx}
          cy={cy + 8}
          rx={98 * s}
          ry={70 * s}
          className="ri-cima__prato"
        />
        <g className="ri-cima__torta">{forma}</g>
        {f > 0 && (
          <g
            key={`${formato}-${f}`}
            clipPath={`url(#${id})`}
            className="ri-cima__cortes"
          >
            {aneis.map((r, i) => (
              <circle key={`a${i}`} cx={cx} cy={cy} r={r} pathLength="1" />
            ))}
            {linhas.map(([x1, y1, x2, y2], i) => (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                pathLength="1"
                style={{ animationDelay: `${Math.min(i * 18, 500)}ms` }}
              />
            ))}
          </g>
        )}
        <g className="ri-cima__borda">{forma}</g>
      </svg>
      <p>
        {f ? (
          <>
            <b>
              {formato} · {tam.n}
            </b>
            <span>vista de cima, cortada em {f} fatias</span>
          </>
        ) : (
          <span>Escolha o tamanho pra ver as fatias da sua torta</span>
        )}
      </p>
    </div>
  )
}

// Cor de cada recheio pelo nome (vale pros que a Rita criar no painel)
function corRecheio(n) {
  const cores = [
    [/morang|framb|frut.*verm|cereja/i, '#e0435e'],
    [/brigadeir|chocolat|prest|cacau|nutel|trufa/i, '#6b3a2a'],
    [/doce de leite|caramel|paçoc|amendo/i, '#c98a3e'],
    [/nozes|castanh|nozes/i, '#a0714f'],
    [/abacax|maracuj|limã|limao/i, '#f2c23a'],
    [/coco|ninho|leite|branc|baunilh/i, '#efd9b4'],
    [/uva|amora|mirtil/i, '#7d3a8c'],
  ]
  return (cores.find(([r]) => r.test(n)) || [0, '#f08db4'])[1]
}
// Textura de cada recheio pelo nome: pedaços de fruta, granulado, raspas
// de coco ou só o creme liso com um rodamoinho
function texturaRecheio(n) {
  if (/morang|abacax|framb|cereja|uva|amora|pêssego|pessego|frut/i.test(n))
    return 'pedacos'
  if (/prest|coco/i.test(n)) return 'raspas'
  if (/brigadeir|chocolat|cacau|nutel|trufa|paçoc|nozes|castanh/i.test(n))
    return 'granulado'
  return 'creme'
}
const COR_PEDACO = (n) =>
  /abacax|pêssego|pessego/i.test(n)
    ? '#f7d35c'
    : /uva|amora/i.test(n)
      ? '#5b2463'
      : '#c8243f'
// número "aleatório" mas sempre igual (pros pedacinhos não pularem)
const sorte = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
// Marcas da textura dentro de uma faixa (x0..x1, y0..y1)
function marcas(n, x0, x1, y0, y1, semente) {
  const tipo = texturaRecheio(n)
  const qtd = Math.round((x1 - x0) / (tipo === 'creme' ? 60 : 9))
  const h = y1 - y0
  return Array.from({ length: qtd }, (_, i) => {
    const x = x0 + ((i + sorte(semente + i)) * (x1 - x0)) / qtd
    const y = y0 + h * (0.25 + sorte(semente + i * 7) * 0.5)
    if (tipo === 'pedacos')
      return (
        <rect
          key={i}
          x={x - 2.6}
          y={y - 2}
          width="5.2"
          height="4"
          rx="1.6"
          fill={COR_PEDACO(n)}
        />
      )
    if (tipo === 'granulado')
      return (
        <rect
          key={i}
          x={x - 2}
          y={y - 0.8}
          width="4"
          height="1.6"
          rx="0.8"
          fill="#2f1912"
          transform={`rotate(${sorte(semente + i * 3) * 160 - 80} ${x} ${y})`}
        />
      )
    if (tipo === 'raspas')
      return (
        <path
          key={i}
          d={`M${x - 2.5} ${y + 1}q2.5 -3 5 0`}
          stroke="#fffaf2"
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
        />
      )
    return (
      <path
        key={i}
        d={`M${x - 10} ${y}c4 -3 8 3 12 0s8 -3 10 0`}
        stroke="#ffffff88"
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
    )
  })
}
const COR_MASSA = {
  branca: '#f6dfbd',
  chocolate: '#6b3a2a',
  mesclada: '#f6dfbd',
  red: '#a8323e',
  cenoura: '#e9a24a',
}

// Fatia montada com o que a pessoa escolheu: massa na cor dela e cada
// recheio numa camada com a textura do sabor. Desenho de frente com a
// lateral em perspectiva, cobertura e rosinha em cima.
function FatiaMontada({ massa, recheios }) {
  const cor = corMassa(massa || '')
  const fundo = COR_MASSA[cor]
  const n = recheios.length
  // de baixo pra cima: massa, recheio, massa, recheio, ..., massa
  const camadas = [['m']]
  recheios.forEach((r) => camadas.push(['r', r], ['m']))
  const pesos = camadas.map(([t]) => (t === 'm' ? 3 : 2))
  const total = pesos.reduce((a, b) => a + b, 0)
  const topo = 58
  const base = 132
  let y = base
  const faixas = camadas.map(([t, r], i) => {
    const h = ((base - topo) * pesos[i]) / total
    y -= h
    return { t, r, y0: y, y1: y + h, i }
  })
  const desenha = (x0, x1, lado) =>
    faixas.map(({ t, r, y0, y1, i }) =>
      t === 'm' ? (
        <g key={`${lado}m${i}`}>
          <rect
            x={x0}
            y={y0}
            width={x1 - x0}
            height={y1 - y0 + 0.4}
            fill={fundo}
          />
          {cor === 'mesclada' && (
            <path
              d={`M${x0} ${y0 + (y1 - y0) * 0.55}c14 -6 22 6 36 0s22 -6 36 0 22 6 36 0 22 -6 36 0v${(y1 - y0) * 0.3}c-14 4 -22 -4 -36 0s-22 4 -36 0 -22 -4 -36 0 -22 4 -36 0Z`}
              fill="#6b3a2a"
            />
          )}
          {[...Array(Math.round((x1 - x0) / 7))].map((_, k) => (
            <circle
              key={k}
              cx={x0 + 3 + k * 7 + sorte(i * 31 + k) * 3}
              cy={y0 + (y1 - y0) * (0.3 + sorte(i * 17 + k) * 0.4)}
              r="0.9"
              fill="#00000018"
            />
          ))}
        </g>
      ) : (
        <g key={`${lado}r${i}-${r}`} className="ri-camada">
          <rect
            x={x0}
            y={y0}
            width={x1 - x0}
            height={y1 - y0 + 0.4}
            fill={corRecheio(r)}
          />
          {marcas(r, x0, x1, y0, y1, i * 13 + (lado === 'l' ? 5 : 0))}
        </g>
      ),
    )
  const id = useId()
  return (
    <svg
      className="ri-montada"
      viewBox="0 0 200 150"
      role="img"
      aria-label={`Fatia de massa ${massa}${n ? ` com ${recheios.join(' e ')}` : ''}`}
    >
      <defs>
        <clipPath id={`${id}l`}>
          <path d="M150 58 L185 40 L185 116 L150 132 Z" />
        </clipPath>
      </defs>
      <ellipse
        cx="108"
        cy="136"
        rx="92"
        ry="11"
        className="ri-montada__prato"
      />
      {/* frente */}
      <g>{desenha(30, 150, 'f')}</g>
      {/* lateral em perspectiva, mais escura */}
      <g clipPath={`url(#${id}l)`}>
        <g transform="matrix(1 -0.514 0 1 0 77.1)">{desenha(150, 186, 'l')}</g>
        <rect x="148" y="30" width="40" height="110" fill="#00000026" />
      </g>
      {/* cobertura: topo, faixa da frente com escorridos e rosinhas */}
      <path d="M30 58 L65 40 L185 40 L150 58 Z" className="ri-montada__cob" />
      <path
        d="M150 58 L185 40 L185 46 L150 64 Z"
        className="ri-montada__cob ri-montada__cob--lado"
      />
      <path
        d="M30 56h120v8c-6 0-6 7-12 7s-6-7-12-7-5 10-11 10-6-10-12-10-6 6-12 6-6-6-12-6-6 8-12 8-6-8-12-8-6 5-12 5-6-5-13-5Z"
        className="ri-montada__cob"
      />
      {[70, 102, 134].map((x, k) => (
        <g key={x} transform={`translate(${x} ${46 - k * 1.5})`}>
          <circle r="7" className="ri-montada__rosa" />
          <path
            d="M-3.5 0a3.5 3.5 0 1 1 3.5 3.5"
            className="ri-montada__rosa-miolo"
          />
        </g>
      ))}
      {[48, 88, 120, 160].map((x, k) => (
        <circle
          key={x}
          cx={x}
          cy={52 - (x > 150 ? 8 : 0) + (k % 2)}
          r="1.4"
          className="ri-montada__perola"
        />
      ))}
    </svg>
  )
}

// Bolinha com a cor e a textura do recheio (no cartão de cada sabor)
function SaborBolinha({ n }) {
  const id = useId()
  return (
    <svg className="ri-bolinha" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <circle cx="20" cy="20" r="18" />
        </clipPath>
      </defs>
      <circle cx="20" cy="20" r="18" fill={corRecheio(n)} />
      <g clipPath={`url(#${id})`}>
        {marcas(n, 0, 40, 4, 18, 3)}
        {marcas(n, 0, 40, 18, 34, 9)}
      </g>
      <ellipse
        cx="14"
        cy="12"
        rx="6"
        ry="3.5"
        fill="#ffffff55"
        transform="rotate(-25 14 12)"
      />
    </svg>
  )
}

// Fotos dos recheios feitas no Flow. Recheio novo criado no painel fica
// sem foto e mostra a bolinha com a cor do sabor.
const FOTOS_RECHEIO = [
  'abacaxi-com-coco',
  'doce-de-leite',
  'prestigio',
  'brigadeiro',
  'morango',
  'ninho',
]
const fotoRecheio = (n) => {
  const slug = n
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
  return FOTOS_RECHEIO.includes(slug) ? `/fotos/recheio-${slug}.webp` : null
}

// Chuva de confete (granulado colorido) na tela de confirmação
const CONFETE = Array.from({ length: 34 }, (_, i) => ({
  x: sorte(i * 3 + 1) * 100,
  d: sorte(i * 5 + 2) * 0.9,
  t: 1.8 + sorte(i * 7 + 3) * 1.6,
  r: sorte(i * 11 + 4) * 360,
  c: ['#b12d63', '#f08db4', '#c79b4a', '#6b3a2a', '#fff4ea', '#e2558f'][i % 6],
}))
// Língua de sogra (foto do Flow recortada): o tubo vai aparecendo a
// partir do bocal e a ponta enrolada com a pena anda junto, como se
// alguém soprasse. Sopra duas vezes e volta pro canto.
function LinguaDeSogra({ lado }) {
  return (
    <div className={`ri-sogra ri-sogra--${lado}`}>
      <img className="ri-sogra__corpo" src="/fotos/sogra-corpo.webp" alt="" />
      <img className="ri-sogra__ponta" src="/fotos/sogra-ponta.webp" alt="" />
    </div>
  )
}

function Confete() {
  return (
    <div className="ri-confete" aria-hidden="true">
      <LinguaDeSogra lado="esq" />
      <LinguaDeSogra lado="dir" />
      {CONFETE.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.x}%`,
            background: p.c,
            animationDelay: `${p.d}s`,
            animationDuration: `${p.t}s`,
            '--giro': `${p.r}deg`,
          }}
        />
      ))}
    </div>
  )
}

// Granulado que espirra quando escolhe o recheio
const ESTOURO = [0, 45, 90, 135, 180, 225, 270, 315]

// Cor da massa pelo nome (a Rita pode criar outras no painel)
function corMassa(n) {
  if (/mescl|marm/i.test(n)) return 'mesclada'
  if (/choc|cacau|nega|preta/i.test(n)) return 'chocolate'
  if (/red|velvet|vermelh/i.test(n)) return 'red'
  if (/cenour/i.test(n)) return 'cenoura'
  return 'branca'
}
// Massa vista de perto: o miolo cortado, com a casquinha dourada em
// cima, os furinhos do fermento e o mármore na mesclada. Se um dia
// vierem fotos do Flow, entram em FOTOS_MASSA (public/fotos/massa-*.webp).
const FOTOS_MASSA = []
const slug = (n) =>
  n
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
const MIOLO = {
  branca: ['#f8e4c2', '#fff3dc', '#d79a52'],
  chocolate: ['#5e301f', '#7a4330', '#3a1b10'],
  mesclada: ['#f8e4c2', '#fff3dc', '#d79a52'],
  red: ['#a3283a', '#c2414f', '#6d1622'],
  cenoura: ['#eaa24c', '#f6c27a', '#b86c22'],
}
function MioloMassa({ n }) {
  const cor = corMassa(n)
  const [base, luz, casca] = MIOLO[cor]
  const id = useId()
  return (
    <svg className="ri-miolo" viewBox="0 0 160 110" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}l`} cx="35%" cy="40%" r="75%">
          <stop offset="0" stopColor={luz} />
          <stop offset="1" stopColor={base} />
        </radialGradient>
      </defs>
      <rect width="160" height="110" fill={`url(#${id}l)`} />
      {cor === 'mesclada' && (
        <g fill="#5e301f" opacity="0.92">
          <path d="M-5 52c20-16 34 8 54-4s30-22 52-6 34 10 64-6v16c-26 18-42 6-62-6s-34 4-52 14-36-4-56 8Z" />
          <path
            d="M-5 88c22-8 30 6 50 0s26-14 44-6 30 8 76-4v10c-40 14-56 4-74-2s-30 10-50 10-28-8-46 0Z"
            opacity="0.8"
          />
        </g>
      )}
      {/* furinhos do miolo */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = sorte(i * 3 + 7) * 160
        const y = 18 + sorte(i * 5 + 11) * 92
        const r = 0.8 + sorte(i * 7 + 13) * 2.2
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={r * 1.3}
            ry={r}
            fill="#00000024"
            transform={`rotate(${sorte(i) * 60 - 30} ${x} ${y})`}
          />
        )
      })}
      {Array.from({ length: 28 }, (_, i) => (
        <circle
          key={i}
          cx={sorte(i * 13 + 2) * 160}
          cy={20 + sorte(i * 17 + 5) * 88}
          r="0.9"
          fill="#ffffff55"
        />
      ))}
      {/* casquinha dourada em cima */}
      <path
        d="M0 0h160v13c-12 3-20-2-32 1s-20 3-32 0-20-2-32 1-22 2-34-1-20 0-30 2Z"
        fill={casca}
      />
    </svg>
  )
}

const PASSOS = [
  [CakeSlice, 'Escolha a torta', 'Um modelo daqui ou a sua ideia.'],
  [CalendarHeart, 'Marque a data', 'Só aparecem os dias que ela ainda pega.'],
  [Wallet, 'Sinal de 50%', 'No Pix. É ele que confirma a encomenda.'],
  [Heart, 'Retire e festeje', 'O restante você paga na retirada.'],
]
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]
const DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const ANTECEDENCIA = 3 // dias

const chave = (d) => d.toDateString()
// dia "lotado" de mentira, mas sempre igual
const lotado = (d) => (d.getDate() * 7 + d.getMonth()) % 6 === 0
const mascaraFone = (t) => {
  const d = t.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
const mascaraCpf = (t) =>
  t
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
// CPF: por enquanto aceita qualquer número com 11 dígitos (sem conferir
// os dígitos verificadores, pra dar pra testar com número inventado)
const cpfValido = (t) => t.replace(/\D/g, '').length === 11

// Cadastro dos clientes e o CPF de quem está usando este celular, salvos
// no navegador (no site de verdade vão pro banco da Rita)
const lerJson = (k, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? padrao
  } catch {
    return padrao
  }
}
const clientes = () => lerJson('tr-clientes', {})
function salvaCliente(c) {
  localStorage.setItem(
    'tr-clientes',
    JSON.stringify({ ...clientes(), [c.cpf]: { nome: c.nome, fone: c.fone } }),
  )
}
const cpfDoAparelho = () => localStorage.getItem('tr-eu') || ''
const lembraCpf = (cpf) =>
  cpf ? localStorage.setItem('tr-eu', cpf) : localStorage.removeItem('tr-eu')

// Onde retira a torta (aparece depois do Pix e em Meus pedidos)
const RETIRADA = {
  local: 'Casa da Rita',
  endereco: 'Rua Exemplo, 123 · Centro', // TROCAR pelo endereço da Rita
  obs: 'Toque a campainha. Se atrasar, avise no WhatsApp.',
}
const mapaRetirada = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RETIRADA.endereco)}`
function Retirada({ quando, entrega }) {
  if (entrega)
    return (
      <div className="ri-retirada">
        <span className="ri-retirada__ic">
          <Truck size={18} />
        </span>
        <div>
          <small>Entrega a combinar</small>
          <b>Vai até você</b>
          <span>{entrega}</span>
          {quando && <span>{quando}</span>}
          <em>A Rita combina o valor e o horário da entrega pelo WhatsApp.</em>
        </div>
      </div>
    )
  return (
    <div className="ri-retirada">
      <span className="ri-retirada__ic">
        <MapPin size={18} />
      </span>
      <div>
        <small>Onde retirar</small>
        <b>{RETIRADA.local}</b>
        <span>{RETIRADA.endereco}</span>
        {quando && <span>{quando}</span>}
        <em>{RETIRADA.obs}</em>
        <a href={mapaRetirada()} target="_blank" rel="noopener noreferrer">
          Abrir no mapa
        </a>
      </div>
    </div>
  )
}

function Marca() {
  return (
    <span className="ri-marca">
      <i aria-hidden="true">
        <img src="/fotos/marca-r.webp" alt="" />
      </i>
      <span>
        <b>Tortas da Rita</b>
        <small>confeitaria · há 12 anos</small>
      </span>
    </span>
  )
}

// Calda de chocolate pendurada no cabeçalho, com pingos que se soltam e caem
// [x em %, ponta da gota em %, atraso, duração] (x e ponta batem com o CALDA)
const PINGOS = [
  [93, 75, 0, 6.2],
  [79.5, 50, 3.1, 4.8],
  [65.5, 95, 1.6, 7],
  [51, 55, 4.4, 5.2],
  [37.5, 80, 0.7, 5.6],
  [24, 60, 2.6, 4.6],
  [10, 90, 3.7, 6.6],
]
// reflexo de luz em cada gota da calda (dá o brilho de ganache)
const BRILHOS = GOTAS.map(([x, w, l]) => [
  x - w * 0.4,
  10 + l * 0.55,
  w * 0.22,
  l * 0.2,
])
function Escorre({ extra = '', fina = false }) {
  return (
    <div className={`ri-escorre ${extra}`} aria-hidden="true">
      {[0, 1, 2, 3].map((k) => (
        <span key={k}>
          <svg viewBox="0 0 400 40" preserveAspectRatio="none">
            <path d={fina ? CALDA_FINA : CALDA} />
            {BRILHOS.map(([x, y, rx, ry]) => (
              <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} />
            ))}
          </svg>
          {/* dois grupos: um só cai e outro só sobe; aparece o grupo da
              direção em que a página está indo, então nenhuma gota vira no ar */}
          {['cai', 'sobe'].map((g, n) => (
            <b key={g} className={`ri-pingos ri-pingos--${g}`}>
              {PINGOS.map(([x, y, a, d], i) => (
                <i
                  key={i}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    animationDelay: `${a + k * 0.9 + n * 1.7}s`,
                    animationDuration: `${d}s`,
                  }}
                />
              ))}
            </b>
          ))}
        </span>
      ))}
    </div>
  )
}

// WhatsApp que recebe as mensagens. TESTE: número do Daniel.
// Antes de entregar, voltar pro da Rita: '5555996269461'
const ZAP_RITA = '5555991975065'
// Chave Pix da Rita (exemplo: o celular dela)
const PIX_CHAVE = '(55) 99626-9461'
// Mensagem organizada em blocos (o *texto* sai em negrito no WhatsApp)
function resumoPedido(p, abertura) {
  const [modelo, tam] = p.titulo.split(' · ')
  const linhas = [`Oi, Rita! Aqui é *${p.completo}* 🎂`, '', ...abertura, '']
  linhas.push('*MINHA ENCOMENDA*')
  linhas.push(`🎂 Torta: ${modelo}`)
  if (tam)
    linhas.push(
      `📏 Tamanho: ${tam}${p.fatias ? ` (até ${p.fatias} fatias)` : ''}`,
    )
  if (p.massa) {
    linhas.push(`🧁 Massa: ${p.massa}`)
    linhas.push('🍓 Recheios:')
    p.recheios.forEach((r, i) =>
      linhas.push(`   • ${r}${i === LIMITE_RECHEIO ? ' (extra)' : ''}`),
    )
  } else linhas.push(`🧁 Sabor: ${p.detalhe.split(' · ')[0]}`)
  if (p.tema) linhas.push(`🎨 Tema: ${p.tema}`)
  if (p.obs) linhas.push(`📝 Obs.: ${p.obs}`)
  linhas.push('')
  if (p.entrega) {
    linhas.push(`🚗 Entrega: ${p.quando} (valor a combinar)`)
    linhas.push(`📍 Endereço: ${p.entrega}`)
  } else {
    linhas.push(`📅 Retirada: ${p.quando}`)
    linhas.push(`📍 Local: ${RETIRADA.local} · ${RETIRADA.endereco}`)
  }
  return `https://api.whatsapp.com/send?phone=${ZAP_RITA}&text=${encodeURIComponent(linhas.join('\n'))}`
}
// Depois de pagar: manda o pedido e avisa que o comprovante vai em seguida
const mensagemPago = (p) =>
  resumoPedido(p, [
    'Fiz minha encomenda pelo site e já paguei o *sinal de 50%* no Pix.',
    'O comprovante vai logo abaixo 👇',
  ])
// Antes de pagar: pergunta o valor
const mensagemValor = (p) =>
  resumoPedido(p, [
    'Fiz minha encomenda pelo site. *Qual fica o valor* pra eu pagar o sinal?',
  ])

// Massa numa linha e os recheios em lista embaixo, cada um com a cor
function Composicao({ massa, recheios }) {
  return (
    <dl className="ri-comp">
      <div>
        <dt>Massa</dt>
        <dd>
          <span style={{ '--sabor': COR_MASSA[corMassa(massa)] }}>{massa}</span>
        </dd>
      </div>
      <div>
        <dt>{recheios.length > 1 ? 'Recheios' : 'Recheio'}</dt>
        <dd>
          <ul>
            {recheios.map((r, i) => (
              <li key={r} style={{ '--sabor': corRecheio(r) }}>
                {r}
                {i === LIMITE_RECHEIO && <small>extra</small>}
              </li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  )
}

// Encomenda em etapas: como continuar → torta → data → dados → revisão
function Encomenda({ inicio, cardapio, onVoltar, onConfirmar }) {
  const { massas, recheios: RECHEIOS, tamanhos } = cardapio
  const [passo, setPasso] = useState(0)
  const [login, setLogin] = useState(false)
  const [entrando, setEntrando] = useState(false)
  const [cpfLogin, setCpfLogin] = useState(cpfDoAparelho)
  const achado = clientes()[cpfLogin]
  const [t, setT] = useState({
    modelo: inicio.modelo || null,
    formato: 'Redonda',
    tamanho: null,
    massa: cardapio.massas[0]?.n || '',
    recheios: [],
    extra: false, // recheio extra além dos 2 (valor a combinar)
    tema: '',
    obs: '', // recheio que não está na lista, tirar algo, etc.
  })
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const primeiro = new Date(hoje)
  primeiro.setDate(primeiro.getDate() + ANTECEDENCIA)
  const limite = new Date(hoje)
  limite.setDate(limite.getDate() + 75)
  const [mes, setMes] = useState(
    new Date(primeiro.getFullYear(), primeiro.getMonth(), 1),
  )
  const [dia, setDia] = useState(null)
  const [periodo, setPeriodo] = useState(null)
  // retirar com a Rita ou entrega (valor a combinar)
  const [receber, setReceber] = useState('retirar')
  const [endEntrega, setEndEntrega] = useState('')
  const entrega = receber === 'entrega' ? endEntrega.trim() : ''
  const [dados, setDados] = useState({ nome: '', cpf: '', fone: '' })
  const [salvar, setSalvar] = useState(true)
  const [aceite, setAceite] = useState(false)
  // Fatia flutuante no cantinho: aparece na primeira escolha de massa ou
  // recheio, pula a cada nova escolha e some quando o resumo de baixo
  // ("Sua fatia") já está na tela
  const [toque, setToque] = useState(0)
  const [suaNaTela, setSuaNaTela] = useState(false)
  const suaRef = useRef(null)
  useEffect(() => {
    const el = suaRef.current
    if (!el) return
    const ob = new IntersectionObserver(
      ([e]) => setSuaNaTela(e.isIntersecting),
      {
        threshold: 0.4,
      },
    )
    ob.observe(el)
    return () => ob.disconnect()
  }, [passo])

  const muda = (k, v) => {
    if (k === 'massa') setToque((n) => n + 1)
    setT((x) => ({ ...x, [k]: v }))
  }
  const sobe = () =>
    (document.querySelector('.demo__app') || window).scrollTo({ top: 0 })
  const vai = (p) => {
    setPasso(p)
    sobe()
  }
  const maxRecheio = LIMITE_RECHEIO + (t.extra ? 1 : 0)
  const recheio = (r) =>
    setToque((n) => n + 1) ||
    muda(
      'recheios',
      t.recheios.includes(r)
        ? t.recheios.filter((x) => x !== r)
        : [...t.recheios, r].slice(-maxRecheio),
    )
  const extra = () =>
    setT((x) => ({
      ...x,
      extra: !x.extra,
      recheios: x.extra ? x.recheios.slice(0, LIMITE_RECHEIO) : x.recheios,
    }))
  const nomesRecheio = t.recheios
    .map((r, i) => (i === LIMITE_RECHEIO ? `${r} (extra)` : r))
    .join(', ')
    .replace(/, ([^,]*)$/, ' e $1')

  const semSobrenome = dados.nome.trim() && !/\S+\s+\S+/.test(dados.nome.trim())
  const dadosOk =
    /\S+\s+\S+/.test(dados.nome.trim()) &&
    cpfValido(dados.cpf) &&
    dados.fone.replace(/\D/g, '').length >= 10
  const quando =
    dia &&
    `${DIA[dia.getDay()]} ${String(dia.getDate()).padStart(2, '0')}/${String(dia.getMonth() + 1).padStart(2, '0')} · ${periodo}`
  const modeloNome = t.modelo
    ? TORTAS.find((x) => x[0] === t.modelo)?.[1] || 'Minha ideia'
    : null

  // calendário do mês
  const dias = []
  for (let i = 0; i < mes.getDay(); i++) dias.push(null)
  const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  for (let i = 1; i <= fim; i++)
    dias.push(new Date(mes.getFullYear(), mes.getMonth(), i))

  const pode = [
    true,
    t.modelo && t.tamanho && t.recheios.length,
    dia && periodo && (receber === 'retirar' || endEntrega.trim().length > 5),
    dadosOk,
    aceite,
  ][passo]

  return (
    <div className="ag ri-enc">
      <div className="ag-cab">
        <button
          className="ag-voltar"
          onClick={() =>
            passo === 0 ? onVoltar() : vai(passo === 4 && login ? 2 : passo - 1)
          }
        >
          <ArrowLeft size={16} /> {passo === 0 ? 'Início' : 'Voltar'}
        </button>
        <h3>
          Minha <em>encomenda</em>
        </h3>
        <span className="ag-seguro">
          <LockKeyhole size={12} /> Área segura · seus dados ficam só com a Rita
        </span>
        {passo > 0 && (
          <ol className="ag-etapas" aria-label="Etapas">
            {['Torta', 'Data', 'Dados', 'Revisão'].map((n, i) => (
              <li
                key={n}
                className={
                  i + 1 < passo ? 'feita' : i + 1 === passo ? 'on' : ''
                }
              >
                <span>
                  {i + 1 < passo ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {passo === 0 && (
        <div className="ag-corpo">
          <p className="ag-rot">Como você quer continuar?</p>
          {!entrando ? (
            <button className="ag-modo" onClick={() => setEntrando(true)}>
              <UserCheck size={26} strokeWidth={1.7} />
              <b>Já sou cliente</b>
              <span>
                Entre com o seu CPF e os seus dados já vêm preenchidos
              </span>
            </button>
          ) : (
            <div className="ag-modo ri-login">
              <UserCheck size={26} strokeWidth={1.7} />
              <b>Já sou cliente</b>
              <label className="ag-campo">
                Seu CPF
                <input
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  value={cpfLogin}
                  onChange={(e) => setCpfLogin(mascaraCpf(e.target.value))}
                />
              </label>
              {cpfLogin.length === 14 && !achado && (
                <em className="ri-login__erro" role="alert">
                  CPF não encontrado. Confira os números ou faça a sua primeira
                  encomenda.
                </em>
              )}
              <button
                className="ri-bt ri-bt--p"
                disabled={!achado}
                onClick={() => {
                  setLogin(true)
                  setDados({ ...achado, cpf: cpfLogin })
                  vai(1)
                }}
              >
                Entrar <ArrowRight size={15} />
              </button>
            </div>
          )}
          <button
            className="ag-modo"
            onClick={() => {
              setLogin(false)
              setDados({ nome: '', cpf: '', fone: '' })
              vai(1)
            }}
          >
            <UserPlus size={26} strokeWidth={1.7} />
            <b>Minha primeira encomenda</b>
            <span>
              Sem precisar criar conta. Só pedimos nome completo e CPF pra
              anotar o seu pedido
            </span>
          </button>
        </div>
      )}

      {passo === 1 && (
        <div className="ag-corpo">
          <p className="ag-rot">1. Qual torta?</p>
          <div className="ri-modelos">
            {TORTAS.map(([id, n]) => (
              <button
                key={id}
                className={t.modelo === id ? 'on' : ''}
                onClick={() => muda('modelo', id)}
              >
                <img src={FOTO(id)} alt="" loading="lazy" />
                <b>{n}</b>
                {t.modelo === id && (
                  <i>
                    <Check size={13} strokeWidth={3} />
                  </i>
                )}
              </button>
            ))}
            <button
              className={`ri-ideia ${t.modelo === 'ideia' ? 'on' : ''}`}
              onClick={() => muda('modelo', 'ideia')}
            >
              <Sparkles size={22} strokeWidth={1.6} />
              <b>Tenho a minha ideia</b>
              <small>Descreva o tema abaixo</small>
            </button>
          </div>

          <p className="ag-rot">Formato</p>
          <div className="ri-formas">
            {FORMATOS.map((f) => (
              <button
                key={f}
                className={t.formato === f ? 'on' : ''}
                aria-pressed={t.formato === f}
                onClick={() => muda('formato', f)}
              >
                <svg viewBox="0 0 100 80" aria-hidden="true">
                  {FORMA[f]}
                  <text
                    x="50"
                    y={f === 'Coração' ? 37 : 45}
                    textLength={f === 'Retangular' ? 80 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {f}
                  </text>
                </svg>
                <span className="ri-esconde">{f}</span>
              </button>
            ))}
          </div>

          <p className="ag-rot">Tamanho</p>
          <TortaDeCima
            formato={t.formato}
            tam={tamanhos.find((x) => x.n === t.tamanho)}
          />
          <div className="ri-tam ri-tam--bolo">
            {tamanhos.map((x, i) => (
              <button
                key={x.n}
                className={t.tamanho === x.n ? 'on' : ''}
                onClick={() => muda('tamanho', x.n)}
                aria-pressed={t.tamanho === x.n}
              >
                <BoloTam f={x.f} />
                <b>{x.n}</b>
                <small>{legendaTam(tamanhos, i)}</small>
                <span className="ri-tam__barra" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, (x.f / 60) * 100)}%` }} />
                </span>
              </button>
            ))}
          </div>

          <p className="ag-rot">Massa</p>
          <div className="ri-massas">
            {massas.map((m) => (
              <button
                key={m.n}
                className={t.massa === m.n ? 'on' : ''}
                aria-pressed={t.massa === m.n}
                onClick={() => muda('massa', m.n)}
              >
                <span className="ri-massas__foto">
                  {FOTOS_MASSA.includes(slug(m.n)) ? (
                    <img src={`/fotos/massa-${slug(m.n)}.webp`} alt="" />
                  ) : (
                    <MioloMassa n={m.n} />
                  )}
                  <span className="ri-massas__ok">
                    {t.massa === m.n && <Check size={13} strokeWidth={3} />}
                  </span>
                </span>
                <b>{m.n}</b>
                {m.d && <small>{m.d}</small>}
              </button>
            ))}
          </div>

          <p className="ag-rot">
            Recheio (até {LIMITE_RECHEIO}
            {t.extra ? ' + 1 extra' : ''})
          </p>
          <div className="ri-recheios">
            {RECHEIOS.map((r) => {
              const on = t.recheios.includes(r.n)
              const foto = fotoRecheio(r.n)
              return (
                <button
                  key={r.n}
                  className={`${on ? 'on' : ''} ${foto ? 'com-foto' : ''}`}
                  aria-pressed={on}
                  onClick={() => recheio(r.n)}
                  style={{ '--sabor': corRecheio(r.n) }}
                >
                  <span className="ri-recheios__ok" aria-hidden="true">
                    {on && <Check size={12} strokeWidth={3} />}
                    {on && (
                      <span className="ri-estouro">
                        {ESTOURO.map((a, i) => (
                          <i
                            key={a}
                            style={{
                              '--a': `${a}deg`,
                              '--d': `${i % 2 ? 26 : 34}px`,
                            }}
                          />
                        ))}
                      </span>
                    )}
                  </span>
                  {foto ? (
                    <span className="ri-recheios__foto">
                      <img src={foto} alt="" loading="lazy" />
                    </span>
                  ) : (
                    <SaborBolinha n={r.n} />
                  )}
                  <b>{r.n}</b>
                  {r.d && <small>{r.d}</small>}
                </button>
              )
            })}
          </div>
          <button
            className={`ri-extra ${t.extra ? 'on' : ''}`}
            aria-pressed={t.extra}
            onClick={extra}
          >
            <span>{t.extra ? <Check size={13} strokeWidth={3} /> : '+'}</span>
            <b>Quero um recheio extra</b>
            <small>Um 3º recheio, com valor a combinar com a Rita</small>
          </button>

          <label className="ag-campo ri-tema ri-obs">
            <span>
              Observações do recheio <i>opcional</i>
            </span>
            <textarea
              rows={2}
              placeholder="Ex.: queria recheio de nozes, ou o prestígio sem coco ralado"
              value={t.obs}
              onChange={(e) => muda('obs', e.target.value)}
            />
            <small>
              Quer um sabor que não está aqui ou tirar alguma coisa? Escreve que
              a Rita vê se dá.
            </small>
          </label>

          <div className="ri-sua" ref={suaRef}>
            <FatiaMontada massa={t.massa} recheios={t.recheios} />
            <div>
              <b>
                Sua <em className="ag-pulsa">fatia</em>
              </b>
              <span>
                {t.recheios.length
                  ? `Massa ${t.massa.toLowerCase()} com ${t.recheios
                      .map((r) => r.toLowerCase())
                      .join(', ')
                      .replace(/, ([^,]*)$/, ' e $1')}`
                  : 'Escolha os recheios e veja a fatia se montando'}
              </span>
            </div>
          </div>

          <label className="ag-campo ri-tema">
            Tema, cores ou frase no topo
            <textarea
              rows={3}
              placeholder="Ex.: rosa e dourado, escrito Feliz 15 anos Laura"
              value={t.tema}
              onChange={(e) => muda('tema', e.target.value)}
            />
          </label>
          <p className="ag-aviso">
            Sabores de exemplo. No site de verdade, entram os sabores e a tabela
            de preços da Rita.
          </p>
        </div>
      )}

      {passo === 2 && (
        <div className="ag-corpo">
          <p className="ag-rot">2. Para quando?</p>
          <div className="ag-cal">
            <div className="ag-cal__cab">
              <button
                aria-label="Mês anterior"
                disabled={
                  mes <=
                  new Date(primeiro.getFullYear(), primeiro.getMonth(), 1)
                }
                onClick={() =>
                  setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))
                }
              >
                <ChevronLeft size={16} />
              </button>
              <b>
                {MESES[mes.getMonth()]} {mes.getFullYear()}
              </b>
              <button
                aria-label="Próximo mês"
                disabled={
                  mes >= new Date(limite.getFullYear(), limite.getMonth(), 1)
                }
                onClick={() =>
                  setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))
                }
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="ag-cal__grade">
              {SEMANA.map((s, i) => (
                <span key={i} className="ag-cal__sem">
                  {s}
                </span>
              ))}
              {dias.map((d, i) => {
                if (!d) return <span key={`v${i}`} />
                const cheio = d >= primeiro && lotado(d)
                return (
                  <button
                    key={i}
                    disabled={d < primeiro || d > limite || cheio}
                    className={`${dia && chave(d) === chave(dia) ? 'on' : ''} ${cheio ? 'ri-cheio' : ''}`}
                    aria-label={
                      cheio ? `${d.getDate()}, agenda cheia` : undefined
                    }
                    onClick={() => setDia(d)}
                  >
                    {d.getDate()}
                  </button>
                )
              })}
            </div>
          </div>
          <p className="ri-legenda">
            <i /> agenda cheia · encomendas com {ANTECEDENCIA} dias de
            antecedência
          </p>
          <p className="ag-rot">Como você quer receber?</p>
          <div className="ri-receber">
            <button
              className={receber === 'retirar' ? 'on' : ''}
              aria-pressed={receber === 'retirar'}
              onClick={() => setReceber('retirar')}
            >
              <MapPin size={22} strokeWidth={1.8} />
              <b>Retiro com a Rita</b>
              <small>{RETIRADA.local}</small>
            </button>
            <button
              className={receber === 'entrega' ? 'on' : ''}
              aria-pressed={receber === 'entrega'}
              onClick={() => setReceber('entrega')}
            >
              <Truck size={22} strokeWidth={1.8} />
              <b>Entrega</b>
              <small>Valor a combinar</small>
            </button>
          </div>
          {receber === 'entrega' && (
            <label className="ag-campo ri-tema ri-obs">
              <span>Endereço da entrega</span>
              <textarea
                rows={2}
                placeholder="Rua, número e bairro"
                value={endEntrega}
                onChange={(e) => setEndEntrega(e.target.value)}
              />
              <small>
                A Rita confirma se entrega no seu bairro e combina o valor pelo
                WhatsApp.
              </small>
            </label>
          )}
          <p className="ag-rot">
            {receber === 'entrega'
              ? 'Horário da entrega'
              : 'Horário da retirada'}
          </p>
          <div className="ri-tam ri-tam--2">
            {[
              ['Manhã', '9h às 12h'],
              ['Tarde', '14h às 18h'],
            ].map(([n, h]) => (
              <button
                key={n}
                className={periodo === n ? 'on' : ''}
                onClick={() => setPeriodo(n)}
              >
                <b>{n}</b>
                <small>{h}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {passo === 3 && (
        <div className="ag-corpo">
          <p className="ag-rot">3. Seus dados</p>
          {[
            ['nome', 'Nome completo', 'Nome e sobrenome', 'text', (v) => v],
            ['cpf', 'CPF', '000.000.000-00', 'numeric', mascaraCpf],
            ['fone', 'WhatsApp', '(55) 99999-9999', 'tel', mascaraFone],
          ].map(([k, rot, ph, modo, fmt]) => (
            <label key={k} className="ag-campo">
              {rot}
              <input
                inputMode={modo === 'text' ? undefined : modo}
                placeholder={ph}
                value={dados[k]}
                onChange={(e) =>
                  setDados((x) => ({ ...x, [k]: fmt(e.target.value) }))
                }
              />
            </label>
          ))}
          {semSobrenome && (
            <p className="ag-alerta" role="alert">
              Coloque o nome completo, com sobrenome.
            </p>
          )}
          <label className="ri-salvar">
            <input
              type="checkbox"
              checked={salvar}
              onChange={(e) => setSalvar(e.target.checked)}
            />
            Salvar meu cadastro pra próxima encomenda (entro só com o CPF)
          </label>
        </div>
      )}

      {passo === 4 && (
        <div className="ag-corpo">
          <p className="ag-rot">4. Confira a sua encomenda</p>
          <div className="ri-vitrine">
            <div className="ri-vitrine__foto">
              {TORTAS.some((x) => x[0] === t.modelo) ? (
                <img src={FOTO(t.modelo)} alt={modeloNome} />
              ) : (
                <TortaDeCima
                  formato={t.formato}
                  tam={tamanhos.find((x) => x.n === t.tamanho)}
                />
              )}
              <FatiaMontada massa={t.massa} recheios={t.recheios} />
            </div>
            <div className="ri-vitrine__txt">
              <small>Sua torta</small>
              <h3>{modeloNome}</h3>
              <p>
                {t.formato} · {t.tamanho}
                {tamanhos.find((x) => x.n === t.tamanho) &&
                  ` · até ${tamanhos.find((x) => x.n === t.tamanho).f} fatias`}
              </p>
              <Composicao massa={t.massa} recheios={t.recheios} />
              {t.tema && <p className="ri-vitrine__tema">“{t.tema}”</p>}
              {t.obs.trim() && (
                <p className="ri-vitrine__obs">
                  <b>Obs.:</b> {t.obs.trim()}
                </p>
              )}
              <p className="ri-vitrine__data">
                <CalendarHeart size={16} aria-hidden="true" />{' '}
                {entrega ? 'Entrega' : 'Retirada'} <b>{quando}</b>
              </p>
              {entrega && (
                <p className="ri-vitrine__obs">
                  <b>Endereço:</b> {entrega} · valor da entrega a combinar
                </p>
              )}
            </div>
          </div>
          <dl className="ag-resumo">
            <dt>Cliente</dt>
            <dd>{dados.nome}</dd>
            <dt>CPF</dt>
            <dd>***.{dados.cpf.slice(4, 7)}.***-**</dd>
          </dl>
          <div className="ag-regras">
            <b>Como a encomenda é confirmada</b>
            <ul>
              <li>A Rita confere e manda o valor pelo tamanho e decoração.</li>
              <li>O sinal de 50% no Pix confirma a sua data.</li>
              <li>O restante você paga na retirada.</li>
            </ul>
            <label>
              <input
                type="checkbox"
                checked={aceite}
                onChange={(e) => setAceite(e.target.checked)}
              />
              Li e concordo
            </label>
          </div>
        </div>
      )}

      {passo === 1 && toque > 0 && (
        <button
          className={`ri-flutua ${suaNaTela ? 'some' : ''}`}
          onClick={() =>
            suaRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            })
          }
          aria-label="Ver a sua fatia"
          tabIndex={suaNaTela ? -1 : 0}
        >
          <span className="ri-flutua__in" key={toque}>
            <FatiaMontada massa={t.massa} recheios={t.recheios} />
          </span>
          <small>
            Sua <em>fatia</em>
          </small>
        </button>
      )}

      {passo > 0 && (
        <div className="ag-barra">
          {passo < 4 ? (
            <button
              className="ag-bt"
              disabled={!pode}
              onClick={() => vai(passo === 2 && login ? 4 : passo + 1)}
            >
              Continuar
            </button>
          ) : (
            <button
              className="ag-bt"
              disabled={!pode}
              onClick={() => {
                if (salvar) {
                  salvaCliente(dados)
                  lembraCpf(dados.cpf)
                }
                onConfirmar({
                  nome: dados.nome,
                  cpf: dados.cpf,
                  fone: dados.fone,
                  titulo: `${modeloNome} · ${t.tamanho}`,
                  detalhe: `${t.massa} com ${nomesRecheio.toLowerCase()} · aguardando sinal de 50%`,
                  tema: t.tema.trim(),
                  obs: t.obs.trim(),
                  entrega,
                  quando,
                  // pra montar a tela de confirmação com a foto e a fatia
                  modelo: t.modelo,
                  formato: t.formato,
                  tamanho: t.tamanho,
                  fatias: tamanhos.find((x) => x.n === t.tamanho)?.f,
                  massa: t.massa,
                  recheios: t.recheios,
                })
              }}
            >
              Enviar encomenda
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// Meus pedidos: o cliente entra com o CPF e vê as encomendas dele, em
// que pé está cada uma e onde retirar
const PASSO_PEDIDO = {
  pendente: [1, 'Esperando o sinal', 'A Rita confere o Pix e confirma.'],
  confirmado: [2, 'Confirmada', 'Data garantida! A Rita já está nela.'],
  pronto: [3, 'Pronta pra retirar', 'Pode buscar no dia e horário marcados.'],
  atendido: [4, 'Retirada', 'Bom proveito! 🎉'],
  recusado: [0, 'Cancelada', 'Fale com a Rita se tiver dúvida.'],
}
function MeusPedidos({ pedidos, onVoltar, onEncomendar }) {
  const [cpf, setCpf] = useState(cpfDoAparelho)
  const [entrou, setEntrou] = useState(() => !!cpfDoAparelho())
  const meus = pedidos.filter((p) => p.cpf === cpf).reverse()
  const nome = clientes()[cpf]?.nome || meus[0]?.completo
  const sair = () => {
    lembraCpf('')
    setCpf('')
    setEntrou(false)
  }
  return (
    <div className="ag ri-enc ri-meus">
      <div className="ag-cab">
        <button className="ag-voltar" onClick={onVoltar}>
          <ArrowLeft size={16} /> Início
        </button>
        <h3>
          Meus <em>pedidos</em>
        </h3>
        <span className="ag-seguro">
          <LockKeyhole size={12} /> Só você vê, entrando com o seu CPF
        </span>
      </div>
      {!entrou ? (
        <div className="ag-corpo">
          <div className="ag-modo ri-login">
            <ClipboardList size={26} strokeWidth={1.7} />
            <b>Entre com o seu CPF</b>
            <label className="ag-campo">
              Seu CPF
              <input
                inputMode="numeric"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(mascaraCpf(e.target.value))}
              />
            </label>
            <button
              className="ri-bt ri-bt--p"
              disabled={!cpfValido(cpf)}
              onClick={() => {
                lembraCpf(cpf)
                setEntrou(true)
              }}
            >
              Ver meus pedidos <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className="ag-corpo">
          <div className="ri-meus__oi">
            <span>
              Oi{nome ? `, ${nome.split(' ')[0]}` : ''}!{' '}
              <small>CPF {cpf}</small>
            </span>
            <button onClick={sair}>
              <LogOut size={14} /> Sair
            </button>
          </div>
          {!meus.length && (
            <div className="ri-meus__vazio">
              <CakeSlice size={30} strokeWidth={1.5} />
              <b>Nenhuma encomenda com esse CPF ainda</b>
              <button className="ri-bt ri-bt--p" onClick={onEncomendar}>
                Fazer minha encomenda <ArrowRight size={15} />
              </button>
            </div>
          )}
          {meus.map((p) => {
            const [n, rot, txt] = PASSO_PEDIDO[p.st] || PASSO_PEDIDO.pendente
            return (
              <article key={p.id} className={`ri-meu ri-meu--${p.st}`}>
                <header>
                  <b>{p.titulo}</b>
                  <span className="ri-meu__st">{rot}</span>
                </header>
                {p.massa ? (
                  <Composicao massa={p.massa} recheios={p.recheios} />
                ) : (
                  <p className="ri-meu__det">{p.detalhe.split(' · ')[0]}</p>
                )}
                {p.tema && <p className="ri-meu__tema">“{p.tema}”</p>}
                {p.obs && (
                  <p>
                    <b>Obs.:</b> {p.obs}
                  </p>
                )}
                {n > 0 && (
                  <ol className="ri-meu__linha" aria-label="Andamento">
                    {['Sinal', 'Confirmada', 'Pronta', 'Retirada'].map(
                      (x, i) => (
                        <li key={x} className={i < n ? 'ok' : ''}>
                          <i />
                          <span>{x}</span>
                        </li>
                      ),
                    )}
                  </ol>
                )}
                <p className="ri-meu__txt">
                  {p.st === 'pendente' && p.avisou
                    ? 'Você avisou que pagou. A Rita confere o comprovante e confirma.'
                    : txt}
                </p>
                {p.st !== 'recusado' && p.st !== 'atendido' && (
                  <Retirada quando={p.quando} entrega={p.entrega} />
                )}
                <a
                  className="ri-meu__zap"
                  href={`https://api.whatsapp.com/send?phone=${ZAP_RITA}&text=${encodeURIComponent(`Oi, Rita! Aqui é ${p.completo || p.nome}. Sobre a minha encomenda: ${p.titulo} (${p.quando})`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={15} /> Falar com a Rita
                </a>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Cardápio em carrossel com busca e categorias, mais um espaço que a Rita
// configura depois pelo painel
function Cardapio({ onEscolher }) {
  const [busca, setBusca] = useState('')
  const [cat, setCat] = useState('Todas')
  const [ativo, setAtivo] = useState(0)
  const trilho = useRef(null)
  const parado = useRef(false)

  const termo = limpa(busca.trim())
  // cada palavra digitada precisa aparecer (plural vale: "rosas" acha "rosa")
  const palavras = termo
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => (p.length > 3 ? p.replace(/s$/, '') : p))
  const lista = CARDAPIO.filter((c) => {
    const texto = limpa(`${c.n} ${c.d} ${c.cat} ${c.tags}`)
    return (
      (cat === 'Todas' || c.cat === cat) &&
      palavras.every((p) => texto.includes(p))
    )
  })
  const buscar = (t) => {
    para()
    setBusca(t)
  }
  const cards = [...lista, ...(termo ? [] : [{ id: 'espaco' }])]

  // qual card está no meio do carrossel (é ele que mostra a fatia no celular)
  useEffect(() => {
    const t = trilho.current
    if (!t) return
    t.scrollTo({ left: 0 })
    setAtivo(0)
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => e.isIntersecting && setAtivo(+e.target.dataset.i)),
      { root: t, threshold: 0.75 },
    )
    t.querySelectorAll('[data-i]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [busca, cat])

  // anda sozinho de 4 em 4 s até a pessoa mexer (refs: a página re-renderiza
  // a cada troca de palavra do topo e não pode zerar o tempo)
  const estado = useRef({})
  estado.current = { ativo, total: cards.length }
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const i = setInterval(() => {
      const { ativo: a, total } = estado.current
      if (parado.current || total < 2) return
      vai((a + 1) % total)
    }, 4000)
    return () => clearInterval(i)
  }, [])

  function vai(i) {
    const t = trilho.current
    const el = t?.querySelector(`[data-i="${i}"]`)
    if (el)
      t.scrollTo({
        left:
          el.getBoundingClientRect().left -
          t.getBoundingClientRect().left +
          t.scrollLeft -
          (t.clientWidth - el.clientWidth) / 2,
        behavior: 'smooth',
      })
  }
  const para = () => (parado.current = true)

  return (
    <section className="ri-bloco ri-cardapio">
      <h4 className="ri-tit">
        Saídas da <em className="ag-pulsa">cozinha</em>
      </h4>
      <p className="ri-sub">
        Passe o dedo, ache a sua e veja a <em className="ri-cor">fatia</em>.
      </p>
      <div className="ri-busca">
        <label>
          <span className="ri-busca__ic">
            <Search size={16} aria-hidden="true" />
          </span>
          <input
            type="search"
            enterKeyHint="search"
            placeholder="Buscar torta"
            aria-label="Buscar torta por tema, cor, sabor ou ocasião"
            value={busca}
            onChange={(e) => buscar(e.target.value)}
          />
          {busca && (
            <button
              className="ri-busca__limpa"
              aria-label="Limpar busca"
              onClick={() => buscar('')}
            >
              <X size={15} />
            </button>
          )}
        </label>
        <p className="ri-busca__info" aria-live="polite">
          {busca.trim() ? (
            <>
              <b>{lista.length}</b>{' '}
              {lista.length === 1 ? 'torta encontrada' : 'tortas encontradas'}
            </>
          ) : (
            <>
              Tente:{' '}
              {SUGESTOES.map((t) => (
                <button key={t} onClick={() => buscar(t)}>
                  {t}
                </button>
              ))}
            </>
          )}
        </p>
      </div>
      <div className="ri-chips ri-cats">
        {CATS.map((c) => (
          <button
            key={c}
            className={cat === c ? 'on' : ''}
            onClick={() => {
              para()
              setCat(c)
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="ri-nada">
          <Sparkles size={22} strokeWidth={1.6} aria-hidden="true" />
          <b>Não achou &quot;{busca}&quot;?</b>
          <p>A Rita faz a sua ideia. Conte o tema na encomenda.</p>
          <button
            className="ri-bt ri-bt--p"
            onClick={() => onEscolher('ideia')}
          >
            Encomendar a minha ideia <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <>
          <div
            className="ri-carro"
            ref={trilho}
            onPointerDown={para}
            onWheel={para}
          >
            {cards.map((c, i) =>
              c.id === 'espaco' ? (
                <div key="espaco" data-i={i} className="ri-card ri-espaco">
                  <Sparkles size={26} strokeWidth={1.5} aria-hidden="true" />
                  <small>Em breve</small>
                  <b>Novidade da Rita</b>
                  <p>
                    Espaço livre pro que ela quiser mostrar: doces, bolo no
                    pote, kit festa. Ela troca pelo painel, quando quiser.
                  </p>
                </div>
              ) : (
                <button
                  key={c.id}
                  data-i={i}
                  className={`ri-card ${ativo === i ? 'ri-card--corta' : ''}`}
                  onClick={() => onEscolher(c.id)}
                >
                  <img src={FOTO(c.id)} alt={c.n} loading="lazy" />
                  <img
                    className="ri-card__fatia"
                    src={FOTO(`${c.id}-fatia`)}
                    alt={`Fatia da ${c.n}, mostrando o recheio`}
                    loading="lazy"
                  />
                  <em className="ri-card__cat">{c.cat}</em>
                  <span>
                    <b>{c.n}</b>
                    <small>{c.d}</small>
                    <i>
                      <span>Encomendar</span> <ArrowRight size={14} />
                    </i>
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="ri-pontos">
            {cards.map((c, i) => (
              <button
                key={c.id}
                aria-label={`Ir pro card ${i + 1}`}
                className={ativo === i ? 'on' : ''}
                onClick={() => {
                  para()
                  vai(i)
                }}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default function Rita({
  onEnviar,
  onMudar,
  pedidos = [],
  verPainel,
  cardapio,
}) {
  const [tela, setTela] = useState('inicio')
  const [inicio, setInicio] = useState({})
  const [pedido, setPedido] = useState(null)
  const [palavra, setPalavra] = useState(0)
  const [copiado, setCopiado] = useState(false)
  // Pix manual: aguardando → enviado (a pessoa pagou e mandou o
  // comprovante no WhatsApp; a Rita confere e confirma no painel)
  const [pix, setPix] = useState('aguardando')
  const [aviso, setAviso] = useState('')
  const [slide, setSlide] = useState(0)

  // Calda de chocolate estica enquanto a pessoa rola (descendo os pingos
  // caem, subindo eles vão pra cima) e volta ao normal quando para
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const raiz = document.documentElement
    let y = scrollY
    let tempo = performance.now()
    let atual = 1
    let solta
    let volta
    const rolou = () => {
      const agora = performance.now()
      const dy = scrollY - y
      const v = Math.abs(dy) / Math.max(16, agora - tempo)
      y = scrollY
      tempo = agora
      // descendo a calda escorre pra baixo; subindo ela vira e escorre
      // pra cima (a calda e os pingos)
      if (dy) {
        const dir = dy > 0 ? '1' : '-1'
        if (raiz.style.getPropertyValue('--ri-dir') !== dir) atual = 1
        raiz.style.setProperty('--ri-dir', dir)
        if (Math.abs(dy) > 3) raiz.style.setProperty('--ri-pingo', dir)
      }
      atual = Math.max(atual, 1 + Math.min(1.6, v * 1.6))
      raiz.style.setProperty('--ri-estica', atual.toFixed(2))
      clearTimeout(solta)
      clearTimeout(volta)
      solta = setTimeout(() => {
        atual = 1
        raiz.style.setProperty('--ri-estica', '1')
        raiz.style.setProperty('--ri-dir', '1')
      }, 180)
      // parado um tempinho, os pingos voltam a cair
      volta = setTimeout(() => raiz.style.setProperty('--ri-pingo', '1'), 1500)
    }
    addEventListener('scroll', rolou, { passive: true })
    return () => {
      removeEventListener('scroll', rolou)
      clearTimeout(solta)
      clearTimeout(volta)
      raiz.style.removeProperty('--ri-estica')
      raiz.style.removeProperty('--ri-dir')
      raiz.style.removeProperty('--ri-pingo')
    }
  }, [])

  // Fontes só desta demo (não pesam na home)
  useEffect(() => {
    const id = 'ri-fontes'
    if (document.getElementById(id)) return
    const l = document.createElement('link')
    l.id = id
    l.rel = 'stylesheet'
    l.href =
      'https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Playfair+Display:ital,wght@0,700;1,600&display=swap'
    document.head.appendChild(l)
  }, [])

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const i = setInterval(
      () => setPalavra((p) => (p + 1) % PALAVRAS.length),
      2200,
    )
    const j = setInterval(() => setSlide((p) => (p + 1) % TOPO.length), 3600)
    return () => {
      clearInterval(i)
      clearInterval(j)
    }
  }, [])

  const sobe = () =>
    (document.querySelector('.demo__app') || window).scrollTo({ top: 0 })
  function encomendar(dados = {}) {
    setInicio(dados)
    sobe()
    setTela('encomenda')
  }
  function avisa(t) {
    setAviso(t)
    setTimeout(() => setAviso(''), 2600)
  }
  // A encomenda vai pro painel na hora como pendente. Quando a pessoa
  // avisa que pagou, ela fica marcada pra Rita conferir o comprovante.
  function confirmar(e) {
    const id = onEnviar({
      nome: e.nome.split(' ')[0],
      completo: e.nome,
      cpf: e.cpf,
      fone: e.fone,
      titulo: e.titulo,
      detalhe: e.entrega ? `${e.detalhe} · entrega a combinar` : e.detalhe,
      tema: e.tema,
      obs: e.obs,
      massa: e.massa,
      recheios: e.recheios,
      fatias: e.fatias,
      // o painel mostra isso em destaque no cartão da encomenda
      ideia: [
        e.tema,
        e.obs && `Obs.: ${e.obs}`,
        e.entrega && `Entrega: ${e.entrega}`,
      ]
        .filter(Boolean)
        .join(' · '),
      entrega: e.entrega,
      quando: e.quando,
      valor: 0,
      st: 'pendente',
    })
    setPedido({ ...e, id, completo: e.nome, nome: e.nome.split(' ')[0] })
    setPix('aguardando')
    setCopiado(false)
    sobe()
    setTela('feito')
  }
  function avisouPagamento() {
    if (pix === 'enviado') return
    setPix('enviado')
    onMudar?.(pedido.id, {
      detalhe: pedido.detalhe.replace(
        'aguardando sinal de 50%',
        'comprovante do Pix enviado no WhatsApp · conferir',
      ),
      avisou: true,
    })
  }
  function copiaChave() {
    navigator.clipboard?.writeText(PIX_CHAVE).catch(() => {})
    setCopiado(true)
  }
  const painel = verPainel
  function meusPedidos() {
    sobe()
    setTela('meus')
  }

  if (tela === 'feito') {
    return (
      <div className="ri ri--centro ri-feito">
        {/* chuva de confete ao chegar e de novo quando o Pix cai */}
        <Confete key={pix} />
        <Marca />
        <div className="ri-ticket">
          <div className="ri-ticket__topo">
            {TORTAS.some((x) => x[0] === pedido.modelo) ? (
              <img src={FOTO(pedido.modelo)} alt="" />
            ) : (
              <TortaDeCima
                formato={pedido.formato}
                tam={{ n: pedido.tamanho, f: pedido.fatias }}
              />
            )}
            <FatiaMontada massa={pedido.massa} recheios={pedido.recheios} />
            <span
              className={`ri-ticket__selo ${pix === 'enviado' ? 'ok' : ''}`}
            >
              {pix === 'enviado' ? (
                <>
                  <Check size={13} strokeWidth={3} /> Comprovante enviado
                </>
              ) : (
                'Anotada'
              )}
            </span>
          </div>
          <div className="ri-ticket__corpo">
            <small>
              {pix === 'enviado' ? 'PAGAMENTO AVISADO' : 'ENCOMENDA ANOTADA'}
            </small>
            <h3>
              <em className="ag-pulsa">Obrigada</em>, {pedido.nome}!
            </h3>
            <p className="ri-ticket__sub">
              {pix === 'enviado'
                ? 'Agora é com a Rita: ela confere o Pix e confirma a sua data por lá.'
                : 'A Rita já recebeu o seu pedido. Falta só o sinal pra garantir a data.'}
            </p>
            <Composicao massa={pedido.massa} recheios={pedido.recheios} />
            <dl>
              <dt>Torta</dt>
              <dd>{pedido.titulo}</dd>
              {pedido.obs && (
                <>
                  <dt>Obs.</dt>
                  <dd>{pedido.obs}</dd>
                </>
              )}
              {pedido.tema && (
                <>
                  <dt>Tema</dt>
                  <dd>{pedido.tema}</dd>
                </>
              )}
              <dt>{pedido.entrega ? 'Entrega' : 'Retirada'}</dt>
              <dd>{pedido.quando}</dd>
              <dt>Nome</dt>
              <dd>{pedido.completo}</dd>
            </dl>
          </div>
          <div className="ri-ticket__corte" aria-hidden="true" />
          <div className="ri-ticket__corpo ri-ticket__corpo--pix">
            {pix === 'enviado' ? (
              <div className="ri-pix ri-pix--ok" role="status">
                <span className="ri-ok">
                  <Check size={30} strokeWidth={3} />
                </span>
                <div>
                  <b>
                    Prontinho! <em className="ri-cor">Pedido enviado.</em>
                  </b>
                  <span>
                    Não esqueça de mandar a foto do comprovante na conversa com
                    a Rita. Assim que ela conferir, a sua data fica garantida.
                  </span>
                  <a
                    className="ri-pix__denovo"
                    href={mensagemPago(pedido)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Abrir a conversa de novo
                  </a>
                </div>
              </div>
            ) : null}
            {pix === 'enviado' ? (
              <>
                <a
                  className="ri-ref"
                  href={`https://api.whatsapp.com/send?phone=${ZAP_RITA}&text=${encodeURIComponent(`Oi, Rita! Aqui é ${pedido.completo}. Segue a foto de referência da minha torta (${pedido.titulo}) 👇`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="ri-ref__ic">
                    <Camera size={20} />
                  </span>
                  <span>
                    <b>Tem uma foto de referência?</b>
                    <small>Manda pra Rita no WhatsApp, na mesma conversa</small>
                  </span>
                  <MessageCircle size={18} className="ri-ref__zap" />
                </a>
                <Retirada quando={pedido.quando} entrega={pedido.entrega} />
                <button className="ri-meus-bt" onClick={meusPedidos}>
                  <ClipboardList size={16} /> Acompanhar em Meus pedidos
                </button>
              </>
            ) : (
              <div className="ri-sinal">
                <b className="ri-sinal__tit">Garanta a sua data com o sinal</b>
                <ol className="ri-sinal__passos">
                  <li>
                    <i>1</i>
                    <div>
                      <b>Faça o Pix de 50% do valor</b>
                      <span className="ri-chave">
                        <small>Chave Pix · celular</small>
                        <code>{PIX_CHAVE}</code>
                        <button onClick={copiaChave}>
                          <Copy size={13} /> {copiado ? 'Copiada!' : 'Copiar'}
                        </button>
                      </span>
                      <a
                        className="ri-sinal__valor"
                        href={mensagemValor(pedido)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Ainda não sabe o valor? Pergunte pra Rita
                      </a>
                    </div>
                  </li>
                  <li>
                    <i>2</i>
                    <div>
                      <b>Mande o comprovante pra Rita</b>
                      <span>
                        O WhatsApp abre com o resumo da sua torta. É só colar a
                        foto do comprovante e enviar.
                      </span>
                    </div>
                  </li>
                  <li>
                    <i>3</i>
                    <div>
                      <b>Ela confirma a sua data</b>
                      <span>Respondendo por lá mesmo.</span>
                    </div>
                  </li>
                </ol>
                <a
                  className="ri-zap ri-pulsa-zap"
                  href={mensagemPago(pedido)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={avisouPagamento}
                >
                  <MessageCircle size={18} /> Já paguei, enviar comprovante
                </a>
              </div>
            )}
          </div>
        </div>
        <button className="demo-chama" onClick={painel}>
          Ver como a Rita recebe →
        </button>
      </div>
    )
  }

  return (
    <div className="ri">
      <header className="ri-topo">
        <Marca />
        <em className="ri-aberta">
          <i /> <span>Encomendas</span> abertas
        </em>
        <button
          className={`ri-topo__meus ${tela === 'meus' ? 'on' : ''}`}
          onClick={meusPedidos}
        >
          <ClipboardList size={15} /> <span>Meus</span> pedidos
        </button>
        {tela === 'inicio' && <Escorre />}
      </header>

      {tela === 'meus' && (
        <MeusPedidos
          pedidos={pedidos}
          onVoltar={() => setTela('inicio')}
          onEncomendar={() => encomendar()}
        />
      )}

      {tela === 'encomenda' && (
        <Encomenda
          inicio={inicio}
          cardapio={cardapio}
          onVoltar={() => setTela('inicio')}
          onConfirmar={confirmar}
        />
      )}

      {tela === 'inicio' && (
        <>
          <section className="ri-hero">
            <div className="ri-arco">
              {VIDEO ? (
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={FOTO('coracao')}
                  aria-label="Torta sendo cortada"
                >
                  <source src={VIDEO.webm} type="video/webm" />
                  <source src={VIDEO.mp4} type="video/mp4" />
                </video>
              ) : (
                TOPO.map(([id, alt], i) => (
                  <img
                    key={alt}
                    className={`ri-slide ${i === slide ? 'on' : ''} ${id ? '' : 'ri-slide--rita'}`}
                    src={id ? FOTO(id) : RITA_FOTO}
                    alt={alt}
                    aria-hidden={i !== slide}
                  />
                ))
              )}
              <span className="ri-selo" aria-hidden="true">
                <b>12</b>
                anos
              </span>
              <span className="ri-bilhete">feita com carinho, do zero</span>
            </div>
            <div className="ri-hero__txt">
              <p className="ri-pre">
                Tortas e bolos <em className="ri-cor">confeitados</em>
              </p>
              <h2>
                <span>Torta pra</span>
                <span className="ri-troca" key={palavra}>
                  {PALAVRAS[palavra]}
                </span>
              </h2>
              <p className="ri-lead">
                Há <em className="ri-cor">12 anos</em> a Rita faz a torta da sua
                festa. Agora você encomenda por aqui, escolhe a data e não se
                perde <em className="ri-cor ri-cor--2">nenhum detalhe</em>.
              </p>
              <button className="ri-bt ri-bt--p" onClick={() => encomendar()}>
                Fazer minha encomenda <ArrowRight size={17} />
              </button>
            </div>
          </section>

          <div className="ri-fita" aria-hidden="true">
            <div>
              {[0, 1].map((k) => (
                <span key={k}>
                  {[...FITA, ...FITA, ...FITA, ...FITA].map((f, i) => (
                    <em
                      key={i}
                      className="ri-cor"
                      style={{ animationDelay: `${i * -0.8}s` }}
                    >
                      {f} <i />
                    </em>
                  ))}
                </span>
              ))}
            </div>
          </div>

          <Cardapio onEscolher={(modelo) => encomendar({ modelo })} />

          <section className="ri-bloco ri-choco">
            <Escorre extra="ri-calda ri-calda--topo" fina />
            <h4 className="ri-tit">
              Como <em className="ag-pulsa">encomendar</em>
            </h4>
            <ol className="ri-passos">
              {PASSOS.map(([Icone, tt, d], i) => (
                <li key={tt}>
                  <span>
                    <Icone size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <small
                    className="ri-cor"
                    style={{ animationDelay: `${i * -1}s` }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </small>
                  <b>{tt}</b>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
            <p className="ri-cartao">
              <CreditCard size={15} aria-hidden="true" /> Cartão na maquininha:
              em breve.
            </p>
            <Escorre extra="ri-calda" />
          </section>

          <section className="ri-bloco">
            <div className="ri-cliente">
              <NotebookPen size={22} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <b>
                  Já <em className="ag-pulsa">encomendou</em> antes?
                </b>
                <p>
                  Entre com o seu CPF e os seus dados já vêm preenchidos. É a
                  primeira vez? Só precisa do nome completo e do CPF, sem criar
                  conta.
                </p>
              </div>
              <button className="ri-bt" onClick={() => encomendar()}>
                Começar
              </button>
            </div>
          </section>

          <section className="ri-bloco ri-fim">
            <p className="ri-mao">
              Ficou com alguma <em className="ag-pulsa">dúvida</em>?
            </p>
            <button
              className="ri-zap"
              onClick={() =>
                avisa('No site de verdade, isso abre o WhatsApp da Rita.')
              }
            >
              <MessageCircle size={18} /> Falar com a Rita
            </button>
          </section>
          <PoweredNukze />
        </>
      )}
      {aviso && <div className="ri-aviso">{aviso}</div>}
    </div>
  )
}
