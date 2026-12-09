import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Cartao, Nota, Botao, Status } from '../../components/Ui';
import { clubes } from '../../dados';
import { cores, fontes } from '../../tema';

// CLUBES PARCEIROS
// Você pode se candidatar a um clube. O status vai de "Candidatar-se" para
// "Em análise" e, depois de alguns segundos, "Aprovado" (simulado).
export default function Clubes() {
  const [status, setStatus] = useState({}); // ex.: { 'runfast': 'analise' }

  function candidatar(id) {
    setStatus((atual) => ({ ...atual, [id]: 'analise' }));
    // Simula o clube aprovando depois de 3 segundos.
    setTimeout(() => setStatus((atual) => ({ ...atual, [id]: 'aprovado' })), 3000);
  }
  function cancelar(id) {
    setStatus((atual) => ({ ...atual, [id]: undefined }));
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={estilos.topo}>
        <Text style={estilos.titulo}>Clubes parceiros</Text>
        <Text style={estilos.sub}>Candidate-se a um clube pra treinar em grupo e ter acompanhamento mais próximo.</Text>
      </View>
      {clubes.map((c) => {
        const s = status[c.id];
        return (
          <Cartao key={c.id}>
            <View style={estilos.linha}>
              <View style={estilos.icone}><Text style={{ fontSize: 24 }}>{c.emoji}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{c.nome}</Text>
                <Text style={estilos.sub}>{c.descricao}</Text>
                <Text style={estilos.info}>📍 {c.cidade} · {c.atletas} atletas</Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              {!s && <Botao texto="Candidatar-se" variante="dourado" onPress={() => candidatar(c.id)} />}
              {s === 'analise' && (
                <View style={estilos.linhaStatus}>
                  <Status tipo="neutro" texto="⏳ Em análise" />
                  <Botao texto="Cancelar" onPress={() => cancelar(c.id)} />
                </View>
              )}
              {s === 'aprovado' && (
                <View style={estilos.linhaStatus}>
                  <Status tipo="ok" texto="✓ Aprovado — bem-vindo(a)!" />
                  <Botao texto="Sair do clube" onPress={() => cancelar(c.id)} />
                </View>
              )}
            </View>
          </Cartao>
        );
      })}
      <Nota>Clubes e aprovação simulados, só de exemplo.</Nota>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  topo: { marginBottom: 14 },
  titulo: { fontFamily: fontes.titulo, fontSize: 17, color: cores.marinho },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icone: { width: 52, height: 52, borderRadius: 14, backgroundColor: cores.azulSuave, alignItems: 'center', justifyContent: 'center' },
  nome: { fontFamily: fontes.textoForte, fontSize: 14.5, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, lineHeight: 17 },
  info: { fontFamily: fontes.textoMedio, fontSize: 11.5, color: cores.azul, marginTop: 3 },
  linhaStatus: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
