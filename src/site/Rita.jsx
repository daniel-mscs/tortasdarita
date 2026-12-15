import {
  ArrowLeft,
  ArrowRight,
  CakeSlice,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Heart,
  LockKeyhole,
  MessageCircle,
  NotebookPen,
  QrCode,
  X,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Wallet,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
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
const CALDA =
  'M0 0H400V10' +
  GOTAS.map(
    ([x, w, l]) =>
      `L${x + w} 10C${x + w} ${10 + l * 0.6} ${x + w * 0.9} ${10 + l} ${x} ${10 + l}C${x - w * 0.9} ${10 + l} ${x - w} ${10 + l * 0.6} ${x - w} 10`,
  ).join('') +
  'L0 10Z'
const TAMANHOS = [
  ['Pequena', 'até 15 fatias'],
  ['Média', 'até 25 fatias'],
  ['Grande', 'até 40 fatias'],
  ['Festa', '60 fatias ou mais'],
]
// Desenho de cada tamanho: andares [largura, altura] de baixo pra cima,
// e quanto da barra de fatias ele enche
const TAM_DESENHO = [
  [[[38, 20]], 25],
  [[[52, 26]], 42],
  [[[66, 32]], 67],
  [
    [
      [68, 24],
      [44, 20],
    ],
    100,
  ],
]
function BoloTam({ i }) {
  const [andares] = TAM_DESENHO[i]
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
        {[0.2, 0.45, 0.72].map((f) => (
          <ellipse
            key={f}
            cx={x + w * f}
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
      {wTopo > 40 && (
        <circle
          cx={40 - wTopo / 4}
          cy={base + 2.5}
          r="1"
          className="ri-bolo__confeito"
        />
      )}
      {wTopo > 40 && (
        <circle
          cx={40 + wTopo / 4}
          cy={base + 2.5}
          r="1"
          className="ri-bolo__confeito"
        />
      )}
    </svg>
  )
}

// Sabores de exemplo: a lista final é a da Rita
const MASSAS = ['Branca', 'Chocolate', 'Mesclada']
const RECHEIOS = [
  'Brigadeiro',
  'Ninho',
  'Doce de leite',
  'Morango',
  'Abacaxi com coco',
  'Prestígio',
]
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
// dígitos verificadores do CPF
function cpfValido(t) {
  const c = t.replace(/\D/g, '')
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false
  const dv = (n) => {
    let s = 0
    for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i)
    return ((s * 10) % 11) % 10
  }
  return dv(9) === +c[9] && dv(10) === +c[10]
}

function Marca() {
  return (
    <span className="ri-marca">
      <i aria-hidden="true">R</i>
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
  [65.5, 95, 2.4, 7],
  [37.5, 80, 4.1, 5.6],
  [10, 90, 1.2, 6.6],
]
// reflexo de luz em cada gota da calda (dá o brilho de ganache)
const BRILHOS = GOTAS.map(([x, w, l]) => [
  x - w * 0.4,
  10 + l * 0.55,
  w * 0.22,
  l * 0.2,
])
function Escorre({ extra = '' }) {
  return (
    <div className={`ri-escorre ${extra}`} aria-hidden="true">
      {[0, 1, 2, 3].map((k) => (
        <span key={k}>
          <svg viewBox="0 0 400 40" preserveAspectRatio="none">
            <path d={CALDA} />
            {BRILHOS.map(([x, y, rx, ry]) => (
              <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} />
            ))}
          </svg>
          {PINGOS.map(([x, y, a, d], i) => (
            <i
              key={i}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                animationDelay: `${a + k * 0.9}s`,
                animationDuration: `${d}s`,
              }}
            />
          ))}
        </span>
      ))}
    </div>
  )
}

// WhatsApp da Rita e a mensagem que o cliente manda depois de pagar o sinal
const ZAP_RITA = '5555996269461'
function mensagemPago(p) {
  const linhas = [
    `Oi, Rita! Aqui é ${p.completo}. 🎂`,
    'Fiz minha encomenda pelo site e já paguei o sinal no Pix.',
    '',
    `Torta: ${p.titulo}`,
    `Massa e recheio: ${p.detalhe.split(' · ')[0]}`,
  ]
  if (p.tema) linhas.push(`Tema: ${p.tema}`)
  linhas.push(`Retirada: ${p.quando}`)
  return `https://wa.me/${ZAP_RITA}?text=${encodeURIComponent(linhas.join('\n'))}`
}

// Única cliente cadastrada na demo: só esse CPF entra como "já sou cliente"
const CPF_EXEMPLO = '529.982.247-25'

// Encomenda em etapas: como continuar → torta → data → dados → revisão
function Encomenda({ inicio, onVoltar, onConfirmar }) {
  const [passo, setPasso] = useState(0)
  const [login, setLogin] = useState(false)
  const [entrando, setEntrando] = useState(false)
  const [cpfLogin, setCpfLogin] = useState('')
  const [t, setT] = useState({
    modelo: inicio.modelo || null,
    formato: 'Redonda',
    tamanho: null,
    massa: 'Branca',
    recheios: [],
    extra: false, // recheio extra além dos 2 (valor a combinar)
    tema: '',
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
  const [dados, setDados] = useState({ nome: '', cpf: '', fone: '' })
  const [salvar, setSalvar] = useState(true)
  const [aceite, setAceite] = useState(false)

  const muda = (k, v) => setT((x) => ({ ...x, [k]: v }))
  const sobe = () =>
    (document.querySelector('.demo__app') || window).scrollTo({ top: 0 })
  const vai = (p) => {
    setPasso(p)
    sobe()
  }
  const maxRecheio = LIMITE_RECHEIO + (t.extra ? 1 : 0)
  const recheio = (r) =>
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
    .join(' + ')

  const semSobrenome = dados.nome.trim() && !/\S+\s+\S+/.test(dados.nome.trim())
  const cpfRuim =
    dados.cpf.replace(/\D/g, '').length === 11 && !cpfValido(dados.cpf)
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
    dia && periodo,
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
              {cpfLogin.length === 14 && cpfLogin !== CPF_EXEMPLO && (
                <em className="ri-login__erro" role="alert">
                  CPF não encontrado. Confira os números ou faça a sua primeira
                  encomenda.
                </em>
              )}
              <button
                className="ri-bt ri-bt--p"
                disabled={cpfLogin !== CPF_EXEMPLO}
                onClick={() => {
                  setLogin(true)
                  setDados({
                    nome: 'Fernanda Rocha Pereira',
                    cpf: CPF_EXEMPLO,
                    fone: '(55) 99812-3344',
                  })
                  vai(1)
                }}
              >
                Entrar <ArrowRight size={15} />
              </button>
              <span>
                Na demo, entre com o CPF de exemplo:{' '}
                <button
                  type="button"
                  className="ri-login__ex"
                  onClick={() => setCpfLogin(CPF_EXEMPLO)}
                >
                  {CPF_EXEMPLO}
                </button>
              </span>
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
          <div className="ri-tam ri-tam--bolo">
            {TAMANHOS.map(([n, d], i) => (
              <button
                key={n}
                className={t.tamanho === n ? 'on' : ''}
                onClick={() => muda('tamanho', n)}
                aria-pressed={t.tamanho === n}
              >
                <BoloTam i={i} />
                <b>{n}</b>
                <small>{d}</small>
                <span className="ri-tam__barra" aria-hidden="true">
                  <i style={{ width: `${TAM_DESENHO[i][1]}%` }} />
                </span>
              </button>
            ))}
          </div>

          <p className="ag-rot">Massa</p>
          <div className="ri-chips">
            {MASSAS.map((m) => (
              <button
                key={m}
                className={t.massa === m ? 'on' : ''}
                onClick={() => muda('massa', m)}
              >
                {m}
              </button>
            ))}
          </div>

          <p className="ag-rot">
            Recheio (até {LIMITE_RECHEIO}
            {t.extra ? ' + 1 extra' : ''})
          </p>
          <div className="ri-chips">
            {RECHEIOS.map((r) => (
              <button
                key={r}
                className={t.recheios.includes(r) ? 'on' : ''}
                onClick={() => recheio(r)}
              >
                {t.recheios.includes(r) && <Check size={12} strokeWidth={3} />}{' '}
                {r}
              </button>
            ))}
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
          <p className="ag-rot">Retirada</p>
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
          <p className="ag-aviso">
            Precisa de entrega? Escreva no tema e a Rita combina com você.
          </p>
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
          {cpfRuim && (
            <p className="ag-alerta" role="alert">
              Esse CPF não parece certo. Confira os números.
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
          <p className="ag-aviso">
            Pra testar, use o CPF 529.982.247-25 (é um CPF de exemplo).
          </p>
        </div>
      )}

      {passo === 4 && (
        <div className="ag-corpo">
          <p className="ag-rot">4. Confira a sua encomenda</p>
          <dl className="ag-resumo">
            <dt>Torta</dt>
            <dd>{modeloNome}</dd>
            <dt>Formato</dt>
            <dd>
              {t.formato} · {t.tamanho}
            </dd>
            <dt>Massa</dt>
            <dd>{t.massa}</dd>
            <dt>Recheio</dt>
            <dd>{nomesRecheio}</dd>
            {t.tema && (
              <>
                <dt>Tema</dt>
                <dd>{t.tema}</dd>
              </>
            )}
            <dt>Retirada</dt>
            <dd>{quando}</dd>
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
              onClick={() =>
                onConfirmar({
                  nome: dados.nome,
                  titulo: `${modeloNome} · ${t.tamanho}`,
                  detalhe: `${t.massa} com ${nomesRecheio.toLowerCase()} · aguardando sinal de 50%`,
                  tema: t.tema.trim(),
                  quando,
                })
              }
            >
              Enviar encomenda
            </button>
          )}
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

export default function Rita({ onEnviar, verPainel }) {
  const [tela, setTela] = useState('inicio')
  const [inicio, setInicio] = useState({})
  const [pedido, setPedido] = useState(null)
  const [palavra, setPalavra] = useState(0)
  const [copiado, setCopiado] = useState(false)
  // Pix automático: aguardando → conferindo → pago
  const [pix, setPix] = useState('aguardando')
  const [aviso, setAviso] = useState('')
  const [slide, setSlide] = useState(0)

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
  // A encomenda vai pro painel quando o Pix cai (confirmada sozinha) ou,
  // se a pessoa pular o pagamento, como "aguardando sinal"
  function confirmar(e) {
    setPedido({ ...e, completo: e.nome, nome: e.nome.split(' ')[0] })
    setPix('aguardando')
    sobe()
    setTela('feito')
  }
  function envia(pago) {
    onEnviar({
      nome: pedido.nome,
      titulo: pedido.titulo,
      detalhe: pago
        ? pedido.detalhe.replace(
            'aguardando sinal de 50%',
            'sinal pago no Pix (automático)',
          )
        : pedido.detalhe,
      quando: pedido.quando,
      valor: 0,
      st: pago ? 'confirmado' : 'pendente',
    })
  }
  function pagar() {
    setPix('conferindo')
    setTimeout(() => {
      setPix('pago')
      envia(true)
    }, 1800)
  }
  function painel() {
    if (pix !== 'pago') envia(false)
    verPainel()
  }

  if (tela === 'feito') {
    return (
      <div className="ri ri--centro">
        <div className="ri-ticket">
          <Marca />
          <small>
            {pix === 'pago' ? 'ENCOMENDA CONFIRMADA' : 'ENCOMENDA ANOTADA'}
          </small>
          <h3>
            <em className="ag-pulsa">Obrigada</em>, {pedido.nome}!
          </h3>
          <dl>
            <dt>Torta</dt>
            <dd>{pedido.titulo}</dd>
            <dt>Retirada</dt>
            <dd>{pedido.quando}</dd>
            <dt>Nome</dt>
            <dd>{pedido.completo}</dd>
          </dl>
          {pix === 'pago' ? (
            <div className="ri-pix ri-pix--ok" role="status">
              <span className="ri-ok">
                <Check size={30} strokeWidth={3} />
              </span>
              <div>
                <b>
                  Sinal recebido! <em className="ri-cor">Data garantida.</em>
                </b>
                <span>
                  O Pix caiu e a sua encomenda já entrou confirmada na agenda da
                  Rita.
                </span>
              </div>
            </div>
          ) : null}
          {pix === 'pago' ? (
            <div className="ri-avisar">
              <b>Agora, mande um oi pra Rita</b>
              <span>
                A mensagem já vai pronta com o resumo da sua torta. É por lá que
                vocês combinam os detalhes.
              </span>
              <a
                className="ri-zap ri-pulsa-zap"
                href={mensagemPago(pedido)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} /> Enviar mensagem pra Rita
              </a>
            </div>
          ) : (
            <div className="ri-pix">
              <QrCode
                size={54}
                strokeWidth={1.2}
                aria-hidden="true"
                className={pix === 'conferindo' ? 'ri-gira' : ''}
              />
              <div>
                <b>Sinal de 50% no Pix</b>
                <span>
                  {pix === 'conferindo'
                    ? 'Conferindo o pagamento com o banco…'
                    : 'Pague e a confirmação chega sozinha, sem mandar comprovante.'}
                </span>
                <div className="ri-pix__bts">
                  <button onClick={() => setCopiado(true)}>
                    <Copy size={13} />{' '}
                    {copiado ? 'Código copiado' : 'Copiar código Pix'}
                  </button>
                  <button
                    className="ri-pix__sim"
                    disabled={pix === 'conferindo'}
                    onClick={pagar}
                  >
                    Simular pagamento
                  </button>
                </div>
              </div>
            </div>
          )}
          <p>
            No site de verdade, o código Pix é gerado com o valor do sinal e cai
            na conta da Rita. O banco avisa o site na hora e a encomenda se
            confirma sozinha.
          </p>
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
        {tela === 'inicio' && <Escorre />}
      </header>

      {tela === 'encomenda' && (
        <Encomenda
          inicio={inicio}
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
                  {FITA.map((f, i) => (
                    <em
                      key={f}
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
