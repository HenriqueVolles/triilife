// BUSCAR MEUS TREINOS REAIS NO GARMIN
// -----------------------------------
// Este programa roda no SEU computador (não no celular). Ele:
//   1) usa a sua chave pessoal da Garmin para pedir um "token" (uma senha temporária de 24h);
//   2) baixa as suas últimas atividades do Garmin Connect;
//   3) salva um resumo em src/garmin-atividades.json, que o app mostra.
// A chave fica guardada só no arquivo garmin/.chave deste computador. Ela NÃO vai para o app.
//
// Como usar (dentro da pasta tri-life):   npm.cmd run garmin

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const pasta = path.dirname(fileURLToPath(import.meta.url));
const arquivoChave = path.join(pasta, '.chave');
const arquivoSaida = path.join(pasta, '..', 'src', 'garmin-atividades.json');
const arquivoBruto = path.join(pasta, 'ultima-resposta.json');

const BASE = process.env.GARMIN_BASE || 'https://personal.connectapi.garmin.com';
const QUANTIDADE = 20; // quantas atividades buscar

// 1) Pega a chave: do arquivo garmin/.chave ou perguntando no terminal.
async function pegarChave() {
  if (process.env.GARMIN_API_KEY) return process.env.GARMIN_API_KEY.trim();
  if (fs.existsSync(arquivoChave)) return fs.readFileSync(arquivoChave, 'utf8').trim();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Crie sua chave em: https://connect.garmin.com/app/settings/personalApiToken');
  const chave = (await rl.question('Cole aqui sua chave pessoal da Garmin e aperte Enter: ')).trim();
  const salvar = (await rl.question('Guardar a chave neste computador para não perguntar de novo? (s/n) ')).trim().toLowerCase();
  rl.close();
  if (salvar.startsWith('s')) {
    fs.writeFileSync(arquivoChave, chave);
    console.log('Chave guardada em garmin/.chave (esse arquivo nunca vai para o app nem para o GitHub).');
  }
  return chave;
}

// 2) Troca a chave por um token de 24 horas.
async function pegarToken(chave) {
  const r = await fetch(`${BASE}/personalapitoken-service/personal-api/personal-api-key/token`, {
    method: 'POST',
    headers: { Authorization: `ApiKey ${chave}` },
  });
  if (!r.ok) throw new Error(`A Garmin recusou a chave (erro ${r.status}). Confira se copiou a chave inteira ou crie uma nova.`);
  return (await r.text()).trim().replace(/^"|"$/g, ''); // a resposta é texto puro
}

// 3) Baixa as atividades.
async function buscarAtividades(token) {
  const url = `${BASE}/activitylist-service/activities/search/activities?start=0&limit=${QUANTIDADE}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 429) throw new Error('A Garmin pediu para esperar (muitas consultas). Tente de novo em alguns minutos.');
  if (!r.ok) throw new Error(`Erro ${r.status} ao buscar atividades: ${(await r.text()).slice(0, 300)}`);
  const dados = await r.json();
  fs.writeFileSync(arquivoBruto, JSON.stringify(dados, null, 2)); // cópia completa, só para conferência
  return Array.isArray(dados) ? dados : dados.activityList || dados.activities || [];
}

// Descobre a modalidade pelo tipo de atividade da Garmin.
function modalidade(tipo = '') {
  const t = tipo.toLowerCase();
  if (t.includes('swim')) return 'natacao';
  if (t.includes('cycl') || t.includes('bik') || t.includes('ride')) return 'pedal';
  if (t.includes('run') || t.includes('walk') || t.includes('trail')) return 'corrida';
  if (t.includes('multi') || t.includes('triathlon')) return 'triathlon';
  return 'outro';
}

// Transforma o formato da Garmin no formato simples que o app usa.
function resumir(a) {
  const tipo = a.activityType?.typeKey || a.activityType || '';
  const segundos = a.duration ?? a.elapsedDuration ?? a.movingDuration ?? 0;
  return {
    id: String(a.activityId ?? a.summaryId ?? Math.random()),
    nome: a.activityName || 'Atividade',
    modalidade: modalidade(String(tipo)),
    data: a.startTimeLocal || a.startTimeGMT || null,
    distanciaKm: a.distance ? Math.round((a.distance / 1000) * 100) / 100 : null,
    duracaoMin: segundos ? Math.round(segundos / 60) : null,
    fcMedia: a.averageHR ? Math.round(a.averageHR) : null,
    calorias: a.calories ? Math.round(a.calories) : null,
  };
}

try {
  const chave = await pegarChave();
  console.log('Pedindo token à Garmin...');
  const token = await pegarToken(chave);
  console.log('Buscando suas atividades...');
  const lista = await buscarAtividades(token);
  const atividades = lista.map(resumir);
  const saida = { atualizadoEm: new Date().toISOString(), atividades };
  fs.writeFileSync(arquivoSaida, JSON.stringify(saida, null, 2));
  console.log(`\nPronto! ${atividades.length} atividades salvas em src/garmin-atividades.json`);
  atividades.slice(0, 5).forEach((a) => console.log(`  - ${a.data?.slice(0, 10)}  ${a.nome}  ${a.distanciaKm ?? '-'} km`));
  console.log('\nPara ver no iPhone, publique de novo no Expo (veja garmin/LEIA-ME.md).');
} catch (erro) {
  console.error('\nNão deu certo: ' + erro.message);
  process.exit(1);
}
