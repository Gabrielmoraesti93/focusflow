# FocusFlow (beta)
Painel diário gentil para pessoas neurodivergentes e dias de pouca energia. HTML, CSS e JS puros, sem build. Dados só no aparelho (`localStorage`), sem conta e sem rastreamento.

## Estrutura
- `index.html` — telas (Hoje e Regulagem)
- `css/style.css`, `css/regulation.css` — visual
- `js/app.js` — estado, painel, resets, confete · `js/regulation.js` — respiração, aterramento, checklist, frases
- `manifest.json` + `sw.js` — PWA instalável e offline · `icons/` — ícones

## Regras do dia
Marcações e água zeram na virada do dia; gastos zeram na virada do mês. A conferência acontece ao abrir ou voltar ao app.

## Checklist de teste
1. Abrir por `http://localhost` (ex.: extensão Live Server do VS Code) ou pelo GitHub Pages.
2. Cadastrar um remédio, marcar itens e ver o anel e o confete.
3. Ligar "Baixa energia": alimentação e finanças somem.
4. Testar respiração (Caixa e 4-7-8), aterramento, checklist e frases.
5. No celular (HTTPS): "Adicionar à tela inicial" / "Instalar app".
6. Offline: abrir uma vez com internet, ativar modo avião e reabrir.
7. Virar o dia: no DevTools (Application → Local Storage → `focusflow:v1`), mude `dia` para uma data anterior e recarregue. As marcações devem zerar. Faça o mesmo com `mes` para zerar gastos.

## Publicar no GitHub Pages
1. Crie um repositório no GitHub e suba a pasta (`git add . && git commit -m "FocusFlow beta" && git push`).
2. Em Settings → Pages, escolha Deploy from a branch → `main` → `/ (root)`.
3. Aguarde 1 a 2 minutos e abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
4. Ao atualizar arquivos, aumente `V` em `sw.js` (ex.: `focusflow-v2`).
