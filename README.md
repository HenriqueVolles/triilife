# Tri Life

Comunidade de triatletas: cada um cadastra o nível em natação, bike e corrida, ajuda quem está atrás onde é forte e treina com quem está na frente onde é fraco.

O app é o `index.html` (site + app num arquivo só). `index celular .html` é a mesma versão com ajustes extras pra tela de celular.

## As 13 peças que fazem o Tri Life virar app de verdade

| # | Peça | Ferramenta | Situação |
|---|------|-----------|----------|
| 1 | App | `index.html` | ✅ pronto |
| 2 | Servidor (no ar 24h) | GitHub Pages (grátis) | ⏳ ativar em Settings → Pages |
| 3 | Domínio | registro.br (`trilife.com.br`, ~R$ 40/ano) | ⏳ comprar |
| 4 | Banco de dados | Supabase | ✅ conectado · rodar `supabase/schema.sql` |
| 5 | Login + permissões | Supabase Auth (link por e-mail) + RLS | ✅ login · permissões em `supabase/schema.sql` |
| 6 | API | cliente do Supabase (já gera a API das tabelas) | ✅ pronto |
| 7 | Gateway de pagamento | Mercado Pago ou Stripe | ⏳ criar conta |
| 8 | Webhook | Supabase Edge Function que marca `plan = 'premium'` | ⏳ depois da 7 |
| 9 | Assinatura | Premium R$ 19,90/mês (coluna `plan` já existe) | ⏳ depois da 7 |
| 10 | E-mails | Supabase (login) + Resend (boas-vindas, pagamento ok) | 🟡 só login |
| 11 | Variáveis / chaves | chave pública no `index.html` (ok); chaves secretas só no Supabase | ✅ |
| 12 | Monitoramento | UptimeRobot (grátis) avisa se o site cair | ⏳ criar conta |
| 13 | Pronto: SaaS | — | — |

## Configurar o banco (peças 4 e 5)

1. Abrir o projeto no Supabase → **SQL Editor** → **New query**.
2. Colar o conteúdo de `supabase/schema.sql` e clicar em **Run**.
3. Em **Authentication → URL Configuration**, colocar o endereço do site no ar (peça 2) em *Site URL*.
