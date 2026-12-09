// ALIMENTAÇÃO: calcula as refeições do dia conforme o treino (ou o descanso).
import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cartao, TituloSecao, Nota, Pilula } from '../../components/Ui';
import { metasDoDia, refeicoesDoDia, dicaDuranteTreino } from '../../nutricao';
import { cores, fontes, modalidades } from '../../tema';
import { useConta } from '../../conta';

const nomesDias = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

export default function Alimentacao({ treinos }) {
  // Seus dados do corpo ficam guardados por conta, para não misturar pessoas no mesmo celular.
  const { sessao } = useConta();
  const CHAVE = sessao ? `trilife:alimentacao:${sessao.user.id}` : 'trilife:alimentacao';
  const hoje = (new Date().getDay() + 6) % 7;
  const [dados, setDados] = useState(null); // { peso, altura, idade, sexo, objetivo }
  const [editando, setEditando] = useState(false);
  const [dia, setDia] = useState(hoje);
  const [horario, setHorario] = useState('manha');
  const [aberta, setAberta] = useState(null);

  // Os dados do corpo ficam salvos só no celular.
  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((t) => {
      if (t) {
        const salvo = JSON.parse(t);
        setDados(salvo.dados);
        if (salvo.horario) setHorario(salvo.horario);
      } else { setDados(null); setEditando(true); }
    });
  }, [CHAVE]);
  function salvar(novos, novoHorario = horario) {
    setDados(novos);
    setHorario(novoHorario);
    AsyncStorage.setItem(CHAVE, JSON.stringify({ dados: novos, horario: novoHorario }));
  }

  if (editando || !dados) {
    return <Formulario inicial={dados} aoSalvar={(d) => { salvar(d); setEditando(false); }} aoCancelar={dados ? () => setEditando(false) : null} />;
  }

  const treino = treinos.find((t) => t.dia === dia);
  const metas = metasDoDia(dados, treino);
  const refeicoes = refeicoesDoDia(metas, horario);
  const dicaLonga = dicaDuranteTreino(metas);
  const info = treino?.modalidade ? modalidades[treino.modalidade] : null;

  return (
    <>
      {/* Escolha do dia */}
      <View style={estilos.dias}>
        {nomesDias.map((n, i) => {
          const t = treinos.find((x) => x.dia === i);
          return (
            <TouchableOpacity key={n} onPress={() => setDia(i)} style={[estilos.dia, dia === i && estilos.diaAtivo]}>
              <Text style={[estilos.diaNome, dia === i && { color: '#fff' }]}>{i === hoje ? 'HOJE' : n}</Text>
              <Text style={{ fontSize: 14 }}>{t?.modalidade ? modalidades[t.modalidade].emoji : '😴'}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Resumo do dia */}
      <View style={estilos.resumo}>
        <Text style={estilos.resumoDia}>{metas.dia.emoji} {metas.dia.nome}</Text>
        <Text style={estilos.resumoTreino}>
          {info ? `${info.emoji} ${treino.titulo} · ${treino.duracao} · ~${metas.gastoTreino} kcal no treino` : 'Sem treino: foco em recuperar e manter a energia.'}
        </Text>
        <Text style={estilos.kcal}>{metas.kcal.toLocaleString('pt-BR')} <Text style={estilos.kcalUn}>kcal no dia</Text></Text>
        <View style={estilos.macros}>
          <Macro rotulo="Carboidrato" valor={`${metas.carbo} g`} cor={cores.dourado} />
          <Macro rotulo="Proteína" valor={`${metas.proteina} g`} cor={cores.ceu} />
          <Macro rotulo="Gordura" valor={`${metas.gordura} g`} cor="#9FB3D9" />
          <Macro rotulo="Água" valor={`${String(metas.agua).replace('.', ',')} L`} cor="#7FD4FF" />
        </View>
      </View>

      {/* Horário do treino */}
      {metas.dia.id !== 'descanso' && (
        <View style={{ marginBottom: 14 }}>
          <Text style={estilos.pergunta}>Que horas você treina nesse dia?</Text>
          <View style={estilos.pilulas}>
            {[['manha', '🌅 Manhã'], ['tarde', '☀️ Tarde'], ['noite', '🌙 Noite']].map(([id, texto]) => (
              <Pilula key={id} texto={texto} ativo={horario === id} onPress={() => salvar(dados, id)} />
            ))}
          </View>
        </View>
      )}

      {!!dicaLonga && <View style={estilos.alerta}><Text style={estilos.alertaTexto}>⏱️ {dicaLonga}</Text></View>}

      {/* Refeições */}
      <Cartao>
        <TituloSecao>🍽️ Suas refeições</TituloSecao>
        {refeicoes.map((r, i) => {
          const especial = r.id === 'pre' || r.id === 'pos';
          return (
            <TouchableOpacity key={r.id + i} onPress={() => setAberta(aberta === i ? null : i)}
              style={[estilos.refeicao, i > 0 && estilos.borda]}>
              <View style={estilos.refLinha}>
                <View style={[estilos.refIcone, especial && { backgroundColor: '#FFF6DA' }]}><Text style={{ fontSize: 18 }}>{r.emoji}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.refNome}>{r.nome} <Text style={estilos.refHora}>· {r.hora}</Text></Text>
                  <Text style={estilos.refNumeros}>{r.kcal} kcal · {r.carbo} g carbo · {r.proteina} g proteína</Text>
                </View>
                <Text style={estilos.seta}>{aberta === i ? '▴' : '▾'}</Text>
              </View>
              {aberta === i && (
                <View style={estilos.refDetalhe}>
                  {!!r.dica && <Text style={estilos.refDica}>{r.dica}</Text>}
                  {r.ideias.map((ideia) => <Text key={ideia} style={estilos.refIdeia}>• {ideia}</Text>)}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
        <Nota>Estimativas gerais de nutrição esportiva. Para um plano individual, procure um nutricionista.</Nota>
      </Cartao>

      {/* Seus dados */}
      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <TituloSecao style={{ marginBottom: 0 }}>👤 Seus dados</TituloSecao>
          <TouchableOpacity onPress={() => setEditando(true)}><Text style={estilos.link}>Editar</Text></TouchableOpacity>
        </View>
        <Text style={estilos.dadosTexto}>
          {dados.peso} kg · {dados.altura} cm · {dados.idade} anos · {dados.sexo === 'f' ? 'feminino' : 'masculino'} · objetivo: {{ manter: 'manter o peso', perder: 'perder gordura', ganhar: 'ganhar massa' }[dados.objetivo]}
        </Text>
      </Cartao>
    </>
  );
}

function Macro({ rotulo, valor, cor }) {
  return (
    <View style={estilos.macro}>
      <View style={[estilos.macroPonto, { backgroundColor: cor }]} />
      <Text style={estilos.macroValor}>{valor}</Text>
      <Text style={estilos.macroRotulo}>{rotulo}</Text>
    </View>
  );
}

function Formulario({ inicial, aoSalvar, aoCancelar }) {
  const [peso, setPeso] = useState(inicial ? String(inicial.peso) : '');
  const [altura, setAltura] = useState(inicial ? String(inicial.altura) : '');
  const [idade, setIdade] = useState(inicial ? String(inicial.idade) : '');
  const [sexo, setSexo] = useState(inicial?.sexo || 'm');
  const [objetivo, setObjetivo] = useState(inicial?.objetivo || 'manter');
  const [erro, setErro] = useState('');

  function salvar() {
    const n = (t) => parseFloat(String(t).replace(',', '.'));
    const d = { peso: n(peso), altura: n(altura), idade: n(idade), sexo, objetivo };
    if (!(d.peso > 30 && d.peso < 250) || !(d.altura > 120 && d.altura < 230) || !(d.idade > 12 && d.idade < 100)) {
      setErro('Confira os números: peso em kg, altura em cm e idade em anos.');
      return;
    }
    aoSalvar(d);
  }

  return (
    <Cartao>
      <TituloSecao>🥗 Monte sua alimentação</TituloSecao>
      <Text style={estilos.intro}>Com estes dados calculamos quanto comer em cada dia, conforme o treino. Eles ficam salvos só no seu celular.</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Campo rotulo="Peso (kg)" valor={peso} onChange={setPeso} exemplo="72" />
        <Campo rotulo="Altura (cm)" valor={altura} onChange={setAltura} exemplo="178" />
        <Campo rotulo="Idade" valor={idade} onChange={setIdade} exemplo="30" />
      </View>
      <Text style={estilos.pergunta}>Sexo</Text>
      <View style={estilos.pilulas}>
        <Pilula texto="Masculino" ativo={sexo === 'm'} onPress={() => setSexo('m')} />
        <Pilula texto="Feminino" ativo={sexo === 'f'} onPress={() => setSexo('f')} />
      </View>
      <Text style={estilos.pergunta}>Objetivo</Text>
      <View style={estilos.pilulas}>
        <Pilula texto="Manter o peso" ativo={objetivo === 'manter'} onPress={() => setObjetivo('manter')} />
        <Pilula texto="Perder gordura" ativo={objetivo === 'perder'} onPress={() => setObjetivo('perder')} />
        <Pilula texto="Ganhar massa" ativo={objetivo === 'ganhar'} onPress={() => setObjetivo('ganhar')} />
      </View>
      {!!erro && <Text style={estilos.erro}>{erro}</Text>}
      <TouchableOpacity style={estilos.botao} onPress={salvar}><Text style={estilos.botaoTexto}>Calcular minhas refeições</Text></TouchableOpacity>
      {aoCancelar && <TouchableOpacity onPress={aoCancelar}><Text style={[estilos.link, { textAlign: 'center', marginTop: 12 }]}>Cancelar</Text></TouchableOpacity>}
    </Cartao>
  );
}

function Campo({ rotulo, valor, onChange, exemplo }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={estilos.pergunta}>{rotulo}</Text>
      <TextInput style={estilos.campo} value={valor} onChangeText={onChange} keyboardType="decimal-pad" placeholder={exemplo} placeholderTextColor="#A9B3C7" />
    </View>
  );
}

const estilos = StyleSheet.create({
  dias: { flexDirection: 'row', gap: 5, marginBottom: 14 },
  dia: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 8, borderRadius: 10, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha },
  diaAtivo: { backgroundColor: cores.marinho, borderColor: cores.marinho },
  diaNome: { fontFamily: fontes.textoForte, fontSize: 9.5, color: cores.cinza },
  resumo: { backgroundColor: cores.marinho, borderRadius: 16, padding: 16, marginBottom: 14 },
  resumoDia: { fontFamily: fontes.titulo, fontSize: 15, color: '#fff' },
  resumoTreino: { fontFamily: fontes.texto, fontSize: 12, color: '#CFE0FF', marginTop: 2 },
  kcal: { fontFamily: fontes.tituloForte, fontSize: 30, color: cores.dourado, marginTop: 10 },
  kcalUn: { fontFamily: fontes.textoMedio, fontSize: 13, color: '#CFE0FF' },
  macros: { flexDirection: 'row', gap: 8, marginTop: 10 },
  macro: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 8 },
  macroPonto: { width: 8, height: 8, borderRadius: 4, marginBottom: 4 },
  macroValor: { fontFamily: fontes.titulo, fontSize: 14, color: '#fff' },
  macroRotulo: { fontFamily: fontes.texto, fontSize: 10, color: '#CFE0FF' },
  pergunta: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.texto, marginBottom: 8, marginTop: 4 },
  pilulas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  alerta: { backgroundColor: '#FFF6DA', borderRadius: 12, padding: 12, marginBottom: 14 },
  alertaTexto: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: '#6B5200', lineHeight: 18 },
  refeicao: { paddingVertical: 12 },
  borda: { borderTopWidth: 1, borderTopColor: cores.linha },
  refLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  refIcone: { width: 40, height: 40, borderRadius: 12, backgroundColor: cores.azulSuave, alignItems: 'center', justifyContent: 'center' },
  refNome: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.texto },
  refHora: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.cinza },
  refNumeros: { fontFamily: fontes.texto, fontSize: 12, color: cores.cinza, marginTop: 2 },
  seta: { color: cores.cinza, fontSize: 12 },
  refDetalhe: { marginTop: 10, marginLeft: 52, gap: 4 },
  refDica: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.azul, marginBottom: 4, lineHeight: 18 },
  refIdeia: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, lineHeight: 19 },
  link: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.azul },
  dadosTexto: { fontFamily: fontes.texto, fontSize: 13, color: cores.cinza, marginTop: 8, lineHeight: 19 },
  intro: { fontFamily: fontes.texto, fontSize: 13, color: cores.cinza, lineHeight: 19, marginBottom: 10 },
  campo: { borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fontes.texto, fontSize: 15, color: cores.texto, backgroundColor: '#F7F9FD', marginBottom: 6 },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12.5, color: cores.vermelho, backgroundColor: cores.vermelhoSuave, borderRadius: 8, padding: 10, marginTop: 6 },
  botao: { backgroundColor: cores.dourado, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  botaoTexto: { fontFamily: fontes.titulo, fontSize: 14, color: cores.douradoTexto },
});
