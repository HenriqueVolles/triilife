import { useState, useRef } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useEu } from '../../conta';
import { respostasCoach, respostaPadraoCoach } from '../../dados';
import { cores, fontes } from '../../tema';

// COACH TRI LIFE
// Um chat de dicas. No demo, as respostas são prontas: o Coach procura
// palavras-chave na sua pergunta (veja "respostasCoach" em dados.js).
// Numa versão futura, dá pra ligar isso a uma inteligência artificial de verdade.
const sugestoes = ['Como melhorar na natação?', 'Dicas pra minha primeira prova', 'Estou com dor muscular', 'O que comer antes do treino?'];

// Na conta real, as dicas usam os SEUS níveis e não citam pessoas inventadas.
function respostasReais(n) {
  return [
    { palavras: ['nata', 'nadar', 'piscina', 'respira', 'agua', 'água'],
      resposta: n.natacao <= 2
        ? `Você está no nível ${n.natacao} em natação: foque em técnica antes de volume. Respiração bilateral, pernada curta e educativos com prancha. Procure um parceiro de nível mais alto em Amigos → Matches.`
        : `No nível ${n.natacao} em natação, inclua séries intervaladas (ex.: 8x100m) e treinos em águas abertas para se acostumar com a prova.` },
    { palavras: ['pedal', 'bike', 'bicicleta', 'pedalar'],
      resposta: `No pedal você está no nível ${n.pedal}. Para evoluir, faça um treino longo em ritmo confortável (zona 2) por semana e um treino com subidas.` },
    { palavras: ['corr', 'pace', 'ritmo', 'km'],
      resposta: `Na corrida (nível ${n.corrida}), aumente o volume aos poucos: no máximo 10% a mais por semana. Faça a maior parte dos treinos em ritmo de conversa e um treino de tiros curtos.` },
    { palavras: ['prova', 'sprint', 'competi'],
      resposta: 'Na semana da prova, diminua o volume, mantenha a intensidade baixa e treine a transição (sair da bike e correr) pelo menos uma vez. Cadastre sua prova no Perfil para não esquecer.' },
    { palavras: ['dor', 'cansa', 'lesão', 'lesao', 'descanso'],
      resposta: 'Cansaço e dor fazem parte, mas escute o corpo: durma bem, hidrate-se e use a aba Recuperação para registrar como está. Se a dor persistir, procure um profissional de saúde.' },
    { palavras: ['comer', 'aliment', 'nutri', 'dieta'],
      resposta: 'Antes do treino, prefira algo leve com carboidrato (banana, pão). Depois, combine carboidrato com proteína. Veja o plano do dia em Treinos → Alimentação.' },
  ];
}

function responder(pergunta, eu) {
  const texto = pergunta.toLowerCase();
  const lista = eu.real ? respostasReais(eu.niveis) : respostasCoach;
  const achou = lista.find((r) => r.palavras.some((p) => texto.includes(p)));
  return achou ? achou.resposta : respostaPadraoCoach;
}

export default function Coach() {
  const eu = useEu();
  const primeiroNome = eu.nome.split(' ')[0];
  const [mensagens, setMensagens] = useState([
    { de: 'coach', texto: `Oi, ${primeiroNome}! 👋 Sou o Coach Tri Life. Pergunte sobre seu treino de natação, pedal ou corrida, provas ou recuperação.` },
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
      setMensagens((m) => [...m, { de: 'coach', texto: responder(t, eu) }]);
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
