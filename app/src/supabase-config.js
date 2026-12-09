// DADOS DO SEU PROJETO SUPABASE (vêm das "variáveis de ambiente")
// As chaves NÃO ficam mais escritas no código. Elas ficam:
//  - no seu PC, no arquivo .env (que não vai para o GitHub);
//  - no site da Expo (expo.dev > projeto tri-life > Environment variables), usadas ao publicar.
// Modelo do arquivo: .env.example. Se as variáveis estiverem vazias, o app abre no modo demonstração.
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';
