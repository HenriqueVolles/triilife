import { useState } from 'react';
import { linkDeVolta } from '../../linkDeVolta';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../../supabase';
import { useConta } from '../../conta';
import { cores, fontes } from '../../tema';
import { mascaraCpf, cpfValido, soNumeros, mascaraData, dataParaIso } from '../../validacao';

const generos = [['masculino', 'Masculino'], ['feminino', 'Feminino'], ['outro', 'Outro'], ['nao_informar', 'Prefiro não dizer']];

// TELA DE ENTRAR / CRIAR CONTA (e-mail e senha)
// modoInicial: 'entrar' ou 'cadastrar' (vem da tela de apresentação). aoVoltar: volta para a apresentação.
export default function Entrar({ modoInicial = 'entrar', aoVoltar }) {
  const { entrarNaDemo } = useConta();
  const [modo, setModo] = useState(modoInicial); // 'entrar' ou 'cadastrar'
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [senha2, setSenha2] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [cpf, setCpf] = useState('');
  const [genero, setGenero] = useState(null);
  const [aguarde, setAguarde] = useState(false);
  const [mensagem, setMensagem] = useState(null); // { tipo: 'erro' | 'ok', texto }

  async function continuar() {
    if (!email.includes('@') || senha.length < 6) {
      setMensagem({ tipo: 'erro', texto: 'Digite um e-mail válido e uma senha com pelo menos 6 caracteres.' });
      return;
    }
    // No cadastro, todos os campos são obrigatórios.
    if (modo === 'cadastrar') {
      const erro = !dataParaIso(nascimento) ? 'Digite sua data de nascimento no formato DD/MM/AAAA.'
        : !cpfValido(cpf) ? 'CPF inválido. Confira os números.'
        : !genero ? 'Escolha o seu gênero.'
        : senha !== senha2 ? 'As duas senhas não são iguais.'
        : null;
      if (erro) { setMensagem({ tipo: 'erro', texto: erro }); return; }
    }
    setAguarde(true);
    setMensagem(null);
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
        if (error && error.message.includes('Email not confirmed')) {
          // Criou a conta mas não confirmou: manda um código novo e pede para digitar.
          await supabase.auth.resend({ type: 'signup', email: email.trim() });
          setModo('codigo');
          setMensagem({ tipo: 'ok', texto: 'Sua conta ainda não foi confirmada. Enviamos um código para o seu e-mail.' });
          return;
        }
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: senha,
          // Depois de clicar no link do e-mail, o celular volta direto para o app já logado.
          options: {
            emailRedirectTo: linkDeVolta('confirmado'),
            // Vão para uma tabela protegida: só a própria pessoa vê.
            data: { nascimento: dataParaIso(nascimento), cpf: soNumeros(cpf), genero },
          },
        });
        if (error) throw error;
        // Quando o e-mail já tem conta, o Supabase não avisa com erro: devolve uma conta "vazia".
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setMensagem({ tipo: 'erro', texto: 'Esse e-mail já tem conta no Tri Life (talvez criada pelo site). Toque em "Já tem conta? Entrar" e use sua senha, ou "Esqueci minha senha".' });
          return;
        }
        if (!data.session) {
          // O Supabase pediu confirmação por e-mail.
          // O Supabase mandou um código para o e-mail: agora a pessoa digita o código.
          setModo('codigo');
          setMensagem({ tipo: 'ok', texto: `Enviamos um código para ${email.trim()}. Digite ele abaixo para criar sua conta.` });
        }
      }
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: traduzirErro(e.message) });
    } finally {
      setAguarde(false);
    }
  }

  async function esqueciSenha() {
    if (!email.includes('@')) {
      setMensagem({ tipo: 'erro', texto: 'Digite seu e-mail acima e toque de novo em "Esqueci minha senha".' });
      return;
    }
    setAguarde(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: linkDeVolta('nova-senha') });
    setAguarde(false);
    setMensagem(error
      ? { tipo: 'erro', texto: traduzirErro(error.message) }
      : { tipo: 'ok', texto: 'Enviamos um link para o seu e-mail. Abra neste celular e escolha uma senha nova.' });
  }

  async function reenviarConfirmacao() {
    setAguarde(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: linkDeVolta('confirmado') } });
    setAguarde(false);
    setMensagem(error
      ? { tipo: 'erro', texto: traduzirErro(error.message) }
      : { tipo: 'ok', texto: 'Enviamos o e-mail de confirmação de novo. Veja também a caixa de spam.' });
  }

  const naoConfirmado = mensagem?.texto?.startsWith('Confirme seu e-mail');

  // Confere o código que chegou no e-mail. Se estiver certo, a conta é criada e a pessoa já entra.
  async function confirmarCodigo() {
    const token = soNumeros(codigo);
    if (token.length < 6) { setMensagem({ tipo: 'erro', texto: 'Digite o código completo que chegou no seu e-mail.' }); return; }
    setAguarde(true);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'signup' });
    setAguarde(false);
    if (error) {
      setMensagem({ tipo: 'erro', texto: error.message.includes('expired') || error.message.includes('invalid')
        ? 'Código errado ou vencido. Confira o e-mail ou toque em "Reenviar código".' : traduzirErro(error.message) });
    }
    // Deu certo: o app troca sozinho para a tela de montar o perfil.
  }

  // Se o e-mail trouxe um link (em vez de código) e a pessoa já tocou nele, é só entrar.
  async function jaConfirmei() {
    setAguarde(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setAguarde(false);
    if (error) setMensagem({ tipo: 'erro', texto: error.message.includes('Email not confirmed')
      ? 'Ainda não confirmado. Abra o e-mail e toque no link (ou digite o código).' : traduzirErro(error.message) });
  }

  async function reenviarCodigo() {
    setAguarde(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    setAguarde(false);
    setMensagem(error ? { tipo: 'erro', texto: traduzirErro(error.message) } : { tipo: 'ok', texto: 'Mandamos um código novo. Veja também a caixa de spam.' });
  }

  if (modo === 'codigo') {
    return (
      <LinearGradient colors={[cores.marinho, cores.marinho2]} style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={estilos.centro} keyboardShouldPersistTaps="handled">
            <Text style={estilos.logo}>🏅 Tri Life</Text>
            <Text style={estilos.slogan}>Falta só confirmar seu e-mail.</Text>
            <View style={estilos.cartao}>
              <Text style={estilos.titulo}>Digite o código</Text>
              <Text style={estilos.aviso2}>Enviamos um e-mail de confirmação para{'\n'}<Text style={{ fontFamily: fontes.textoForte, color: cores.texto }}>{email.trim()}</Text></Text>
              <TextInput style={estilos.campoCodigo} value={codigo} onChangeText={(t) => setCodigo(soNumeros(t).slice(0, 8))}
                placeholder="000000" placeholderTextColor="#C3CBDA" keyboardType="number-pad" autoComplete="one-time-code"
                textContentType="oneTimeCode" maxLength={8} autoFocus />
              {mensagem && (
                <Text style={[estilos.mensagem, mensagem.tipo === 'erro' ? estilos.erro : estilos.ok]}>{mensagem.texto}</Text>
              )}
              <TouchableOpacity style={estilos.botao} onPress={confirmarCodigo} disabled={aguarde}>
                {aguarde ? <ActivityIndicator color={cores.douradoTexto} /> : <Text style={estilos.botaoTexto}>Confirmar e criar conta</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={jaConfirmei} disabled={aguarde} style={estilos.botaoSecundario}>
                <Text style={estilos.botaoSecundarioTexto}>O e-mail veio com um link? Já toquei nele</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={reenviarCodigo} disabled={aguarde}>
                <Text style={estilos.link2}>Não chegou? Reenviar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setModo('cadastrar'); setMensagem(null); setCodigo(''); }}>
                <Text style={estilos.trocar}>Voltar e corrigir o e-mail</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[cores.marinho, cores.marinho2]} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={estilos.centro} keyboardShouldPersistTaps="handled">
          {aoVoltar && (
            <TouchableOpacity onPress={aoVoltar} style={estilos.voltar} accessibilityRole="button" hitSlop={10}>
              <Text style={estilos.voltarTexto}>‹ Conhecer o Tri Life</Text>
            </TouchableOpacity>
          )}
          <Text style={estilos.logo}>🏅 Tri Life</Text>
          <Text style={estilos.slogan}>Nade, pedale, corra. Evolua em comunidade.</Text>

          <View style={estilos.cartao}>
            <Text style={estilos.titulo}>{modo === 'entrar' ? 'Entrar na sua conta' : 'Criar sua conta'}</Text>
            <Text style={estilos.rotulo}>E-mail</Text>
            <TextInput style={estilos.campo} value={email} onChangeText={setEmail} placeholder="voce@email.com"
              placeholderTextColor={cores.cinza} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
            {modo === 'cadastrar' && (
              <>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.rotulo}>Nascimento</Text>
                    <TextInput style={estilos.campo} value={nascimento} onChangeText={(t) => setNascimento(mascaraData(t))}
                      placeholder="DD/MM/AAAA" placeholderTextColor={cores.cinza} keyboardType="number-pad" maxLength={10} />
                  </View>
                  <View style={{ flex: 1.2 }}>
                    <Text style={estilos.rotulo}>CPF</Text>
                    <TextInput style={estilos.campo} value={cpf} onChangeText={(t) => setCpf(mascaraCpf(t))}
                      placeholder="000.000.000-00" placeholderTextColor={cores.cinza} keyboardType="number-pad" maxLength={14} />
                  </View>
                </View>
                <Text style={estilos.rotulo}>Gênero</Text>
                <View style={estilos.generos}>
                  {generos.map(([id, nome]) => (
                    <TouchableOpacity key={id} onPress={() => setGenero(id)} style={[estilos.genero, genero === id && estilos.generoAtivo]}>
                      <Text style={[estilos.generoTexto, genero === id && { color: '#fff' }]}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            <Text style={estilos.rotulo}>Senha</Text>
            <TextInput style={estilos.campo} value={senha} onChangeText={setSenha} placeholder="mínimo 6 caracteres"
              placeholderTextColor={cores.cinza} secureTextEntry autoComplete={modo === 'entrar' ? 'password' : 'new-password'} />
            {modo === 'cadastrar' && (
              <>
                <Text style={estilos.rotulo}>Confirme a senha</Text>
                <TextInput style={estilos.campo} value={senha2} onChangeText={setSenha2} placeholder="digite a senha de novo"
                  placeholderTextColor={cores.cinza} secureTextEntry autoComplete="new-password" />
                <Text style={estilos.aviso}>🔒 Seu CPF e nascimento ficam protegidos: outros atletas não veem.</Text>
              </>
            )}

            {mensagem && (
              <Text style={[estilos.mensagem, mensagem.tipo === 'erro' ? estilos.erro : estilos.ok]}>{mensagem.texto}</Text>
            )}

            <TouchableOpacity style={estilos.botao} onPress={continuar} disabled={aguarde}>
              {aguarde ? <ActivityIndicator color={cores.douradoTexto} />
                : <Text style={estilos.botaoTexto}>{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</Text>}
            </TouchableOpacity>

            {modo === 'entrar' && (
              <TouchableOpacity onPress={naoConfirmado ? reenviarConfirmacao : esqueciSenha} disabled={aguarde}>
                <Text style={estilos.link2}>{naoConfirmado ? 'Reenviar e-mail de confirmação' : 'Esqueci minha senha'}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity onPress={() => { setModo(modo === 'entrar' ? 'cadastrar' : 'entrar'); setMensagem(null); }}>
              <Text style={estilos.trocar}>
                {modo === 'entrar' ? 'Ainda não tem conta? Criar conta' : 'Já tem conta? Entrar'}
              </Text>
            </TouchableOpacity>

            {/* Demonstração: abre o app com o perfil de exemplo, sem criar conta. */}
            <View style={estilos.divisor} />
            <TouchableOpacity style={estilos.botaoDemo} onPress={entrarNaDemo} accessibilityRole="button">
              <Text style={estilos.botaoDemoTexto}>Começar agora (sem conta)</Text>
            </TouchableOpacity>
            <Text style={estilos.avisoDemo}>Veja o app com um perfil de exemplo e dados fictícios.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// Mensagens de erro do Supabase em português.
function traduzirErro(m = '') {
  if (m.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (m.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar (veja sua caixa de entrada).';
  if (m.includes('already registered')) return 'Esse e-mail já tem conta. Toque em "Entrar".';
  if (m.toLowerCase().includes('network')) return 'Sem conexão com a internet. Verifique e tente de novo.';
  if (m.includes('Password should')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (m.includes('Database error saving new user')) return 'Esse CPF já está cadastrado em outra conta.';
  if (m.includes('rate limit')) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
  return 'Não deu certo: ' + m;
}

const estilos = StyleSheet.create({
  voltar: { alignSelf: 'flex-start', marginBottom: 18, marginTop: 8 },
  voltarTexto: { fontFamily: fontes.textoMedio, fontSize: 14, color: cores.ceu },
  divisor: { height: 1, backgroundColor: cores.linha, marginTop: 18, marginBottom: 14 },
  botaoDemo: { borderWidth: 1.5, borderColor: cores.marinho, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  botaoDemoTexto: { fontFamily: fontes.textoForte, fontSize: 15, color: cores.marinho },
  avisoDemo: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, textAlign: 'center', marginTop: 8 },
  centro: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontFamily: fontes.tituloForte, fontSize: 34, color: '#fff', textAlign: 'center' },
  slogan: { fontFamily: fontes.texto, fontSize: 13, color: cores.ceu, textAlign: 'center', marginTop: 4, marginBottom: 28 },
  cartao: { backgroundColor: '#fff', borderRadius: 18, padding: 20 },
  titulo: { fontFamily: fontes.titulo, fontSize: 18, color: cores.marinho, marginBottom: 14 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.texto, marginBottom: 6 },
  campo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fontes.texto, fontSize: 14, color: cores.texto, marginBottom: 14, backgroundColor: '#F7F9FD' },
  mensagem: { fontFamily: fontes.textoMedio, fontSize: 12.5, borderRadius: 8, padding: 10, marginBottom: 12, lineHeight: 18 },
  erro: { backgroundColor: cores.vermelhoSuave, color: cores.vermelho },
  ok: { backgroundColor: cores.verdeSuave, color: cores.verde },
  botao: { backgroundColor: cores.dourado, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  botaoTexto: { fontFamily: fontes.titulo, fontSize: 14, color: cores.douradoTexto },
  link2: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.cinza, textAlign: 'center', marginTop: 14 },
  generos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  genero: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: cores.linha, backgroundColor: '#F7F9FD' },
  generoAtivo: { backgroundColor: cores.marinho, borderColor: cores.marinho },
  generoTexto: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.texto },
  aviso: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza, marginTop: -6, marginBottom: 12 },
  aviso2: { fontFamily: fontes.texto, fontSize: 13, color: cores.cinza, lineHeight: 20, marginBottom: 14 },
  campoCodigo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 12, paddingVertical: 14, fontFamily: fontes.tituloForte, fontSize: 28, letterSpacing: 8, textAlign: 'center', color: cores.marinho, marginBottom: 14, backgroundColor: '#F7F9FD' },
  botaoSecundario: { borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 10 },
  botaoSecundarioTexto: { fontFamily: fontes.textoMedio, fontSize: 13, color: cores.marinho },
  trocar: { fontFamily: fontes.textoMedio, fontSize: 13, color: cores.azul, textAlign: 'center', marginTop: 14 },
});
