// SUA CONTA: login e perfil salvos no Supabase
// Este "Contexto" deixa todas as telas saberem quem está logado e qual é o seu perfil.
import { createContext, useContext, useEffect, useState } from 'react';
import * as Linking from 'expo-linking';
import { supabase, supabaseConfigurado } from './supabase';
import { eu as euDemo } from './dados';

const ContextoConta = createContext(null);

export function ProvedorConta({ children }) {
  const [sessao, setSessao] = useState(null);
  const [perfil, setPerfil] = useState(null); // linha da tabela "athletes"
  const [carregando, setCarregando] = useState(supabaseConfigurado);
  const [recuperando, setRecuperando] = useState(false); // abriu o link de "esqueci minha senha"
  const [modoDemo, setModoDemo] = useState(false); // tocou em "Começar agora" (demonstração sem conta)

  // Ao abrir o app: vê se já existe login salvo e fica "ouvindo" entradas e saídas.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session);
      if (!data.session) setCarregando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((evento, novaSessao) => {
      setSessao(novaSessao);
      if (novaSessao) setModoDemo(false);
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true);
    });

    // Quando o app é aberto pelo link de confirmação do e-mail, o link traz o login junto.
    aoRecuperarSenha = () => setRecuperando(true);
    Linking.getInitialURL().then(entrarPeloLink);
    const ouvinte = Linking.addEventListener('url', ({ url }) => entrarPeloLink(url));

    return () => { data.subscription.unsubscribe(); ouvinte.remove(); };
  }, []);

  // Sempre que o login muda, busca o perfil dessa pessoa.
  useEffect(() => {
    if (!supabase || !sessao) { setPerfil(null); return; }
    setCarregando(true);
    supabase.from('athletes').select('*').eq('id', sessao.user.id).maybeSingle()
      .then(({ data }) => { setPerfil(data || null); setCarregando(false); });
  }, [sessao?.user?.id]);

  async function salvarPerfil(dados) {
    const linha = { ...dados, id: sessao.user.id, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('athletes').upsert(linha);
    if (error) throw error;
    setPerfil(linha);
  }

  async function sair() {
    await supabase.auth.signOut();
    setPerfil(null);
  }

  // Troca a senha de quem está logado.
  async function alterarSenha(novaSenha) {
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) throw error;
  }

  // Apaga a conta e todos os dados (usa a função "excluir_minha_conta" do banco).
  async function excluirConta() {
    const { error } = await supabase.rpc('excluir_minha_conta');
    if (error) throw error;
    await supabase.auth.signOut();
    setPerfil(null);
  }

  // BACKUP PESSOAL: junta todos os seus dados num arquivo (formato JSON).
  async function meusDados() {
    const id = sessao.user.id;
    const pegar = (tabela, coluna = 'athlete_id') => supabase.from(tabela).select('*').eq(coluna, id).then((r) => r.data || []);
    const [perfilAtual, privado, treinos, recuperacao, pedidosEnviados, pedidosRecebidos, posts, comentarios] = await Promise.all([
      pegar('athletes', 'id'), pegar('athlete_private', 'id'), pegar('training_log'), pegar('recovery_logs'),
      pegar('matches', 'from_id'), pegar('matches', 'to_id'), pegar('posts', 'author_id'), pegar('post_comments', 'author_id'),
    ]);
    return {
      app: 'Tri Life', geradoEm: new Date().toISOString(), email: sessao.user.email,
      perfil: perfilAtual[0] || null, dadosPrivados: privado[0] || null,
      treinos, recuperacao, pedidosDeTreino: [...pedidosEnviados, ...pedidosRecebidos], posts, comentarios,
    };
  }

  return (
    <ContextoConta.Provider value={{ configurado: supabaseConfigurado, sessao, modoDemo, entrarNaDemo: () => setModoDemo(true), sairDaDemo: () => setModoDemo(false), perfil, carregando, salvarPerfil, sair, alterarSenha, excluirConta, meusDados, recuperando, setRecuperando }}>
      {children}
    </ContextoConta.Provider>
  );
}

// Lê o login que vem no link de confirmação (depois do "#") e entra na conta.
let aoRecuperarSenha = null;
async function entrarPeloLink(url) {
  if (!url || !url.includes('access_token')) return;
  const params = {};
  const parte = url.split('#')[1] || url.split('?')[1] || '';
  parte.split('&').forEach((par) => {
    const [chave, valor] = par.split('=');
    if (chave) params[chave] = decodeURIComponent(valor || '');
  });
  if (params.access_token && params.refresh_token) {
    await supabase.auth.setSession({ access_token: params.access_token, refresh_token: params.refresh_token });
    if (params.type === 'recovery') aoRecuperarSenha && aoRecuperarSenha();
  }
}

export function useConta() {
  return useContext(ContextoConta);
}

// Descreve o atleta pelo nível médio, ex.: "Triatleta iniciante".
function descricaoPorNivel(n) {
  const media = (n.natacao + n.pedal + n.corrida) / 3;
  if (media < 2.5) return 'Triatleta iniciante';
  if (media < 3.8) return 'Triatleta intermediário';
  return 'Triatleta avançado';
}

// "Você" no formato que as telas usam. Se não há perfil real, usa o perfil de demonstração.
export function useEu() {
  const { perfil, sessao } = useConta();
  if (!perfil) return { ...euDemo, real: false };
  const niveis = { natacao: perfil.swim, pedal: perfil.bike, corrida: perfil.run };
  return {
    ...euDemo,
    real: true,
    nome: perfil.name,
    cidade: perfil.city || '',
    bio: perfil.bio || '',
    disponibilidade: perfil.availability || '',
    email: perfil.contact || sessao?.user?.email || '',
    niveis,
    ajudaEm: perfil.ajuda_em || [],
    descricao: descricaoPorNivel(niveis),
  };
}
