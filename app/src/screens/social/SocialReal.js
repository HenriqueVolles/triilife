// SOCIAL (conta real): o feed mostra só posts de pessoas reais do Tri Life.
// Começa vazio. Posts, curtidas e comentários ficam salvos no Supabase.
import { useState, useEffect, useCallback } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, RefreshControl, Alert } from 'react-native';
import Avatar from '../../components/Avatar';
import { Cartao, Nota, Botao, AbasInternas, Status, Vazio } from '../../components/Ui';
import { useEu } from '../../conta';
import { useReal } from '../../real';
import { supabase } from '../../supabase';
import { cores, fontes, modalidades } from '../../tema';

// Pergunta antes de apagar (no navegador usa a janela de confirmação do próprio navegador).
function confirmarApagar(titulo, acao) {
  if (Platform.OS === 'web') { if (window.confirm(titulo)) acao(); return; }
  Alert.alert(titulo, 'Não dá para desfazer.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Apagar', style: 'destructive', onPress: acao }]);
}

// "há 5 min", "há 2 dias"...
function tempoAtras(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

export default function SocialReal() {
  const [aba, setAba] = useState('feed');
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: cores.fundo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <AbasInternas ativa={aba} onTrocar={setAba}
        abas={[{ id: 'feed', texto: 'Feed' }, { id: 'treinadores', texto: '👨‍🏫 Treinadores' }, { id: 'buscar', texto: '🔎 Buscar' }]} />
      {aba === 'feed' && <Feed />}
      {aba !== 'feed' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {aba === 'treinadores' && <Treinadores />}
          {aba === 'buscar' && <Buscar />}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

// ---------- FEED ----------
function Feed() {
  const eu = useEu();
  const { meuId, setTotalPosts } = useReal();
  const [posts, setPosts] = useState(null);
  const [texto, setTexto] = useState('');
  const [aguarde, setAguarde] = useState(false);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    const { data, error } = await supabase.from('posts')
      .select('*, post_likes(athlete_id), post_comments(id, author_id, author_name, text, created_at)')
      .order('created_at', { ascending: false }).limit(50);
    if (error) { setErro('Não consegui carregar o feed. Puxe para baixo para tentar de novo.'); setPosts([]); return; }
    setErro('');
    setPosts(data.map((p) => ({ ...p, post_comments: [...p.post_comments].sort((a, b) => a.created_at.localeCompare(b.created_at)) })));
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function publicar() {
    if (!texto.trim() || aguarde) return;
    setAguarde(true);
    const { data, error } = await supabase.from('posts')
      .insert({ author_id: meuId, author_name: eu.nome, author_city: eu.cidade || null, text: texto.trim() })
      .select().single();
    setAguarde(false);
    if (error) { setErro('Não consegui publicar. Confira a internet.'); return; }
    setPosts((ps) => [{ ...data, post_likes: [], post_comments: [] }, ...(ps || [])]);
    setTotalPosts((n) => n + 1);
    setTexto('');
  }
  async function curtir(p) {
    const curtiu = p.post_likes.some((l) => l.athlete_id === meuId);
    setPosts((ps) => ps.map((x) => (x.id !== p.id ? x : {
      ...x, post_likes: curtiu ? x.post_likes.filter((l) => l.athlete_id !== meuId) : [...x.post_likes, { athlete_id: meuId }],
    })));
    if (curtiu) await supabase.from('post_likes').delete().eq('post_id', p.id).eq('athlete_id', meuId);
    else await supabase.from('post_likes').insert({ post_id: p.id, athlete_id: meuId });
  }
  async function comentar(p, t) {
    const { data, error } = await supabase.from('post_comments')
      .insert({ post_id: p.id, author_id: meuId, author_name: eu.nome, text: t }).select('id, author_id, author_name, text, created_at').single();
    if (error) { setErro('Não consegui enviar o comentário. Confira a internet.'); return false; }
    setErro('');
    setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, post_comments: [...x.post_comments, data] } : x)));
    return true;
  }
  async function apagarComentario(p, c) {
    const { error } = await supabase.from('post_comments').delete().eq('id', c.id);
    if (error) { setErro('Não consegui apagar o comentário.'); return; }
    setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, post_comments: x.post_comments.filter((y) => y.id !== c.id) } : x)));
  }
  async function apagar(p) {
    const { error } = await supabase.from('posts').delete().eq('id', p.id);
    if (error) { setErro('Não consegui apagar o post. Confira a internet.'); return; }
    setPosts((ps) => ps.filter((x) => x.id !== p.id));
    setTotalPosts((n) => Math.max(0, n - 1));
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={async () => { setAtualizando(true); await carregar(); setAtualizando(false); }} />}>
      <Cartao>
        <View style={estilos.compositor}>
          <Avatar nome={eu.nome} />
          <TextInput style={estilos.campoPost} placeholder="Compartilhe um treino, dica ou conquista…"
            placeholderTextColor={cores.cinza} value={texto} onChangeText={setTexto} multiline maxLength={2000} />
        </View>
        <Botao texto={aguarde ? 'Publicando…' : 'Publicar'} variante="dourado" onPress={publicar} desativado={!texto.trim() || aguarde}
          style={{ alignSelf: 'flex-end', marginTop: 10, opacity: texto.trim() ? 1 : 0.5 }} />
      </Cartao>
      {!!erro && <Text style={estilos.erro}>{erro}</Text>}
      {posts === null && <Text style={[estilos.sub, { textAlign: 'center', padding: 20 }]}>Carregando…</Text>}
      {posts?.length === 0 && !erro && (
        <Cartao>
          <Vazio emoji="📣" titulo="O feed ainda está vazio"
            texto="Seja o primeiro a postar! Conte como foi seu treino ou peça dicas para a comunidade." />
        </Cartao>
      )}
      {posts?.map((p) => (
        <Post key={p.id} post={p} meuId={meuId} onCurtir={() => curtir(p)} onComentar={(t) => comentar(p, t)}
          onApagar={() => confirmarApagar('Apagar este post?', () => apagar(p))}
          onApagarComentario={(c) => confirmarApagar('Apagar este comentário?', () => apagarComentario(p, c))} />
      ))}
    </ScrollView>
  );
}

function Post({ post, meuId, onCurtir, onComentar, onApagar, onApagarComentario }) {
  const [comentario, setComentario] = useState('');
  const [verTodos, setVerTodos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const comentarios = post.post_comments;
  const visiveis = verTodos ? comentarios : comentarios.slice(-1);
  const curtiu = post.post_likes.some((l) => l.athlete_id === meuId);
  const meu = post.author_id === meuId;

  async function enviar() {
    if (!comentario.trim() || enviando) return; // evita mandar o mesmo comentário duas vezes
    setEnviando(true);
    const ok = await onComentar(comentario.trim());
    setEnviando(false);
    if (ok) setComentario(''); // se der erro, o texto fica para tentar de novo
  }

  return (
    <Cartao>
      <View style={estilos.post}>
        <Avatar nome={post.author_name} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={estilos.nome}>{post.author_name}</Text>
            {meu && <TouchableOpacity onPress={onApagar}><Text style={estilos.sub}>Apagar</Text></TouchableOpacity>}
          </View>
          <Text style={estilos.sub}>{[post.author_city, tempoAtras(post.created_at)].filter(Boolean).join(' · ')}</Text>
          <Text style={estilos.textoPost}>{post.text}</Text>
          <View style={estilos.acoes}>
            <TouchableOpacity onPress={onCurtir}>
              <Text style={[estilos.acao, curtiu && { color: '#E0457B' }]}>{curtiu ? '❤️' : '🤍'} {post.post_likes.length}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setVerTodos(!verTodos)}>
              <Text style={estilos.acao}>💬 {comentarios.length}</Text>
            </TouchableOpacity>
          </View>
          {visiveis.map((c) => (
            <View key={c.id} style={estilos.comentario}>
              <Text style={estilos.comentarioTexto}><Text style={estilos.comentarioNome}>{c.author_name}: </Text>{c.text}</Text>
              {c.author_id === meuId && (
                <TouchableOpacity onPress={() => onApagarComentario(c)} accessibilityLabel="Apagar comentário">
                  <Text style={estilos.apagarComentario}>Apagar</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          {comentarios.length > 1 && !verTodos && (
            <TouchableOpacity onPress={() => setVerTodos(true)}>
              <Text style={estilos.link}>Ver todos os {comentarios.length} comentários</Text>
            </TouchableOpacity>
          )}
          <View style={estilos.linhaComentar}>
            <TextInput style={estilos.campoComentario} placeholder="Escreva um comentário…" placeholderTextColor={cores.cinza}
              value={comentario} onChangeText={setComentario} onSubmitEditing={enviar} returnKeyType="send" maxLength={1000} />
            <TouchableOpacity onPress={enviar} disabled={enviando}><Text style={[estilos.enviar, enviando && { opacity: 0.5 }]}>{enviando ? 'Enviando…' : 'Enviar'}</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Cartao>
  );
}

// ---------- TREINADORES ----------
function Treinadores() {
  const [quer, setQuer] = useState(false);
  return (
    <>
      <Cartao>
        <Vazio emoji="👨‍🏫" titulo="Ainda não há treinadores cadastrados"
          texto="Estamos convidando os primeiros treinadores de natação, pedal e corrida. Logo eles aparecem aqui." />
      </Cartao>
      <Cartao style={{ backgroundColor: cores.marinho, borderColor: cores.marinho }}>
        <Text style={[estilos.nome, { color: '#fff' }]}>É treinador(a)?</Text>
        <Text style={[estilos.sub, { color: '#CFE0FF', marginVertical: 6 }]}>Cadastre-se no Tri Life e encontre atletas pra orientar nas suas modalidades.</Text>
        <Botao texto={quer ? '✓ Anotado! Vamos te avisar' : 'Quero ser treinador'} variante={quer ? 'feito' : 'dourado'}
          desativado={quer} onPress={() => setQuer(true)} style={{ alignSelf: 'flex-start' }} />
      </Cartao>
    </>
  );
}

// ---------- BUSCAR PESSOAS (atletas reais) ----------
function Buscar() {
  const { meuId, statusCom, convidar } = useReal();
  const [busca, setBusca] = useState('');
  const [pessoas, setPessoas] = useState(null);

  useEffect(() => {
    const termo = busca.trim().replace(/[%,()]/g, '');
    const id = setTimeout(async () => {
      let q = supabase.from('athletes').select('id,name,city,swim,bike,run,ajuda_em').neq('id', meuId).order('name').limit(40);
      if (termo) q = q.or(`name.ilike.%${termo}%,city.ilike.%${termo}%`);
      const { data } = await q;
      setPessoas(data || []);
    }, 300); // espera você parar de digitar
    return () => clearTimeout(id);
  }, [busca, meuId]);

  return (
    <>
      <TextInput style={estilos.campoBusca} placeholder="🔎 Buscar atletas por nome ou cidade" placeholderTextColor={cores.cinza}
        value={busca} onChangeText={setBusca} autoCorrect={false} />
      <Cartao>
        {pessoas === null && <Text style={[estilos.sub, { textAlign: 'center', paddingVertical: 16 }]}>Carregando…</Text>}
        {pessoas?.length === 0 && (
          <Text style={[estilos.sub, { textAlign: 'center', paddingVertical: 16 }]}>
            {busca ? `Ninguém encontrado com "${busca}".` : 'Ainda não há outros atletas cadastrados.'}
          </Text>
        )}
        {pessoas?.map((p, i) => {
          const m = [['natacao', p.swim], ['pedal', p.bike], ['corrida', p.run]].sort((a, b) => b[1] - a[1])[0];
          const status = statusCom(p.id);
          return (
            <View key={p.id} style={[estilos.post, { alignItems: 'center', paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.name} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.name}</Text>
                <Text style={estilos.sub}>{p.city || 'Cidade não informada'}</Text>
                {(p.ajuda_em || []).length > 0 && (
                  <Text style={estilos.ajudante}>🤝 Ajudante {p.ajuda_em.filter((x) => modalidades[x]).map((x) => modalidades[x].emoji).join(' ')}</Text>
                )}
              </View>
              <Status tipo="azul" texto={`${modalidades[m[0]].emoji} Nv ${m[1]}`} />
              <Botao texto={status === 'accepted' ? 'Parceiro' : status ? 'Enviado' : 'Convidar'} variante={status ? 'feito' : 'contorno'}
                desativado={!!status} onPress={() => convidar(p, m[0]).catch(() => {})} />
            </View>
          );
        })}
      </Cartao>
      <Nota>“Convidar” manda um pedido de treino. Ele aparece em Amigos → Pedidos.</Nota>
    </>
  );
}

const estilos = StyleSheet.create({
  apagarComentario: { fontFamily: fontes.textoMedio, fontSize: 11, color: cores.cinza, marginTop: 4 },
  ajudante: { alignSelf: 'flex-start', marginTop: 3, fontFamily: fontes.textoForte, fontSize: 10.5, color: cores.douradoTexto, backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden' },
  compositor: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  campoPost: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F7F9FD', fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  post: { flexDirection: 'row', gap: 12 },
  nome: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.vermelho, textAlign: 'center', marginBottom: 10 },
  textoPost: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, lineHeight: 21, marginVertical: 8 },
  acoes: { flexDirection: 'row', gap: 18 },
  acao: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza },
  comentario: { backgroundColor: cores.fundo, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 8, marginTop: 8 },
  comentarioTexto: { fontFamily: fontes.texto, fontSize: 12, color: cores.texto },
  comentarioNome: { fontFamily: fontes.textoForte, color: cores.marinho },
  link: { fontFamily: fontes.textoMedio, fontSize: 11.5, color: cores.azul, marginTop: 6 },
  linhaComentar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  campoComentario: { flex: 1, borderWidth: 1, borderColor: cores.linha, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7, fontFamily: fontes.texto, fontSize: 12, color: cores.texto },
  enviar: { fontFamily: fontes.titulo, fontSize: 12, color: cores.azul },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  campoBusca: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 11, fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginBottom: 14 },
});
