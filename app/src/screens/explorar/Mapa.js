import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar, { iniciais } from '../../components/Avatar';
import { Cartao, TituloSecao, Nota, Pilula, Status } from '../../components/Ui';
import { matches } from '../../dados';
import { cores, fontes, modalidades } from '../../tema';

// Cor do "alfinete" de cada pessoa, conforme a modalidade em que ela é forte.
const corDaModalidade = { natacao: '#1FA2E0', pedal: '#F28C28', corrida: '#22B06B' };

// MAPA DE ATLETAS
// Desenhamos um "mapa" simples com Views (sem biblioteca de mapas).
// As posições são ilustrativas: na versão real viria do GPS do celular.
export default function Mapa() {
  const [distancia, setDistancia] = useState(null); // null = qualquer distância
  const [selecionado, setSelecionado] = useState(null);

  const pessoas = matches
    .filter((m) => distancia === null || m.km <= distancia)
    .sort((a, b) => a.km - b.km); // mais perto primeiro

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={estilos.filtros}>
        {[null, 2, 5, 10].map((d) => (
          <Pilula key={String(d)} texto={d === null ? 'Qualquer distância' : `Até ${d} km`}
            ativo={distancia === d} onPress={() => setDistancia(d)} />
        ))}
      </View>

      {/* O "mapa" */}
      <View style={estilos.mapa}>
        {/* ruas e rio desenhados com retângulos */}
        <View style={[estilos.rua, { top: '45%', left: 0, right: 0, height: 10 }]} />
        <View style={[estilos.rua, { left: '52%', top: 0, bottom: 0, width: 10 }]} />
        <View style={[estilos.rio, { top: '68%', left: -20, right: -20 }]} />
        <Text style={estilos.nomeRio}>Rio Itajaí-Açu</Text>

        {/* você, no centro */}
        <View style={[estilos.pino, { left: '50%', top: '42%' }]}>
          <View style={[estilos.bolinha, estilos.voce]}><Text style={estilos.bolinhaTexto}>HV</Text></View>
        </View>

        {pessoas.map((p) => (
          <TouchableOpacity key={p.nome} style={[estilos.pino, { left: `${p.x}%`, top: `${p.y}%` }]}
            onPress={() => setSelecionado(selecionado === p.nome ? null : p.nome)}>
            <View style={[estilos.bolinha, { backgroundColor: corDaModalidade[p.modalidade] },
              selecionado === p.nome && estilos.bolinhaSelecionada]}>
              <Text style={estilos.bolinhaTexto}>{iniciais(p.nome)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* legenda */}
      <View style={estilos.legenda}>
        <Legenda cor={cores.dourado} texto="Você" />
        <Legenda cor={corDaModalidade.natacao} texto="Natação" />
        <Legenda cor={corDaModalidade.pedal} texto="Pedal" />
        <Legenda cor={corDaModalidade.corrida} texto="Corrida" />
      </View>

      <Cartao>
        <TituloSecao>📍 Pessoas perto de você</TituloSecao>
        <Text style={estilos.sub}>Ordenado por distância</Text>
        {pessoas.length === 0 && <Text style={[estilos.sub, { paddingVertical: 14 }]}>Ninguém nessa distância.</Text>}
        {pessoas.map((p, i) => {
          const info = modalidades[p.modalidade];
          return (
            <TouchableOpacity key={p.nome} onPress={() => setSelecionado(p.nome)}
              style={[estilos.linha, i > 0 && estilos.bordaTopo, selecionado === p.nome && estilos.linhaSelecionada]}>
              <Avatar nome={p.nome} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.nome}</Text>
                <Text style={estilos.sub}>{info.emoji} Forte em {info.nome.toLowerCase()} · Nível {p.niveis[p.modalidade]}</Text>
              </View>
              <Status tipo="azul" texto={`${p.km.toString().replace('.', ',')} km`} />
            </TouchableOpacity>
          );
        })}
        <Nota>Localização fictícia — na versão real, usa a localização do seu celular. Toque num ponto do mapa ou numa pessoa para destacar.</Nota>
      </Cartao>
    </ScrollView>
  );
}

function Legenda({ cor, texto }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor }} />
      <Text style={estilos.sub}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  mapa: { height: 260, backgroundColor: '#E8F1E4', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: cores.linha },
  rua: { position: 'absolute', backgroundColor: '#FFFFFF' },
  rio: { position: 'absolute', height: 26, backgroundColor: '#BFE3F7', transform: [{ rotate: '-8deg' }] },
  nomeRio: { position: 'absolute', top: '78%', left: 12, fontFamily: fontes.texto, fontSize: 10, color: '#5A8DB0', fontStyle: 'italic' },
  pino: { position: 'absolute', marginLeft: -17, marginTop: -17 },
  bolinha: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  bolinhaSelecionada: { transform: [{ scale: 1.3 }], borderColor: cores.marinho },
  voce: { backgroundColor: cores.dourado, width: 38, height: 38, borderRadius: 19 },
  bolinhaTexto: { color: '#fff', fontFamily: fontes.textoForte, fontSize: 11 },
  legenda: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginVertical: 12 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderRadius: 10 },
  linhaSelecionada: { backgroundColor: cores.azulSuave },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  nome: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
});
