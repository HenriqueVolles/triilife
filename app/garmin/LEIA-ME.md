# Garmin no Tri Life (seus dados reais)

1. Crie sua chave pessoal em https://connect.garmin.com/app/settings/personalApiToken
   (botão "Create Key", aceite os termos e copie a chave — ela aparece uma vez só).
2. No terminal, dentro da pasta `tri-life`, rode:
   ```
   npm.cmd run garmin
   ```
   Cole a chave quando ele pedir. Ele baixa suas últimas 20 atividades.
3. Publique de novo no Expo para ver no iPhone:
   ```
   $env:EAS_NO_VCS=1; npx.cmd eas-cli update --branch main --environment production --message "atividades Garmin"
   ```

Sempre que quiser atualizar os treinos, repita os passos 2 e 3.

**Segurança:** a chave fica só em `garmin/.chave`, neste computador. O app recebe apenas
o resumo das atividades (nome, data, distância, tempo, frequência cardíaca, calorias).
Se você colocar o projeto no GitHub (que é público), o arquivo `src/garmin-atividades.json`
mostra esses dados — apague as atividades dele antes, se não quiser que outros vejam.
