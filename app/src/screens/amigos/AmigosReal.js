// AMIGOS (conta real): pessoas de verdade cadastradas no Tri Life.
// Começa vazio: você encontra atletas em "Matches", manda pedido e, quando a
// pessoa aceita, ela vira seu parceiro de treino.
import { useState, useEffect } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import Avatar from '../../components/Avatar';
import { Cartao, TituloSecao, Nota, BarraNivel, Botao, Pilula, AbasInternas, Status, Vazio } from '../../components/Ui';
import { cores, fontes, modalidades } from '../../tema';
import { supabase } from '../../supabase';
import { useEu } from '../../conta';
import { useReal, compatibilidade } from '../../real';

const forte = (a) => [['natacao', a.swim], ['pedal', a.bike], ['corrida', a.run]].sort((x, y) => y[1] - x[1])[0][0];
const nivelEm = (a, m) => ({ natacao: a.swim, pedal: a.bike, corrida: a.run }[m]);
// AJUDANTE: modalidades em que a pessoa topa ajudar E é mais forte que você.
export const ajudaVoceEm = (a, meusNiveis) =>
  (a.ajuda_em || []).filter((m) => modalidades[m] && nivelEm(a, m) > (meusNiveis?.[m] || 0));

export default function AmigosReal() {
  const [aba, setAba] = useState('sugestoes');
  const { recebidos, recarregar } = useReal();
  const [atualizando, setAtualizando] = useState(false);
  const pendentes = recebidos.filter((p) => p.status === 'pending').length;

  async function puxar() {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  }

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <AbasInternas ativa={aba} onTrocar={setAba} abas={[
        { id: 'sugestoes', texto: '✨ Matches' },
        { id: 'amigos', texto: '🤝 Parceiros' },
        { id: 'pedidos', texto: `📥 Pedidos${pendentes ? ` (${pendentes})` : ''}` },
      ]} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxar} />}>
        {aba === 'sugestoes' && <Sugestoes />}
        {aba === 'amigos' && <Parceiros irParaMatches={() => setAba('sugestoes')} />}
        {aba === 'pedidos' && <Pedidos irParaMatches={() => setAba('sugestoes')} />}
      </ScrollView>
    </View>
  );
}

// ---------- MATCHES: atletas reais, com filtro ----------
function Sugestoes() {
  const eu = useEu();
  const { meuId, statusCom, convidar } = useReal();
  const [atletas, setAtletas] = useState(null);
  const [modalidade, setModalidade] = useState('todas');
  const [nivelMinimo, setNivelMinimo] = useState(1);
  const [soAjudantes, setSoAjudantes] = useState(false);
  const [aberto, setAberto] = useState(null);
  const [pulados, setPulados] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!meuId) return;
    supabase.from('athletes').select('id,name,city,bio,swim,bike,run,availability,ajuda_em').neq('id', meuId)
      .order('updated_at', { ascending: false }).limit(100)
      .then(({ data }) => setAtletas(data || []));
  }, [meuId]);

  const lista = (atletas || [])
    .filter((a) => !pulados.includes(a.id) && statusCom(a.id) !== 'accepted')
    .filter((a) => (modalidade === 'todas' ? Math.max(a.swim, a.bike, a.run) : nivelEm(a, modalidade)) >= nivelMinimo)
    .map((a) => ({ ...a, ajuda: ajudaVoceEm(a, eu.niveis), compat: compatibilidade({ ...eu.niveis, cidade: eu.cidade }, a) }))
    .filter((a) => !soAjudantes || (modalidade === 'todas' ? a.ajuda.length > 0 : a.ajuda.includes(modalidade)))
    .sort((x, y) => y.compat - x.compat);

  async function treinarJunto(a) {
    setErro('');
    try { await convidar(a, modalidade === 'todas' ? forte(a) : modalidade); }
    catch { setErro('Não foi possível enviar o pedido. Confira a internet e tente de novo.'); }
  }

  return (
    <>
      <View style={estilos.filtros}>
        <Pilula texto="Todas" ativo={modalidade === 'todas'} onPress={() => setModalidade('todas')} />
        {Object.entries(modalidades).map(([chave, info]) => (
          <Pilula key={chave} texto={`${info.emoji} ${info.nome}`} ativo={modalidade === chave} onPress={() => setModalidade(chave)} />
        ))}
      </View>
      <View style={estilos.filtros}>
        <Pilula texto="🤝 Só ajudantes para mim" ativo={soAjudantes} onPress={() => setSoAjudantes(!soAjudantes)} />
      </View>
      <View style={[estilos.filtros, { marginBottom: 14 }]}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pilula key={n} texto={n === 1 ? 'Qualquer nível' : n === 5 ? 'Nível 5' : `Nível ${n}+`}
            ativo={nivelMinimo === n} onPress={() => setNivelMinimo(n)} />
        ))}
      </View>

      <Cartao>
        {atletas === null && <Text style={estilos.vazio}>Procurando atletas…</Text>}
        {atletas?.length === 0 && (
          <Vazio emoji="🌱" titulo="Você é um dos primeiros por aqui!"
            texto="Ainda não há outros atletas no Tri Life. Chame seus amigos para criar a conta e treinar com você." />
        )}
        {atletas?.length > 0 && lista.length === 0 && (
          <Text style={estilos.vazio}>Ninguém com esse filtro. Tente outra modalidade ou nível.</Text>
        )}
        {lista.map((a, i) => {
          const status = statusCom(a.id);
          const m = modalidade === 'todas' ? forte(a) : modalidade;
          return (
            <View key={a.id} style={[estilos.linhaPessoa, i > 0 && estilos.bordaTopo]}>
              <TouchableOpacity style={estilos.pessoa} onPress={() => setAberto(aberto === a.id ? null : a.id)}>
                <Avatar nome={a.name} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.nome}>{a.name}</Text>
                  <Text style={estilos.sub}>{a.city || 'Cidade não informada'}</Text>
                  <Text style={estilos.destaque}>{modalidades[m].emoji} {modalidades[m].nome} · Nível {nivelEm(a, m)}</Text>
                  {a.ajuda.length > 0 && (
                    <Text style={estilos.ajudante}>🤝 Pode te ajudar em {a.ajuda.map((x) => modalidades[x].nome).join(' e ')}</Text>
                  )}
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={estilos.compatValor}>{a.compat}%</Text>
                  <Text style={estilos.compatRotulo}>compatível</Text>
                </View>
              </TouchableOpacity>
              {aberto === a.id && (
                <View style={estilos.perfilAberto}>
                  {!!a.bio && <Text style={estilos.bio}>{a.bio}</Text>}
                  {!!a.availability && <Text style={[estilos.sub, { marginBottom: 8 }]}>🕒 {a.availability}</Text>}
                  <BarraNivel modalidade="natacao" nivel={a.swim} />
                  <BarraNivel modalidade="pedal" nivel={a.bike} />
                  <BarraNivel modalidade="corrida" nivel={a.run} />
                </View>
              )}
              <View style={estilos.botoes}>
                <Botao texto="Pular" onPress={() => setPulados([...pulados, a.id])} style={{ flex: 1 }} />
                <Botao texto={status === 'pending' ? '⏳ Pedido enviado' : status === 'declined' ? 'Recusado' : 'Treinar junto'}
                  variante={status ? 'feito' : 'dourado'} desativado={!!status} onPress={() => treinarJunto(a)} style={{ flex: 2 }} />
              </View>
            </View>
          );
        })}
      </Cartao>
      {!!erro && <Text style={estilos.erro}>{erro}</Text>}
      <Nota>Compatibilidade estimada pelos níveis nas três modalidades e pela cidade. Toque numa pessoa para ver o perfil.</Nota>
    </>
  );
}

// ---------- PARCEIROS (pedidos aceitos) ----------
function Parceiros({ irParaMatches }) {
  const { parceiros } = useReal();
  if (parceiros.length === 0) {
    return (
      <Cartao>
        <Vazio emoji="🤝" titulo="Nenhum parceiro de treino ainda"
          texto="Encontre atletas no seu nível em Matches e toque em “Treinar junto”. Quando a pessoa aceitar, ela aparece aqui."
          botao="Encontrar parceiros" onPress={irParaMatches} />
      </Cartao>
    );
  }
  return (
    <Cartao>
      <TituloSecao>🤝 Meus parceiros de treino</TituloSecao>
      {parceiros.map((p, i) => {
        const m = modalidades[p.modalidade];
        return (
          <View key={p.pedido} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
            <Avatar nome={p.nome} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.nome}>{p.nome}</Text>
              {m && <Text style={estilos.sub}>Treinam juntos: {m.emoji} {m.nome}</Text>}
            </View>
            <Status tipo="ok" texto="Parceiro" />
          </View>
        );
      })}
    </Cartao>
  );
}

// ---------- PEDIDOS ----------
const nomesStatus = { pending: 'Pendente', accepted: 'Aceito', declined: 'Recusado' };
const tipoStatus = { pending: 'neutro', accepted: 'ok', declined: 'erro' };

function Pedidos({ irParaMatches }) {
  const { recebidos, enviados, responder } = useReal();
  return (
    <>
      <Cartao>
        <TituloSecao>📥 Você recebeu</TituloSecao>
        {recebidos.length === 0 && <Text style={estilos.vazio}>Nenhum pedido recebido ainda.</Text>}
        {recebidos.map((p, i) => {
          const m = modalidades[p.modality];
          return (
            <View key={p.id} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.from_name} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.from_name}</Text>
                {m && <Text style={estilos.sub}>{m.emoji} {m.nome}</Text>}
              </View>
              {p.status === 'pending' ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Botao texto="Recusar" onPress={() => responder(p.id, false)} />
                  <Botao texto="Aceitar" variante="dourado" onPress={() => responder(p.id, true)} />
                </View>
              ) : <Status tipo={tipoStatus[p.status] || 'neutro'} texto={nomesStatus[p.status] || p.status} />}
            </View>
          );
        })}
      </Cartao>
      <Cartao>
        <TituloSecao>📤 Você enviou</TituloSecao>
        {enviados.length === 0 && (
          <Vazio emoji="📤" titulo="Você ainda não mandou pedidos" botao="Ver matches" onPress={irParaMatches} />
        )}
        {enviados.map((p, i) => {
          const m = modalidades[p.modality];
          return (
            <View key={p.id} style={[estilos.pessoa, { paddingVertical: 10 }, i > 0 && estilos.bordaTopo]}>
              <Avatar nome={p.to_name} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.nome}>{p.to_name}</Text>
                {m && <Text style={estilos.sub}>{m.emoji} {m.nome}</Text>}
              </View>
              <Status tipo={tipoStatus[p.status] || 'neutro'} texto={nomesStatus[p.status] || p.status} />
            </View>
          );
        })}
      </Cartao>
      <Nota>Puxe a tela para baixo para atualizar.</Nota>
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
  compatValor: { fontFamily: fontes.tituloForte, fontSize: 18, color: cores.marinho },
  compatRotulo: { fontFamily: fontes.texto, fontSize: 9.5, color: cores.cinza, textTransform: 'uppercase' },
  perfilAberto: { backgroundColor: cores.fundo, borderRadius: 10, padding: 12, marginTop: 10 },
  bio: { fontFamily: fontes.texto, fontSize: 12.5, color: cores.texto, lineHeight: 19, marginBottom: 10 },
  botoes: { flexDirection: 'row', gap: 8, marginTop: 10 },
  vazio: { fontFamily: fontes.texto, color: cores.cinza, textAlign: 'center', paddingVertical: 16 },
  erro: { fontFamily: fontes.textoMedio, fontSize: 12, color: cores.vermelho, textAlign: 'center' },
});
