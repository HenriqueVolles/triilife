// DADOS DE VERDADE (conta logada)
// Tudo o que você cadastra fica salvo no Supabase: treinos, parceiros, posts e check-ins.
// Uma conta nova começa vazia, do zero. Os dados inventados de dados.js só aparecem
// no modo demonstração (sem login).
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { supabase } from './supabase';
import { useConta } from './conta';

const ContextoReal = createContext(null);

// "2026-12-09" de uma data (no fuso do celular).
export function diaIso(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
// "2026-12-09" -> "09/12"
export function diaCurto(iso) {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}
// 80 -> "1h20", 45 -> "45min"
export function tempoTexto(min) {
  if (!min) return '—';
  if (min < 60) return `${min}min`;
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`;
}

export function ProvedorReal({ children }) {
  const { sessao, perfil } = useConta();
  const meuId = sessao?.user?.id;
  const [treinos, setTreinos] = useState([]);
  const [amizades, setAmizades] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [carregado, setCarregado] = useState(false);

  const recarregar = useCallback(async () => {
    if (!supabase || !meuId) return;
    const [t, a, p] = await Promise.all([
      supabase.from('training_log').select('*').eq('athlete_id', meuId).order('date', { ascending: false }),
      supabase.from('matches').select('*').or(`from_id.eq.${meuId},to_id.eq.${meuId}`).order('created_at', { ascending: false }),
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', meuId),
    ]);
    setTreinos(t.data || []);
    setAmizades(a.data || []);
    setTotalPosts(p.count || 0);
    setCarregado(true);
  }, [meuId]);

  useEffect(() => {
    setTreinos([]); setAmizades([]); setTotalPosts(0); setCarregado(false);
    recarregar();
    if (!meuId) return undefined;
    // Atualiza sozinho a cada minuto e quando você volta para o app (novos pedidos de treino etc.).
    const relogio = setInterval(recarregar, 60000);
    const ouvinte = AppState.addEventListener('change', (estado) => { if (estado === 'active') recarregar(); });
    return () => { clearInterval(relogio); ouvinte.remove(); };
  }, [recarregar, meuId]);

  // ---------- TREINOS ----------
  async function adicionarTreino({ data, modalidade, titulo, duracao, comQuem, notas, feito }) {
    const linha = {
      athlete_id: meuId, date: data, modality: modalidade, title: titulo || null,
      duration_min: duracao || null, partner: comQuem || null, notes: notas || null, done: !!feito,
    };
    const { data: nova, error } = await supabase.from('training_log').insert(linha).select().single();
    if (error) throw error;
    setTreinos((ts) => [nova, ...ts]);
  }
  async function editarTreino(id, { data, modalidade, titulo, duracao, comQuem, notas, feito }) {
    const mudanca = {
      date: data, modality: modalidade, title: titulo || null, duration_min: duracao || null,
      partner: comQuem || null, notes: notas || null, done: !!feito,
    };
    const { error } = await supabase.from('training_log').update(mudanca).eq('id', id);
    if (error) throw error;
    setTreinos((ts) => ts.map((x) => (x.id === id ? { ...x, ...mudanca } : x)));
  }
  async function alternarFeito(id) {
    const t = treinos.find((x) => x.id === id);
    if (!t) return;
    setTreinos((ts) => ts.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
    const { error } = await supabase.from('training_log').update({ done: !t.done }).eq('id', id);
    if (error) recarregar();
  }
  async function apagarTreino(id) {
    setTreinos((ts) => ts.filter((x) => x.id !== id));
    const { error } = await supabase.from('training_log').delete().eq('id', id);
    if (error) recarregar();
  }

  // ---------- PARCEIROS (tabela "matches") ----------
  // status: pending (esperando resposta), accepted (viraram parceiros), declined (recusado)
  async function convidar(pessoa, modalidade) {
    if (amizades.some((a) => a.to_id === pessoa.id || a.from_id === pessoa.id)) return;
    const linha = {
      from_id: meuId, from_name: perfil?.name || 'Atleta', to_id: pessoa.id, to_name: pessoa.name,
      modality: modalidade, status: 'pending',
    };
    const { data: nova, error } = await supabase.from('matches').insert(linha).select().single();
    if (error) throw error;
    setAmizades((as) => [nova, ...as]);
  }
  async function responder(id, aceitar) {
    const status = aceitar ? 'accepted' : 'declined';
    setAmizades((as) => as.map((a) => (a.id === id ? { ...a, status } : a)));
    const { error } = await supabase.from('matches').update({ status }).eq('id', id);
    if (error) recarregar();
  }

  // Formas prontas de olhar as amizades.
  const outro = (a) => (a.from_id === meuId
    ? { id: a.to_id, nome: a.to_name } : { id: a.from_id, nome: a.from_name });
  const parceiros = amizades.filter((a) => a.status === 'accepted').map((a) => ({ ...outro(a), modalidade: a.modality, pedido: a.id }));
  const recebidos = amizades.filter((a) => a.to_id === meuId && a.status !== 'accepted');
  const enviados = amizades.filter((a) => a.from_id === meuId);
  const statusCom = (id) => amizades.find((a) => a.to_id === id || a.from_id === id)?.status || null;

  return (
    <ContextoReal.Provider value={{
      meuId, carregado, recarregar, treinos, adicionarTreino, editarTreino, alternarFeito, apagarTreino,
      amizades, parceiros, recebidos, enviados, statusCom, convidar, responder, totalPosts, setTotalPosts,
    }}>
      {children}
    </ContextoReal.Provider>
  );
}

export function useReal() {
  return useContext(ContextoReal);
}

// Lista simples guardada no próprio celular (metas, provas, equipamentos).
// Fica separada por conta, para duas pessoas no mesmo celular não misturarem.
export function useListaLocal(nome) {
  const { sessao } = useConta();
  const chave = `trilife:${nome}:${sessao?.user?.id || 'demo'}`;
  const [itens, setItens] = useState([]);
  useEffect(() => {
    AsyncStorage.getItem(chave).then((t) => setItens(t ? JSON.parse(t) : []));
  }, [chave]);
  function salvar(novos) {
    setItens(novos);
    AsyncStorage.setItem(chave, JSON.stringify(novos));
  }
  return {
    itens,
    adicionar: (item) => salvar([...itens, { id: String(Date.now()), ...item }]),
    atualizar: (id, mudanca) => salvar(itens.map((i) => (i.id === id ? { ...i, ...mudanca } : i))),
    remover: (id) => salvar(itens.filter((i) => i.id !== id)),
  };
}

// Compatibilidade estimada entre você e outra pessoa (0 a 100).
// Quanto mais parecidos os níveis e se moram na mesma cidade, maior.
export function compatibilidade(eu, outra) {
  const dif = Math.abs(eu.natacao - outra.swim) + Math.abs(eu.pedal - outra.bike) + Math.abs(eu.corrida - outra.run);
  let nota = 100 - dif * 8;
  const normal = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[,/-]/)[0].trim();
  if (eu.cidade && outra.city && normal(eu.cidade) === normal(outra.city)) nota += 5;
  return Math.max(40, Math.min(99, nota));
}

// XP e nível a partir do que você fez de verdade.
const titulos = ['Explorador(a)', 'Criador(a)', 'Parceiro(a)', 'Competidor(a)', 'Lenda'];
export function calcularXp({ treinosFeitos, parceiros, posts }) {
  const total = treinosFeitos * 20 + parceiros * 30 + posts * 10;
  const nivel = Math.min(5, Math.floor(total / 200) + 1);
  const atual = nivel === 5 ? 200 : total % 200;
  return { nivel, titulo: titulos[nivel - 1], atual, proximo: 200, proximoTitulo: titulos[Math.min(4, nivel)], total };
}

// Conquistas: aparecem bloqueadas até você conseguir.
export function calcularConquistas({ treinosFeitos, parceiros, posts, minPedal, treinoEmDupla }) {
  return [
    { emoji: '👟', nome: 'Primeiro treino', ok: treinosFeitos >= 1 },
    { emoji: '🔥', nome: '10 treinos feitos', ok: treinosFeitos >= 10 },
    { emoji: '🤝', nome: 'Primeiro parceiro', ok: parceiros >= 1 },
    { emoji: '🥇', nome: 'Primeiro treino em dupla', ok: treinoEmDupla },
    { emoji: '📣', nome: 'Primeiro post', ok: posts >= 1 },
    { emoji: '🚴', nome: '5h de pedal', ok: minPedal >= 300 },
  ];
}

// Dicas de equipamento a partir dos seus níveis (sem marcas, só orientação).
export function recomendacoesPorNivel(n) {
  const r = [];
  r.push(n.natacao <= 2
    ? { emoji: '🏊', nome: 'Prancha e pull-buoy', motivo: `Nível ${n.natacao} em natação: ajudam a treinar a técnica de braçada e pernada.` }
    : { emoji: '🏊', nome: 'Roupa de neoprene', motivo: `Nível ${n.natacao} em natação: útil para provas em águas abertas.` });
  r.push(n.pedal <= 2
    ? { emoji: '🚴', nome: 'Capacete e luvas', motivo: `Nível ${n.pedal} no pedal: segurança primeiro, antes de investir em peças caras.` }
    : { emoji: '🚴', nome: 'Sapatilha com encaixe (clip)', motivo: `Nível ${n.pedal} no pedal: deixa a pedalada mais eficiente.` });
  r.push(n.corrida <= 2
    ? { emoji: '🏃', nome: 'Tênis com bom amortecimento', motivo: `Nível ${n.corrida} na corrida: protege enquanto você aumenta o volume.` }
    : { emoji: '🏃', nome: 'Relógio com GPS', motivo: `Nível ${n.corrida} na corrida: ajuda a controlar ritmo e distância.` });
  return r;
}
