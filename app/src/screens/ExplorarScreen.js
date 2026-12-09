import { useState } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { AbasInternas } from '../components/Ui';
import Mapa from './explorar/Mapa';
import Clubes from './explorar/Clubes';
import Recuperacao from './explorar/Recuperacao';
import Coach from './explorar/Coach';
import { cores } from '../tema';

// TELA 5: EXPLORAR
// Junta as partes extras do site: Mapa, Clubes, Recuperação e Coach.
// Cada parte fica num arquivo separado dentro da pasta "explorar".
export default function ExplorarScreen() {
  const [aba, setAba] = useState('mapa');
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: cores.fundo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <AbasInternas ativa={aba} onTrocar={setAba} abas={[
        { id: 'mapa', texto: '🗺️ Mapa' },
        { id: 'clubes', texto: '🏟️ Clubes' },
        { id: 'recuperacao', texto: '💧 Recup.' },
        { id: 'coach', texto: '💬 Coach' },
      ]} />
      <View style={{ flex: 1 }}>
        {aba === 'mapa' && <Mapa />}
        {aba === 'clubes' && <Clubes />}
        {aba === 'recuperacao' && <Recuperacao />}
        {aba === 'coach' && <Coach />}
      </View>
    </KeyboardAvoidingView>
  );
}
