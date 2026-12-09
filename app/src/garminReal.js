// DADOS REAIS DO GARMIN
// O arquivo garmin-atividades.json é criado pelo comando "npm run garmin"
// (veja a pasta garmin/). Se ele estiver vazio, o app usa os dados simulados.
import arquivo from './garmin-atividades.json';

export const atividadesGarmin = arquivo.atividades || [];
export const temDadosReais = atividadesGarmin.length > 0;

// "2026-12-08 06:30:00" -> "08/12 06:30"
export function formatarData(texto) {
  if (!texto) return '';
  const d = new Date(texto.replace(' ', 'T'));
  if (isNaN(d)) return texto;
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const atualizadoEm = arquivo.atualizadoEm ? formatarData(arquivo.atualizadoEm) : null;
