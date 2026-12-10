import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from '../components/Avatar';
import AppsConectados from '../components/AppsConectados';
import { Cartao, TituloSecao, Nota, BarraNivel } from '../components/Ui';
import { useConta, useEu } from '../conta';
import EditarPerfil from './conta/EditarPerfil';
import { useAbrirConta } from '../abrirConta';
import { metas as metasIniciais, conquistas, provas, equipamentos, recomendados, evolucao } from '../dados';
import { cores, fontes, modalidades } from '../tema';
import PerfilReal from './perfil/PerfilReal';

// TELA 1: PERFIL
// Sua foto, dados, contato, níveis, metas, conquistas, provas e equipamentos.
// Conta logada -> seu perfil real, começando do zero. Sem login -> perfil de exemplo.
export default function PerfilScreen() {
  return useEu().real ? <PerfilReal /> : <PerfilDemo />;
}

function PerfilDemo() {
  const abrirConta = useAbrirConta();
  // "useState" guarda um valor que pode mudar. Aqui: quais metas estão marcadas.
  const [metas, setMetas] = useState(metasIniciais);
  const eu = useEu(); // seu perfil real (ou o de demonstração, se não houver login)
  const { configurado, sair } = useConta();
  const [editando, setEditando] = useState(false);

  function alternarMeta(id) {
    setMetas(metas.map((m) => (m.id === id ? { ...m, feita: !m.feita } : m)));
  }

  const porcentagemXp = (eu.xp.atual / eu.xp.proximo) * 100;

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      {/* Caixa de nível/XP (azul-marinho com selo dourado) */}
      <LinearGradient colors={[cores.marinho, cores.marinho2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.caixaXp}>
        <View style={estilos.seloXp}><Text style={estilos.seloXpTexto}>{eu.xp.nivel}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={estilos.xpTitulo}>Nível {eu.xp.nivel} · {eu.xp.titulo}</Text>
          <Text style={estilos.xpSub}>{eu.xp.atual} / {eu.xp.proximo} XP até virar {eu.xp.proximoTitulo}</Text>
          <View style={estilos.xpTrilho}><View style={[estilos.xpCheio, { width: `${porcentagemXp}%` }]} /></View>
        </View>
      </LinearGradient>

      {/* Cartão principal: foto, nome, bio, níveis e contato */}
      <Cartao>
        <View style={estilos.cabecalho}>
          <Avatar nome={eu.nome} tamanho={62} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nome}>{eu.nome}</Text>
            <Text style={estilos.sub}>{eu.cidade}</Text>
            <View style={estilos.selo}><Text style={estilos.seloTexto}>{eu.descricao.toUpperCase()}</Text></View>
          </View>
        </View>
        {!!eu.bio && <Text style={estilos.bio}>"{eu.bio}"</Text>}
        {!eu.bio && <View style={{ height: 14 }} />}
        <BarraNivel modalidade="natacao" nivel={eu.niveis.natacao} />
        <BarraNivel modalidade="pedal" nivel={eu.niveis.pedal} />
        <BarraNivel modalidade="corrida" nivel={eu.niveis.corrida} />
        <View style={estilos.contato}>
          {!!eu.email && <Text style={estilos.contatoTexto}>📧 {eu.email}{eu.real ? '' : ' (demonstração)'}</Text>}
          <Text style={estilos.contatoTexto}>📍 {[eu.cidade, eu.disponibilidade].filter(Boolean).join(' · ')}</Text>
        </View>
        {eu.real ? (
          <View style={estilos.botoesConta}>
            <TouchableOpacity style={estilos.botaoEditar} onPress={() => setEditando(true)}>
              <Text style={estilos.botaoEditarTexto}>✏️ Editar perfil</Text>
            </TouchableOpacity>
            <TouchableOpacity style={estilos.botaoSair} onPress={abrirConta}>
              <Text style={estilos.botaoSairTexto}>⚙️ Conta</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Nota>{configurado ? 'Perfil de exemplo. Toque no seu avatar lá em cima > Criar minha conta ou entrar, para ter o seu.' : 'Perfil de demonstração. Configure o Supabase para ter login e perfil próprios.'}</Nota>
        )}
      </Cartao>

      {/* Garmin e Treinus */}
      <AppsConectados />

      {/* Números */}
      <View style={estilos.numeros}>
        {eu.numeros.map((n) => (
          <View key={n.rotulo} style={estilos.numero}>
            <Text style={estilos.numeroValor}>{n.valor}</Text>
            <Text style={estilos.numeroRotulo}>{n.rotulo}</Text>
          </View>
        ))}
      </View>

      {/* Metas (toque para marcar/desmarcar) */}
      <Cartao>
        <TituloSecao>🎯 Minhas metas</TituloSecao>
        {metas.map((m, i) => (
          <TouchableOpacity key={m.id} onPress={() => alternarMeta(m.id)} style={[estilos.item, i === metas.length - 1 && estilos.semBorda]}>
            <View style={[estilos.check, m.feita && estilos.checkFeito]}>
              {m.feita && <Text style={estilos.checkTexto}>✓</Text>}
            </View>
            <Text style={[estilos.itemTexto, m.feita && estilos.riscado]}>{m.texto}</Text>
          </TouchableOpacity>
        ))}
        <Nota>Metas fictícias, só de exemplo. Toque para marcar.</Nota>
      </Cartao>

      {/* Conquistas */}
      <Cartao>
        <TituloSecao>🏅 Conquistas</TituloSecao>
        <View style={estilos.grade}>
          {conquistas.map((c) => (
            <View key={c.nome} style={estilos.conquista}>
              <Text style={{ fontSize: 26 }}>{c.emoji}</Text>
              <Text style={estilos.conquistaTexto}>{c.nome}</Text>
            </View>
          ))}
        </View>
      </Cartao>

      {/* Provas */}
      <Cartao>
        <TituloSecao>🏁 Provas</TituloSecao>
        {provas.map((p, i) => (
          <View key={p.nome} style={[estilos.item, i === provas.length - 1 && estilos.semBorda]}>
            <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.itemTitulo}>{p.nome}</Text>
              <Text style={[estilos.itemSub, p.confirmada && { color: cores.azul }]}>{p.info}</Text>
            </View>
          </View>
        ))}
        <Nota>Histórico fictício, só de exemplo.</Nota>
      </Cartao>

      {/* Equipamentos */}
      <Cartao>
        <TituloSecao>🎒 Equipamentos</TituloSecao>
        {equipamentos.map((e, i) => (
          <View key={e.tipo} style={[estilos.item, i === equipamentos.length - 1 && estilos.semBorda]}>
            <Text style={{ fontSize: 20 }}>{e.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.itemSub}>{e.tipo}</Text>
              <Text style={estilos.itemTitulo}>{e.nome}</Text>
            </View>
          </View>
        ))}
      </Cartao>

      {/* Recomendado pro seu nível */}
      <Cartao>
        <TituloSecao>💡 Recomendado pro seu nível</TituloSecao>
        {recomendados.map((r, i) => (
          <View key={r.nome} style={[estilos.item, i === recomendados.length - 1 && estilos.semBorda]}>
            <Text style={{ fontSize: 20 }}>{r.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.itemTitulo}>{r.nome}</Text>
              <Text style={estilos.itemSub}>{r.motivo}</Text>
            </View>
          </View>
        ))}
        <Nota>Recomendações fictícias com base no seu nível, só de exemplo.</Nota>
      </Cartao>

      {/* Evolução */}
      <Cartao>
        <TituloSecao>📈 Evolução (há 3 meses → agora)</TituloSecao>
        <View style={estilos.evolucao}>
          {evolucao.map((e) => (
            <View key={e.modalidade} style={estilos.evoItem}>
              <Text style={estilos.itemSub}>{modalidades[e.modalidade].emoji} {modalidades[e.modalidade].nome}</Text>
              <Text style={estilos.evoValor}>{e.antes} <Text style={{ color: cores.dourado }}>→</Text> {e.agora}</Text>
            </View>
          ))}
        </View>
        <Nota>Comparação fictícia, só de exemplo.</Nota>
      </Cartao>

      {/* Janela para editar o perfil */}
      <Modal visible={editando} animationType="slide" onRequestClose={() => setEditando(false)}>
        <EditarPerfil aoTerminar={() => setEditando(false)} />
      </Modal>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16, paddingBottom: 40 },
  caixaXp: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, padding: 16, marginBottom: 14 },
  seloXp: { width: 46, height: 46, borderRadius: 23, backgroundColor: cores.dourado, alignItems: 'center', justifyContent: 'center' },
  seloXpTexto: { fontFamily: fontes.tituloForte, fontSize: 17, color: cores.douradoTexto },
  xpTitulo: { fontFamily: fontes.titulo, color: '#fff', fontSize: 14 },
  xpSub: { fontFamily: fontes.texto, color: '#CFE0FF', fontSize: 11, marginBottom: 6 },
  xpTrilho: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, overflow: 'hidden' },
  xpCheio: { height: '100%', backgroundColor: cores.ceu, borderRadius: 99 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  nome: { fontFamily: fontes.titulo, fontSize: 18, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza },
  selo: { alignSelf: 'flex-start', backgroundColor: cores.azulSuave, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 2, marginTop: 6 },
  seloTexto: { fontFamily: fontes.textoForte, fontSize: 10.5, color: cores.azul, letterSpacing: 0.3 },
  bio: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, lineHeight: 21, marginVertical: 14 },
  contato: { borderTopWidth: 1, borderTopColor: cores.linha, marginTop: 6, paddingTop: 12, gap: 6 },
  contatoTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza },
  botoesConta: { flexDirection: 'row', gap: 8, marginTop: 12 },
  botaoEditar: { flex: 2, backgroundColor: cores.marinho, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  botaoEditarTexto: { fontFamily: fontes.titulo, fontSize: 12.5, color: '#fff' },
  botaoSair: { flex: 1, borderWidth: 1, borderColor: cores.linha, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  botaoSairTexto: { fontFamily: fontes.titulo, fontSize: 12.5, color: cores.marinho },
  numeros: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  numero: { flex: 1, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 12, padding: 12, alignItems: 'center' },
  numeroValor: { fontFamily: fontes.tituloForte, fontSize: 20, color: cores.marinho },
  numeroRotulo: { fontFamily: fontes.texto, fontSize: 10, color: cores.cinza, textTransform: 'uppercase', textAlign: 'center', marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: cores.linha },
  semBorda: { borderBottomWidth: 0 },
  itemTexto: { flex: 1, fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  itemTitulo: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  itemSub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, lineHeight: 17 },
  riscado: { color: cores.cinza, textDecorationLine: 'line-through' },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: cores.linha, alignItems: 'center', justifyContent: 'center' },
  checkFeito: { backgroundColor: cores.verde, borderColor: cores.verde },
  checkTexto: { color: '#fff', fontSize: 12, fontWeight: '700' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  conquista: { width: '47%', flexGrow: 1, backgroundColor: cores.fundo, borderRadius: 12, padding: 12, alignItems: 'center', gap: 4 },
  conquistaTexto: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.marinho, textAlign: 'center' },
  evolucao: { flexDirection: 'row', gap: 10 },
  evoItem: { flex: 1, backgroundColor: cores.fundo, borderRadius: 12, padding: 12, alignItems: 'center', gap: 4 },
  evoValor: { fontFamily: fontes.tituloForte, fontSize: 18, color: cores.marinho },
});
