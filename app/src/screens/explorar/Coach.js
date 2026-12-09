import { useState, useRef } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { respostasCoach, respostaPadraoCoach } from '../../dados';
import { cores, fontes } from '../../tema';

// COACH TRI LIFE
// Um chat de dicas. No demo, as respostas são prontas: o Coach procura
// palavras-chave na sua pergunta (veja "respostasCoach" em dados.js).
// Numa versão futura, dá pra ligar isso a uma inteligência artificial de verdade.
const sugestoes = ['Como melhorar na natação?', 'Dicas pra minha primeira prova', 'Estou com dor muscular', 'O que comer antes do treino?'];

function responder(pergunta) {
  const texto = pergunta.toLowerCase();
  const achou = respostasCoach.find((r) => r.palavras.some((p) => texto.includes(p)));
  return achou ? achou.resposta : respostaPadraoCoach;
}

export default function Coach() {
  const [mensagens, setMensagens] = useState([
    { de: 'coach', texto: 'Oi, Henrique! 👋 Sou o Coach Tri Life. Pergunte sobre seu treino de natação, pedal ou corrida, provas ou recuperação.' },
  ]);
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const rolagem = useRef(null);

  function enviar(pergunta) {
    const t = (pergunta ?? texto).trim();
    if (!t || digitando) return;
    setMensagens((m) => [...m, { de: 'eu', texto: t }]);
    setTexto('');
    setDigitando(true);
    // Espera um pouquinho para parecer que o Coach está "pensando".
    setTimeout(() => {
      setMensagens((m) => [...m, { de: 'coach', texto: responder(t) }]);
      setDigitando(false);
    }, 900);
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={rolagem} contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
        onContentSizeChange={() => rolagem.current?.scrollToEnd({ animated: true })}>
        <View style={estilos.topo}>
          <Text style={estilos.titulo}>Coach Tri Life</Text>
          <Text style={estilos.sub}>Converse sobre seu treino — dicas práticas, não orientação médica.</Text>
        </View>
        {mensagens.map((m, i) => (
          <View key={i} style={[estilos.balao, m.de === 'eu' ? estilos.balaoEu : estilos.balaoCoach]}>
            {m.de === 'coach' && <Text style={estilos.autor}>🏅 Coach</Text>}
            <Text style={[estilos.texto, m.de === 'eu' && { color: '#fff' }]}>{m.texto}</Text>
          </View>
        ))}
        {digitando && <View style={[estilos.balao, estilos.balaoCoach]}><Text style={estilos.sub}>Coach está digitando…</Text></View>}

        {mensagens.length <= 1 && (
          <View style={estilos.sugestoes}>
            {sugestoes.map((s) => (
              <TouchableOpacity key={s} style={estilos.sugestao} onPress={() => enviar(s)}>
                <Text style={estilos.sugestaoTexto}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={estilos.barra}>
        <TextInput style={estilos.campo} placeholder="Pergunte ao Coach…" placeholderTextColor={cores.cinza}
          value={texto} onChangeText={setTexto} onSubmitEditing={() => enviar()} returnKeyType="send" />
        <TouchableOpacity style={[estilos.enviar, !texto.trim() && { opacity: 0.5 }]} onPress={() => enviar()}>
          <Text style={estilos.enviarTexto}>Enviar</Text>
        </TouchableOpacity>
      </View>
      <Text style={estilos.rodape}>As respostas são sugestões gerais — não substituem orientação de um treinador ou profissional de saúde.</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  topo: { marginBottom: 14 },
  titulo: { fontFamily: fontes.titulo, fontSize: 17, color: cores.marinho },
  sub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza },
  balao: { maxWidth: '85%', borderRadius: 14, padding: 12, marginBottom: 10 },
  balaoCoach: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: cores.linha, borderTopLeftRadius: 4 },
  balaoEu: { alignSelf: 'flex-end', backgroundColor: cores.marinho, borderTopRightRadius: 4 },
  autor: { fontFamily: fontes.textoForte, fontSize: 11, color: cores.dourado, marginBottom: 3 },
  texto: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, lineHeight: 19 },
  sugestoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  sugestao: { borderWidth: 1, borderColor: cores.azul, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: cores.azulSuave },
  sugestaoTexto: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.azul },
  barra: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 10, backgroundColor: cores.fundo, borderTopWidth: 1, borderTopColor: cores.linha },
  campo: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: cores.linha, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 10, fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  enviar: { backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 16, justifyContent: 'center' },
  enviarTexto: { fontFamily: fontes.titulo, fontSize: 12.5, color: cores.douradoTexto },
  rodape: { fontFamily: fontes.texto, fontSize: 10, color: cores.cinza, fontStyle: 'italic', textAlign: 'center', paddingHorizontal: 16, paddingVertical: 8 },
});
