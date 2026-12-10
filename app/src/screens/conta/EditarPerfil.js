import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useConta } from '../../conta';
import { cores, fontes, modalidades } from '../../tema';

// TELA PARA CRIAR OU EDITAR SEU PERFIL
// "aoTerminar" é chamado depois de salvar (ou cancelar, na edição).
export default function EditarPerfil({ aoTerminar }) {
  const { perfil, sessao, salvarPerfil, sair } = useConta();
  const criando = !perfil;

  const [nome, setNome] = useState(perfil?.name || '');
  const [cidade, setCidade] = useState(perfil?.city || '');
  const [bio, setBio] = useState(perfil?.bio || '');
  const [disponibilidade, setDisponibilidade] = useState(perfil?.availability || '');
  const [contato, setContato] = useState(perfil?.contact || sessao?.user?.email || '');
  const [niveis, setNiveis] = useState({ natacao: perfil?.swim || 1, pedal: perfil?.bike || 1, corrida: perfil?.run || 1 });
  const [ajudaEm, setAjudaEm] = useState(perfil?.ajuda_em || []);
  const [aguarde, setAguarde] = useState(false);
  const [erro, setErro] = useState(null);

  async function salvar() {
    if (nome.trim().length < 2) { setErro('Digite seu nome.'); return; }
    setAguarde(true);
    setErro(null);
    try {
      await salvarPerfil({
        name: nome.trim(), city: cidade.trim(), bio: bio.trim(), availability: disponibilidade.trim(), contact: contato.trim(),
        swim: niveis.natacao, bike: niveis.pedal, run: niveis.corrida,
        ajuda_em: ajudaEm,
      });
      aoTerminar?.();
    } catch (e) {
      setErro('Não consegui salvar: ' + e.message);
    } finally {
      setAguarde(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: cores.fundo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>{criando ? 'Vamos montar seu perfil' : 'Editar perfil'}</Text>
        <Text style={estilos.sub}>
          Seu nível em cada modalidade é o que faz o matching funcionar — seja honesto, não tem prova, só treino em dupla melhor.
        </Text>

        <Campo rotulo="Como te chamam" valor={nome} onMudar={setNome} exemplo="Henrique Volles" />
        <Campo rotulo="Cidade" valor={cidade} onMudar={setCidade} exemplo="Blumenau, SC" />
        <Campo rotulo="Uma frase sobre você (opcional)" valor={bio} onMudar={setBio} exemplo="Começando no triathlon…" multiline />

        <Text style={estilos.rotulo}>Nível por modalidade (1 = iniciante, 5 = avançado)</Text>
        {Object.entries(modalidades).map(([chave, m]) => (
          <View key={chave} style={estilos.linhaNivel}>
            <Text style={estilos.nomeNivel}>{m.emoji} {m.nome}</Text>
            <View style={estilos.escala}>
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => setNiveis({ ...niveis, [chave]: n })}
                  style={[estilos.passo, niveis[chave] === n && estilos.passoAtivo]}>
                  <Text style={[estilos.passoTexto, niveis[chave] === n && { color: '#fff' }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <Text style={estilos.rotulo}>🤝 Topo ser ajudante de iniciantes em (opcional)</Text>
        <Text style={estilos.dica}>Marque as modalidades em que você é mais forte. Quem está começando vai te ver como ajudante.</Text>
        <View style={estilos.chips}>
          {Object.entries(modalidades).map(([chave, m]) => {
            const ativo = ajudaEm.includes(chave);
            return (
              <TouchableOpacity key={chave} accessibilityRole="checkbox" accessibilityState={{ checked: ativo }}
                onPress={() => setAjudaEm(ativo ? ajudaEm.filter((x) => x !== chave) : [...ajudaEm, chave])}
                style={[estilos.chip, ativo && estilos.chipAtivo]}>
                <Text style={[estilos.chipTexto, ativo && { color: '#fff' }]}>{ativo ? '✓ ' : ''}{m.emoji} {m.nome}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Campo rotulo="Disponibilidade de treino" valor={disponibilidade} onMudar={setDisponibilidade} exemplo="Fins de semana e terças à noite" />
        <Campo rotulo="Contato (e-mail, telefone ou Instagram)" valor={contato} onMudar={setContato} exemplo="@seu.insta" />

        {erro && <Text style={estilos.erro}>{erro}</Text>}

        <TouchableOpacity style={estilos.botao} onPress={salvar} disabled={aguarde}>
          {aguarde ? <ActivityIndicator color={cores.douradoTexto} />
            : <Text style={estilos.botaoTexto}>{criando ? 'Criar meu perfil' : 'Salvar'}</Text>}
        </TouchableOpacity>
        {criando ? (
          <TouchableOpacity onPress={sair}><Text style={estilos.link}>Sair</Text></TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={aoTerminar}><Text style={estilos.link}>Cancelar</Text></TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Campo({ rotulo, valor, onMudar, exemplo, multiline }) {
  return (
    <>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput style={[estilos.campo, multiline && { minHeight: 70, textAlignVertical: 'top' }]} value={valor}
        onChangeText={onMudar} placeholder={exemplo} placeholderTextColor={cores.cinza} multiline={multiline} />
    </>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontFamily: fontes.tituloForte, fontSize: 22, color: cores.marinho },
  sub: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza, lineHeight: 18, marginTop: 6, marginBottom: 18 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.texto, marginBottom: 6 },
  campo: { backgroundColor: '#fff', borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fontes.texto, fontSize: 14, color: cores.texto, marginBottom: 14 },
  linhaNivel: { marginBottom: 12 },
  nomeNivel: { fontFamily: fontes.textoMedio, fontSize: 13, color: cores.texto, marginBottom: 6 },
  escala: { flexDirection: 'row', gap: 6 },
  passo: { flex: 1, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: cores.linha, alignItems: 'center', backgroundColor: '#fff' },
  passoAtivo: { backgroundColor: cores.azul, borderColor: cores.azul },
  passoTexto: { fontFamily: fontes.textoForte, color: cores.cinza },
  dica: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, marginBottom: 8, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: cores.linha, backgroundColor: '#fff' },
  chipAtivo: { backgroundColor: cores.marinho, borderColor: cores.marinho },
  chipTexto: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.texto },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.vermelho, backgroundColor: cores.vermelhoSuave, borderRadius: 8, padding: 10, marginBottom: 12 },
  botao: { backgroundColor: cores.dourado, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  botaoTexto: { fontFamily: fontes.titulo, fontSize: 14, color: cores.douradoTexto },
  link: { fontFamily: fontes.textoMedio, fontSize: 13, color: cores.azul, textAlign: 'center', marginTop: 16 },
});
