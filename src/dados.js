// Configuração do painel da Rita (veio da demo da Nukze).
// Status, botões de cada encomenda e os pedidos de exemplo.
export const rita = {
  nome: "Tortas da Rita",
  rotulo: "🎂 Tortas da Rita",
  url: "tortasdarita.com.br",
  icone: "🎂",
  privado: true,
  tema: {
    bg: "#fff7f1",
    card: "#ffffff",
    line: "#f1dcdf",
    tx: "#3b2421",
    tx2: "#7a605c",
    o: "#b12d63",
    ink: "#ffffff",
  },
  semValor: true, // preços não divulgados
  painel: {
    // Só agenda: sem mensagem automática. A Rita chama o cliente no
    // WhatsApp dela quando quiser, direto do card da encomenda.
    secoes: [
      "agendamentos",
      "clientes",
      "bloqueios",
      "servicos",
      "portfolio",
      "configuracoes",
      "perfil",
    ],
    nomes: {
      agendamentos: "Agenda",
      servicos: "Cardápio do site",
      bloqueios: "Datas fechadas",
      portfolio: "Fotos do carrossel",
    },
    // clientes com CPF e WhatsApp salvos: não se perdem se o celular trocar
    clientesCpf: true,
    visita: "encomenda",
    dono: "Rita",
    horario: "Encomendas com 3 dias de antecedência · sinal de 50% no Pix",
    endereco: "Retirada combinada",
    whatsapp: "(55) 99626-9461",
    equipe: [{ n: "Rita", esp: "Confeiteira" }],
    servicos: [
      { n: "Torta pequena (até 15 fatias)", dur: "consulte" },
      { n: "Torta média (até 25 fatias)", dur: "consulte" },
      { n: "Torta grande (até 40 fatias)", dur: "consulte" },
      { n: "Torta festa (60 fatias ou mais)", dur: "consulte" },
      { n: "Topo personalizado", dur: "consulte" },
    ],
    bloqueios: [
      { quem: "Rita", quando: "Sáb 27/12 · lotado", motivo: "Agenda cheia" },
      { quem: "Rita", quando: "31/12 e 01/01", motivo: "Ano novo" },
    ],
    portfolio: [
      "Coração com rosas",
      "Rosa com laços",
      "Flores e borboletas",
      "Tema boteco",
      "Novidade (você escolhe)",
    ],
  },
  seed: [
    {
      nome: "Marlene",
      titulo: "Coração com rosas · Média",
      detalhe: "Branca com ninho e morango · sinal pago",
      quando: "Hoje · tarde",
      valor: 0,
      st: "pronto",
    },
    {
      nome: "Juliano",
      titulo: "Tema boteco · Grande",
      detalhe: "Chocolate com brigadeiro · sinal pago",
      quando: "Sex · manhã",
      valor: 0,
      st: "confirmado",
    },
    {
      nome: "Bruna",
      titulo: "Rosa com laços · Pequena",
      detalhe: "Branca com doce de leite · aguardando sinal de 50%",
      quando: "Sáb · tarde",
      valor: 0,
      st: "pendente",
    },
  ],
  status: {
    pendente: "aguardando sinal",
    confirmado: "sinal pago",
    pronto: "pronta pra retirar",
    atendido: "retirada",
    recusado: "cancelada",
  },
  // Nada é enviado sozinho: o botão WhatsApp abre a conversa e a Rita escreve
  fluxo: {
    pendente: [
      {
        rotulo: "WhatsApp",
        para: "pendente",
        wa: true,
        push: [
          "💬",
          "Conversa aberta",
          (p) => `Você escreve pra ${p.nome} do seu WhatsApp`,
        ],
      },
      { rotulo: "Cancelar", para: "recusado" },
      { rotulo: "✓ Sinal pago", para: "confirmado", pri: true },
    ],
    confirmado: [
      {
        rotulo: "WhatsApp",
        para: "confirmado",
        wa: true,
        push: [
          "💬",
          "Conversa aberta",
          (p) => `Você escreve pra ${p.nome} do seu WhatsApp`,
        ],
      },
      { rotulo: "Torta pronta", para: "pronto", pri: true },
    ],
    pronto: [
      {
        rotulo: "WhatsApp",
        para: "pronto",
        wa: true,
        push: [
          "💬",
          "Conversa aberta",
          (p) => `Você avisa ${p.nome} que a torta está pronta`,
        ],
      },
      { rotulo: "Marcar como retirada", para: "atendido", pri: true },
    ],
  },
  pago: "atendido",
  caixa: (p) => p.valor,
};
