// TELA "CONTA": seus dados de login, assinatura, preferências, ajuda, privacidade e sair.
import { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Modal, Switch, TextInput, Alert, Linking, Platform, ActivityIndicator, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Avatar from '../components/Avatar';
import EditarPerfil from './conta/EditarPerfil';
import { useConta, useEu } from '../conta';
import { SUPORTE_EMAIL, SUPORTE_INSTAGRAM, VERSAO, planoFree, planoPro, perguntasFrequentes, textoPrivacidade, textoTermos } from '../app-info';
import { cores, fontes } from '../tema';

const CHAVE_PREFS = 'trilife:preferencias';
const prefsIniciais = { lembretes: true, matches: true, comunidade: false, resumoSemanal: true };

export default function ContaScreen({ aoFechar, abrirEm }) {
  const { configurado, sessao, modoDemo, sairDaDemo, sair, alterarSenha, excluirConta, meusDados } = useConta();
  const [baixando, setBaixando] = useState(false);
  const eu = useEu();
  const [janela, setJanela] = useState(abrirEm || null); // 'editar' | 'senha' | 'ajuda' | 'privacidade' | 'termos' | 'pro'
  const [prefs, setPrefs] = useState(prefsIniciais);
  const [avisarPro, setAvisarPro] = useState(false);

  // Preferências ficam salvas no próprio celular.
  useEffect(() => {
    AsyncStorage.getItem(CHAVE_PREFS).then((t) => t && setPrefs({ ...prefsIniciais, ...JSON.parse(t) }));
    AsyncStorage.getItem('trilife:avisarPro').then((t) => setAvisarPro(t === 'sim'));
  }, []);
  function mudarPref(chave, valor) {
    const novas = { ...prefs, [chave]: valor };
    setPrefs(novas);
    AsyncStorage.setItem(CHAVE_PREFS, JSON.stringify(novas));
  }

  const email = sessao?.user?.email;
  const membroDesde = sessao?.user?.created_at
    ? new Date(sessao.user.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : null;

  function confirmar(titulo, texto, botao, acao) {
    if (Platform.OS === 'web') {
      if (window.confirm(`${titulo}\n\n${texto}`)) acao();
      return;
    }
    Alert.alert(titulo, texto, [{ text: 'Cancelar', style: 'cancel' }, { text: botao, style: 'destructive', onPress: acao }]);
  }

  // "Baixar meus dados": uma cópia (backup) de tudo o que é seu no Tri Life.
  async function baixarDados() {
    setBaixando(true);
    try {
      const texto = JSON.stringify(await meusDados(), null, 2);
      const nome = `tri-life-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
        link.download = nome;
        link.click();
      } else {
        await Share.share({ title: nome, message: texto }); // salve em Arquivos, mande por e-mail etc.
      }
    } catch (e) {
      const msg = 'Não consegui juntar seus dados agora. Confira a internet e tente de novo.';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Ops', msg);
    } finally {
      setBaixando(false);
    }
  }

  function pedirSair() {
    confirmar('Sair da conta', 'Você vai precisar do e-mail e da senha para entrar de novo.', 'Sair', async () => { await sair(); aoFechar && aoFechar(); });
  }

  function pedirExclusao() {
    confirmar('Excluir conta', 'Isso apaga sua conta, seu perfil e seus dados do Tri Life para sempre. Não dá para desfazer.', 'Excluir', async () => {
      try {
        await excluirConta();
        aoFechar && aoFechar();
      } catch (e) {
        const texto = SUPORTE_EMAIL
          ? `Não conseguimos excluir agora. Escreva para ${SUPORTE_EMAIL} pedindo a exclusão.`
          : 'Não conseguimos excluir agora. Tente de novo mais tarde.';
        Platform.OS === 'web' ? window.alert(texto) : Alert.alert('Ops', texto);
      }
    });
  }

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      {/* Barra de cima */}
      <View style={estilos.topo}>
        <Text style={estilos.topoTitulo}>Conta</Text>
        {aoFechar && (
          <TouchableOpacity onPress={aoFechar} style={estilos.fechar} accessibilityLabel="Fechar">
            <Ionicons name="close" size={22} color={cores.marinho} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={estilos.conteudo}>
        {/* Quem está logado */}
        <View style={estilos.cartaoPessoa}>
          <Avatar nome={eu.nome} tamanho={56} />
          <View style={{ flex: 1 }}>
            <Text style={estilos.nome}>{eu.nome}</Text>
            <Text style={estilos.sub}>{email || 'Modo demonstração'}</Text>
            {membroDesde && <Text style={estilos.sub}>Membro desde {membroDesde}</Text>}
          </View>
        </View>

        {/* Assinatura */}
        <Secao titulo="Assinatura">
          <LinearGradient colors={[cores.marinho, cores.marinho2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.plano}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Text style={estilos.planoRotulo}>SEU PLANO</Text>
                <Text style={estilos.planoNome}>{planoFree.nome}</Text>
              </View>
              <View style={estilos.planoSelo}><Text style={estilos.planoSeloTexto}>ATIVO</Text></View>
            </View>
            <TouchableOpacity style={estilos.planoBotao} onPress={() => setJanela('pro')}>
              <Text style={estilos.planoBotaoTexto}>⭐ Conhecer o {planoPro.nome}</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Secao>

        {/* Conta */}
        <Secao titulo="Minha conta">
          <Item icone="person-outline" texto="Editar perfil de atleta" onPress={() => setJanela('editar')} desativado={!eu.real} />
          <Item icone="mail-outline" texto="E-mail" valor={email || '—'} />
          <Item icone="lock-closed-outline" texto="Alterar senha" onPress={() => setJanela('senha')} desativado={!sessao} />
          <Item icone="download-outline" texto={baixando ? 'Juntando seus dados…' : 'Baixar meus dados'} onPress={baixarDados} desativado={!sessao || baixando} ultimo />
        </Secao>

        {/* Notificações */}
        <Secao titulo="Notificações">
          <ItemSwitch icone="alarm-outline" texto="Lembrete dos treinos do dia" valor={prefs.lembretes} onChange={(v) => mudarPref('lembretes', v)} />
          <ItemSwitch icone="people-outline" texto="Novos matches e pedidos" valor={prefs.matches} onChange={(v) => mudarPref('matches', v)} />
          <ItemSwitch icone="chatbubbles-outline" texto="Curtidas e comentários" valor={prefs.comunidade} onChange={(v) => mudarPref('comunidade', v)} />
          <ItemSwitch icone="stats-chart-outline" texto="Resumo da semana" valor={prefs.resumoSemanal} onChange={(v) => mudarPref('resumoSemanal', v)} ultimo />
        </Secao>

        {/* Ajuda */}
        <Secao titulo="Ajuda e suporte">
          <Item icone="help-circle-outline" texto="Perguntas frequentes" onPress={() => setJanela('ajuda')} />
          {!!SUPORTE_EMAIL && (
            <Item icone="chatbox-ellipses-outline" texto="Falar com o suporte" onPress={() => Linking.openURL(`mailto:${SUPORTE_EMAIL}?subject=Ajuda%20Tri%20Life`)} />
          )}
          {!!SUPORTE_INSTAGRAM && (
            <Item icone="logo-instagram" texto={`@${SUPORTE_INSTAGRAM}`} onPress={() => Linking.openURL(`https://instagram.com/${SUPORTE_INSTAGRAM}`)} />
          )}
          <Item icone="shield-checkmark-outline" texto="Privacidade" onPress={() => setJanela('privacidade')} />
          <Item icone="document-text-outline" texto="Termos de uso" onPress={() => setJanela('termos')} ultimo />
        </Secao>

        {/* Sair / excluir */}
        {configurado && sessao && (
          <Secao titulo="Sessão">
            <Item icone="log-out-outline" texto="Sair da conta" onPress={pedirSair} />
            <Item icone="trash-outline" texto="Excluir conta" onPress={pedirExclusao} perigo ultimo />
          </Secao>
        )}

        {configurado && !sessao && modoDemo && (
          <Secao titulo="Demonstração">
            <Item icone="person-add-outline" texto="Criar minha conta ou entrar" onPress={() => { aoFechar && aoFechar(); sairDaDemo(); }} ultimo />
          </Secao>
        )}

        <Text style={estilos.versao}>Tri Life · versão {VERSAO}</Text>
      </ScrollView>

      {/* Janelas */}
      <Modal visible={janela === 'editar'} animationType="slide" onRequestClose={() => setJanela(null)}>
        <EditarPerfil aoTerminar={() => setJanela(null)} />
      </Modal>
      <Folha visivel={janela === 'senha'} titulo="Alterar senha" aoFechar={() => setJanela(null)}>
        <AlterarSenha alterarSenha={alterarSenha} aoTerminar={() => setJanela(null)} />
      </Folha>
      <Folha visivel={janela === 'ajuda'} titulo="Perguntas frequentes" aoFechar={() => setJanela(null)}>
        <PerguntasFrequentes />
      </Folha>
      <Folha visivel={janela === 'privacidade'} titulo="Privacidade" aoFechar={() => setJanela(null)}>
        <Text style={estilos.textoLongo}>{textoPrivacidade}</Text>
      </Folha>
      <Folha visivel={janela === 'termos'} titulo="Termos de uso" aoFechar={() => setJanela(null)}>
        <Text style={estilos.textoLongo}>{textoTermos}</Text>
      </Folha>
      <Folha visivel={janela === 'pro'} titulo={planoPro.nome} aoFechar={() => setJanela(null)}>
        <Text style={estilos.proPreco}>{planoPro.preco}</Text>
        {planoPro.beneficios.map((b) => (
          <View key={b.texto} style={estilos.proLinha}>
            <Ionicons name="checkmark-circle" size={18} color={cores.verde} />
            <Text style={estilos.proTexto}>{b.texto}</Text>
          </View>
        ))}
        <Text style={estilos.notaPequena}>
          No grátis ({planoFree.beneficios.map((b) => b.curto.toLowerCase()).join(', ')}) você já conhece o Tri Life e acha parceiros.
        </Text>
        <TouchableOpacity
          style={[estilos.botaoGrande, avisarPro && { backgroundColor: cores.verdeSuave }]}
          onPress={() => { setAvisarPro(true); AsyncStorage.setItem('trilife:avisarPro', 'sim'); }}>
          <Text style={[estilos.botaoGrandeTexto, avisarPro && { color: cores.verde }]}>
            {avisarPro ? '✓ Vamos te avisar quando lançar' : 'Quero ser avisado do lançamento'}
          </Text>
        </TouchableOpacity>
        <Text style={estilos.notaPequena}>A assinatura ainda não está à venda. Nenhum valor é cobrado.</Text>
      </Folha>
    </SafeAreaView>
  );
}

// ---------- peças ----------
function Secao({ titulo, children }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={estilos.secaoTitulo}>{titulo.toUpperCase()}</Text>
      <View style={estilos.secaoCaixa}>{children}</View>
    </View>
  );
}

function Item({ icone, texto, valor, onPress, ultimo, perigo, desativado }) {
  const conteudo = (
    <View style={[estilos.item, !ultimo && estilos.itemBorda, desativado && { opacity: 0.45 }]}>
      <Ionicons name={icone} size={20} color={perigo ? cores.vermelho : cores.marinho} />
      <Text style={[estilos.itemTexto, perigo && { color: cores.vermelho }]}>{texto}</Text>
      {!!valor && <Text style={estilos.itemValor} numberOfLines={1}>{valor}</Text>}
      {onPress && <Ionicons name="chevron-forward" size={18} color="#B5BFD3" />}
    </View>
  );
  if (!onPress || desativado) return conteudo;
  return <TouchableOpacity onPress={onPress}>{conteudo}</TouchableOpacity>;
}

function ItemSwitch({ icone, texto, valor, onChange, ultimo }) {
  return (
    <View style={[estilos.item, !ultimo && estilos.itemBorda]}>
      <Ionicons name={icone} size={20} color={cores.marinho} />
      <Text style={estilos.itemTexto}>{texto}</Text>
      <Switch value={valor} onValueChange={onChange} trackColor={{ true: cores.azul, false: '#D5DCE8' }} thumbColor="#fff" />
    </View>
  );
}

// Janela que sobe de baixo, com título e botão de fechar.
export function Folha({ visivel, titulo, aoFechar, children }) {
  return (
    <Modal visible={visivel} animationType="slide" transparent onRequestClose={aoFechar}>
      <View style={estilos.folhaFundo}>
        <View style={estilos.folha}>
          <View style={estilos.folhaTopo}>
            <Text style={estilos.folhaTitulo}>{titulo}</Text>
            <TouchableOpacity onPress={aoFechar} accessibilityLabel="Fechar"><Ionicons name="close" size={22} color={cores.marinho} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function PerguntasFrequentes() {
  const [aberta, setAberta] = useState(0);
  return perguntasFrequentes.map((f, i) => (
    <TouchableOpacity key={f.p} onPress={() => setAberta(aberta === i ? null : i)} style={[estilos.faq, i > 0 && estilos.faqBorda]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={estilos.faqPergunta}>{f.p}</Text>
        <Ionicons name={aberta === i ? 'chevron-up' : 'chevron-down'} size={16} color={cores.cinza} />
      </View>
      {aberta === i && <Text style={estilos.faqResposta}>{f.r}</Text>}
    </TouchableOpacity>
  ));
}

export function AlterarSenha({ alterarSenha, aoTerminar, titulo }) {
  const [senha, setSenha] = useState('');
  const [repetir, setRepetir] = useState('');
  const [aguarde, setAguarde] = useState(false);
  const [msg, setMsg] = useState(null);

  async function salvar() {
    if (senha.length < 6) return setMsg({ erro: true, texto: 'A senha precisa ter pelo menos 6 caracteres.' });
    if (senha !== repetir) return setMsg({ erro: true, texto: 'As duas senhas não são iguais.' });
    setAguarde(true);
    try {
      await alterarSenha(senha);
      setMsg({ erro: false, texto: 'Senha alterada!' });
      setTimeout(aoTerminar, 900);
    } catch (e) {
      setMsg({ erro: true, texto: 'Não deu certo: ' + e.message });
    } finally {
      setAguarde(false);
    }
  }

  return (
    <View>
      {!!titulo && <Text style={[estilos.textoLongo, { marginBottom: 12 }]}>{titulo}</Text>}
      <Text style={estilos.rotulo}>Nova senha</Text>
      <TextInput style={estilos.campo} value={senha} onChangeText={setSenha} secureTextEntry placeholder="mínimo 6 caracteres" placeholderTextColor={cores.cinza} autoComplete="new-password" />
      <Text style={estilos.rotulo}>Repita a nova senha</Text>
      <TextInput style={estilos.campo} value={repetir} onChangeText={setRepetir} secureTextEntry placeholderTextColor={cores.cinza} autoComplete="new-password" />
      {msg && <Text style={[estilos.msg, msg.erro ? estilos.msgErro : estilos.msgOk]}>{msg.texto}</Text>}
      <TouchableOpacity style={estilos.botaoGrande} onPress={salvar} disabled={aguarde}>
        {aguarde ? <ActivityIndicator color={cores.douradoTexto} /> : <Text style={estilos.botaoGrandeTexto}>Salvar nova senha</Text>}
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: cores.fundo },
  topoTitulo: { fontFamily: fontes.tituloForte, fontSize: 26, color: cores.marinho },
  fechar: { width: 36, height: 36, borderRadius: 18, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, alignItems: 'center', justifyContent: 'center' },
  conteudo: { padding: 16, paddingTop: 4, paddingBottom: 40 },
  cartaoPessoa: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: cores.branco, borderRadius: 14, borderWidth: 1, borderColor: cores.linha, padding: 16, marginBottom: 20 },
  nome: { fontFamily: fontes.titulo, fontSize: 17, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza, marginTop: 1 },
  secaoTitulo: { fontFamily: fontes.textoForte, fontSize: 11, color: cores.cinza, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  secaoCaixa: { backgroundColor: cores.branco, borderRadius: 14, borderWidth: 1, borderColor: cores.linha, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14, minHeight: 52 },
  itemBorda: { borderBottomWidth: 1, borderBottomColor: cores.linha },
  itemTexto: { flex: 1, fontFamily: fontes.textoMedio, fontSize: 14, color: cores.texto },
  itemValor: { maxWidth: '50%', fontFamily: fontes.texto, fontSize: 13, color: cores.cinza },
  plano: { padding: 16, gap: 14 },
  planoRotulo: { fontFamily: fontes.textoForte, fontSize: 10, color: cores.ceu, letterSpacing: 0.6 },
  planoNome: { fontFamily: fontes.titulo, fontSize: 18, color: '#fff' },
  planoSelo: { backgroundColor: 'rgba(127,212,255,0.18)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  planoSeloTexto: { fontFamily: fontes.textoForte, fontSize: 10, color: cores.ceu, letterSpacing: 0.5 },
  planoBotao: { backgroundColor: cores.dourado, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  planoBotaoTexto: { fontFamily: fontes.titulo, fontSize: 13.5, color: cores.douradoTexto },
  versao: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza, textAlign: 'center', marginTop: 6 },
  folhaFundo: { flex: 1, backgroundColor: 'rgba(10,20,45,0.45)', justifyContent: 'flex-end' },
  folha: { backgroundColor: cores.branco, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: '88%' },
  folhaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  folhaTitulo: { fontFamily: fontes.titulo, fontSize: 18, color: cores.marinho },
  textoLongo: { fontFamily: fontes.texto, fontSize: 14, color: cores.texto, lineHeight: 22 },
  faq: { paddingVertical: 14 },
  faqBorda: { borderTopWidth: 1, borderTopColor: cores.linha },
  faqPergunta: { flex: 1, fontFamily: fontes.textoForte, fontSize: 14, color: cores.texto },
  faqResposta: { fontFamily: fontes.texto, fontSize: 13.5, color: cores.cinza, lineHeight: 21, marginTop: 8 },
  proPreco: { fontFamily: fontes.tituloForte, fontSize: 24, color: cores.marinho, marginBottom: 12 },
  proLinha: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  proTexto: { flex: 1, fontFamily: fontes.texto, fontSize: 14, color: cores.texto },
  botaoGrande: { backgroundColor: cores.dourado, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 10 },
  botaoGrandeTexto: { fontFamily: fontes.titulo, fontSize: 14, color: cores.douradoTexto },
  notaPequena: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza, textAlign: 'center', marginTop: 10 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.texto, marginBottom: 6 },
  campo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fontes.texto, fontSize: 14, color: cores.texto, marginBottom: 14, backgroundColor: '#F7F9FD' },
  msg: { fontFamily: fontes.textoMedio, fontSize: 12.5, borderRadius: 8, padding: 10, marginBottom: 6 },
  msgErro: { backgroundColor: cores.vermelhoSuave, color: cores.vermelho },
  msgOk: { backgroundColor: cores.verdeSuave, color: cores.verde },
});
