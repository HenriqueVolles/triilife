import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import Avatar from '../components/Avatar';
import { Cartao, Nota, Botao, Pilula, AbasInternas, Status } from '../components/Ui';
import { useEu } from '../conta';
import { postsIniciais, treinadores, todasAsPessoas } from '../dados';
import { cores, fontes, modalidades } from '../tema';
import SocialReal from './social/SocialReal';

// TELA 4: REDE SOCIAL
// Três partes: Feed (postar, curtir, comentar), Treinadores e Buscar pessoas.
// Como é um demo, o que você posta some quando fecha o app.
// Conta logada -> feed real. Sem login -> feed de exemplo.
export default function SocialScreen() {
  return useEu().real ? <SocialReal /> : <SocialDemo />;
}

function SocialDemo() {
  const [aba, setAba] = useState('feed');
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: cores.fundo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <AbasInternas ativa={aba} onTrocar={setAba}
        abas={[{ id: 'feed', texto: 'Feed' }, { id: 'treinadores', texto: '👨‍🏫 Treinadores' }, { id: 'buscar', texto: '🔎 Buscar' }]} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {aba === 'feed' && <Feed />}
        {aba === 'treinadores' && <Treinadores />}
        {aba === 'buscar' && <Buscar />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------- FEED ----------
function Feed() {
  const eu = useEu();
  const [posts, setPosts] = useState(postsIniciais);
  const [texto, setTexto] = useState('');

  function publicar() {
    if (!texto.trim()) return;
    const novo = { id: 'p' + Date.now(), nome: eu.nome, cidade: eu.cidade || '', tempo: 'agora', curtidas: 0, curtido: false, texto: texto.trim(), comentarios: [] };
    setPosts([novo, ...posts]); // post novo vai pro topo
    setTexto('');
  }
  function curtir(id) {
    setPosts(posts.map((p) => (p.id === id ? { ...p, curtido: !p.curtido, curtidas: p.curtidas + (p.curtido ? -1 : 1) } : p)));
  }
  function comentar(id, t) {
    setPosts(posts.map((p) => (p.id === id ? { ...p, comentarios: [...p.comentarios, { nome: eu.nome, texto: t }] } : p)));
  }

  return (
    <>
      <Cartao>
        <View style={estilos.compositor}>
          <Avatar nome={eu.nome} />
          <TextInput style={estilos.campoPost} placeholder="Compartilhe um treino, dica ou conquista…"
            placeholderTextColor={cores.cinza} value={texto} onChangeText={setTexto} multiline />
        </View>
        <Botao texto="Publicar" variante="dourado" onPress={publicar} desativado={!texto.trim()}
          style={{ alignSelf: 'flex-end', marginTop: 10, opacity: texto.trim() ? 1 : 0.5 }} />
      </Cartao>
      {posts.map((p) => <Post key={p.id} post={p} onCurtir={() => curtir(p.id)} onComentar={(t) => comentar(p.id, t)} />)}
      <Nota>Feed fictício, só de exemplo.</Nota>
    </>
  );
}

function Post({ post, onCurtir, onComentar }) {
  const [comentario, setComentario] = useState('');
  const [verTodos, setVerTodos] = useState(false);
  const visiveis = verTodos ? post.comentarios : post.comentarios.slice(-1); // mostra só o último

  function enviar() {
    if (!comentario.trim()) return;
    onComentar(comentario.trim());
    setComentario('');
  }

  return (
    <Cartao>
      <View style={estilos.post}>
        <Avatar nome={post.nome} />
        <View style={{ flex: 1 }}>
          <Text style={estilos.nome}>{post.nome}</Text>
          <Text style={estilos.sub}>{post.cidade} · {post.tempo}</Text>
          <Text style={estilos.textoPost}>{post.texto}</Text>
          <View style={estilos.acoes}>
            <TouchableOpacity onPress={onCurtir}>
              <Text style={[estilos.acao, post.curtido && { color: '#E0457B' }]}>{post.curtido ? '❤️' : '🤍'} {post.curtidas}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setVerTodos(!verTodos)}>
              <Text style={estilos.acao}>💬 {post.comentarios.length}</Text>
            </TouchableOpacity>
          </View>
          {visiveis.map((c, i) => (
            <View key={i} style={estilos.comentario}>
              <Text style={estilos.comentarioTexto}><Text style={estilos.comentarioNome}>{c.nome}: </Text>{c.texto}</Text>
            </View>
          ))}
          {post.comentarios.length > 1 && !verTodos && (
            <TouchableOpacity onPress={() => setVerTodos(true)}>
              <Text style={estilos.link}>Ver todos os {post.comentarios.length} comentários</Text>
            </TouchableOpacity>
          )}
          <View style={estilos.linhaComentar}>
            <TextInput style={estilos.campoComentario} placeholder="Escreva um comentário…" placeholderTextColor={cores.cinza}
              value={comentario} onChangeText={setComentario} onSubmitEditing={enviar} returnKeyType="send" />
            <TouchableOpacity onPress={enviar}><Text style={estilos.enviar}>Enviar</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Cartao>
  );
}

// ---------- TREINADORES ----------
const modalidadesTreinador = { ...modalidades, triathlon: { nome: 'Triathlon (geral)', emoji: '🏅' } };

function Treinadores() {
  const [filtro, setFiltro] = useState('todas');
  const [aberto, setAberto] = useState(null);
  const [contatados, setContatados] = useState([]);
  const lista = treinadores.filter((t) => filtro === 'todas' || t.modalidade === filtro);

  return (
    <>
      <View style={estilos.filtros}>
        <Pilula texto="Todas" ativo={filtro === 'todas'} onPress={() => setFiltro('todas')} />
        {Object.entries(modalidadesTreinador).map(([k, m]) => (
          <Pilula key={k} texto={`${m.emoji} ${m.nome}`} ativo={filtro === k} onPress={() => setFiltro(k)} />
        ))}
      </View>
      <Cartao>
        {lista.map((t, i) => {
          const m = modalidadesTreinador[t.modalidade];
          const contatado = contatados.includes(t.nome);
          return (
            <View key={t.nome} style={[{ paddingVertical: 12 }, i > 0 && estilos.bordaTopo]}>
              <TouchableOpacity style={estilos.post} onPress={() => setAberto(aberto === t.nome ? null : t.nome)}>
                <Avatar nome={t.nome} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.nome}>{t.nome}</Text>
                  <Text style={estilos.sub}>{m.emoji} {m.nome} · {t.cidade}</Text>
                  <Text style={estilos.especialidade}>{t.especialidade}</Text>
                  <Text style={estilos.estrelas}>{t.nota}</Text>
                </View>
              </TouchableOpacity>
              {aberto === t.nome && (
                <View style={estilos.detalhes}>
                  <Text style={estilos.detalheTexto}>{t.bio}</Text>
                  <Text style={estilos.detalheTexto}>💰 {t.preco}</Text>
                  <Text style={estilos.detalheTexto}>🕒 {t.horarios}</Text>
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Botao texto={aberto === t.nome ? 'Fechar perfil' : 'Ver perfil'} style={{ flex: 1 }}
                  onPress={() => setAberto(aberto === t.nome ? null : t.nome)} />
                <Botao texto={contatado ? '✓ Mensagem enviada' : 'Entrar em contato'} variante={contatado ? 'feito' : 'dourado'}
                  desativado={contatado} style={{ flex: 1 }} onPress={() => setContatados([...contatados, t.nome])} />
              </View>
            </View>
          );
        })}
      </Cartao>
      <Cartao style={{ backgroundColor: cores.marinho, borderColor: cores.marinho }}>
        <Text style={[estilos.nome, { color: '#fff' }]}>É treinador(a)?</Text>
        <Text style={[estilos.sub, { color: '#CFE0FF', marginVertical: 6 }]}>Cadastre-se no Tri Life e encontre atletas pra orientar nas suas modalidades.</Text>
        <Botao texto="Quero ser treinador" variante="dourado" style={{ alignSelf: 'flex-start' }} />
      </Cartao>
      <Nota>Lista fictícia, só pra mostrar como funciona a busca por treinadores.</Nota>
    </>
  );
}

// ---------- BUSCAR PESSOAS ----------
function Buscar() {
  const [busca, setBusca] = useState('');
  const [seguindo, setSeguindo] = useState([]);
  // Ignora maiúsculas e acentos: "joao" encontra "João".
  const normalizar = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const pessoas = todasAsPessoas().filter((p) => normalizar(`${p.nome} ${p.cidade}`).includes(normalizar(busca)));

  return (
    <>
      <TextInput style={estilos.campoBusca} placeholder="🔎 Buscar por nome ou cidade" placeholderTextColor={cores.cinza}
        value={busca} onChangeText={setBusca} />
      <Cartao>
        {pessoas.length === 0 && <Text style={[estilos.sub, { textAlign: 'center', paddingVertical: 16 }]}>Ninguém encontrado com "{busca}".</Text>}
        {pessoas.map((p, i) => {
          const m = modalidades[p.modalidade];
          const segue = seguindo.includes(p.nome);
          return (
            <View key={p.nome} style={[estilos.post, { alignItems: 'center', paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.nome} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.nome}</Text>
                <Text style={estilos.sub}>{p.cidade}</Text>
              </View>
              <Status tipo="azul" texto={`${m.emoji} Nv ${p.nivel}`} />
              <Botao texto={segue ? 'Seguindo' : 'Seguir'} variante={segue ? 'marinho' : 'contorno'}
                onPress={() => setSeguindo(segue ? seguindo.filter((s) => s !== p.nome) : [...seguindo, p.nome])} />
            </View>
          );
        })}
      </Cartao>
    </>
  );
}

const estilos = StyleSheet.create({
  compositor: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  campoPost: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F7F9FD', fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  post: { flexDirection: 'row', gap: 12 },
  nome: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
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
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  especialidade: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.azul, marginTop: 2 },
  estrelas: { fontSize: 11.5, color: cores.dourado, marginTop: 2 },
  detalhes: { backgroundColor: cores.fundo, borderRadius: 10, padding: 12, marginTop: 10, gap: 6 },
  detalheTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto, lineHeight: 19 },
  campoBusca: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 11, fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginBottom: 14 },
});
