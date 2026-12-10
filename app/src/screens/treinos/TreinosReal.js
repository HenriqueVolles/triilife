// TREINOS (conta real): começa vazio. Você cadastra seus treinos e eles ficam
// salvos na sua conta (tabela training_log do Supabase).
import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform, RefreshControl } from 'react-native';
import { Cartao, TituloSecao, Nota, AbasInternas, Status, Botao, Pilula, Vazio } from '../../components/Ui';
import { cores, fontes, modalidades } from '../../tema';
import { useReal, diaIso, diaCurto, tempoTexto } from '../../real';
import Alimentacao from './Alimentacao';

const nomesDias = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
const nomesMeses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// As 7 datas (segunda a domingo) da semana "deslocamento" semanas a partir de hoje.
function datasDaSemana(deslocamento) {
  const hoje = new Date();
  const segunda = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - ((hoje.getDay() + 6) % 7) + deslocamento * 7);
  return nomesDias.map((_, i) => new Date(segunda.getFullYear(), segunda.getMonth(), segunda.getDate() + i));
}

export default function TreinosReal() {
  const [aba, setAba] = useState('semana');
  const [semana, setSemana] = useState(0); // 0 = esta semana, -1 = passada, 1 = próxima
  const { treinos, recarregar } = useReal();
  const [atualizando, setAtualizando] = useState(false);
  const datas = datasDaSemana(semana);
  const isoDatas = datas.map(diaIso);
  const daSemana = treinos.filter((t) => isoDatas.includes(t.date));

  // A Alimentação usa os treinos da semana no formato { dia, modalidade, titulo, duracao }.
  const paraAlimentacao = datasDaSemana(0).map(diaIso).map((iso, dia) => {
    const t = treinos.find((x) => x.date === iso);
    return t ? { id: t.id, dia, modalidade: t.modality, titulo: t.title || modalidades[t.modality]?.nome, duracao: `${t.duration_min || 45}min`, feito: t.done } : null;
  }).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <AbasInternas ativa={aba} onTrocar={setAba}
        abas={[{ id: 'semana', texto: '📅 Semana' }, { id: 'alimentacao', texto: '🍽️ Alimentação' }, { id: 'estatisticas', texto: '📊 Números' }]} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={async () => { setAtualizando(true); await recarregar(); setAtualizando(false); }} />}>
        {aba === 'semana' && <Semana datas={datas} treinos={daSemana} semana={semana} setSemana={setSemana} />}
        {aba === 'alimentacao' && <Alimentacao treinos={paraAlimentacao} />}
        {aba === 'estatisticas' && <Estatisticas irParaSemana={() => setAba('semana')} />}
      </ScrollView>
    </View>
  );
}

// ---------- SEMANA ----------
function Semana({ datas, treinos, semana, setSemana }) {
  const { alternarFeito, apagarTreino, carregado } = useReal();
  const hojeIso = diaIso(new Date());
  const [diaEscolhido, setDiaEscolhido] = useState(null);
  const [novo, setNovo] = useState(null); // data do treino que está sendo criado
  const [editando, setEditando] = useState(null); // treino que está sendo editado
  const [aberto, setAberto] = useState(null);

  const feitos = treinos.filter((t) => t.done);
  const minutos = feitos.reduce((s, t) => s + (t.duration_min || 0), 0);
  const lista = treinos
    .filter((t) => !diaEscolhido || t.date === diaEscolhido)
    .sort((a, b) => a.date.localeCompare(b.date));

  const titulo = semana === 0 ? 'Esta semana' : semana === -1 ? 'Semana passada' : semana === 1 ? 'Próxima semana'
    : `${datas[0].getDate()} ${nomesMeses[datas[0].getMonth()]} – ${datas[6].getDate()} ${nomesMeses[datas[6].getMonth()]}`;

  function confirmarApagar(t) {
    const apagar = () => apagarTreino(t.id);
    if (Platform.OS === 'web') { if (window.confirm(`Apagar o treino "${t.title || modalidades[t.modality]?.nome}"?`)) apagar(); return; }
    Alert.alert('Apagar treino?', t.title || modalidades[t.modality]?.nome, [
      { text: 'Cancelar', style: 'cancel' }, { text: 'Apagar', style: 'destructive', onPress: apagar },
    ]);
  }

  return (
    <>
      <View style={estilos.resumo}>
        <Resumo numero={feitos.length} rotulo="treinos feitos" />
        <Resumo numero={treinos.length - feitos.length} rotulo="a fazer" />
        <Resumo numero={tempoTexto(minutos) === '—' ? '0h' : tempoTexto(minutos)} rotulo="tempo feito" />
      </View>

      {/* Navegar entre semanas */}
      <View style={estilos.navSemana}>
        <TouchableOpacity onPress={() => { setSemana(semana - 1); setDiaEscolhido(null); }} style={estilos.seta}><Text style={estilos.setaTexto}>‹</Text></TouchableOpacity>
        <TouchableOpacity disabled={semana === 0} onPress={() => { setSemana(0); setDiaEscolhido(null); }}>
          <Text style={estilos.navTitulo}>{titulo}</Text>
          {semana !== 0 && <Text style={estilos.voltarHoje}>voltar para hoje</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setSemana(semana + 1); setDiaEscolhido(null); }} style={estilos.seta}><Text style={estilos.setaTexto}>›</Text></TouchableOpacity>
      </View>

      {/* Calendário: toque num dia para filtrar */}
      <View style={estilos.calendario}>
        {datas.map((d, i) => {
          const iso = diaIso(d);
          const doDia = treinos.filter((t) => t.date === iso);
          const ativo = diaEscolhido === iso;
          return (
            <TouchableOpacity key={iso} style={[estilos.dia, iso === hojeIso && estilos.diaHoje, ativo && estilos.diaAtivo]}
              onPress={() => setDiaEscolhido(ativo ? null : iso)}>
              <Text style={[estilos.diaNome, (ativo || iso === hojeIso) && { color: ativo ? '#fff' : cores.marinho }]}>{nomesDias[i]}</Text>
              <Text style={[estilos.diaNumero, ativo && { color: '#fff' }]}>{d.getDate()}</Text>
              <Text style={{ fontSize: 13 }}>{doDia[0] ? modalidades[doDia[0].modality]?.emoji : '·'}</Text>
              {doDia.length > 1 && <Text style={[estilos.maisTreinos, ativo && { color: '#fff' }]}>+{doDia.length - 1}</Text>}
              {doDia.some((t) => t.done) && <View style={estilos.pontoFeito} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {editando ? (
        <NovoTreino existente={editando} data={editando.date} aoTerminar={() => setEditando(null)} />
      ) : novo ? (
        <NovoTreino data={novo} aoTerminar={() => setNovo(null)} />
      ) : (
        <Botao texto={`＋ Adicionar treino${diaEscolhido ? ` em ${diaCurto(diaEscolhido)}` : ''}`} variante="dourado"
          onPress={() => setNovo(diaEscolhido || (semana === 0 ? hojeIso : diaIso(datas[0])))} style={{ marginBottom: 14, paddingVertical: 11 }} />
      )}

      <Cartao>
        <TituloSecao>📅 {diaEscolhido ? `Treinos de ${diaCurto(diaEscolhido)}` : titulo}</TituloSecao>
        {carregado && lista.length === 0 && (
          <Vazio emoji="🗓️" titulo={diaEscolhido ? 'Nenhum treino nesse dia' : 'Nenhum treino nesta semana'}
            texto="Cadastre o que você fez ou planeja fazer. Seus treinos alimentam os números, as conquistas e a Alimentação." />
        )}
        {lista.map((t, i) => {
          const info = modalidades[t.modality];
          const dia = nomesDias[datas.findIndex((d) => diaIso(d) === t.date)];
          return (
            <View key={t.id} style={[estilos.treino, i > 0 && estilos.bordaTopo]}>
              <View style={estilos.treinoLinha}>
                <View style={{ width: 40, alignItems: 'center' }}>
                  <Text style={[estilos.diaLista, t.date === hojeIso && { color: cores.azul }]}>{dia}</Text>
                  <Text style={estilos.dataLista}>{diaCurto(t.date)}</Text>
                </View>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => setAberto(aberto === t.id ? null : t.id)}>
                  <Text style={estilos.treinoTitulo}>{info?.emoji} {t.title || info?.nome}</Text>
                  <Text style={estilos.treinoSub}>{t.partner ? `Com ${t.partner}` : 'Treino solo'} · {tempoTexto(t.duration_min)}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => alternarFeito(t.id)}>
                  <Status tipo={t.done ? 'ok' : 'neutro'} texto={t.done ? 'Feito' : 'A fazer'} />
                </TouchableOpacity>
              </View>
              {aberto === t.id && (
                <View style={estilos.detalhes}>
                  {!!t.notes && <Text style={estilos.detalheTexto}>{t.notes}</Text>}
                  {!t.notes && <Text style={[estilos.detalheTexto, { color: cores.cinza }]}>Sem observações.</Text>}
                  <View style={{ flexDirection: 'row', gap: 18 }}>
                    <TouchableOpacity onPress={() => { setNovo(null); setEditando(t); setAberto(null); }}>
                      <Text style={estilos.editar}>✏️ Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => confirmarApagar(t)}>
                      <Text style={estilos.apagar}>🗑️ Apagar treino</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          );
        })}
        {lista.length > 0 && <Nota>Toque em “Feito / A fazer” para mudar o status. Toque no treino para ver detalhes.</Nota>}
      </Cartao>
    </>
  );
}

// Formulário para cadastrar um treino.
// Se receber "existente", o mesmo formulário serve para editar um treino.
function NovoTreino({ data, aoTerminar, existente }) {
  const { adicionarTreino, editarTreino, parceiros } = useReal();
  const [modalidade, setModalidade] = useState(existente?.modality || 'corrida');
  const [titulo, setTitulo] = useState(existente?.title || '');
  const [duracao, setDuracao] = useState(String(existente?.duration_min || 45));
  const [comQuem, setComQuem] = useState(existente?.partner || '');
  const [notas, setNotas] = useState(existente?.notes || '');
  const [feito, setFeito] = useState(existente ? existente.done : data <= diaIso(new Date()));
  const [dia, setDia] = useState(data);
  const [aguarde, setAguarde] = useState(false);
  const [erro, setErro] = useState('');

  // Opções de data: 3 dias antes até 10 dias depois do dia escolhido.
  const base = new Date(data + 'T12:00:00');
  const opcoes = Array.from({ length: 14 }, (_, i) => diaIso(new Date(base.getFullYear(), base.getMonth(), base.getDate() - 3 + i)));

  async function salvar() {
    const min = parseInt(duracao, 10);
    if (!min || min < 5 || min > 900) { setErro('Coloque a duração em minutos (ex.: 45).'); return; }
    setAguarde(true); setErro('');
    try {
      const campos = { data: dia, modalidade, titulo: titulo.trim(), duracao: min, comQuem: comQuem.trim(), notas: notas.trim(), feito };
      if (existente) await editarTreino(existente.id, campos);
      else await adicionarTreino(campos);
      aoTerminar();
    } catch {
      setErro('Não consegui salvar. Confira a internet e tente de novo.');
      setAguarde(false);
    }
  }

  return (
    <Cartao style={{ borderColor: cores.dourado }}>
      <TituloSecao>{existente ? '✏️ Editar treino' : '＋ Novo treino'}</TituloSecao>
      <Text style={estilos.rotulo}>Dia</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {opcoes.map((iso) => {
            const d = new Date(iso + 'T12:00:00');
            return <Pilula key={iso} texto={`${nomesDias[(d.getDay() + 6) % 7]} ${diaCurto(iso)}`} ativo={dia === iso} onPress={() => setDia(iso)} />;
          })}
        </View>
      </ScrollView>

      <Text style={estilos.rotulo}>Modalidade</Text>
      <View style={estilos.filtros}>
        {Object.entries(modalidades).map(([k, m]) => (
          <Pilula key={k} texto={`${m.emoji} ${m.nome}`} ativo={modalidade === k} onPress={() => setModalidade(k)} />
        ))}
      </View>

      <Text style={estilos.rotulo}>Nome do treino (opcional)</Text>
      <TextInput style={estilos.campo} value={titulo} onChangeText={setTitulo} placeholder={`Ex.: ${modalidade === 'natacao' ? 'Natação técnica' : modalidade === 'pedal' ? 'Pedal longo' : 'Corrida leve'}`} placeholderTextColor={cores.cinza} />

      <Text style={estilos.rotulo}>Duração (minutos)</Text>
      <TextInput style={estilos.campo} value={duracao} onChangeText={(t) => setDuracao(t.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={3} />

      <Text style={estilos.rotulo}>Com quem? (opcional)</Text>
      {parceiros.length > 0 && (
        <View style={[estilos.filtros, { marginBottom: 6 }]}>
          {parceiros.map((p) => <Pilula key={p.id} texto={p.nome.split(' ')[0]} ativo={comQuem === p.nome} onPress={() => setComQuem(comQuem === p.nome ? '' : p.nome)} />)}
        </View>
      )}
      <TextInput style={estilos.campo} value={comQuem} onChangeText={setComQuem} placeholder="Deixe vazio se for solo" placeholderTextColor={cores.cinza} />

      <Text style={estilos.rotulo}>Observações (opcional)</Text>
      <TextInput style={[estilos.campo, { minHeight: 60 }]} value={notas} onChangeText={setNotas} multiline placeholder="Ex.: 6x100m, ritmo 2:05/100m" placeholderTextColor={cores.cinza} />

      <View style={[estilos.filtros, { marginTop: 4 }]}>
        <Pilula texto="✓ Já fiz" ativo={feito} onPress={() => setFeito(true)} />
        <Pilula texto="🗓️ Vou fazer" ativo={!feito} onPress={() => setFeito(false)} />
      </View>
      {!!erro && <Text style={estilos.erro}>{erro}</Text>}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <Botao texto="Cancelar" onPress={aoTerminar} style={{ flex: 1 }} />
        <Botao texto={aguarde ? 'Salvando…' : 'Salvar treino'} variante="dourado" desativado={aguarde} onPress={salvar} style={{ flex: 2 }} />
      </View>
    </Cartao>
  );
}

function Resumo({ numero, rotulo }) {
  return (
    <View style={estilos.resumoItem}>
      <Text style={estilos.resumoNumero}>{numero}</Text>
      <Text style={estilos.resumoRotulo}>{rotulo}</Text>
    </View>
  );
}

// ---------- NÚMEROS ----------
function Estatisticas({ irParaSemana }) {
  const { treinos } = useReal();
  if (treinos.length === 0) {
    return (
      <Cartao>
        <Vazio emoji="📊" titulo="Seus números aparecem aqui"
          texto="Assim que você cadastrar treinos, mostramos quanto treinou por modalidade, no mês e no histórico."
          botao="Cadastrar primeiro treino" onPress={irParaSemana} />
      </Cartao>
    );
  }
  const isoSemana = datasDaSemana(0).map(diaIso);
  const daSemana = treinos.filter((t) => isoSemana.includes(t.date));
  const feitosSemana = daSemana.filter((t) => t.done).length;
  const pct = daSemana.length ? Math.round((feitosSemana / daSemana.length) * 100) : 0;
  const mes = diaIso(new Date()).slice(0, 7);
  const doMes = treinos.filter((t) => t.done && t.date.startsWith(mes));
  const porModalidade = Object.keys(modalidades).map((m) => {
    const ts = doMes.filter((t) => t.modality === m);
    return { modalidade: m, treinos: ts.length, minutos: ts.reduce((s, t) => s + (t.duration_min || 0), 0) };
  });
  const maior = Math.max(1, ...porModalidade.map((e) => e.minutos));
  const hoje = diaIso(new Date());
  const historico = treinos.filter((t) => t.date <= hoje).slice(0, 10);

  return (
    <>
      <Cartao>
        <TituloSecao>✅ Esta semana</TituloSecao>
        <Text style={estilos.treinoSub}>Treinos concluídos</Text>
        <Text style={estilos.grande}>{feitosSemana} de {daSemana.length} ({pct}%)</Text>
        <View style={estilos.trilho}><View style={[estilos.cheio, { width: `${pct}%` }]} /></View>
      </Cartao>
      <Cartao>
        <TituloSecao>📊 Este mês por modalidade</TituloSecao>
        {porModalidade.map((e) => (
          <View key={e.modalidade} style={{ marginBottom: 12 }}>
            <View style={estilos.estatLinha}>
              <Text style={estilos.treinoTitulo}>{modalidades[e.modalidade].emoji} {modalidades[e.modalidade].nome}</Text>
              <Text style={estilos.treinoSub}>{e.treinos} treinos · {e.minutos ? tempoTexto(e.minutos) : '0h'}</Text>
            </View>
            <View style={estilos.trilho}><View style={[estilos.cheio, { width: `${(e.minutos / maior) * 100}%` }]} /></View>
          </View>
        ))}
        <Nota>Conta só os treinos marcados como feitos.</Nota>
      </Cartao>
      <Cartao>
        <TituloSecao>🗓️ Histórico recente</TituloSecao>
        {historico.length === 0 && <Text style={[estilos.treinoSub, { textAlign: 'center', paddingVertical: 10 }]}>Nenhum treino passado ainda.</Text>}
        {historico.map((h, i) => (
          <View key={h.id} style={[estilos.treinoLinha, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
            <Text style={estilos.diaLista}>{diaCurto(h.date)}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.treinoTitulo}>{modalidades[h.modality]?.emoji} {h.title || modalidades[h.modality]?.nome}</Text>
              <Text style={estilos.treinoSub}>{tempoTexto(h.duration_min)}</Text>
            </View>
            <Status tipo={h.done ? 'ok' : 'erro'} texto={h.done ? 'Feito' : 'Não feito'} />
          </View>
        ))}
      </Cartao>
    </>
  );
}

const estilos = StyleSheet.create({
  voltarHoje: { fontFamily: fontes.textoMedio, fontSize: 11, color: cores.azul, textAlign: 'center' },
  maisTreinos: { fontFamily: fontes.textoForte, fontSize: 9.5, color: cores.cinza },
  resumo: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  resumoItem: { flex: 1, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 12, padding: 12, alignItems: 'center' },
  resumoNumero: { fontFamily: fontes.tituloForte, fontSize: 19, color: cores.marinho },
  resumoRotulo: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza, textTransform: 'uppercase', marginTop: 2, textAlign: 'center' },
  navSemana: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  seta: { width: 36, height: 36, borderRadius: 18, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, alignItems: 'center', justifyContent: 'center' },
  setaTexto: { fontSize: 22, color: cores.marinho, marginTop: -3 },
  navTitulo: { fontFamily: fontes.titulo, fontSize: 14, color: cores.marinho },
  calendario: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 14, padding: 8, marginBottom: 14 },
  dia: { width: 42, alignItems: 'center', paddingVertical: 8, borderRadius: 10, gap: 2 },
  diaHoje: { backgroundColor: cores.azulSuave },
  diaAtivo: { backgroundColor: cores.marinho },
  diaNome: { fontFamily: fontes.textoForte, fontSize: 10, color: cores.cinza },
  diaNumero: { fontFamily: fontes.tituloForte, fontSize: 16, color: cores.texto },
  pontoFeito: { width: 6, height: 6, borderRadius: 3, backgroundColor: cores.dourado },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  treino: { paddingVertical: 10 },
  treinoLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  diaLista: { width: 40, textAlign: 'center', fontFamily: fontes.textoForte, fontSize: 10.5, color: cores.cinza },
  dataLista: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza },
  treinoTitulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  treinoSub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
  detalhes: { backgroundColor: cores.fundo, borderRadius: 10, padding: 10, marginLeft: 52, marginTop: 8, gap: 6 },
  detalheTexto: { fontFamily: fontes.texto, fontSize: 12, color: cores.texto, lineHeight: 18 },
  editar: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.azul, marginTop: 2 },
  apagar: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.vermelho, marginTop: 2 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.marinho, marginBottom: 6 },
  campo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F7F9FD', fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginBottom: 12 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.vermelho, marginTop: 4 },
  grande: { fontFamily: fontes.tituloForte, fontSize: 22, color: cores.marinho, marginVertical: 6 },
  trilho: { height: 8, backgroundColor: '#EEF2FB', borderRadius: 99, overflow: 'hidden', marginTop: 4 },
  cheio: { height: '100%', backgroundColor: cores.azul, borderRadius: 99 },
  estatLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
