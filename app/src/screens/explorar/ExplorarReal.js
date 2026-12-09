// EXPLORAR (conta real): sem pessoas, clubes ou check-ins inventados.
import { useState, useEffect } from 'react';
import { ScrollView, View, Text, Switch, StyleSheet } from 'react-native';
import Avatar from '../../components/Avatar';
import { Cartao, TituloSecao, Nota, Botao, Status, Vazio, BarraNivel } from '../../components/Ui';
import { useEu } from '../../conta';
import { useReal, diaIso, diaCurto } from '../../real';
import { supabase } from '../../supabase';
import { dicasRecuperacao } from '../../dados';
import { Escala, sugestao } from './Recuperacao';
import { cores, fontes } from '../../tema';

const cidadeBase = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[,/-]/)[0].trim();

// ---------- PERTO DE VOCÊ (atletas reais da sua cidade) ----------
export function PertoReal() {
  const eu = useEu();
  const { meuId, statusCom, convidar } = useReal();
  const [atletas, setAtletas] = useState(null);

  useEffect(() => {
    const cidade = cidadeBase(eu.cidade);
    if (!cidade) { setAtletas([]); return; }
    supabase.from('athletes').select('id,name,city,swim,bike,run').neq('id', meuId).ilike('city', `%${cidade.replace(/[%,()]/g, '')}%`).limit(50)
      .then(({ data }) => setAtletas(data || []));
  }, [eu.cidade, meuId]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={{ marginBottom: 14 }}>
        <Text style={estilos.titulo}>📍 Atletas perto de você</Text>
        <Text style={estilos.sub}>{eu.cidade ? `Quem treina em ${eu.cidade}.` : 'Coloque sua cidade no perfil para ver quem treina perto.'}</Text>
      </View>
      <Cartao>
        {atletas === null && <Text style={[estilos.sub, { textAlign: 'center', paddingVertical: 16 }]}>Procurando…</Text>}
        {atletas?.length === 0 && (
          <Vazio emoji="🗺️" titulo={eu.cidade ? 'Ninguém da sua cidade ainda' : 'Sem cidade no perfil'}
            texto={eu.cidade ? 'Quando mais atletas da sua região entrarem no Tri Life, eles aparecem aqui.' : 'Edite seu perfil e informe a cidade.'} />
        )}
        {atletas?.map((a, i) => {
          const status = statusCom(a.id);
          const forte = [['natacao', a.swim], ['pedal', a.bike], ['corrida', a.run]].sort((x, y) => y[1] - x[1])[0][0];
          return (
            <View key={a.id} style={[{ paddingVertical: 12 }, i > 0 && estilos.bordaTopo]}>
              <View style={estilos.linha}>
                <Avatar nome={a.name} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.nome}>{a.name}</Text>
                  <Text style={estilos.sub}>{a.city}</Text>
                </View>
                <Botao texto={status === 'accepted' ? 'Parceiro' : status ? 'Enviado' : 'Treinar junto'} variante={status ? 'feito' : 'dourado'}
                  desativado={!!status} onPress={() => convidar(a, forte).catch(() => {})} />
              </View>
              <View style={{ marginTop: 10 }}>
                <BarraNivel modalidade="natacao" nivel={a.swim} />
                <BarraNivel modalidade="pedal" nivel={a.bike} />
                <BarraNivel modalidade="corrida" nivel={a.run} />
              </View>
            </View>
          );
        })}
      </Cartao>
      <Nota>O mapa com localização em tempo real vem numa próxima versão.</Nota>
    </ScrollView>
  );
}

// ---------- CLUBES ----------
export function ClubesReal() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Cartao>
        <Vazio emoji="🏟️" titulo="Nenhum clube parceiro ainda"
          texto="Estamos fechando as primeiras parcerias com clubes e assessorias. Quando entrarem, você vai poder se candidatar por aqui." />
      </Cartao>
    </ScrollView>
  );
}

// ---------- RECUPERAÇÃO (salva na tabela recovery_logs) ----------
export function RecuperacaoReal() {
  const { meuId } = useReal();
  const [energia, setEnergia] = useState(3);
  const [dor, setDor] = useState(2);
  const [descanso, setDescanso] = useState(false);
  const [checkins, setCheckins] = useState(null);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    supabase.from('recovery_logs').select('*').eq('athlete_id', meuId).order('date', { ascending: false }).limit(14)
      .then(({ data }) => setCheckins(data || []));
  }, [meuId]);

  async function salvar() {
    const hoje = diaIso(new Date());
    const linha = { id: `${meuId}-${hoje}`, athlete_id: meuId, date: hoje, energy: energia, soreness: dor, rest_day: descanso };
    const { error } = await supabase.from('recovery_logs').upsert(linha);
    if (error) { setErro('Não consegui salvar. Confira a internet.'); return; }
    setErro('');
    setCheckins((cs) => [linha, ...(cs || []).filter((c) => c.date !== hoje)]);
    setSalvo(true);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Cartao>
        <TituloSecao>📝 Check-in de hoje</TituloSecao>
        <Text style={estilos.aviso}>Isso não substitui orientação de um profissional de saúde ou educação física — é só um diário pessoal.</Text>
        <Escala titulo="⚡ Energia" valor={energia} onMudar={(v) => { setEnergia(v); setSalvo(false); }} rotulos={['Esgotado', 'Muito disposto']} />
        <Escala titulo="💪 Dor muscular" valor={dor} onMudar={(v) => { setDor(v); setSalvo(false); }} rotulos={['Nenhuma', 'Muita']} />
        <View style={estilos.linhaSwitch}>
          <Text style={estilos.rotulo}>😴 Hoje é dia de descanso</Text>
          <Switch value={descanso} onValueChange={(v) => { setDescanso(v); setSalvo(false); }} trackColor={{ true: cores.azul, false: cores.linha }} thumbColor="#fff" />
        </View>
        <Botao texto={salvo ? '✓ Check-in salvo' : 'Salvar check-in'} variante={salvo ? 'feito' : 'dourado'} onPress={salvar} />
        {!!erro && <Text style={estilos.erro}>{erro}</Text>}
        {salvo && <Text style={estilos.sugestao}>{sugestao(energia, dor, descanso)}</Text>}
      </Cartao>

      <Cartao>
        <TituloSecao>🗓️ Últimos check-ins</TituloSecao>
        {checkins?.length === 0 && <Text style={[estilos.sub, { paddingVertical: 8 }]}>Nenhum check-in ainda. Faça o primeiro acima.</Text>}
        {checkins?.map((c, i) => (
          <View key={c.id} style={[estilos.item, i > 0 && estilos.bordaTopo]}>
            <Text style={estilos.data}>{diaCurto(c.date)}</Text>
            <Text style={estilos.itemTexto}>⚡ {c.energy}/5</Text>
            <Text style={estilos.itemTexto}>💪 {c.soreness}/5</Text>
            <Text style={[estilos.itemTexto, { flex: 1, textAlign: 'right' }]}>{c.rest_day ? '😴 Descanso' : '🏃 Treino'}</Text>
          </View>
        ))}
      </Cartao>

      <Cartao>
        <TituloSecao>💡 Dicas gerais de recuperação</TituloSecao>
        {dicasRecuperacao.map((d) => <Text key={d} style={estilos.dica}>{d}</Text>)}
      </Cartao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontFamily: fontes.titulo, fontSize: 17, color: cores.marinho },
  sub: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, lineHeight: 17 },
  nome: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  aviso: { fontFamily: fontes.texto, fontSize: 11.5, color: '#7A5B00', backgroundColor: '#FFF6E0', borderRadius: 8, padding: 10, marginBottom: 14, lineHeight: 17 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  linhaSwitch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sugestao: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.marinho, backgroundColor: cores.azulSuave, borderRadius: 8, padding: 10, marginTop: 10, lineHeight: 18 },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.vermelho, marginTop: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 },
  data: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.marinho, width: 44 },
  itemTexto: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto },
  dica: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto, lineHeight: 19, marginBottom: 8 },
});
