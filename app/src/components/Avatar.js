import { Text, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cores, fontes } from '../tema';

// Mostra a "foto" de uma pessoa: um círculo em degradê azul com as iniciais.
// Se você passar "foto", mostra a imagem de verdade.
export function iniciais(nome) {
  return nome.replace('Prof. ', '').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export default function Avatar({ nome, foto, tamanho = 40 }) {
  const forma = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };
  if (foto) return <Image source={foto} style={forma} />;
  return (
    <LinearGradient colors={[cores.azul, cores.marinho]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[estilos.circulo, forma]}>
      <Text style={[estilos.texto, { fontSize: tamanho * 0.35 }]}>{iniciais(nome)}</Text>
    </LinearGradient>
  );
}

const estilos = StyleSheet.create({
  circulo: { alignItems: 'center', justifyContent: 'center' },
  texto: { color: '#fff', fontFamily: fontes.titulo },
});
