# Tri Life 🏊🚴🏃

Demo de um app para a comunidade de triatletas. Versão de demonstração:
sem login e com dados inventados.

## As 5 telas
1. **Perfil**: nível/XP, foto, dados, contato, níveis (natação, pedal, corrida), metas, conquistas, provas, equipamentos e evolução.
2. **Amigos**: Matches com filtro por modalidade e nível, lista de amigos por modalidade e pedidos de treino (aceitar/recusar).
3. **Treinos**: calendário da semana com detalhes de cada treino e estatísticas do mês.
4. **Social**: feed (postar, curtir, comentar), treinadores e busca de pessoas.
5. **Explorar**: mapa de atletas com filtro de distância, clubes parceiros (candidatar-se), recuperação (check-in diário) e Coach (chat de dicas com respostas prontas).

Visual e conteúdo baseados no site do Tri Life (azul-marinho #0A2A66 e dourado #D4AF37, fontes Poppins e Inter).

## Como rodar no seu celular (passo a passo)

1. Instale o **Node.js** (versão "LTS") em https://nodejs.org
2. No celular, instale o app **Expo Go** (Play Store ou App Store).
3. Crie uma conta grátis em https://expo.dev/signup (no iPhone isso é obrigatório).
4. No Expo Go do celular, toque no ícone de perfil (canto superior direito) e entre com essa conta.
5. Abra o terminal **dentro da pasta** `tri-life`:
   - Windows: abra a pasta, clique na barra de endereço, digite `powershell` e aperte Enter.
   - Mac: clique com o botão direito na pasta > "Novo Terminal na Pasta".
6. Instale as peças do app (só na primeira vez ou quando o `package.json` mudar):
   ```
   npm.cmd install
   ```
7. Entre na mesma conta Expo pelo terminal (só uma vez):
   ```
   npx.cmd expo login
   ```
8. Inicie o app:
   ```
   npx.cmd expo start --tunnel
   ```
9. Aponte a câmera do iPhone para o **QR code** (no Android, use "Scan QR code" no Expo Go).

No Mac, use `npm` e `npx` sem o `.cmd`.

Este projeto usa o **Expo SDK 58**, a mesma versão do Expo Go que está hoje na App Store.
Se um dia o Expo Go disser que o projeto é "incompatible", é porque o Expo Go foi
atualizado para uma versão nova e o projeto precisa ser atualizado também.

Dica: aperte `w` no terminal para abrir o app no navegador do computador.

## Onde mudar as coisas
| Quero mudar...                         | Arquivo                       |
|----------------------------------------|-------------------------------|
| Meus dados, atletas, treinos e posts   | `src/dados.js`                |
| Cores do app                           | `src/tema.js`                 |
| Tela de Perfil                         | `src/screens/PerfilScreen.js` |
| Tela de Amigos                         | `src/screens/AmigosScreen.js` |
| Tela de Treinos                        | `src/screens/TreinosScreen.js`|
| Tela Social                            | `src/screens/SocialScreen.js` |
| Tela Explorar (Mapa, Clubes, Recuperação, Coach) | `src/screens/explorar/` |
| Respostas do Coach                     | `respostasCoach` em `src/dados.js` |
| Botões, cartões, barras (peças comuns) | `src/components/Ui.js`        |
| Barra de abas lá embaixo               | `App.js`                      |

Salve o arquivo e o app atualiza sozinho no celular.

### Colocar sua foto de verdade
1. Coloque sua foto na pasta `assets` com o nome `foto.jpg`.
2. Em `src/screens/PerfilScreen.js`, troque `<Avatar nome={eu.nome} tamanho={62} />` por
   `<Avatar nome={eu.nome} foto={require('../../assets/foto.jpg')} tamanho={62} />`

## Tecnologia
- [Expo](https://expo.dev) SDK 58 (React Native), compatível com o Expo Go da App Store.
- React Navigation (barra de abas).
- Fontes Poppins e Inter (@expo-google-fonts) e degradês (expo-linear-gradient).
