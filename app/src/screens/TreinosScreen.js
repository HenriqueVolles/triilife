import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Cartao, TituloSecao, Nota, AbasInternas, Status } from '../components/Ui';
import { treinosDaSemana, estatisticasDoMes, historico, dadosGarmin, assessoriaTreinus } from '../dados';
import { useConexoes } from '../conexoes';
import { atividadesGarmin, formatarData } from '../garminReal';
import { cores, fontes, modalidades } from '../tema';
import Alimentacao from './treinos/Alimentacao';
import TreinosReal from './treinos/TreinosReal';
import { useEu } from '../conta';

const nomesDias = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

// Calcula as datas da semana atual (segunda a domingo).
function datasDaSemana() {
  const hoje = new Date();
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - ((hoje.getDay() + 6) % 7));
  return nomesDias.map((_, i) => {
    const d = new Date(segunda);
    d.setDate(segunda.getDate() + i);
    return d;
  });
}

// Converte "1h20" ou "45min" em minutos, para somar o tempo da semana.
function emMinutos(texto) {
  const h = texto.match(/(\d+)h/);
  const m = texto.match(/(\d+)min/) || texto.match(/h(\d+)/);
  return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0);
}

// TELA 3: TREINOS
// Três partes: "Semana" (calendário + treinos), "Alimentação" e "Números" (estatísticas).
// Conta logada -> seus treinos de verdade. Sem login -> semana de exemplo.
export default function TreinosScreen() {
  return useEu().real ? <TreinosReal /> : <TreinosDemo />;
}

function TreinosDemo() {
  const [aba, setAba] = useState('semana');
  const [treinos, setTreinos] = useState(treinosDaSemana);

  function alternarFeito(id) {
    setTreinos(treinos.map((t) => (t.id === id ? { ...t, feito: !t.feito } : t)));
  }

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <AbasInternas ativa={aba} onTrocar={setAba}
        abas={[{ id: 'semana', texto: '📅 Semana' }, { id: 'alimentacao', texto: '🍽️ Alimentação' }, { id: 'estatisticas', texto: '📊 Números' }]} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {aba === 'semana' && <Semana treinos={treinos} alternarFeito={alternarFeito} />}
        {aba === 'alimentacao' && <Alimentacao treinos={treinos} />}
        {aba === 'estatisticas' && <Estatisticas treinos={treinos} />}
      </ScrollView>
    </View>
  );
}

// ---------- SEMANA ----------
function Semana({ treinos, alternarFeito }) {
  const datas = datasDaSemana();
  const hoje = (new Date().getDay() + 6) % 7;
  const [aberto, setAberto] = useState(null); // treino com detalhes abertos
  const { apps } = useConexoes(); // Garmin e Treinus estão conectados?

  const reais = treinos.filter((t) => t.modalidade); // ignora o dia de descanso
  const feitos = reais.filter((t) => t.feito);
  const minutos = feitos.reduce((soma, t) => soma + emMinutos(t.duracao), 0);
  const tempo = `${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, '0')}`;

  return (
    <>
      {/* Resumo */}
      <View style={estilos.resumo}>
        <Resumo numero={feitos.length} rotulo="treinos feitos" />
        <Resumo numero={reais.length - feitos.length} rotulo="a fazer" />
        <Resumo numero={tempo} rotulo="tempo na semana" />
      </View>

      {/* Avisos das conexões */}
      {(apps.garmin.conectado || apps.treinus.conectado) && (
        <View style={estilos.faixa}>
          {apps.treinus.conectado && (
            <Text style={estilos.faixaTexto}>📋 Plano da semana vindo do Treinus · {assessoriaTreinus.nome}</Text>
          )}
          {apps.garmin.conectado && (
            <Text style={estilos.faixaTexto}>
              {apps.garmin.real
                ? `⌚ ${atividadesGarmin.length} atividades reais do seu Garmin (atualizado em ${apps.garmin.ultimaSync})`
                : `⌚ Treinos feitos importados do Garmin às ${apps.garmin.ultimaSync}`}
            </Text>
          )}
        </View>
      )}
      {!apps.garmin.conectado && !apps.treinus.conectado && (
        <Text style={estilos.dicaConexao}>💡 Conecte o Garmin e o Treinus no seu Perfil para importar seus treinos.</Text>
      )}

      {/* Calendário da semana: toque num dia para abrir o treino dele */}
      <View style={estilos.calendario}>
        {datas.map((d, i) => {
          const t = treinos.find((x) => x.dia === i);
          const ativo = aberto === t?.id;
          return (
            <TouchableOpacity key={i} style={[estilos.dia, i === hoje && estilos.diaHoje, ativo && estilos.diaAtivo]}
              onPress={() => setAberto(ativo ? null : t?.id)}>
              <Text style={[estilos.diaNome, (ativo || i === hoje) && { color: ativo ? '#fff' : cores.marinho }]}>{nomesDias[i]}</Text>
              <Text style={[estilos.diaNumero, ativo && { color: '#fff' }]}>{d.getDate()}</Text>
              <Text style={{ fontSize: 13 }}>{t?.modalidade ? modalidades[t.modalidade].emoji : '😴'}</Text>
              {t?.feito && <View style={estilos.pontoFeito} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <Cartao>
        <TituloSecao>📅 Esta semana</TituloSecao>
        {treinos.map((t, i) => {
          const info = t.modalidade ? modalidades[t.modalidade] : null;
          const estaAberto = aberto === t.id;
          return (
            <View key={t.id} style={[estilos.treino, i > 0 && estilos.bordaTopo]}>
              <View style={estilos.treinoLinha}>
                <Text style={[estilos.diaLista, i === hoje && { color: cores.azul }]}>{nomesDias[t.dia]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.treinoTitulo}>{info ? `${info.emoji} ` : ''}{t.titulo}</Text>
                  <Text style={estilos.treinoSub}>
                    {info ? `${t.comQuem ? `Com ${t.comQuem}` : 'Treino solo'} · ${t.duracao}` : t.duracao}
                  </Text>
                </View>
                {info ? (
                  <TouchableOpacity onPress={() => alternarFeito(t.id)}>
                    <Status tipo={t.feito ? 'ok' : 'neutro'} texto={t.feito ? 'Feito' : 'A fazer'} />
                  </TouchableOpacity>
                ) : (
                  <Text style={estilos.treinoSub}>—</Text>
                )}
              </View>
              {/* Etiqueta do Treinus e números do Garmin */}
              {info && apps.treinus.conectado && (
                <Text style={estilos.etiquetaTreinus}>📋 Treinus · planejado por {assessoriaTreinus.treinador}</Text>
              )}
              {info && apps.garmin.conectado && !apps.garmin.real && t.feito && dadosGarmin[t.id] && (
                <View style={estilos.garmin}>
                  <Text style={estilos.garminTitulo}>⌚ Garmin</Text>
                  <View style={estilos.garminLinha}>
                    <Metrica rotulo="Distância" valor={dadosGarmin[t.id].distancia} />
                    <Metrica rotulo="Ritmo" valor={dadosGarmin[t.id].pace} />
                    <Metrica rotulo="FC média" valor={dadosGarmin[t.id].fc} />
                    <Metrica rotulo="Calorias" valor={dadosGarmin[t.id].calorias} />
                  </View>
                </View>
              )}
              <TouchableOpacity onPress={() => setAberto(estaAberto ? null : t.id)}>
                <Text style={estilos.verDetalhes}>{estaAberto ? 'Ocultar detalhes ▴' : 'Ver detalhes ▾'}</Text>
              </TouchableOpacity>
              {estaAberto && (
                <View style={estilos.detalhes}>
                  {t.detalhes.map(([rotulo, valor]) => (
                    <Text key={rotulo} style={estilos.detalheTexto}>
                      <Text style={{ fontFamily: fontes.textoForte, color: cores.marinho }}>{rotulo}: </Text>{valor}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          );
        })}
        <Nota>Calendário fictício, só de exemplo. Toque em "Feito / A fazer" para mudar o status.</Nota>
      </Cartao>

      {/* Atividades reais do Garmin (aparecem depois de rodar "npm run garmin") */}
      {apps.garmin.real && (
        <Cartao>
          <TituloSecao>⌚ Minhas atividades no Garmin</TituloSecao>
          {atividadesGarmin.slice(0, 15).map((a, i) => {
            const m = modalidades[a.modalidade];
            return (
              <View key={a.id} style={[estilos.treinoLinha, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
                <Text style={{ fontSize: 20, width: 40, textAlign: 'center' }}>{m ? m.emoji : a.modalidade === 'triathlon' ? '🏅' : '💪'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.treinoTitulo}>{a.nome}</Text>
                  <Text style={estilos.treinoSub}>
                    {formatarData(a.data)}
                    {a.distanciaKm ? ` · ${String(a.distanciaKm).replace('.', ',')} km` : ''}
                    {a.duracaoMin ? ` · ${a.duracaoMin} min` : ''}
                  </Text>
                  {(a.fcMedia || a.calorias) && (
                    <Text style={estilos.treinoSub}>
                      {a.fcMedia ? `❤️ ${a.fcMedia} bpm` : ''}{a.fcMedia && a.calorias ? '  ' : ''}{a.calorias ? `🔥 ${a.calorias} kcal` : ''}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
          <Nota>Dados reais da sua conta Garmin Connect.</Nota>
        </Cartao>
      )}
    </>
  );
}

function Metrica({ rotulo, valor }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={estilos.metricaValor}>{valor}</Text>
      <Text style={estilos.metricaRotulo}>{rotulo}</Text>
    </View>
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

// ---------- ESTATÍSTICAS ----------
function Estatisticas({ treinos }) {
  const reais = treinos.filter((t) => t.modalidade);
  const feitos = reais.filter((t) => t.feito).length;
  const pct = Math.round((feitos / reais.length) * 100);
  const maior = Math.max(...estatisticasDoMes.map((e) => e.minutos));

  return (
    <>
      <Cartao>
        <TituloSecao>✅ Essa semana</TituloSecao>
        <Text style={estilos.treinoSub}>Treinos concluídos</Text>
        <Text style={estilos.grande}>{feitos} de {reais.length} ({pct}%)</Text>
        <View style={estilos.trilho}><View style={[estilos.cheio, { width: `${pct}%` }]} /></View>
      </Cartao>

      <Cartao>
        <TituloSecao>📊 Esse mês por modalidade</TituloSecao>
        {estatisticasDoMes.map((e) => (
          <View key={e.modalidade} style={{ marginBottom: 12 }}>
            <View style={estilos.estatLinha}>
              <Text style={estilos.treinoTitulo}>{modalidades[e.modalidade].emoji} {modalidades[e.modalidade].nome}</Text>
              <Text style={estilos.treinoSub}>{e.treinos} treinos · {e.tempo}</Text>
            </View>
            <View style={estilos.trilho}><View style={[estilos.cheio, { width: `${(e.minutos / maior) * 100}%` }]} /></View>
          </View>
        ))}
        <Nota>Barras representam o volume relativo entre modalidades.</Nota>
      </Cartao>

      <Cartao>
        <TituloSecao>🗓️ Histórico recente</TituloSecao>
        {historico.map((h, i) => (
          <View key={i} style={[estilos.treinoLinha, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
            <Text style={estilos.diaLista}>{h.data}</Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.treinoTitulo}>{modalidades[h.modalidade].emoji} {h.titulo}</Text>
              <Text style={estilos.treinoSub}>{h.duracao}</Text>
            </View>
            <Status tipo={h.feito ? 'ok' : 'erro'} texto={h.feito ? 'Feito' : 'Não feito'} />
          </View>
        ))}
        <Nota>Histórico fictício, só de exemplo.</Nota>
      </Cartao>
    </>
  );
}

const estilos = StyleSheet.create({
  faixa: { backgroundColor: cores.marinho, borderRadius: 12, padding: 12, marginBottom: 14, gap: 4 },
  faixaTexto: { fontFamily: fontes.textoMedio, fontSize: 12, color: '#fff' },
  dicaConexao: { fontFamily: fontes.texto, fontSize: 12, color: cores.marinho, backgroundColor: cores.azulSuave, borderRadius: 10, padding: 10, marginBottom: 14 },
  etiquetaTreinus: { fontFamily: fontes.textoMedio, fontSize: 11, color: '#E4572E', marginLeft: 52, marginTop: 6 },
  garmin: { backgroundColor: '#EAF5FC', borderRadius: 10, padding: 10, marginLeft: 52, marginTop: 8 },
  garminTitulo: { fontFamily: fontes.textoForte, fontSize: 11, color: '#007CC3', marginBottom: 6 },
  garminLinha: { flexDirection: 'row', gap: 6 },
  metricaValor: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.texto },
  metricaRotulo: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza, textTransform: 'uppercase' },
  resumo: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  resumoItem: { flex: 1, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 12, padding: 12, alignItems: 'center' },
  resumoNumero: { fontFamily: fontes.tituloForte, fontSize: 19, color: cores.marinho },
  resumoRotulo: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza, textTransform: 'uppercase', marginTop: 2, textAlign: 'center' },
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
  treinoTitulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  treinoSub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
  verDetalhes: { fontFamily: fontes.textoMedio, fontSize: 11.5, color: cores.azul, marginLeft: 52, marginTop: 6 },
  detalhes: { backgroundColor: cores.fundo, borderRadius: 10, padding: 10, marginLeft: 52, marginTop: 6, gap: 3 },
  detalheTexto: { fontFamily: fontes.texto, fontSize: 12, color: cores.texto },
  grande: { fontFamily: fontes.tituloForte, fontSize: 22, color: cores.marinho, marginVertical: 6 },
  trilho: { height: 8, backgroundColor: '#EEF2FB', borderRadius: 99, overflow: 'hidden', marginTop: 4 },
  cheio: { height: '100%', backgroundColor: cores.azul, borderRadius: 99 },
  estatLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
