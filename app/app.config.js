// CONFIGURAÇÃO EXTRA PARA PUBLICAR O APP (EAS Update)
// Este arquivo completa o app.json. Ele faz o Tri Life poder ser aberto no
// Expo Go do celular mesmo com o computador desligado.
// Você não precisa mexer aqui.
module.exports = ({ config }) => {
  const projectId = config.extra?.eas?.projectId; // criado pelo comando "eas init"
  return {
    ...config,
    // O Expo Go só aceita atualizações feitas para a versão dele (SDK 58).
    runtimeVersion: 'exposdk:58.0.0',
    // Versão web: endereço onde o site fica (ex.: "/triilife/teste" no GitHub Pages; vazio na Vercel).
    experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL || config.experiments?.baseUrl },
    updates: projectId ? { url: `https://u.expo.dev/${projectId}` } : config.updates,
  };
};
