// PONTO DE PARTIDA DO APP
// 1) Carrega as fontes do site (Poppins e Inter).
// 2) Monta a barra de abas de baixo com as 5 telas.
import { View, Text, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Poppins_700Bold, Poppins_800ExtraBold } from '@expo-google-fonts/poppins';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

import PerfilScreen from './src/screens/PerfilScreen';
import AmigosScreen from './src/screens/AmigosScreen';
import TreinosScreen from './src/screens/TreinosScreen';
import SocialScreen from './src/screens/SocialScreen';
import ExplorarScreen from './src/screens/ExplorarScreen';
import { cores, fontes } from './src/tema';

const Abas = createBottomTabNavigator();

// Ícone de cada aba: [ativo, inativo].
const icones = {
  Perfil: ['person', 'person-outline'],
  Amigos: ['people', 'people-outline'],
  Treinos: ['calendar', 'calendar-outline'],
  Social: ['chatbubbles', 'chatbubbles-outline'],
  Explorar: ['compass', 'compass-outline'],
};

// Cabeçalho azul-marinho com "🏅 Tri Life" e a etiqueta dourada "DEMO".
function Cabecalho({ titulo }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ fontFamily: fontes.tituloForte, fontSize: 17, color: '#fff' }}>🏅 Tri Life</Text>
      <Text style={{ fontFamily: fontes.texto, fontSize: 13, color: cores.ceu }}>· {titulo}</Text>
      <View style={{ backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 }}>
        <Text style={{ fontFamily: fontes.textoForte, fontSize: 9.5, color: cores.douradoTexto, letterSpacing: 0.5 }}>DEMO</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [fontesProntas] = useFonts({ Poppins_700Bold, Poppins_800ExtraBold, Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

  // Enquanto as fontes carregam, mostra uma tela azul com um "carregando".
  if (!fontesProntas) {
    return (
      <View style={{ flex: 1, backgroundColor: cores.marinho, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={cores.dourado} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Abas.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: cores.marinho },
            headerTitleAlign: 'left',
            headerTitle: () => <Cabecalho titulo={route.name} />,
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
          <Abas.Screen name="Amigos" component={AmigosScreen} />
          <Abas.Screen name="Treinos" component={TreinosScreen} />
          <Abas.Screen name="Social" component={SocialScreen} />
          <Abas.Screen name="Explorar" component={ExplorarScreen} />
        </Abas.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
