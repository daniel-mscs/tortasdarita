# Tortas da Rita · estado do projeto

Site de encomendas da Rita (mãe do Lorenzo, da Rezenha), feito pela Nukze.
Veio da demo `nukze.com.br/?demo=rita` (repo nukze) e agora vive aqui, como site próprio.

## Onde está
- Site: `/` · Painel (agenda da Rita): `/painel`
- Deploy: Cloudflare Workers (`wrangler.jsonc`, worker `tortasdarita`), build a cada push na `main`.
- WhatsApp da Rita: (55) 99626-9461

## Código
- `src/site/Rita.jsx` + `Rita.css`: o site (hero, cardápio com busca e fatia, encomenda em 5 passos, Pix).
- `src/painel/Painel.jsx`: painel só de agenda, sem mensagem automática (a Rita chama no WhatsApp dela).
- `src/dados.js`: status, botões e encomendas de exemplo do painel, e `cardapioInicial` (massas, recheios com descrição e tamanhos por número de fatias). A Rita edita em Painel → Sabores e tamanhos e o site usa na hora (por enquanto só na memória do navegador).
- `src/App.jsx`: junta site e painel; encomendas ficam só na memória do navegador.
- Fotos em `public/fotos/` (`<id>.webp` e `<id>-fatia.webp`).

## Ainda é demonstração
- Login por CPF e Pix são simulados; não há banco ainda.
- Próximo passo real: tabelas no Supabase "nukze" com prefixo próprio (ex.: `rt_`), SQL entregue ao Daniel pra rodar.
- Painel com login da Rita.

## Esperando
- Foto de perfil da Rita → `RITA_FOTO` em `Rita.jsx`.
- Vídeo do Flow pro topo → `VIDEO` (5–6 s em loop, mp4 + webm + poster, até 1 MB).
- Respostas do Lorenzo: vende tortas simples/pronta-entrega? preço por kg ou tamanho? sabores reais? antecedência?
- Confirmar o nome "Tortas da Rita" (foi provisório).
