import {
  Ban,
  Cake,
  CakeSlice,
  CalendarDays,
  ChartColumn,
  CircleUser,
  ClipboardList,
  Clock,
  Contact,
  Images,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import './Painel.css'

// Painel do dono: é o MESMO sistema pra todo negócio (o produto Nukze),
// com o menu do sistema que a Rezenha usa. Cada nicho escolhe as seções e os
// nomes em cfg.painel (ex.: "Barbeiros" vira "Dentistas" ou "Corretores").
const SECOES = {
  agendamentos: [CalendarDays, 'Agendamentos'],
  profissionais: [Users, 'Profissionais'],
  servicos: [ClipboardList, 'Serviços'],
  configuracoes: [Settings, 'Configurações'],
  caixa: [Wallet, 'Caixa'],
  relatorios: [ChartColumn, 'Relatórios'],
  clientes: [Contact, 'Clientes'],
  horarios: [Clock, 'Horários livres'],
  bloqueios: [Ban, 'Bloqueios'],
  aniversarios: [Cake, 'Aniversários'],
  sabores: [CakeSlice, 'Sabores e tamanhos'],
  perfil: [CircleUser, 'Meu perfil'],
  estoque: [Package, 'Estoque'],
  portfolio: [Images, 'Meu portfólio'],
}
const PADRAO = Object.keys(SECOES)
const NOMES_EXTRA = [
  'Carlos',
  'Juliana',
  'Rodrigo',
  'Patrícia',
  'Fábio',
  'Letícia',
]
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

const iniciais = (n) =>
  n
    .replace(/^(Dr|Dra)\.\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
// número "aleatório" mas sempre igual pro mesmo texto
const semente = (t) =>
  [...t].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7)

// Junta o que o nicho configurou com o que dá pra deduzir da config da demo
function montaDados(cfg) {
  const pn = cfg.painel || {}
  const equipe =
    pn.equipe ||
    (cfg.barbeiros || cfg.artistas || []).map((b) => ({
      n: b.n,
      esp: b.esp,
    })) ||
    []
  const equipeFinal = equipe.length
    ? equipe
    : (cfg.terapeutas || cfg.corretores || ['Equipe']).map((n) => ({
        n,
        esp: '',
      }))
  const servicos =
    pn.servicos ||
    (cfg.servicos || []).map((s) => ({ n: s.n, dur: `${s.min} min`, p: s.p }))
  return {
    secoes: (pn.secoes || PADRAO).filter((s) => SECOES[s]),
    nomes: pn.nomes || {},
    equipe: equipeFinal,
    servicos,
    estoque: pn.estoque || [],
    portfolio: pn.portfolio || [],
    horario: pn.horario || 'Seg a Sáb · 9h às 19h',
    endereco: pn.endereco || 'Centro',
    whatsapp: pn.whatsapp || '(55) 9 9999-0000',
    dono: pn.dono || 'Dono',
    visita: pn.visita || 'visita',
    clientesCpf: !!pn.clientesCpf,
  }
}

function Avatar({ nome, grande }) {
  return (
    <span className={`pd-av ${grande ? 'pd-av--g' : ''}`} aria-hidden="true">
      {iniciais(nome)}
    </span>
  )
}

export default function Painel({
  cfg,
  pedidos,
  novos,
  onAcao,
  onAviso,
  cardapio,
  onCardapio,
}) {
  const d = useMemo(() => montaDados(cfg), [cfg])
  // negócio sem preço definido na demo: mostra "—" no lugar do valor
  const reais = (v) =>
    cfg.semValor || v == null ? '—' : `R$ ${v.toLocaleString('pt-BR')}`
  const nome = (id) => d.nomes[id] || SECOES[id][1]
  const avisa = (icone, titulo, texto) => onAviso?.({ icone, titulo, texto })

  const [aba, setAba] = useState('agendamentos')
  const [menu, setMenu] = useState(false)
  const [modo, setModo] = useState('lista')
  const [estoque, setEstoque] = useState(d.estoque)
  const [bloqueios, setBloqueios] = useState(
    cfg.painel?.bloqueios || [
      { quem: 'Todos', quando: 'Domingo · dia todo', motivo: 'Fechado' },
      { quem: d.equipe[0].n, quando: 'Seg · 12:00 às 13:30', motivo: 'Almoço' },
    ],
  )
  const [opcoes, setOpcoes] = useState({
    online: true,
    confirmacao: true,
    lembrete: true,
  })
  const raiz = useRef(null)

  const pago = pedidos.filter((p) => p.st === cfg.pago)
  const ativos = pedidos.filter((p) => p.st !== 'recusado')
  const aguardando = pedidos.filter(
    (p) =>
      cfg.fluxo[p.st] && !['confirmado', 'orcado', 'pronto'].includes(p.st),
  )
  const totalHoje = pago.reduce((t, p) => t + cfg.caixa(p), 0)

  // de quem é cada pedido (procura o nome do profissional no texto)
  const dono = (p) =>
    d.equipe.find((e) =>
      `${p.titulo} ${p.detalhe}`.includes(
        e.n.replace(/^Dr\.\s*/, '').split(' ')[0],
      ),
    ) || d.equipe[semente(p.nome) % d.equipe.length]

  // Rola até o pedido novo quando o painel abre
  useEffect(() => {
    const novo = raiz.current?.querySelector('.pd-card--novo')
    if (novo)
      setTimeout(
        () => novo.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        300,
      )
  }, [])

  function vai(id) {
    setAba(id)
    setMenu(false)
    scrollTo({ top: 0 })
  }
  function abreMenu() {
    scrollTo({ top: 0 })
    setMenu(true)
  }

  const clientes = [
    ...new Set([...pedidos.map((p) => p.nome), ...NOMES_EXTRA]),
  ].map((n, i) => ({
    n,
    visitas: pedidos.filter((p) => p.nome === n).length || (semente(n) % 9) + 1,
    ultima: pedidos.some((p) => p.nome === n)
      ? 'hoje'
      : `há ${(semente(n) % 28) + 2} dias`,
    i,
  }))
  const semana = DIAS.map((dia, i) => ({
    dia,
    n: i === 6 ? 0 : 4 + ((semente(cfg.nome + dia) % 9) | 0),
  }))
  const maxSemana = Math.max(...semana.map((s) => s.n))

  const menuItens = d.secoes.map((id) => {
    const [Icone] = SECOES[id]
    return (
      <button
        key={id}
        className={aba === id ? 'on' : ''}
        onClick={() => vai(id)}
      >
        <Icone size={17} strokeWidth={1.9} aria-hidden="true" />
        <span>{nome(id)}</span>
        {id === 'agendamentos' && novos.length > 0 && (
          <em className="pd-badge">{novos.length}</em>
        )}
      </button>
    )
  })

  return (
    <div className="pd" ref={raiz}>
      <aside className="pd__lado">
        <div className="pd__marca">{cfg.nome}</div>
        {menuItens}
      </aside>

      {menu && (
        <div className="pd-gaveta">
          <div className="pd-gaveta__topo">
            <b>{cfg.nome}</b>
            <button onClick={() => setMenu(false)} aria-label="Fechar menu">
              <X size={20} />
            </button>
          </div>
          <nav>{menuItens}</nav>
        </div>
      )}

      <div className="pd__main">
        <header className="pd__topo">
          <button
            className="pd-hamb"
            onClick={abreMenu}
            aria-label="Abrir menu"
          >
            <Menu size={20} />
            {novos.length > 0 && <em className="pd-badge">{novos.length}</em>}
          </button>
          <div>
            <b>{nome(aba)}</b>
            <small>Painel · {cfg.nome}</small>
          </div>
        </header>

        {aba === 'agendamentos' && (
          <>
            <div className="pd__kpis">
              <div>
                <small>Total</small>
                <b key={ativos.length}>{ativos.length}</b>
              </div>
              <div className="am">
                <small>Aguardando você</small>
                <b key={'a' + aguardando.length}>{aguardando.length}</b>
              </div>
              <div className="v">
                <small>Concluídos</small>
                <b>{pago.length}</b>
              </div>
              <div>
                <small>Previsto</small>
                <b key={'v' + ativos.length}>
                  {reais(ativos.reduce((t, p) => t + p.valor, 0))}
                </b>
              </div>
            </div>
            <div className="pd-seg">
              <button
                className={modo === 'lista' ? 'on' : ''}
                onClick={() => setModo('lista')}
              >
                Lista
              </button>
              <button
                className={modo === 'equipe' ? 'on' : ''}
                onClick={() => setModo('equipe')}
              >
                Por {nome('profissionais').toLowerCase().replace(/s$/, '')}
              </button>
            </div>

            {modo === 'lista' &&
              [...pedidos].reverse().map((p) => (
                <div
                  key={p.id}
                  className={`pd-card ${novos.includes(p.id) ? 'pd-card--novo' : ''}`}
                >
                  <div className="pd-card__quando">{p.quando}</div>
                  <div className="pd-card__info">
                    <b>{p.nome}</b>
                    <span>
                      {p.titulo} · {p.detalhe}
                    </span>
                    {p.ideia && <i>“{p.ideia}”</i>}
                  </div>
                  <span className={`pd-st pd-st--${p.st}`}>
                    {cfg.status[p.st] || p.st}
                  </span>
                  <b className="pd-card__valor">{reais(p.valor)}</b>
                  {cfg.fluxo[p.st] && (
                    <div className="pd-card__acoes">
                      {cfg.fluxo[p.st].map((a) => (
                        <button
                          key={a.rotulo}
                          className={a.pri ? 'pri' : a.wa ? 'wa' : ''}
                          onClick={() => onAcao(p, a)}
                        >
                          {a.rotulo}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

            {modo === 'equipe' && (
              <div className="pd-colunas">
                {d.equipe.map((e) => {
                  const dele = pedidos.filter((p) => dono(p) === e)
                  return (
                    <div key={e.n} className="pd-coluna">
                      <div className="pd-coluna__cab">
                        <Avatar nome={e.n} />
                        <b>{e.n}</b>
                      </div>
                      {dele.length ? (
                        dele.map((p) => (
                          <div
                            key={p.id}
                            className={`pd-mini pd-mini--${p.st}`}
                          >
                            <small>{p.quando}</small>
                            <b>{p.nome}</b>
                            <span>{p.titulo}</span>
                          </div>
                        ))
                      ) : (
                        <p className="pd-vazio">Agenda livre</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {aba === 'profissionais' &&
          d.equipe.map((e, i) => (
            <div key={e.n} className="pd-linha pd-linha--pessoa">
              <Avatar nome={e.n} grande />
              <div>
                <b>{e.n}</b>
                <span>
                  {e.esp ? `${e.esp} · ` : ''}
                  {pedidos.filter((p) => dono(p) === e).length} hoje
                </span>
              </div>
              <span className={`pd-pill ${i % 2 ? '' : 'on'}`}>
                {i % 2 ? 'Livre' : 'Atendendo'}
              </span>
            </div>
          ))}

        {aba === 'sabores' && cardapio && (
          <Sabores cardapio={cardapio} onCardapio={onCardapio} />
        )}

        {aba === 'servicos' &&
          d.servicos.map((s) => (
            <div key={s.n} className="pd-linha">
              <div>
                <b>{s.n}</b>
                {s.dur && <span>{s.dur}</span>}
              </div>
              <em className="pd-preco">{reais(s.p)}</em>
            </div>
          ))}

        {aba === 'configuracoes' && (
          <>
            {[
              ['Horário de funcionamento', d.horario],
              ['WhatsApp', d.whatsapp],
              ['Endereço', d.endereco],
            ].map(([t, v]) => (
              <div key={t} className="pd-linha">
                <div>
                  <span>{t}</span>
                  <b>{v}</b>
                </div>
              </div>
            ))}
            {[
              ['online', 'Agendamento online'],
              ['confirmacao', 'Confirmação automática no WhatsApp'],
              ['lembrete', 'Lembrete 2h antes do horário'],
            ].map(([k, t]) => (
              <label key={k} className="pd-linha pd-chave">
                <b>{t}</b>
                <input
                  type="checkbox"
                  checked={opcoes[k]}
                  onChange={() => setOpcoes((o) => ({ ...o, [k]: !o[k] }))}
                />
                <i aria-hidden="true" />
              </label>
            ))}
          </>
        )}

        {aba === 'caixa' && (
          <>
            <div className="pd__kpis">
              <div className="v">
                <small>Hoje</small>
                <b>{reais(totalHoje)}</b>
              </div>
              <div>
                <small>No mês</small>
                <b>{reais(totalHoje * 22 + 1840)}</b>
              </div>
            </div>
            {d.equipe.map((e) => {
              const v = pago
                .filter((p) => dono(p) === e)
                .reduce((t, p) => t + cfg.caixa(p), 0)
              return (
                <div key={e.n} className="pd-linha pd-linha--pessoa">
                  <Avatar nome={e.n} />
                  <div>
                    <b>{e.n}</b>
                    <span>
                      {pago.filter((p) => dono(p) === e).length} atendimento(s)
                      hoje
                    </span>
                  </div>
                  <em className="pd-preco">{reais(v)}</em>
                </div>
              )
            })}
            <h4 className="pd-sub">Entradas de hoje</h4>
            {pago.map((p) => (
              <div key={p.id} className="pd-linha">
                <div>
                  <b>{p.titulo}</b>
                  <span>{p.nome}</span>
                </div>
                <em className="pd-entrada">+ {reais(cfg.caixa(p))}</em>
              </div>
            ))}
            {!pago.length && <p className="pd-vazio">Nenhuma entrada ainda.</p>}
          </>
        )}

        {aba === 'relatorios' && (
          <>
            <div className="pd-cartao">
              <small>Atendimentos na semana</small>
              <div className="pd-barras">
                {semana.map((s) => (
                  <div key={s.dia}>
                    <i style={{ height: `${(s.n / maxSemana) * 100}%` }}>
                      <em>{s.n || ''}</em>
                    </i>
                    <span>{s.dia}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pd__kpis">
              <div>
                <small>Mais pedido</small>
                <b className="pd-txt">{d.servicos[0]?.n || '—'}</b>
              </div>
              <div className="v">
                <small>Clientes novos</small>
                <b>{(semente(cfg.nome) % 8) + 6}</b>
              </div>
            </div>
          </>
        )}

        {aba === 'clientes' && d.clientesCpf && (
          <p className="pd-vazio">
            Cada cliente fica salvo com nome completo, CPF e WhatsApp. Trocou de
            celular ou perdeu o WhatsApp? Ninguém se perde.
          </p>
        )}
        {aba === 'clientes' &&
          clientes.map((c) => (
            <div key={c.n} className="pd-linha pd-linha--pessoa">
              <Avatar nome={c.n} />
              <div>
                <b>{c.n}</b>
                <span>
                  {c.visitas} {d.visita}
                  {c.visitas > 1 ? 's' : ''} · última {c.ultima}
                </span>
                {d.clientesCpf && (
                  <span>
                    CPF ***.{String(semente(c.n)).padStart(3, '0')}.***-** ·
                    WhatsApp salvo
                  </span>
                )}
              </div>
              <button
                className="pd-ic"
                aria-label={`Chamar ${c.n} no WhatsApp`}
                onClick={() =>
                  avisa('💬', 'WhatsApp aberto', `Conversa com ${c.n}`)
                }
              >
                <MessageCircle size={16} />
              </button>
            </div>
          ))}

        {aba === 'horarios' && (
          <>
            {d.equipe.map((e) => (
              <div key={e.n} className="pd-cartao">
                <div className="pd-coluna__cab">
                  <Avatar nome={e.n} />
                  <b>{e.n}</b>
                </div>
                <div className="pd-horas">
                  {['14:00', '15:30', '16:10', '17:30']
                    .filter((h, i) => (semente(e.n + h) + i) % 3)
                    .map((h) => (
                      <span key={h}>Hoje {h}</span>
                    ))}
                  <span>Amanhã 09:00</span>
                </div>
              </div>
            ))}
            <button
              className="pd-bt"
              onClick={() =>
                avisa(
                  '💬',
                  'Horários enviados',
                  'Lista de horários livres copiada pro WhatsApp',
                )
              }
            >
              Enviar horários livres no WhatsApp
            </button>
          </>
        )}

        {aba === 'bloqueios' && (
          <>
            {bloqueios.map((b, i) => (
              <div key={i} className="pd-linha">
                <div>
                  <b>{b.quando}</b>
                  <span>
                    {b.quem} · {b.motivo}
                  </span>
                </div>
                <button
                  className="pd-ic"
                  aria-label="Remover bloqueio"
                  onClick={() =>
                    setBloqueios((l) => l.filter((_, k) => k !== i))
                  }
                >
                  <X size={15} />
                </button>
              </div>
            ))}
            <button
              className="pd-bt"
              onClick={() => {
                setBloqueios((l) => [
                  ...l,
                  {
                    quem: d.equipe[d.equipe.length - 1].n,
                    quando: 'Amanhã · 09:00 às 10:00',
                    motivo: 'Compromisso',
                  },
                ])
                avisa(
                  '⛔',
                  'Horário bloqueado',
                  'Amanhã 09:00 às 10:00 sai da agenda online',
                )
              }}
            >
              <Plus size={15} /> Bloquear horário
            </button>
          </>
        )}

        {aba === 'aniversarios' &&
          clientes.slice(0, 3).map((c, i) => (
            <div key={c.n} className="pd-linha pd-linha--pessoa">
              <Avatar nome={c.n} />
              <div>
                <b>{c.n}</b>
                <span>{['Hoje', 'Amanhã', 'Sexta-feira'][i]}</span>
              </div>
              <button
                className="pd-bt pd-bt--mini"
                onClick={() =>
                  avisa(
                    '🎂',
                    'Parabéns enviado',
                    `${c.n} recebeu sua mensagem no WhatsApp`,
                  )
                }
              >
                Parabéns
              </button>
            </div>
          ))}

        {aba === 'perfil' && (
          <div className="pd-cartao pd-perfil">
            <Avatar nome={d.dono} grande />
            <b>{d.dono}</b>
            <span>{cfg.nome}</span>
            <dl>
              <dt>Plano</dt>
              <dd>Nukze Automático</dd>
              <dt>{nome('profissionais')}</dt>
              <dd>{d.equipe.length}</dd>
              <dt>Agenda online</dt>
              <dd>{opcoes.online ? 'Ativa' : 'Pausada'}</dd>
            </dl>
          </div>
        )}

        {aba === 'estoque' &&
          estoque.map((it, i) => (
            <div key={it.n} className="pd-linha">
              <div>
                <b>{it.n}</b>
                <span className={it.q <= it.min ? 'pd-baixo' : ''}>
                  {it.q <= it.min ? 'Repor em breve · ' : ''}mínimo {it.min}
                </span>
              </div>
              <div className="pd-qtd">
                <button
                  aria-label="Diminuir"
                  onClick={() =>
                    setEstoque((l) =>
                      l.map((x, k) =>
                        k === i ? { ...x, q: Math.max(0, x.q - 1) } : x,
                      ),
                    )
                  }
                >
                  <Minus size={13} />
                </button>
                <b>{it.q}</b>
                <button
                  aria-label="Aumentar"
                  onClick={() =>
                    setEstoque((l) =>
                      l.map((x, k) => (k === i ? { ...x, q: x.q + 1 } : x)),
                    )
                  }
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          ))}

        {aba === 'portfolio' && (
          <div className="pd-galeria">
            {d.portfolio.map((f, i) =>
              f.startsWith('/') ? (
                <img key={f} src={f} alt="" loading="lazy" />
              ) : (
                <span key={i} className="pd-galeria__tile">
                  {f}
                </span>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// Sabores e tamanhos: a Rita muda nome, descrição e fatias, e o site
// usa a lista nova na hora (massas, recheios e tamanhos da encomenda)
const GRUPOS = [
  ['massas', 'Massas', 'Descreva a massa'],
  ['recheios', 'Recheios', 'O que vai no recheio'],
  ['tamanhos', 'Tamanhos', null],
]
function Sabores({ cardapio, onCardapio }) {
  const muda = (g, i, campo, v) =>
    onCardapio((c) => ({
      ...c,
      [g]: c[g].map((x, j) => (j === i ? { ...x, [campo]: v } : x)),
    }))
  const tira = (g, i) =>
    onCardapio((c) => ({ ...c, [g]: c[g].filter((_, j) => j !== i) }))
  const poe = (g) =>
    onCardapio((c) => ({
      ...c,
      [g]: [
        ...c[g],
        g === 'tamanhos' ? { n: 'Novo tamanho', f: 30 } : { n: '', d: '' },
      ],
    }))
  return (
    <>
      <p className="pd-vazio">
        O que você muda aqui aparece na hora na encomenda do site.
      </p>
      {GRUPOS.map(([g, titulo, dica]) => (
        <section key={g} className="pd-sab">
          <h4>{titulo}</h4>
          {cardapio[g].map((x, i) => (
            <div key={i} className="pd-linha pd-sab__item">
              <div>
                <input
                  aria-label={`Nome (${titulo})`}
                  placeholder="Nome"
                  value={x.n}
                  onChange={(e) => muda(g, i, 'n', e.target.value)}
                />
                {dica ? (
                  <textarea
                    aria-label={`Descrição (${titulo})`}
                    rows={2}
                    placeholder={dica}
                    value={x.d}
                    onChange={(e) => muda(g, i, 'd', e.target.value)}
                  />
                ) : (
                  <label className="pd-sab__fatias">
                    <input
                      type="number"
                      min="4"
                      max="200"
                      value={x.f}
                      onChange={(e) =>
                        muda(
                          g,
                          i,
                          'f',
                          Math.max(1, Number(e.target.value) || 1),
                        )
                      }
                    />
                    fatias
                  </label>
                )}
              </div>
              <button
                className="pd-sab__tira"
                aria-label={`Tirar ${x.n || 'item'}`}
                disabled={cardapio[g].length <= 1}
                onClick={() => tira(g, i)}
              >
                <X size={15} />
              </button>
            </div>
          ))}
          <button className="pd-sab__poe" onClick={() => poe(g)}>
            <Plus size={14} /> Adicionar{' '}
            {titulo.toLowerCase().replace(/s$/, '')}
          </button>
        </section>
      ))}
    </>
  )
}
