import { useState } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { AbasInternas } from '../components/Ui';
import Mapa from './explorar/Mapa';
import Clubes from './explorar/Clubes';
import Recuperacao from './explorar/Recuperacao';
import Coach from './explorar/Coach';
import { cores } from '../tema';
import { useEu } from '../conta';
import { PertoReal, ClubesReal, RecuperacaoReal } from './explorar/ExplorarReal';

// TELA 5: EXPLORAR
// Junta as partes extras do site: Mapa, Clubes, Recuperação e Coach.
// Cada parte fica num arquivo separado dentro da pasta "explorar".
export default function ExplorarScreen() {
  const [aba, setAba] = useState('mapa');
  const real = useEu().real; // conta logada: sem pessoas e clubes inventados
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: cores.fundo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <AbasInternas ativa={aba} onTrocar={setAba} abas={[
        { id: 'mapa', texto: real ? '📍 Perto' : '🗺️ Mapa' },
        { id: 'clubes', texto: '🏟️ Clubes' },
        { id: 'recuperacao', texto: '💧 Recup.' },
        { id: 'coach', texto: '💬 Coach' },
      ]} />
      <View style={{ flex: 1 }}>
        {aba === 'mapa' && (real ? <PertoReal /> : <Mapa />)}
        {aba === 'clubes' && (real ? <ClubesReal /> : <Clubes />)}
        {aba === 'recuperacao' && (real ? <RecuperacaoReal /> : <Recuperacao />)}
        {aba === 'coach' && <Coach />}
      </View>
    </KeyboardAvoidingView>
  );
}
