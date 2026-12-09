import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Cartao, TituloSecao, Nota, Botao } from './Ui';
import { useConexoes } from '../conexoes';
import { infoApps } from '../dados';
import { cores, fontes } from '../tema';

// Cartão "Apps conectados" do Perfil: conectar/desconectar Garmin e Treinus.
export default function AppsConectados() {
  const { apps, conectar, desconectar, sincronizar } = useConexoes();

  return (
    <Cartao>
      <TituloSecao>🔗 Apps conectados</TituloSecao>
      {Object.entries(infoApps).map(([chave, info], i) => {
        const estado = apps[chave];
        return (
          <View key={chave} style={[estilos.linha, i > 0 && estilos.bordaTopo]}>
            <View style={estilos.topo}>
              <View style={[estilos.icone, { backgroundColor: info.cor }]}>
                <Text style={{ fontSize: 20 }}>{info.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{info.nome}</Text>
                {estado.real ? (
                  <Text style={estilos.conectado}>✓ Dados reais · atualizado em {estado.ultimaSync}</Text>
                ) : estado.conectado ? (
                  <Text style={estilos.conectado}>✓ Conectado · sincronizado às {estado.ultimaSync}</Text>
                ) : (
                  <Text style={estilos.sub}>Não conectado</Text>
                )}
              </View>
            </View>
            <Text style={estilos.descricao}>{info.descricao}</Text>

            {estado.real ? (
              <Text style={estilos.real}>Para trazer treinos novos, rode "npm.cmd run garmin" no computador e publique o app de novo.</Text>
            ) : estado.conectando ? (
              <View style={estilos.carregando}>
                <ActivityIndicator color={cores.azul} />
                <Text style={estilos.sub}>Conectando ao {info.nome}…</Text>
              </View>
            ) : estado.conectado ? (
              <View style={estilos.botoes}>
                <Botao texto="Sincronizar agora" style={{ flex: 1 }} onPress={() => sincronizar(chave)} />
                <Botao texto="Desconectar" style={{ flex: 1 }} onPress={() => desconectar(chave)} />
              </View>
            ) : (
              <Botao texto={`Conectar ${info.nome}`} variante="dourado" onPress={() => conectar(chave)} />
            )}
          </View>
        );
      })}
      <Nota>{apps.garmin.real
        ? 'Garmin com seus dados reais. Treinus ainda simulado (dados fictícios). Veja a aba Treinos.'
        : 'Conexão simulada na demonstração: nenhum login é feito e os dados são fictícios. Depois de conectar, veja a aba Treinos.'}</Nota>
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  linha: { paddingVertical: 12, gap: 10 },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icone: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nome: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza },
  conectado: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.verde },
  descricao: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, lineHeight: 17 },
  carregando: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  real: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.marinho, backgroundColor: cores.azulSuave, borderRadius: 8, padding: 8 },
  botoes: { flexDirection: 'row', gap: 8 },
});
