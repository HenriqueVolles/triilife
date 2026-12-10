// TELA DE APRESENTAÇÃO (aparece antes de Entrar / Criar conta)
// São 5 "páginas" que a pessoa passa arrastando para o lado (ou tocando em "Continuar"):
//   1. Nade, pedale, corra       2. A troca de habilidade (quem é forte ajuda)
//   3. Como funciona (3 passos)   4. O que tem no app (as 5 abas)
//   5. Planos + "Começar agora"
// Textos e cores vêm da apresentação original do Tri Life.
// As animações usam o "Animated", que já vem no React Native (não precisa instalar nada).
import { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Platform, ScrollView,
  useWindowDimensions, AccessibilityInfo, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { cores, fontes } from '../../tema';
import { planoFree, planoPro } from '../../app-info';

// No celular a animação roda "por fora" do JavaScript (mais lisa). No navegador isso não existe.
const NATIVO = Platform.OS !== 'web';
const TOTAL = 5;

// Cada modalidade tem uma cor de "raia" nesta tela.
const raias = [
  { palavra: 'Nade.', emoji: '🏊', cor: cores.ceu },
  { palavra: 'Pedale.', emoji: '🚴', cor: cores.dourado },
  { palavra: 'Corra.', emoji: '🏃', cor: cores.azul },
];

// aoCriarConta: abre o cadastro. aoEntrar: abre "Entrar". aoVerDemo: abre o app de exemplo.
export default function Apresentacao({ aoCriarConta, aoEntrar, aoVerDemo }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const rolagem = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [pagina, setPagina] = useState(0);
  const [semAnimacao, setSemAnimacao] = useState(false);

  // Respeita quem pediu "Reduzir movimento" nos ajustes do celular.
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then((v) => setSemAnimacao(!!v)).catch(() => {});
  }, []);

  function irPara(n) {
    rolagem.current?.scrollTo({ x: n * width, animated: !semAnimacao });
    setPagina(n);
  }

  const ultima = pagina === TOTAL - 1;
  const telaLarga = Platform.OS === 'web' && width >= 820; // computador: mostra o QR code
  const baixa = height < 700; // celular pequeno: aperta um pouco os espaços

  const paginas = [
    <PaginaRaias key="1" ativo={pagina === 0} semAnimacao={semAnimacao} baixa={baixa} />,
    <PaginaTroca key="2" ativo={pagina === 1} semAnimacao={semAnimacao} />,
    <PaginaPassos key="3" ativo={pagina === 2} semAnimacao={semAnimacao} />,
    <PaginaApp key="4" ativo={pagina === 3} semAnimacao={semAnimacao} />,
    <PaginaPlanos key="5" ativo={pagina === 4} semAnimacao={semAnimacao} telaLarga={telaLarga} />,
  ];

  return (
    <LinearGradient colors={[cores.marinho, '#0D3277', cores.marinho2]} style={{ flex: 1 }}>
      {/* Topo: marca e "Já tenho conta" */}
      <View style={[estilos.topo, { paddingTop: insets.top + 12 }]}>
        <Text style={estilos.marca}>🏅 Tri Life</Text>
        <TouchableOpacity onPress={aoEntrar} accessibilityRole="button" hitSlop={10}>
          <Text style={estilos.jaTenho}>Já tenho conta</Text>
        </TouchableOpacity>
      </View>

      {/* As 5 páginas, lado a lado. Arrastar troca de página. */}
      <Animated.ScrollView
        ref={rolagem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: NATIVO })}
        onMomentumScrollEnd={(e) => setPagina(Math.round(e.nativeEvent.contentOffset.x / width))}
        // No navegador não existe "momentum": confere a página a cada rolagem.
        onScrollEndDrag={Platform.OS === 'web' ? (e) => setPagina(Math.round(e.nativeEvent.contentOffset.x / width)) : undefined}
        style={{ flex: 1 }}
      >
        {paginas.map((conteudo, i) => (
          <View key={i} style={{ width }}>
            <ScrollView contentContainerStyle={estilos.pagina} showsVerticalScrollIndicator={false}>
              {/* Leve efeito de profundidade: o conteúdo desliza um pouco mais devagar que a página */}
              <Animated.View style={{
                opacity: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [0.2, 1, 0.2], extrapolate: 'clamp' }),
                transform: [{ translateX: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [width * 0.18, 0, -width * 0.18], extrapolate: 'clamp' }) }],
              }}>
                {conteudo}
              </Animated.View>
            </ScrollView>
          </View>
        ))}
      </Animated.ScrollView>

      {/* Rodapé: bolinhas de página + botão */}
      <View style={[estilos.rodape, { paddingBottom: insets.bottom + 16 }]}>
        <View style={estilos.pontos} accessibilityLabel={`Página ${pagina + 1} de ${TOTAL}`}>
          {Array.from({ length: TOTAL }).map((_, i) => (
            <TouchableOpacity key={i} onPress={() => irPara(i)} hitSlop={8} accessibilityLabel={`Ir para a página ${i + 1}`}>
              <Animated.View style={[estilos.ponto, {
                width: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [8, 26, 8], extrapolate: 'clamp' }),
                opacity: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
              }]} />
            </TouchableOpacity>
          ))}
        </View>
        <View style={estilos.rodapeConteudo}>
          <TouchableOpacity style={estilos.botao} onPress={ultima ? aoCriarConta : () => irPara(pagina + 1)} accessibilityRole="button">
            <Text style={estilos.botaoTexto}>{ultima ? 'Começar agora' : 'Continuar'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={ultima ? aoVerDemo : aoCriarConta} accessibilityRole="button" style={{ paddingVertical: 10 }}>
            <Text style={estilos.linkRodape}>{ultima ? 'Ver o app com dados de exemplo, sem conta' : 'Pular e criar minha conta'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

// Faz um valor ir de 0 a 1 quando a página fica ativa (e volta a 0 quando sai, para repetir ao voltar).
function useEntrada(ativo, semAnimacao, duracao = 900, atraso = 0) {
  const v = useRef(new Animated.Value(semAnimacao ? 1 : 0)).current;
  useEffect(() => {
    if (semAnimacao) { v.setValue(1); return; }
    if (!ativo) { v.setValue(0); return; }
    const a = Animated.timing(v, { toValue: 1, duration: duracao, delay: atraso, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [ativo, semAnimacao]);
  return v;
}

// Entra subindo e aparecendo, entre "de" e "ate" do valor da página (0 a 1).
const surgir = (v, de, ate) => ({
  opacity: v.interpolate({ inputRange: [de, ate], outputRange: [0, 1], extrapolate: 'clamp' }),
  transform: [{ translateY: v.interpolate({ inputRange: [de, ate], outputRange: [18, 0], extrapolate: 'clamp' }) }],
});

// ---------- PÁGINA 1: Nade. Pedale. Corra. ----------
// Cada palavra entra e puxa uma "raia" colorida, como a raia da piscina, a faixa da estrada e a pista.
function PaginaRaias({ ativo, semAnimacao, baixa }) {
  const v = useEntrada(ativo, semAnimacao, 1600);
  return (
    <View>
      {raias.map((r, i) => {
        const de = i * 0.2;
        return (
          <Animated.View key={r.palavra} style={[estilos.raiaLinha, surgir(v, de, de + 0.3)]}>
            <Text style={[estilos.raiaPalavra, baixa && { fontSize: 44, lineHeight: 52 }]}>{r.palavra}</Text>
            <View style={estilos.raiaTrilho}>
              <Animated.View style={[estilos.raiaCheia, {
                backgroundColor: r.cor,
                width: v.interpolate({ inputRange: [de + 0.15, de + 0.6], outputRange: ['0%', '100%'], extrapolate: 'clamp' }),
              }]} />
              <Animated.Text style={[estilos.raiaEmoji, { opacity: v.interpolate({ inputRange: [de + 0.45, de + 0.6], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
                {r.emoji}
              </Animated.Text>
            </View>
          </Animated.View>
        );
      })}
      <Animated.View style={surgir(v, 0.65, 0.95)}>
        <Text style={estilos.raiaFecho}>Evolua em comunidade.</Text>
        <Text style={estilos.paragrafo}>
          O Tri Life conecta triatletas por modalidade e nível. Quem é mais forte em um esporte ajuda quem é mais fraco, e os dois evoluem juntos.
        </Text>
      </Animated.View>
    </View>
  );
}

// ---------- PÁGINA 2: a troca de habilidade ----------
// Você e a Ana. A seta dourada gira mostrando quem ajuda quem: ela no pedal, você na natação.
const voce = { nome: 'Você', niveis: { natacao: 4, pedal: 2, corrida: 3 } };
const ana = { nome: 'Ana', niveis: { natacao: 2, pedal: 5, corrida: 3 } };
const linhas = [['natacao', '🏊'], ['pedal', '🚴'], ['corrida', '🏃']];
const fases = [
  { modalidade: 'pedal', texto: 'A Ana é nível 5 no pedal e te ajuda a subir do 2.' },
  { modalidade: 'natacao', texto: 'Você é nível 4 na natação e ajuda a Ana na piscina.' },
];

function PaginaTroca({ ativo, semAnimacao }) {
  const v = useEntrada(ativo, semAnimacao, 1400);
  const [fase, setFase] = useState(0);
  const giro = useRef(new Animated.Value(0)).current; // 0 = seta para a esquerda (Ana → você), 1 = para a direita
  const legenda = useRef(new Animated.Value(1)).current;

  // A cada 3 segundos troca quem ajuda quem.
  useEffect(() => {
    if (!ativo) { setFase(0); giro.setValue(0); return; }
    const t = setInterval(() => setFase((f) => 1 - f), 3200);
    return () => clearInterval(t);
  }, [ativo]);

  useEffect(() => {
    if (semAnimacao) { giro.setValue(fase); return; }
    Animated.parallel([
      Animated.spring(giro, { toValue: fase, friction: 6, tension: 60, useNativeDriver: NATIVO }),
      Animated.sequence([
        Animated.timing(legenda, { toValue: 0, duration: 120, useNativeDriver: NATIVO }),
        Animated.timing(legenda, { toValue: 1, duration: 280, useNativeDriver: NATIVO }),
      ]),
    ]).start();
  }, [fase, semAnimacao]);

  const destaque = fases[fase].modalidade;

  return (
    <View>
      <Animated.Text style={[estilos.tituloPagina, surgir(v, 0, 0.3)]}>Quem é forte ajuda.{'\n'}Quem ajuda, evolui.</Animated.Text>
      <Animated.Text style={[estilos.paragrafo, surgir(v, 0.1, 0.4)]}>
        Seu nível vai de 1 a 5, separado em natação, pedal e corrida.
      </Animated.Text>

      <Animated.View style={[estilos.trocaLinha, surgir(v, 0.2, 0.5)]}>
        <CartaoAtleta atleta={voce} v={v} destaque={destaque} forte={fase === 1} />
        <View style={estilos.trocaMeio}>
          <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '0deg'] }) }] }}>
            <View style={estilos.seta}>
              <Ionicons name="arrow-forward" size={18} color={cores.douradoTexto} />
            </View>
          </Animated.View>
        </View>
        <CartaoAtleta atleta={ana} v={v} destaque={destaque} forte={fase === 0} />
      </Animated.View>

      <Animated.View style={[estilos.legenda, { opacity: legenda }]}>
        <Text style={estilos.legendaTexto}>{fases[fase].texto}</Text>
      </Animated.View>
      <Animated.Text style={[estilos.notaPequena, surgir(v, 0.6, 0.9)]}>
        Quem topa ensinar ganha o selo de ajudante.
      </Animated.Text>
    </View>
  );
}

function CartaoAtleta({ atleta, v, destaque, forte }) {
  return (
    <View style={estilos.atleta}>
      <Text style={estilos.atletaNome}>{atleta.nome}</Text>
      {linhas.map(([m, emoji]) => {
        const nivel = atleta.niveis[m];
        const aceso = m === destaque;
        return (
          <View key={m} style={[estilos.atletaLinha, aceso && { borderColor: forte ? cores.dourado : 'rgba(127,212,255,0.5)' }]}>
            <Text style={estilos.atletaEmoji}>{emoji}</Text>
            <View style={estilos.blocos}>
              {[0, 1, 2, 3, 4].map((i) => (
                i < nivel ? (
                  <Animated.View key={i} style={[estilos.bloco, {
                    backgroundColor: aceso && forte ? cores.dourado : cores.ceu,
                    opacity: v.interpolate({ inputRange: [0.3 + i * 0.08, 0.38 + i * 0.08], outputRange: [0.12, 1], extrapolate: 'clamp' }),
                  }]} />
                ) : <View key={i} style={[estilos.bloco, { backgroundColor: 'rgba(255,255,255,0.12)' }]} />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------- PÁGINA 3: do cadastro ao treino em dupla ----------
// São passos em ordem, por isso têm número. A linha entre eles se desenha de cima para baixo.
const passos = [
  { titulo: 'Cadastre seu nível', texto: 'Separado em natação, pedal e corrida, de 1 a 5. Sem prova e sem cronômetro.' },
  { titulo: 'Receba sugestões', texto: 'O app cruza modalidade, nível, cidade e horário, e explica por que aquela pessoa combina com você.' },
  { titulo: 'Treine em dupla', texto: 'Você sempre confirma. Aceitou, é só combinar o treino pelo app e evoluir junto.' },
];

function PaginaPassos({ ativo, semAnimacao }) {
  const v = useEntrada(ativo, semAnimacao, 1500);
  return (
    <View>
      <Animated.Text style={[estilos.tituloPagina, surgir(v, 0, 0.25)]}>Do cadastro ao treino em dupla, em três passos.</Animated.Text>
      <View style={{ marginTop: 8 }}>
        {passos.map((p, i) => {
          const de = 0.15 + i * 0.25;
          return (
            <View key={p.titulo} style={estilos.passo}>
              <View style={estilos.passoTrilho}>
                <Animated.View style={[estilos.passoNumero, surgir(v, de, de + 0.15)]}>
                  <Text style={estilos.passoNumeroTexto}>{i + 1}</Text>
                </Animated.View>
                {i < passos.length - 1 && (
                  <View style={estilos.passoLinhaFundo}>
                    <Animated.View style={[estilos.passoLinha, {
                      height: v.interpolate({ inputRange: [de + 0.1, de + 0.25], outputRange: ['0%', '100%'], extrapolate: 'clamp' }),
                    }]} />
                  </View>
                )}
              </View>
              <Animated.View style={[{ flex: 1, paddingBottom: 22 }, surgir(v, de + 0.03, de + 0.2)]}>
                <Text style={estilos.passoTitulo}>{p.titulo}</Text>
                <Text style={estilos.passoTexto}>{p.texto}</Text>
              </Animated.View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ---------- PÁGINA 4: o que tem no app (as mesmas 5 abas de baixo) ----------
const abas = [
  { icone: 'person', nome: 'Perfil', texto: 'Seus níveis, metas e o Garmin conectado.' },
  { icone: 'people', nome: 'Amigos', texto: 'Parceiros na sua cidade e os ajudantes.' },
  { icone: 'calendar', nome: 'Treinos', texto: 'Sua semana, treinos em dupla e alimentação.' },
  { icone: 'chatbubbles', nome: 'Social', texto: 'Poste treinos e acompanhe a galera.' },
  { icone: 'compass', nome: 'Explorar', texto: 'Mapa, clubes, Coach e recuperação.' },
];

function PaginaApp({ ativo, semAnimacao }) {
  const v = useEntrada(ativo, semAnimacao, 1300);
  return (
    <View>
      <Animated.Text style={[estilos.tituloPagina, surgir(v, 0, 0.25)]}>Tudo do seu treino em um só lugar.</Animated.Text>
      {abas.map((a, i) => {
        const de = 0.12 + i * 0.12;
        return (
          <Animated.View key={a.nome} style={[estilos.aba, i === abas.length - 1 && { borderBottomWidth: 0 }, surgir(v, de, de + 0.25)]}>
            <View style={estilos.abaIcone}><Ionicons name={a.icone} size={20} color={cores.ceu} /></View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.abaNome}>{a.nome}</Text>
              <Text style={estilos.abaTexto}>{a.texto}</Text>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

// ---------- PÁGINA 5: planos ----------
// Só o grátis existe de verdade hoje. Os pagos aparecem como "em breve" (nada é cobrado).
const planos = [
  { nome: planoFree.nome, preco: 'Grátis', detalhe: 'para sempre', itens: planoFree.beneficios.map((b) => b.curto), agora: true },
  { nome: planoPro.nome, preco: planoPro.preco.replace('/mês', ''), detalhe: 'por mês', itens: planoPro.beneficios.map((b) => b.curto), completo: true },
  { nome: 'Clube Parceiro', preco: 'R$ 500', detalhe: 'por mês, para clubes e assessorias', itens: [] },
];

function PaginaPlanos({ ativo, semAnimacao, telaLarga }) {
  const v = useEntrada(ativo, semAnimacao, 1200);
  return (
    <View>
      <Animated.Text style={[estilos.tituloPagina, surgir(v, 0, 0.25)]}>Comece de graça.</Animated.Text>
      {planos.map((p, i) => {
        const de = 0.18 + i * 0.18;
        return (
          <Animated.View key={p.nome} style={[p.agora ? estilos.planoAgora : estilos.plano, p.completo && estilos.planoCompleto, surgir(v, de, de + 0.3)]}>
            <View style={estilos.planoTopo}>
              <Text style={[estilos.planoNome, p.agora && { color: cores.marinho }]}>{p.nome}</Text>
              {p.agora
                ? <View style={estilos.seloAgora}><Text style={estilos.seloAgoraTexto}>Seu plano</Text></View>
                : <View style={estilos.seloBreve}><Text style={estilos.seloBreveTexto}>Em breve</Text></View>}
            </View>
            <Text style={[estilos.planoPreco, p.agora && { color: cores.marinho }]}>
              {p.preco} <Text style={[estilos.planoDetalhe, p.agora && { color: cores.cinza }]}>{p.detalhe}</Text>
            </Text>
            <View style={estilos.planoItens}>
            {p.itens.map((item) => (
              <View key={item} style={[estilos.planoItem, p.itens.length > 1 && estilos.planoItemMetade]}>
                <Ionicons name="checkmark" size={15} color={p.agora ? cores.verde : cores.ceu} style={{ marginTop: 1 }} />
                <Text style={[estilos.planoItemTexto, p.agora && { color: cores.texto }]}>{item}</Text>
              </View>
            ))}
            </View>
          </Animated.View>
        );
      })}
      {/* No computador: QR code para abrir no celular (como na apresentação original) */}
      {telaLarga && (
        <Animated.View style={[estilos.qr, surgir(v, 0.7, 1)]}>
          <Image source={require('../../../assets/qrcode-site.png')} style={{ width: 84, height: 84, borderRadius: 8 }} accessibilityLabel="QR code do Tri Life" />
          <View style={{ flex: 1 }}>
            <Text style={estilos.qrTitulo}>Escaneie e abra no celular</Text>
            <Text style={estilos.qrTexto}>triilife.vercel.app</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const branco70 = 'rgba(255,255,255,0.72)';

const estilos = StyleSheet.create({
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 6 },
  marca: { fontFamily: fontes.tituloForte, fontSize: 18, color: '#fff' },
  jaTenho: { fontFamily: fontes.textoMedio, fontSize: 14, color: cores.ceu },
  pagina: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 16, maxWidth: 520, width: '100%', alignSelf: 'center' },

  // Página 1
  raiaLinha: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 2 },
  raiaPalavra: { fontFamily: fontes.tituloForte, fontSize: 52, lineHeight: 62, color: '#fff', letterSpacing: -1 },
  raiaTrilho: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center' },
  raiaCheia: { height: 6, borderRadius: 3 },
  raiaEmoji: { position: 'absolute', right: -2, top: -14, fontSize: 22 },
  raiaFecho: { fontFamily: fontes.titulo, fontSize: 22, color: cores.ceu, marginTop: 18, marginBottom: 10 },
  paragrafo: { fontFamily: fontes.texto, fontSize: 15, lineHeight: 23, color: branco70, marginBottom: 18 },

  tituloPagina: { fontFamily: fontes.tituloForte, fontSize: 28, lineHeight: 34, color: '#fff', marginBottom: 12, letterSpacing: -0.5 },

  // Página 2
  trocaLinha: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  trocaMeio: { width: 40, alignItems: 'center' },
  seta: { width: 34, height: 34, borderRadius: 17, backgroundColor: cores.dourado, alignItems: 'center', justifyContent: 'center' },
  atleta: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  atletaNome: { fontFamily: fontes.titulo, fontSize: 15, color: '#fff', marginBottom: 8 },
  atletaLinha: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 6, borderRadius: 10, borderWidth: 1.5, borderColor: 'transparent', marginBottom: 2 },
  atletaEmoji: { fontSize: 16, width: 22 },
  blocos: { flexDirection: 'row', gap: 3, flex: 1 },
  bloco: { flex: 1, height: 12, borderRadius: 3, maxWidth: 14 },
  legenda: { marginTop: 16, minHeight: 48, borderLeftWidth: 3, borderLeftColor: cores.dourado, paddingLeft: 12, justifyContent: 'center' },
  legendaTexto: { fontFamily: fontes.textoMedio, fontSize: 15, lineHeight: 22, color: '#fff' },
  notaPequena: { fontFamily: fontes.texto, fontSize: 13, lineHeight: 19, color: branco70, marginTop: 16 },

  // Página 3
  passo: { flexDirection: 'row', gap: 16 },
  passoTrilho: { alignItems: 'center', width: 36 },
  passoNumero: { width: 36, height: 36, borderRadius: 18, backgroundColor: cores.dourado, alignItems: 'center', justifyContent: 'center' },
  passoNumeroTexto: { fontFamily: fontes.tituloForte, fontSize: 16, color: cores.douradoTexto },
  passoLinhaFundo: { flex: 1, width: 2, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 4 },
  passoLinha: { width: 2, backgroundColor: cores.dourado },
  passoTitulo: { fontFamily: fontes.titulo, fontSize: 18, color: '#fff', marginTop: 5, marginBottom: 4 },
  passoTexto: { fontFamily: fontes.texto, fontSize: 14.5, lineHeight: 21, color: branco70 },

  // Página 4
  aba: { flexDirection: 'row', gap: 14, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  abaIcone: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(127,212,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  abaNome: { fontFamily: fontes.titulo, fontSize: 16, color: '#fff' },
  abaTexto: { fontFamily: fontes.texto, fontSize: 13.5, lineHeight: 19, color: branco70, marginTop: 2 },

  // Página 5
  planoAgora: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 10 },
  plano: { borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  planoTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planoNome: { fontFamily: fontes.titulo, fontSize: 15, color: '#fff' },
  planoPreco: { fontFamily: fontes.tituloForte, fontSize: 20, color: '#fff', marginTop: 0, marginBottom: 4 },
  planoDetalhe: { fontFamily: fontes.texto, fontSize: 12.5, color: branco70 },
  planoItens: { flexDirection: 'row', flexWrap: 'wrap' },
  planoItem: { flexDirection: 'row', gap: 6, marginTop: 3, width: '100%', paddingRight: 6 },
  planoItemMetade: { width: '50%' },
  planoCompleto: { borderColor: cores.dourado, borderWidth: 1.5 },
  planoItemTexto: { fontFamily: fontes.texto, fontSize: 13, lineHeight: 18, color: branco70, flex: 1 },
  seloAgora: { backgroundColor: cores.verdeSuave, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  seloAgoraTexto: { fontFamily: fontes.textoForte, fontSize: 11, color: cores.verde },
  seloBreve: { backgroundColor: 'rgba(212,175,55,0.18)', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  seloBreveTexto: { fontFamily: fontes.textoForte, fontSize: 11, color: cores.dourado },
  qr: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)' },
  qrTitulo: { fontFamily: fontes.titulo, fontSize: 14, color: '#fff' },
  qrTexto: { fontFamily: fontes.texto, fontSize: 13, color: cores.ceu, marginTop: 2 },

  // Rodapé
  rodape: { paddingHorizontal: 24, paddingTop: 8 },
  rodapeConteudo: { maxWidth: 472, width: '100%', alignSelf: 'center' },
  pontos: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 14 },
  ponto: { height: 8, borderRadius: 4, backgroundColor: cores.dourado },
  botao: { backgroundColor: cores.dourado, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  botaoTexto: { fontFamily: fontes.titulo, fontSize: 16, color: cores.douradoTexto },
  linkRodape: { fontFamily: fontes.textoMedio, fontSize: 13.5, color: cores.ceu, textAlign: 'center' },
});
