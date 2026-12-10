// PERFIL (conta real): começa do zero. XP, números e conquistas são calculados
// a partir do que você realmente fez no app. Metas, provas e equipamentos você mesmo adiciona.
import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from '../../components/Avatar';
import { Cartao, TituloSecao, Nota, BarraNivel, Botao, Vazio } from '../../components/Ui';
import { useEu } from '../../conta';
import EditarPerfil from '../conta/EditarPerfil';
import { useAbrirConta } from '../../abrirConta';
import { useReal, useListaLocal, calcularXp, calcularConquistas, recomendacoesPorNivel, diaIso } from '../../real';
import { cores, fontes, modalidades } from '../../tema';

export default function PerfilReal() {
  const eu = useEu();
  const abrirConta = useAbrirConta();
  const { treinos, parceiros, enviados, totalPosts, recarregar } = useReal();
  const navegar = useNavigation().navigate;
  const [editando, setEditando] = useState(false);
  const [atualizando, setAtualizando] = useState(false);
  const metas = useListaLocal('metas');
  const provas = useListaLocal('provas');
  const equipamentos = useListaLocal('equipamentos');

  const feitos = treinos.filter((t) => t.done);
  const mes = diaIso(new Date()).slice(0, 7);
  const noMes = feitos.filter((t) => t.date.startsWith(mes)).length;
  const xp = calcularXp({ treinosFeitos: feitos.length, parceiros: parceiros.length, posts: totalPosts });
  const conquistas = calcularConquistas({
    treinosFeitos: feitos.length, parceiros: parceiros.length, posts: totalPosts,
    minPedal: feitos.filter((t) => t.modality === 'pedal').reduce((s, t) => s + (t.duration_min || 0), 0),
    treinoEmDupla: feitos.some((t) => t.partner),
  });
  const ganhas = conquistas.filter((c) => c.ok).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: cores.fundo }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={async () => { setAtualizando(true); await recarregar(); setAtualizando(false); }} />}>
      <LinearGradient colors={[cores.marinho, cores.marinho2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.caixaXp}>
        <View style={estilos.seloXp}><Text style={estilos.seloXpTexto}>{xp.nivel}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={estilos.xpTitulo}>Nível {xp.nivel} · {xp.titulo}</Text>
          <Text style={estilos.xpSub}>
            {xp.nivel < 5 ? `${xp.atual} / ${xp.proximo} XP até virar ${xp.proximoTitulo}` : `${xp.total} XP · nível máximo!`}
          </Text>
          <View style={estilos.xpTrilho}><View style={[estilos.xpCheio, { width: `${(xp.atual / xp.proximo) * 100}%` }]} /></View>
          {xp.total === 0 && <Text style={estilos.xpDica}>Ganhe XP: treino feito +20 · parceiro +30 · post +10</Text>}
        </View>
      </LinearGradient>

      <PrimeirosPassos passos={[
        { feito: !!eu.bio, texto: 'Escreva uma frase sobre você', onPress: () => setEditando(true) },
        { feito: treinos.length > 0, texto: 'Cadastre seu primeiro treino', onPress: () => navegar('Treinos') },
        { feito: parceiros.length > 0 || enviados.length > 0, texto: 'Encontre um parceiro de treino', onPress: () => navegar('Amigos') },
        { feito: totalPosts > 0, texto: 'Faça seu primeiro post', onPress: () => navegar('Social') },
      ]} />

      <Cartao>
        <View style={estilos.cabecalho}>
          <Avatar nome={eu.nome} tamanho={62} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nome}>{eu.nome}</Text>
            {!!eu.cidade && <Text style={estilos.sub}>{eu.cidade}</Text>}
            <View style={estilos.selo}><Text style={estilos.seloTexto}>{eu.descricao.toUpperCase()}</Text></View>
          </View>
        </View>
        {eu.bio ? <Text style={estilos.bio}>"{eu.bio}"</Text> : (
          <TouchableOpacity onPress={() => setEditando(true)}><Text style={estilos.convite}>✏️ Escreva uma frase sobre você</Text></TouchableOpacity>
        )}
        <BarraNivel modalidade="natacao" nivel={eu.niveis.natacao} />
        <BarraNivel modalidade="pedal" nivel={eu.niveis.pedal} />
        <BarraNivel modalidade="corrida" nivel={eu.niveis.corrida} />
        {eu.ajudaEm?.length > 0 ? (
          <Text style={estilos.ajudante}>🤝 Ajudante em {eu.ajudaEm.filter((m) => modalidades[m]).map((m) => modalidades[m].nome).join(' e ')}</Text>
        ) : (
          <TouchableOpacity onPress={() => setEditando(true)}><Text style={estilos.convite}>🤝 Seja ajudante de iniciantes na sua modalidade mais forte</Text></TouchableOpacity>
        )}
        <View style={estilos.contato}>
          {!!eu.email && <Text style={estilos.contatoTexto}>📧 {eu.email}</Text>}
          {!!(eu.cidade || eu.disponibilidade) && <Text style={estilos.contatoTexto}>📍 {[eu.cidade, eu.disponibilidade].filter(Boolean).join(' · ')}</Text>}
        </View>
        <View style={estilos.botoesConta}>
          <TouchableOpacity style={estilos.botaoEditar} onPress={() => setEditando(true)}>
            <Text style={estilos.botaoEditarTexto}>✏️ Editar perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={estilos.botaoConta} onPress={abrirConta}>
            <Text style={estilos.botaoContaTexto}>⚙️ Conta</Text>
          </TouchableOpacity>
        </View>
      </Cartao>

      <View style={estilos.numeros}>
        <Numero valor={noMes} rotulo="treinos no mês" />
        <Numero valor={parceiros.length} rotulo={parceiros.length === 1 ? 'parceiro de treino' : 'parceiros de treino'} />
        <Numero valor={provas.itens.filter((p) => !p.feita).length} rotulo="provas marcadas" />
      </View>

      <ListaEditavel titulo="🎯 Minhas metas" lista={metas} marcavel
        vazio="Defina uma meta, ex.: “Nadar 1 km sem parar”." exemplo="Nova meta…" />

      <Cartao>
        <TituloSecao>🏅 Conquistas · {ganhas} de {conquistas.length}</TituloSecao>
        <View style={estilos.grade}>
          {conquistas.map((c) => (
            <View key={c.nome} style={[estilos.conquista, !c.ok && { opacity: 0.4 }]}>
              <Text style={{ fontSize: 26 }}>{c.ok ? c.emoji : '🔒'}</Text>
              <Text style={estilos.conquistaTexto}>{c.nome}</Text>
            </View>
          ))}
        </View>
      </Cartao>

      <ListaEditavel titulo="🏁 Minhas provas" lista={provas} marcavel textoMarcado="Concluída"
        vazio="Tem alguma prova em vista? Adicione o nome e a data." exemplo="Ex.: Sprint Blumenau · 15/03" />

      <ListaEditavel titulo="🎒 Equipamentos" lista={equipamentos}
        vazio="Cadastre sua bike, tênis, óculos de natação…" exemplo="Ex.: Bike Caloi Strada" />

      <Cartao>
        <TituloSecao>💡 Recomendado pro seu nível</TituloSecao>
        {recomendacoesPorNivel(eu.niveis).map((r, i) => (
          <View key={r.nome} style={[estilos.item, i === 2 && estilos.semBorda]}>
            <Text style={{ fontSize: 20 }}>{r.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.itemTitulo}>{r.nome}</Text>
              <Text style={estilos.itemSub}>{r.motivo}</Text>
            </View>
          </View>
        ))}
        <Nota>Sugestões gerais com base nos níveis do seu perfil.</Nota>
      </Cartao>

      <Cartao>
        <TituloSecao>⌚ Garmin e Treinus</TituloSecao>
        <Text style={estilos.itemSub}>Em breve você vai poder importar seus treinos direto do relógio. Por enquanto, cadastre em Treinos.</Text>
      </Cartao>

      <Modal visible={editando} animationType="slide" onRequestClose={() => setEditando(false)}>
        <EditarPerfil aoTerminar={() => setEditando(false)} />
      </Modal>
    </ScrollView>
  );
}

// Lista de "primeiros passos" para conta nova. Some quando tudo estiver feito.
function PrimeirosPassos({ passos }) {
  const feitos = passos.filter((p) => p.feito).length;
  if (feitos === passos.length) return null;
  return (
    <Cartao style={{ borderColor: cores.dourado }}>
      <TituloSecao>🚀 Primeiros passos · {feitos} de {passos.length}</TituloSecao>
      <View style={estilos.passosTrilho}><View style={[estilos.passosCheio, { width: `${(feitos / passos.length) * 100}%` }]} /></View>
      {passos.map((p, i) => (
        <TouchableOpacity key={p.texto} disabled={p.feito} onPress={p.onPress}
          style={[estilos.item, i === passos.length - 1 && estilos.semBorda]}>
          <View style={[estilos.check, p.feito && estilos.checkFeito]}>{p.feito && <Text style={estilos.checkTexto}>✓</Text>}</View>
          <Text style={[estilos.itemTexto, p.feito && estilos.riscado]}>{p.texto}</Text>
          {!p.feito && <Text style={estilos.mais}>›</Text>}
        </TouchableOpacity>
      ))}
    </Cartao>
  );
}

function Numero({ valor, rotulo }) {
  return (
    <View style={estilos.numero}>
      <Text style={estilos.numeroValor}>{valor}</Text>
      <Text style={estilos.numeroRotulo}>{rotulo}</Text>
    </View>
  );
}

// Uma lista em que você adiciona, marca e remove itens (fica salva no celular).
function ListaEditavel({ titulo, lista, marcavel, textoMarcado, vazio, exemplo }) {
  const [texto, setTexto] = useState('');
  const [adicionando, setAdicionando] = useState(false);
  function adicionar() {
    if (!texto.trim()) return;
    lista.adicionar({ texto: texto.trim(), feita: false });
    setTexto('');
    setAdicionando(false);
  }
  return (
    <Cartao>
      <View style={estilos.tituloLinha}>
        <TituloSecao style={{ marginBottom: 0 }}>{titulo}</TituloSecao>
        {!adicionando && <TouchableOpacity onPress={() => setAdicionando(true)}><Text style={estilos.mais}>＋ Adicionar</Text></TouchableOpacity>}
      </View>
      {lista.itens.length === 0 && !adicionando && <Text style={estilos.vazio}>{vazio}</Text>}
      {lista.itens.map((m, i) => (
        <View key={m.id} style={[estilos.item, i === lista.itens.length - 1 && !adicionando && estilos.semBorda]}>
          {marcavel && (
            <TouchableOpacity onPress={() => lista.atualizar(m.id, { feita: !m.feita })} style={[estilos.check, m.feita && estilos.checkFeito]}>
              {m.feita && <Text style={estilos.checkTexto}>✓</Text>}
            </TouchableOpacity>
          )}
          <Text style={[estilos.itemTexto, m.feita && estilos.riscado]}>{m.texto}{m.feita && textoMarcado ? ` · ${textoMarcado}` : ''}</Text>
          <TouchableOpacity onPress={() => lista.remover(m.id)}><Text style={estilos.remover}>✕</Text></TouchableOpacity>
        </View>
      ))}
      {adicionando && (
        <View style={{ marginTop: 10 }}>
          <TextInput style={estilos.campo} value={texto} onChangeText={setTexto} placeholder={exemplo}
            placeholderTextColor={cores.cinza} autoFocus onSubmitEditing={adicionar} returnKeyType="done" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Botao texto="Cancelar" onPress={() => { setAdicionando(false); setTexto(''); }} style={{ flex: 1 }} />
            <Botao texto="Adicionar" variante="dourado" onPress={adicionar} style={{ flex: 2 }} />
          </View>
        </View>
      )}
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  ajudante: { alignSelf: 'flex-start', marginTop: 6, marginBottom: 4, fontFamily: fontes.textoForte, fontSize: 12, color: cores.douradoTexto, backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, overflow: 'hidden' },
  caixaXp: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, padding: 16, marginBottom: 14 },
  seloXp: { width: 46, height: 46, borderRadius: 23, backgroundColor: cores.dourado, alignItems: 'center', justifyContent: 'center' },
  seloXpTexto: { fontFamily: fontes.tituloForte, fontSize: 17, color: cores.douradoTexto },
  xpTitulo: { fontFamily: fontes.titulo, color: '#fff', fontSize: 14 },
  xpSub: { fontFamily: fontes.texto, color: '#CFE0FF', fontSize: 11, marginBottom: 6 },
  xpDica: { fontFamily: fontes.texto, color: cores.ceu, fontSize: 10.5, marginTop: 6 },
  xpTrilho: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, overflow: 'hidden' },
  xpCheio: { height: '100%', backgroundColor: cores.ceu, borderRadius: 99 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  nome: { fontFamily: fontes.titulo, fontSize: 18, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza },
  selo: { alignSelf: 'flex-start', backgroundColor: cores.azulSuave, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 2, marginTop: 6 },
  seloTexto: { fontFamily: fontes.textoForte, fontSize: 10.5, color: cores.azul, letterSpacing: 0.3 },
  bio: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, lineHeight: 21, marginVertical: 14 },
  convite: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.azul, marginVertical: 14 },
  contato: { borderTopWidth: 1, borderTopColor: cores.linha, marginTop: 6, paddingTop: 12, gap: 6 },
  contatoTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza },
  botoesConta: { flexDirection: 'row', gap: 8, marginTop: 12 },
  botaoEditar: { flex: 2, backgroundColor: cores.marinho, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  botaoEditarTexto: { fontFamily: fontes.titulo, fontSize: 12.5, color: '#fff' },
  botaoConta: { flex: 1, borderWidth: 1, borderColor: cores.linha, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  botaoContaTexto: { fontFamily: fontes.titulo, fontSize: 12.5, color: cores.marinho },
  numeros: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  numero: { flex: 1, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 12, padding: 12, alignItems: 'center' },
  numeroValor: { fontFamily: fontes.tituloForte, fontSize: 20, color: cores.marinho },
  numeroRotulo: { fontFamily: fontes.texto, fontSize: 10, color: cores.cinza, textTransform: 'uppercase', textAlign: 'center', marginTop: 2 },
  passosTrilho: { height: 6, backgroundColor: '#EEF2FB', borderRadius: 99, overflow: 'hidden', marginBottom: 6 },
  passosCheio: { height: '100%', backgroundColor: cores.dourado, borderRadius: 99 },
  tituloLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  mais: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.azul },
  vazio: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza, paddingVertical: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: cores.linha },
  semBorda: { borderBottomWidth: 0 },
  itemTexto: { flex: 1, fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  itemTitulo: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  itemSub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, lineHeight: 17 },
  riscado: { color: cores.cinza, textDecorationLine: 'line-through' },
  remover: { fontSize: 14, color: cores.cinza, paddingHorizontal: 4 },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: cores.linha, alignItems: 'center', justifyContent: 'center' },
  checkFeito: { backgroundColor: cores.verde, borderColor: cores.verde },
  checkTexto: { color: '#fff', fontSize: 12, fontWeight: '700' },
  campo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F7F9FD', fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginBottom: 8 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  conquista: { width: '30%', flexGrow: 1, backgroundColor: cores.fundo, borderRadius: 12, padding: 10, alignItems: 'center', gap: 4 },
  conquistaTexto: { fontFamily: fontes.textoMedio, fontSize: 11, color: cores.marinho, textAlign: 'center' },
});
