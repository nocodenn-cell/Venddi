# Próximos passos — Venddi

## P0 — Quebrado/travado

- Oversell na venda: duas vendas simultâneas deixaram saldo -1 (reproduzido). Guarda mínima em PR #18 (`CHECK stock_quantity >= 0`, migration 020); falta a correção completa da RPC (`FOR UPDATE`, mensagem "Estoque insuficiente", ordenação por `product_id`). Aplicar a guarda só após checar saldos negativos.
- Deadlock venda × conclusão de inventário (reproduzido): o banco aborta uma das transações; a correção é a ordenação da RPC de venda (mesmo PR de cima).
- Projeto Supabase Venddi (jcvblxyzceszzehehyjd) aparece PAUSADO no CLI (2026-11-14): reativar pelo dashboard e verificar venddipdv.com. Reconciliação do remoto depende disso (docs/AUDITORIA_REMOTA_HOMOLOGACAO.md).
- Emissão fiscal: decisão do contador (modelo 65/55, venda a CNPJ) e Edge Function em homologação (docs/FISCAL_EDGE_PREPARATORIO.md).

- Aplicar a migration 021 no Supabase: já feito em 2026-10-21 (ver Feito). Confirmar com `npx supabase migration list`.
- Validar em uso real o convite de funcionário (convidar, abrir o link, definir senha, entrar) — depende de SMTP configurado e do link `/convite` no domínio de produção.
- Confirmar `APP_URL` = `https://venddipdv.com` e as Redirect URLs no painel do Supabase.
- Publicar o app em `venddipdv.com`: `/convite` respondia 404.
- Verificar a checagem pendente do PR #6 (estado UNSTABLE no GitHub).

## P1 — Falta para lançar (MVP)

- Homologar a migration 019 (inventário físico) em projeto Supabase de homologação e executar o roteiro de `docs/INVENTARIO_FISICO.md` seção 5.
- E2E automatizado de navegador (Playwright) para o inventário, com usuários de teste em homologação.
- Paginação/busca no servidor para inventários com catálogo grande.
- "Esqueci a senha": incluir `https://venddipdv.com/redefinir-senha` nas Redirect URLs do Supabase Auth; sem isso o e-mail de redefinição não volta para o app (depende também do SMTP).
- Termos de Uso e Política de Privacidade estão publicados como versão preliminar: completar com CNPJ, endereço e e-mail do encarregado de dados (LGPD) e passar pela revisão jurídica.
- Publicar a landing (projeto Vercel `landing-jinlong`) e o app juntos: as rotas `/mercadinhos/`, `/supermercados/` e `/contato/` já estão no `vercel.json` do app, apontando para a landing.
- Testar um envio real do formulário depois de publicado (o lead deve aparecer no hub com o segmento escolhido).
- Conferir na Vercel da landing as variáveis `NEXT_PUBLIC_LEADS_SUPABASE_URL` e `NEXT_PUBLIC_LEADS_SUPABASE_ANON_KEY`: sem elas o formulário mostra "Cadastro indisponível".
- Publicar a demo: confirmar que o projeto Vercel do app roda `npm run build` (gera `dist/demonstracao` e verifica o isolamento) e que a rota `/demonstracao` chega a ele.
- Barra superior do app: campo "Pesquisar" e sino de notificações ainda não fazem nada.
- SMTP próprio com domínio validado e teste real de entrega (caixa de entrada, não spam).
- Backup e restauração testados; projeto de produção no plano Pro (o projeto atual está no plano Free).
- Revisão jurídica dos termos e da política de privacidade (LGPD).
- Cobrança manual do piloto combinada por escrito (não há integração de pagamento).
- Teste ponta a ponta com o app real: cadastro, login, venda, fechamento de caixa e relatório.
- Autorização do gerente para desconto acima de 5% (hoje o banco recusa).

## P2 — Melhoria

- Histórico de inventários com autor e ajustes detalhados na própria tela.
- Deadlock possível entre conclusão de inventário e venda (ordem de travamento diferente); avaliar ordenação consistente na venda.
- Formulário: a tabela não tem campo para diferenciar "teste grátis" de "demonstração" (a coluna `origem` não aceita escrita pública); hoje os dois chegam iguais.
- Diferenças entre os planos de `/precos` (limites de produtos, PDVs, suporte) são decisão comercial ainda não refletida no sistema; nada no código aplica esses limites.
- PDV: os botões Dinheiro, Cartão e PIX do carrinho não fazem nada; a forma de pagamento é escolhida só na janela "Finalizar Venda".
- Financeiro: nada marca contas como "vencidas" sozinho; o card "Vencidas" do app só conta o que for gravado com esse status.
- Caixa: o estorno de venda aparece com sinal "+" na lista de movimentações da tela de caixa.
- PDV: dois cliques muito rápidos no mesmo produto da grade somam só 1 unidade (estado do carrinho desatualizado no clique).
- Conferir a landing nova em navegador real sem "reduzir movimento" (as animações GSAP foram testadas com a preferência forçada).
- Projeto sem ESLint: não há script de lint para rodar.
- `npm audit` da landing aponta 4 vulnerabilidades (3 altas, 1 crítica) em dependências.
- Login redireciona para `/app/dashboard`, rota inexistente que cai em `/app/inicio` por redirecionamentos.
- Sangrias e suprimentos gravam `balance_after = 0` no cliente; o histórico de saldo fica incompleto (o fechamento não é afetado).
- Cadastro de funcionário sem convite (hoje o convite é o único caminho).
- Retomar BI (módulo escolhido para a próxima sprint depois do caixa).
- Módulo de estoque com inventário e ajustes auditáveis (`/app/estoque` ainda é placeholder).

## Feito

- 2026-11-28 — Teste grátis unificado em 15 dias (o que o banco aplica); "Esqueci a senha" com pedido de link e página de nova senha; páginas de Termos de Uso e Política de Privacidade ligadas no cadastro, no site e em /precos.
- 2026-11-28 — Site comercial (Sprint 3): navegação Início/Funcionalidades/Demonstração/Mercadinhos/Supermercados/Planos/Contato/Entrar, páginas por segmento (com o que ainda não existe), contato, WhatsApp fixo por página, formulário com tipo de loja e anti-spam, `/precos` em R$ 79/149/249 sem promessas inexistentes.
- 2026-11-28 — Leads conferidos no hub comercial: `commercial_leads` já tem cidade, segmento e UTM, e o público só pode inserir (status "novo"), sem ler. O formulário atual é compatível.
- 2026-11-28 — Demonstração Sprint 2: PDV responsivo (celular e tablet com barra fixa de total e finalizar, no app e na demo) e roteiro guiado de 5 passos na demo.
- 2026-11-28 — Financeiro: pagamento de contas voltou a funcionar com o banco (buscava a conta na lista de teste em memória); teste de regressão incluído.
- 2026-11-28 — Demonstração pública `/demonstracao` (Sprint 1): telas reais com dados fictícios em memória, reinício, faixa de aviso, CSP e verificação de isolamento no build; grade do PDV lendo o catálogo real; WhatsApp oficial na landing.
- 2026-11-28 — Redesign visual: tokens de marca com contraste AA, fonte Plus Jakarta Sans, layout do app responsivo (gaveta no celular), login/cadastro/convite novos e landing comercial com módulos reais e animações GSAP com reduced-motion.
- 2026-11-05 — Merge com `main` resolvido (`cancel_sale_with_reversal` com 2 argumentos) e migrations 022–028 aplicadas no Supabase.
- 2026-11-03 — Inventário físico: migration 019 (contagem, conclusão idempotente, ajuste auditável, RLS), tela Estoque e testes unit/banco/concorrência (#16)
- 2026-10-29 — Merge de `main` resolvido nos PRs #6, #7 e #8 (landing antiga removida no SPA).
- 2026-10-21 — Migration 021 aplicada no Supabase e Edge Function `invite-employee` publicada (versão 4).
- 2026-10-21 — Sprint do caixa: fechamento por caixa/período e cancelamento de venda com auditoria (PR #8).
