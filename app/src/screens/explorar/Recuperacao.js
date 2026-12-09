import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Cartao, TituloSecao, Nota, Botao } from '../../components/Ui';
import { checkinsIniciais, dicasRecuperacao } from '../../dados';
import { cores, fontes } from '../../tema';

// RECUPERAÇÃO
// Um diário rápido: como está sua energia e sua dor muscular hoje.
export default function Recuperacao() {
  const [energia, setEnergia] = useState(3);
  const [dor, setDor] = useState(2);
  const [descanso, setDescanso] = useState(false);
  const [checkins, setCheckins] = useState(checkinsIniciais);
  const [salvo, setSalvo] = useState(false);

  function salvar() {
    const hoje = new Date();
    const data = `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}`;
    // Se já salvou hoje, substitui; senão, adiciona no topo.
    const semHoje = checkins.filter((c) => c.data !== data);
    setCheckins([{ data, energia, dor, descanso }, ...semHoje]);
    setSalvo(true);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Cartao>
        <TituloSecao>📝 Check-in de hoje</TituloSecao>
        <Text style={estilos.aviso}>Isso não substitui orientação de um profissional de saúde ou educação física — é só um diário pessoal.</Text>

        <Escala titulo="⚡ Energia" valor={energia} onMudar={(v) => { setEnergia(v); setSalvo(false); }}
          rotulos={['Esgotado', 'Muito disposto']} />
        <Escala titulo="💪 Dor muscular" valor={dor} onMudar={(v) => { setDor(v); setSalvo(false); }}
          rotulos={['Nenhuma', 'Muita']} />

        <View style={estilos.linhaSwitch}>
          <Text style={estilos.rotulo}>😴 Hoje é dia de descanso</Text>
          <Switch value={descanso} onValueChange={(v) => { setDescanso(v); setSalvo(false); }}
            trackColor={{ true: cores.azul, false: cores.linha }} thumbColor="#fff" />
        </View>

        <Botao texto={salvo ? '✓ Check-in salvo' : 'Salvar check-in'} variante={salvo ? 'feito' : 'dourado'} onPress={salvar} />
        {salvo && <Text style={estilos.sugestao}>{sugestao(energia, dor, descanso)}</Text>}
      </Cartao>

      <Cartao>
        <TituloSecao>🗓️ Últimos check-ins</TituloSecao>
        {checkins.map((c, i) => (
          <View key={c.data} style={[estilos.item, i > 0 && estilos.bordaTopo]}>
            <Text style={estilos.data}>{c.data}</Text>
            <Text style={estilos.itemTexto}>⚡ {c.energia}/5</Text>
            <Text style={estilos.itemTexto}>💪 {c.dor}/5</Text>
            <Text style={[estilos.itemTexto, { flex: 1, textAlign: 'right' }]}>{c.descanso ? '😴 Descanso' : '🏃 Treino'}</Text>
          </View>
        ))}
      </Cartao>

      <Cartao>
        <TituloSecao>💡 Dicas gerais de recuperação</TituloSecao>
        {dicasRecuperacao.map((d) => <Text key={d} style={estilos.dica}>{d}</Text>)}
      </Cartao>
      <Nota>Check-ins fictícios, só de exemplo.</Nota>
    </ScrollView>
  );
}

// Uma pequena "régua" de 1 a 5.
export function Escala({ titulo, valor, onMudar, rotulos }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={estilos.rotulo}>{titulo}: <Text style={{ color: cores.azul }}>{valor}</Text></Text>
      <View style={estilos.escala}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => onMudar(n)} style={[estilos.passo, n <= valor && estilos.passoAtivo]}>
            <Text style={[estilos.passoTexto, n <= valor && { color: '#fff' }]}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={estilos.extremos}>
        <Text style={estilos.extremo}>{rotulos[0]}</Text>
        <Text style={estilos.extremo}>{rotulos[1]}</Text>
      </View>
    </View>
  );
}

// Uma sugestão simples a partir das respostas.
export function sugestao(energia, dor, descanso) {
  if (descanso) return '😴 Bom descanso! Aproveite para dormir bem e se hidratar.';
  if (dor >= 4 || energia <= 2) return '⚠️ Corpo cansado: que tal um treino leve ou trocar por descanso ativo hoje?';
  if (energia >= 4 && dor <= 2) return '🚀 Você está bem! Dia ótimo para um treino mais forte.';
  return '👍 Tudo certo. Siga o treino planejado e preste atenção em como se sente.';
}

const estilos = StyleSheet.create({
  aviso: { fontFamily: fontes.texto, fontSize: 11.5, color: '#7A5B00', backgroundColor: '#FFF6E0', borderRadius: 8, padding: 10, marginBottom: 14, lineHeight: 17 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto, marginBottom: 8 },
  escala: { flexDirection: 'row', gap: 6 },
  passo: { flex: 1, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: cores.linha, alignItems: 'center', backgroundColor: '#fff' },
  passoAtivo: { backgroundColor: cores.azul, borderColor: cores.azul },
  passoTexto: { fontFamily: fontes.textoForte, color: cores.cinza },
  extremos: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  extremo: { fontFamily: fontes.texto, fontSize: 10.5, color: cores.cinza },
  linhaSwitch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sugestao: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.marinho, backgroundColor: cores.azulSuave, borderRadius: 8, padding: 10, marginTop: 10, lineHeight: 18 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  data: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.marinho, width: 44 },
  itemTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto },
  dica: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto, lineHeight: 19, marginBottom: 8 },
});
