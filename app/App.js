// PONTO DE PARTIDA DO APP
// 1) Carrega as fontes do site (Poppins e Inter).
// 2) Monta a barra de abas de baixo com as 5 telas.
import { useState } from 'react';
import { View, Text, ActivityIndicator, Platform, Modal, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts, Poppins_700Bold, Poppins_800ExtraBold } from '@expo-google-fonts/poppins';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

import PerfilScreen from './src/screens/PerfilScreen';
import AmigosScreen from './src/screens/AmigosScreen';
import TreinosScreen from './src/screens/TreinosScreen';
import SocialScreen from './src/screens/SocialScreen';
import ExplorarScreen from './src/screens/ExplorarScreen';
import { cores, fontes } from './src/tema';
import { ProvedorConexoes } from './src/conexoes';
import { ProvedorConta, useConta } from './src/conta';
import { ProvedorReal, useReal } from './src/real';
import Entrar from './src/screens/conta/Entrar';
import Apresentacao from './src/screens/conta/Apresentacao';
import EditarPerfil from './src/screens/conta/EditarPerfil';
import ContaScreen, { Folha, AlterarSenha } from './src/screens/ContaScreen';
import Avatar from './src/components/Avatar';
import { useEu } from './src/conta';
import { ContextoAbrirConta } from './src/abrirConta';
import fontesWeb from './src/fontesWeb';

const Abas = createBottomTabNavigator();


// Ícone de cada aba: [ativo, inativo].
const icones = {
  Perfil: ['person', 'person-outline'],
  Amigos: ['people', 'people-outline'],
  Treinos: ['calendar', 'calendar-outline'],
  Social: ['chatbubbles', 'chatbubbles-outline'],
  Explorar: ['compass', 'compass-outline'],
};

// Cabeçalho azul-marinho com "🏅 Tri Life". A etiqueta "DEMO" só aparece sem conta real.
function Cabecalho({ titulo }) {
  const eu = useEu();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ fontFamily: fontes.tituloForte, fontSize: 17, color: '#fff' }}>🏅 Tri Life</Text>
      <Text style={{ fontFamily: fontes.texto, fontSize: 13, color: cores.ceu }}>· {titulo}</Text>
      {!eu.real && (
        <View style={{ backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ fontFamily: fontes.textoForte, fontSize: 9.5, color: cores.douradoTexto, letterSpacing: 0.5 }}>DEMO</Text>
        </View>
      )}
    </View>
  );
}

// Botão redondo com suas iniciais, no canto do cabeçalho: abre a tela "Conta".
function BotaoConta({ onPress }) {
  const eu = useEu();
  return (
    <TouchableOpacity onPress={onPress} style={{ marginRight: 14 }} accessibilityLabel="Abrir conta">
      <View style={{ borderWidth: 2, borderColor: cores.dourado, borderRadius: 99 }}>
        <Avatar nome={eu.nome} tamanho={30} />
      </View>
    </TouchableOpacity>
  );
}

export default function App() {
  const [fontesProntas] = useFonts(Platform.OS === 'web' ? fontesWeb : { Poppins_700Bold, Poppins_800ExtraBold, Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

  // Enquanto as fontes carregam, mostra uma tela azul com um "carregando".
  // No navegador não espera: mostra o app na hora e troca a letra quando a fonte chega (abre mais rápido).
  if (!fontesProntas && Platform.OS !== 'web') {
    return (
      <View style={{ flex: 1, backgroundColor: cores.marinho, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={cores.dourado} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {/* ProvedorConta: quem está logado e seu perfil. ProvedorConexoes: Garmin/Treinus. */}
      <ProvedorConta>
        <ProvedorReal>
          <ProvedorConexoes>
            <Portaria />
          </ProvedorConexoes>
        </ProvedorReal>
      </ProvedorConta>
    </SafeAreaProvider>
  );
}

// PORTARIA: decide qual tela mostrar.
// - Supabase não configurado -> app de demonstração direto
// - sem login -> primeiro a Apresentação (como funciona e planos), depois Entrar / Criar conta
//   (ou a demonstração, se tocou em "Ver o app com dados de exemplo")
// - logado mas sem perfil -> tela para criar o perfil
// - tudo certo -> o app com as abas
function Portaria() {
  const { configurado, sessao, modoDemo, entrarNaDemo, perfil, carregando, recuperando, setRecuperando, alterarSenha } = useConta();
  const [contaAberta, setContaAberta] = useState(false);
  // Sem login: 'apresentacao' (ao abrir o app), depois 'entrar' ou 'cadastrar'.
  // Quem sai da conta volta direto para "Entrar", sem ver a apresentação de novo.
  const [etapa, setEtapa] = useState('apresentacao');
  // Pedidos de treino esperando sua resposta: aparecem como número no ícone de Amigos.
  const pedidosPendentes = useReal().recebidos.filter((p) => p.status === 'pending').length;
  if (configurado) {
    if (carregando) {
      return (
        <View style={{ flex: 1, backgroundColor: cores.marinho, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={cores.dourado} size="large" />
        </View>
      );
    }
    if (!sessao && !modoDemo) {
      if (etapa === 'apresentacao') {
        return (<><StatusBar style="light" />
          <Apresentacao aoCriarConta={() => setEtapa('cadastrar')} aoEntrar={() => setEtapa('entrar')}
            aoVerDemo={() => { setEtapa('entrar'); entrarNaDemo(); }} /></>);
      }
      // "key" faz a tela Entrar recomeçar no modo certo (entrar ou cadastrar).
      return <><StatusBar style="light" /><Entrar key={etapa} modoInicial={etapa} aoVoltar={() => setEtapa('apresentacao')} /></>;
    }
    if (sessao && !perfil) return <><StatusBar style="dark" /><EditarPerfil /></>;
  }
  return (
    <ContextoAbrirConta.Provider value={() => setContaAberta(true)}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Abas.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: cores.marinho },
            headerTitleAlign: 'left',
            headerTitle: () => <Cabecalho titulo={route.name} />,
            headerRight: () => <BotaoConta onPress={() => setContaAberta(true)} />,
            tabBarActiveTintColor: cores.marinho,
            tabBarInactiveTintColor: '#8A97AC',
            tabBarLabelStyle: { fontFamily: fontes.textoMedio, fontSize: 11, lineHeight: 14 },
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={icones[route.name][focused ? 0 : 1]} size={22} color={focused ? cores.marinho : '#8A97AC'} />
            ),
            // No navegador do computador a barra precisa de um pouco mais de altura.
            tabBarStyle: Platform.OS === 'web' ? { borderTopColor: cores.linha, height: 64, paddingBottom: 8 } : { borderTopColor: cores.linha },
          })}
        >
          <Abas.Screen name="Perfil" component={PerfilScreen} />
          <Abas.Screen name="Amigos" component={AmigosScreen}
            options={{ tabBarBadge: pedidosPendentes || undefined, tabBarBadgeStyle: { backgroundColor: cores.dourado, color: cores.douradoTexto, fontSize: 10 } }} />
          <Abas.Screen name="Treinos" component={TreinosScreen} />
          <Abas.Screen name="Social" component={SocialScreen} />
          <Abas.Screen name="Explorar" component={ExplorarScreen} />
        </Abas.Navigator>

        {/* Tela "Conta" (abre pelo botão com suas iniciais, ou pelo Perfil) */}
        <Modal visible={contaAberta} animationType="slide" onRequestClose={() => setContaAberta(false)}>
          <ContaScreen aoFechar={() => setContaAberta(false)} />
        </Modal>

        {/* Veio do link "Esqueci minha senha": pede a senha nova */}
        <Folha visivel={recuperando} titulo="Escolha uma senha nova" aoFechar={() => setRecuperando(false)}>
          <AlterarSenha alterarSenha={alterarSenha} aoTerminar={() => setRecuperando(false)} />
        </Folha>
      </NavigationContainer>
    </ContextoAbrirConta.Provider>
  );
}
