// PEÇAS DE TELA REUTILIZÁVEIS
// Em vez de repetir o mesmo visual em todas as telas, criamos "componentes"
// aqui e usamos em vários lugares (como peças de LEGO).
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cores, fontes, modalidades } from '../tema';

// Cartão branco com borda suave.
export function Cartao({ children, style }) {
  return <View style={[estilos.cartao, style]}>{children}</View>;
}

// Título de seção com emoji, ex.: "🎯 Minhas metas".
export function TituloSecao({ children, style }) {
  return <Text style={[estilos.tituloSecao, style]}>{children}</Text>;
}

// Texto pequeno em itálico, como "Dados fictícios, só de exemplo."
export function Nota({ children }) {
  return <Text style={estilos.nota}>{children}</Text>;
}

// Barra de nível 1 a 5 com o degradê azul do site.
export function BarraNivel({ modalidade, nivel, larguraRotulo = 90 }) {
  const info = modalidades[modalidade];
  return (
    <View style={estilos.barraLinha}>
      <Text style={[estilos.barraRotulo, { width: larguraRotulo }]}>{info.emoji} {info.nome}</Text>
      <View style={estilos.barraTrilho}>
        <LinearGradient colors={[cores.ceu, cores.azul]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={[estilos.barraCheia, { width: `${nivel * 20}%` }]} />
      </View>
      <Text style={estilos.barraValor}>{nivel}</Text>
    </View>
  );
}

// Botão. variante: 'contorno' (branco), 'dourado' ou 'marinho'.
export function Botao({ texto, onPress, variante = 'contorno', desativado, style }) {
  const v = {
    contorno: { fundo: cores.branco, borda: cores.linha, cor: cores.marinho },
    dourado: { fundo: cores.dourado, borda: cores.dourado, cor: cores.douradoTexto },
    marinho: { fundo: cores.marinho, borda: cores.marinho, cor: cores.branco },
    feito: { fundo: cores.verdeSuave, borda: cores.verdeSuave, cor: cores.verde },
  }[variante];
  return (
    <TouchableOpacity onPress={onPress} disabled={desativado}
      style={[estilos.botao, { backgroundColor: v.fundo, borderColor: v.borda }, style]}>
      <Text style={[estilos.botaoTexto, { color: v.cor }]}>{texto}</Text>
    </TouchableOpacity>
  );
}

// "Pílula" de seleção usada em filtros.
export function Pilula({ texto, ativo, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[estilos.pilula, ativo && estilos.pilulaAtiva]}>
      <Text style={[estilos.pilulaTexto, ativo && { color: cores.branco }]}>{texto}</Text>
    </TouchableOpacity>
  );
}

// Abas internas no topo de uma tela (ex.: Sugestões | Amigos | Pedidos).
export function AbasInternas({ abas, ativa, onTrocar }) {
  return (
    <View style={estilos.abas}>
      {abas.map((a) => (
        <TouchableOpacity key={a.id} onPress={() => onTrocar(a.id)} style={[estilos.aba, ativa === a.id && estilos.abaAtiva]}>
          <Text style={[estilos.abaTexto, ativa === a.id && { color: cores.marinho }]}>{a.texto}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Etiqueta de status: feito / a fazer / não feito / pendente / aceito...
export function Status({ tipo, texto }) {
  const c = {
    ok: [cores.verdeSuave, cores.verde],
    neutro: ['#EEF1F8', cores.cinza],
    erro: [cores.vermelhoSuave, cores.vermelho],
    azul: [cores.azulSuave, cores.azul],
  }[tipo];
  return (
    <View style={[estilos.status, { backgroundColor: c[0] }]}>
      <Text style={[estilos.statusTexto, { color: c[1] }]}>{texto}</Text>
    </View>
  );
}

// Estado vazio: quando ainda não há nada (conta nova), explica e convida a começar.
export function Vazio({ emoji, titulo, texto, botao, onPress }) {
  return (
    <View style={estilos.vazio}>
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <Text style={estilos.vazioTitulo}>{titulo}</Text>
      {!!texto && <Text style={estilos.vazioTexto}>{texto}</Text>}
      {!!botao && <Botao texto={botao} variante="dourado" onPress={onPress} style={{ marginTop: 12, paddingHorizontal: 18 }} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  vazio: { alignItems: 'center', paddingVertical: 18, paddingHorizontal: 10 },
  vazioTitulo: { fontFamily: fontes.titulo, fontSize: 14.5, color: cores.marinho, marginTop: 6, textAlign: 'center' },
  vazioTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza, textAlign: 'center', lineHeight: 18, marginTop: 4 },
  cartao: {
    backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 14, padding: 16, marginBottom: 14,
    shadowColor: cores.marinho, shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  tituloSecao: { fontFamily: fontes.titulo, fontSize: 14, color: cores.marinho, marginBottom: 8 },
  nota: { fontFamily: fontes.texto, fontSize: 11, color: cores.cinza, fontStyle: 'italic', marginTop: 10 },
  barraLinha: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  barraRotulo: { fontFamily: fontes.texto, fontSize: 13, color: cores.cinza },
  barraTrilho: { flex: 1, height: 8, backgroundColor: '#EEF2FB', borderRadius: 99, overflow: 'hidden' },
  barraCheia: { height: '100%', borderRadius: 99 },
  barraValor: { width: 16, textAlign: 'right', fontFamily: fontes.textoForte, color: cores.marinho },
  botao: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' },
  botaoTexto: { fontFamily: fontes.titulo, fontSize: 12.5 },
  pilula: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: cores.linha, backgroundColor: cores.branco },
  pilulaAtiva: { backgroundColor: cores.marinho, borderColor: cores.marinho },
  pilulaTexto: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.texto },
  abas: { flexDirection: 'row', backgroundColor: cores.branco, borderBottomWidth: 1, borderBottomColor: cores.linha, paddingHorizontal: 8 },
  aba: { flex: 1, alignItems: 'center', paddingVertical: 13, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  abaAtiva: { borderBottomColor: cores.azul },
  abaTexto: { fontFamily: fontes.titulo, fontSize: 13, color: cores.cinza },
  status: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  statusTexto: { fontFamily: fontes.textoForte, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.3 },
});
