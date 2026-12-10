import { useState, useEffect } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from '../components/Avatar';
import { Cartao, TituloSecao, Nota, BarraNivel, Botao, Pilula, AbasInternas, Status } from '../components/Ui';
import { matches, gruposDeAmigos, pedidosRecebidos, pedidosEnviados } from '../dados';
import { cores, fontes, modalidades } from '../tema';
import { supabase } from '../supabase';
import { useConta, useEu } from '../conta';
import AmigosReal from './amigos/AmigosReal';

// TELA 2: AMIGOS
// Três partes: Sugestões (matches com filtro), Meus amigos e Pedidos de treino.
// Conta logada -> dados reais. Sem login -> demonstração com pessoas inventadas.
export default function AmigosScreen() {
  return useEu().real ? <AmigosReal /> : <AmigosDemo />;
}

function AmigosDemo() {
  const [aba, setAba] = useState('sugestoes');
  // Os pedidos ficam aqui em cima porque as três partes mexem neles.
  const [recebidos, setRecebidos] = useState(pedidosRecebidos);
  const [enviados, setEnviados] = useState(pedidosEnviados);

  // Quando você toca em "Treinar junto", vira um pedido enviado.
  function enviarConvite(nome, modalidade) {
    if (enviados.some((p) => p.nome === nome)) return;
    setEnviados([...enviados, { nome, modalidade, status: 'pendente' }]);
  }
  const jaConvidou = (nome) => enviados.some((p) => p.nome === nome);
  const pendentes = recebidos.filter((p) => p.status === 'pendente').length;

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <AbasInternas
        ativa={aba}
        onTrocar={setAba}
        abas={[
          { id: 'sugestoes', texto: '✨ Matches' },
          { id: 'amigos', texto: '🤝 Amigos' },
          { id: 'pedidos', texto: `📥 Pedidos${pendentes ? ` (${pendentes})` : ''}` },
        ]}
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {aba === 'sugestoes' && <Sugestoes enviarConvite={enviarConvite} jaConvidou={jaConvidou} />}
        {aba === 'amigos' && <MeusAmigos enviarConvite={enviarConvite} jaConvidou={jaConvidou} />}
        {aba === 'pedidos' && <Pedidos recebidos={recebidos} setRecebidos={setRecebidos} enviados={enviados} />}
      </ScrollView>
    </View>
  );
}

// ---------- SUGESTÕES (matches) ----------
function Sugestoes({ enviarConvite, jaConvidou }) {
  const eu = useEu();
  const [modalidade, setModalidade] = useState('todas');
  const [nivelMinimo, setNivelMinimo] = useState(1);
  const [pulados, setPulados] = useState([]);
  const [aberto, setAberto] = useState(null); // perfil expandido

  const lista = matches.filter(
    (m) =>
      (modalidade === 'todas' || m.modalidade === modalidade) &&
      m.niveis[m.modalidade] >= nivelMinimo &&
      !pulados.includes(m.nome)
  );

  return (
    <>
      <View style={estilos.filtros}>
        <Pilula texto="Todas" ativo={modalidade === 'todas'} onPress={() => setModalidade('todas')} />
        {Object.entries(modalidades).map(([chave, info]) => (
          <Pilula key={chave} texto={`${info.emoji} ${info.nome}`} ativo={modalidade === chave} onPress={() => setModalidade(chave)} />
        ))}
      </View>
      <View style={[estilos.filtros, { marginBottom: 14 }]}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pilula key={n} texto={n === 1 ? 'Qualquer nível' : n === 5 ? 'Nível 5' : `Nível ${n}+`}
            ativo={nivelMinimo === n} onPress={() => setNivelMinimo(n)} />
        ))}
      </View>

      <Cartao>
        {lista.length === 0 && <Text style={estilos.vazio}>Nenhum match com esse filtro. Tenta outra combinação.</Text>}
        {lista.map((m, i) => {
          const info = modalidades[m.modalidade];
          const convidado = jaConvidou(m.nome);
          return (
            <View key={m.nome} style={[estilos.linhaPessoa, i > 0 && estilos.bordaTopo]}>
              <TouchableOpacity style={estilos.pessoa} onPress={() => setAberto(aberto === m.nome ? null : m.nome)}>
                <Avatar nome={m.nome} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.nome}>{m.nome}</Text>
                  <Text style={estilos.sub}>{m.cidade} · {m.km.toString().replace('.', ',')} km</Text>
                  <Text style={estilos.destaque}>{info.emoji} {info.nome} · Nível {m.niveis[m.modalidade]}</Text>
                  {(() => {
                    // Ajudante: topa ajudar e é mais forte que você nessa modalidade.
                    const ajuda = (m.ajudaEm || []).filter((x) => m.niveis[x] > (eu.niveis[x] || 0));
                    return ajuda.length > 0 && (
                      <Text style={estilos.ajudante}>🤝 Pode te ajudar em {ajuda.map((x) => modalidades[x].nome).join(' e ')}</Text>
                    );
                  })()}
                </View>
                <View style={estilos.compat}>
                  <Text style={estilos.compatValor}>{m.compat}%</Text>
                  <Text style={estilos.compatRotulo}>compatível</Text>
                </View>
              </TouchableOpacity>

              {aberto === m.nome && (
                <View style={estilos.perfilAberto}>
                  <Text style={estilos.bio}>{m.bio}</Text>
                  <BarraNivel modalidade="natacao" nivel={m.niveis.natacao} />
                  <BarraNivel modalidade="pedal" nivel={m.niveis.pedal} />
                  <BarraNivel modalidade="corrida" nivel={m.niveis.corrida} />
                </View>
              )}

              <View style={estilos.botoes}>
                <Botao texto="Pular" onPress={() => setPulados([...pulados, m.nome])} style={{ flex: 1 }} />
                <Botao
                  texto={convidado ? '✓ Pedido enviado' : 'Treinar junto'}
                  variante={convidado ? 'feito' : 'dourado'}
                  desativado={convidado}
                  onPress={() => enviarConvite(m.nome, m.modalidade)}
                  style={{ flex: 2 }}
                />
              </View>
            </View>
          );
        })}
      </Cartao>
      <Nota>Compatibilidade calculada com base na modalidade mais fraca do seu perfil e na proximidade — exemplo fictício. Toque numa pessoa para ver o perfil.</Nota>
    </>
  );
}

// ---------- ATLETAS REAIS (cadastrados no Supabase) ----------
function AtletasCadastrados({ enviarConvite, jaConvidou }) {
  const { sessao } = useConta();
  const [atletas, setAtletas] = useState(null);

  useEffect(() => {
    if (!supabase || !sessao) return;
    supabase.from('athletes').select('*').neq('id', sessao.user.id).order('updated_at', { ascending: false }).limit(30)
      .then(({ data }) => setAtletas(data || []));
  }, [sessao?.user?.id]);

  if (!supabase || !sessao) return null; // sem login: não mostra nada
  return (
    <Cartao>
      <TituloSecao>👥 Atletas cadastrados no Tri Life</TituloSecao>
      {atletas === null && <Text style={estilos.vazio}>Carregando…</Text>}
      {atletas?.length === 0 && (
        <Text style={estilos.vazio}>Você é o primeiro! Convide amigos para baixar o Tri Life e criar a conta.</Text>
      )}
      {atletas?.map((a, i) => {
        const convidado = jaConvidou(a.name);
        // modalidade mais forte da pessoa
        const forte = [['natacao', a.swim], ['pedal', a.bike], ['corrida', a.run]].sort((x, y) => y[1] - x[1])[0][0];
        return (
          <View key={a.id} style={[estilos.linhaPessoa, i > 0 && estilos.bordaTopo]}>
            <View style={estilos.pessoa}>
              <Avatar nome={a.name} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{a.name}</Text>
                <Text style={estilos.sub}>{a.city || 'Cidade não informada'}</Text>
              </View>
              <Botao texto={convidado ? '✓ Enviado' : 'Treinar junto'} variante={convidado ? 'feito' : 'dourado'}
                desativado={convidado} onPress={() => enviarConvite(a.name, forte)} />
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
  );
}

// ---------- MEUS AMIGOS ----------
function MeusAmigos({ enviarConvite, jaConvidou }) {
  return (
    <>
      {gruposDeAmigos.map((grupo) => (
        <Cartao key={grupo.titulo}>
          <TituloSecao>{grupo.titulo}</TituloSecao>
          {grupo.pessoas.map((p, i) => {
            const convidado = jaConvidou(p.nome);
            return (
              <View key={p.nome} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
                <Avatar nome={p.nome} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.nome}>{p.nome}</Text>
                  <Text style={estilos.sub}>{p.cidade}</Text>
                  <Text style={estilos.ultimo}>Último treino: {p.ultimo}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Status tipo="azul" texto={`Nv ${p.nivel}`} />
                  <Botao
                    texto={convidado ? '✓ Enviado' : 'Treinar junto'}
                    variante={convidado ? 'feito' : 'contorno'}
                    desativado={convidado}
                    onPress={() => enviarConvite(p.nome, grupo.modalidade)}
                  />
                </View>
              </View>
            );
          })}
        </Cartao>
      ))}
      <Nota>Lista fictícia, só pra mostrar como funciona o pareamento por modalidade e nível.</Nota>
    </>
  );
}

// ---------- PEDIDOS ----------
const nomesStatus = { pendente: 'Pendente', aceito: 'Aceito', recusado: 'Recusado' };
const tipoStatus = { pendente: 'neutro', aceito: 'ok', recusado: 'erro' };

function Pedidos({ recebidos, setRecebidos, enviados }) {
  function responder(nome, status) {
    setRecebidos(recebidos.map((p) => (p.nome === nome ? { ...p, status } : p)));
  }

  return (
    <>
      <Cartao>
        <TituloSecao>📥 Você recebeu</TituloSecao>
        {recebidos.map((p, i) => {
          const info = modalidades[p.modalidade];
          return (
            <View key={p.nome} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.nome} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.nome}</Text>
                <Text style={estilos.sub}>{info.emoji} {info.nome}</Text>
              </View>
              {p.status === 'pendente' ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Botao texto="Recusar" onPress={() => responder(p.nome, 'recusado')} />
                  <Botao texto="Aceitar" variante="dourado" onPress={() => responder(p.nome, 'aceito')} />
                </View>
              ) : (
                <Status tipo={tipoStatus[p.status]} texto={nomesStatus[p.status]} />
              )}
            </View>
          );
        })}
      </Cartao>

      <Cartao>
        <TituloSecao>📤 Você enviou</TituloSecao>
        {enviados.map((p, i) => {
          const info = modalidades[p.modalidade];
          return (
            <View key={p.nome} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.nome} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.nome}</Text>
                <Text style={estilos.sub}>{info.emoji} {info.nome}</Text>
              </View>
              <Status tipo={tipoStatus[p.status]} texto={nomesStatus[p.status]} />
            </View>
          );
        })}
      </Cartao>
      <Nota>Pedidos fictícios, só de exemplo — os que você envia em Matches e Amigos também aparecem aqui.</Nota>
    </>
  );
}

const estilos = StyleSheet.create({
  ajudante: { alignSelf: 'flex-start', marginTop: 4, fontFamily: fontes.textoForte, fontSize: 11, color: cores.douradoTexto, backgroundColor: cores.dourado, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  linhaPessoa: { paddingVertical: 12 },
  bordaTopo: { borderTopWidth: 1, borderTopColor: cores.linha },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nome: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.texto },
  sub: { fontFamily: fontes.texto, fontSize: 11.5, color: cores.cinza },
  destaque: { fontFamily: fontes.textoMedio, fontSize: 11.5, color: cores.azul, marginTop: 2 },
  ultimo: { fontFamily: fontes.texto, fontSize: 10.5, color: cores.azul, marginTop: 1 },
  compat: { alignItems: 'center' },
  compatValor: { fontFamily: fontes.tituloForte, fontSize: 18, color: cores.marinho },
  compatRotulo: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza, textTransform: 'uppercase' },
  perfilAberto: { backgroundColor: cores.fundo, borderRadius: 10, padding: 12, marginTop: 10 },
  bio: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto, lineHeight: 19, marginBottom: 10 },
  botoes: { flexDirection: 'row', gap: 8, marginTop: 10 },
  vazio: { fontFamily: fontes.texto, color: cores.cinza, textAlign: 'center', paddingVertical: 20 },
});
