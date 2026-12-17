import { Suspense, lazy, useEffect, useReducer, useState } from 'react'
import Rita from './site/Rita'
import { cardapioInicial, rita } from './dados'
import './App.css'

// O painel da Rita só baixa quando alguém abre /painel
const Painel = lazy(() => import('./painel/Painel'))

// Encomendas na memória do navegador (por enquanto sem banco):
// as de exemplo + as que a pessoa fizer pelo site
// As encomendas feitas pelo site ficam salvas no navegador, pra aparecerem
// em "Meus pedidos" do cliente e no painel mesmo depois de recarregar
function salvas() {
  try {
    return JSON.parse(localStorage.getItem('tr-pedidos')) || []
  } catch {
    return []
  }
}
function inicial() {
  return {
    pedidos: [...rita.seed.map((p, i) => ({ ...p, id: i + 1 })), ...salvas()],
    novos: [],
  }
}
function reducer(estado, acao) {
  if (acao.tipo === 'novo')
    return {
      pedidos: [...estado.pedidos, acao.pedido],
      novos: [...estado.novos, acao.pedido.id],
    }
  if (acao.tipo === 'mudar')
    return {
      pedidos: estado.pedidos.map((p) =>
        p.id === acao.id ? { ...p, ...acao.campos } : p,
      ),
      novos: estado.novos.filter((n) => n !== acao.id),
    }
  return estado
}

const naPainel = () => location.pathname.replace(/\/$/, '') === '/painel'

export default function App() {
  const [painel, setPainel] = useState(naPainel)
  const [estado, dispatch] = useReducer(reducer, undefined, inicial)
  const [push, setPush] = useState(null)
  // massas, recheios e tamanhos: a Rita edita no painel e o site usa na hora
  const [cardapio, setCardapio] = useState(cardapioInicial)
  useEffect(() => {
    localStorage.setItem(
      'tr-pedidos',
      JSON.stringify(estado.pedidos.filter((p) => p.cpf)),
    )
  }, [estado.pedidos])

  // Botão voltar do navegador troca entre site e painel
  useEffect(() => {
    const f = () => setPainel(naPainel())
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [])
  useEffect(() => {
    if (!push) return
    const t = setTimeout(() => setPush(null), 4500)
    return () => clearTimeout(t)
  }, [push])

  function vai(dono) {
    history.pushState(null, '', dono ? '/painel' : '/')
    setPainel(dono)
    scrollTo({ top: 0 })
  }

  function enviar(pedido) {
    const p = { ...pedido, id: Date.now() }
    dispatch({ tipo: 'novo', pedido: p })
    setTimeout(
      () =>
        setPush({
          icone: rita.icone,
          titulo: 'Nova encomenda!',
          texto: `${p.nome} · ${p.titulo} · ${p.quando}`,
          abrir: true,
        }),
      700,
    )
    return p.id
  }
  const mudar = (id, campos) => dispatch({ tipo: 'mudar', id, campos })

  function acao(p, a) {
    const campos = { st: a.para }
    if (a.quando) campos.quando = a.quando
    dispatch({ tipo: 'mudar', id: p.id, campos })
    if (a.push) {
      const [icone, titulo, texto] = a.push
      setPush({ icone, titulo, texto: texto(p) })
    }
  }

  const tema = Object.fromEntries(
    Object.entries(rita.tema).map(([c, v]) => [`--${c}`, v]),
  )

  return (
    <div className="app" style={tema}>
      {painel ? (
        <Suspense
          fallback={<div className="carregando">Abrindo a agenda…</div>}
        >
          <button className="volta" onClick={() => vai(false)}>
            ← Ver o site
          </button>
          <Painel
            cfg={rita}
            pedidos={estado.pedidos}
            novos={estado.novos}
            onAcao={acao}
            onAviso={setPush}
            cardapio={cardapio}
            onCardapio={setCardapio}
          />
        </Suspense>
      ) : (
        <Rita
          onEnviar={enviar}
          onMudar={mudar}
          pedidos={estado.pedidos}
          verPainel={() => vai(true)}
          cardapio={cardapio}
        />
      )}

      <button
        className={`push ${push ? 'on' : ''}`}
        onClick={() => {
          if (push?.abrir) vai(true)
          setPush(null)
        }}
        tabIndex={push ? 0 : -1}
      >
        {push && (
          <>
            <span className="push__ic">{push.icone}</span>
            <span>
              <b>{push.titulo}</b>
              {push.texto}
            </span>
            <small>agora</small>
          </>
        )}
      </button>
    </div>
  )
}
