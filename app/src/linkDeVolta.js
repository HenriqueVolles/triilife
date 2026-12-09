// ENDEREÇO PARA O E-MAIL "VOLTAR" PARA O APP
// Abre o Tri Life no Expo Go pelo link fixo (sempre a versão mais nova).
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

const LINK_FIXO = 'exp://u.expo.dev/df3854a4-8a91-4c12-b496-f1ce40b30644?channel-name=main&runtime-version=exposdk:58.0.0';

export function linkDeVolta(caminho) {
  // Na versão web (navegador), volta para a própria página do app.
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.location.origin + window.location.pathname;
  try {
    const url = Linking.createURL(caminho);
    // Só usa o endereço automático quando ele abre no Expo Go (exp://).
    if (url && url.startsWith('exp://')) return url;
  } catch (e) {
    // No Expo Go aberto por publicação, o createURL pode falhar: usa o link fixo.
  }
  return LINK_FIXO;
}
