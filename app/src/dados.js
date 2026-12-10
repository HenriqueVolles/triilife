// DADOS INVENTADOS para o demo (baseados no site do Tri Life).
// Não existe servidor nem login: tudo o que o app mostra vem deste arquivo.
// Para mudar um nome, nível ou treino, é só editar aqui e salvar.

// ---------- VOCÊ ----------
export const eu = {
  nome: 'Henrique Volles',
  iniciais: 'HV',
  cidade: 'Blumenau, SC',
  descricao: 'Triatleta iniciante',
  bio: 'Começando no triathlon — forte no pedal, ainda evoluindo na natação. Buscando gente pra treinar junto e trocar experiência.',
  email: 'henrique.volles@exemplo.com',
  disponibilidade: 'Disponível fins de semana e terças à noite',
  niveis: { natacao: 1, pedal: 3, corrida: 2 },
  xp: { nivel: 1, titulo: 'Explorador(a)', atual: 140, proximo: 200, proximoTitulo: 'Criador(a)' },
  numeros: [
    { valor: 1, rotulo: 'prova confirmada' },
    { valor: 9, rotulo: 'treinos no mês' },
    { valor: 4, rotulo: 'parceiros de treino' },
  ],
};

export const metas = [
  { id: 'm1', texto: 'Completar meu primeiro treino em dupla', feita: true },
  { id: 'm2', texto: 'Nadar 1km sem parar', feita: false },
  { id: 'm3', texto: 'Participar da prova sprint de Blumenau em dezembro', feita: false },
];

export const conquistas = [
  { emoji: '🥇', nome: 'Primeira dupla' },
  { emoji: '🔥', nome: '7 dias seguidos' },
  { emoji: '🚴', nome: '50km pedalados' },
  { emoji: '🏊', nome: 'Evoluiu na natação' },
];

export const provas = [
  { emoji: '🏁', nome: 'Sprint Blumenau', info: '15/12/2026 · Confirmada', confirmada: true },
  { emoji: '🏊', nome: 'Travessia do Rio Itajaí (5km natação)', info: 'Concluída em 10/09/2026 · Tempo 1h42' },
  { emoji: '🏃', nome: 'Corrida de Rua de Gaspar (10km)', info: 'Concluída em 20/07/2026 · Tempo 58min' },
];

export const equipamentos = [
  { emoji: '🚴', tipo: 'Bike', nome: 'Caloi Elite Carbon 2023' },
  { emoji: '👟', tipo: 'Tênis de corrida', nome: 'Asics Gel-Nimbus 25' },
  { emoji: '🥽', tipo: 'Óculos de natação', nome: 'Speedo Vanquisher 2.0' },
];

export const recomendados = [
  { emoji: '🏊', nome: 'Prancha de nado', motivo: 'Nível 1 em natação — ajuda a firmar a técnica antes de investir em nadadeiras' },
  { emoji: '🚴', nome: 'Sapatilha com encaixe (clip)', motivo: 'Nível 3 em pedal — ganha eficiência de pedalada sem precisar trocar a bike' },
  { emoji: '🏃', nome: 'Tênis com mais amortecimento', motivo: 'Nível 2 em corrida — segura o impacto enquanto você aumenta o volume de treino' },
];

export const evolucao = [
  { modalidade: 'natacao', antes: 0, agora: 1 },
  { modalidade: 'pedal', antes: 2, agora: 3 },
  { modalidade: 'corrida', antes: 1, agora: 2 },
];

// ---------- MATCHES (sugestões de parceiros) ----------
// "modalidade" = em que a pessoa pode treinar com você; "compat" = compatibilidade (%).
export const matches = [
  { nome: 'Juliana Preiss', x: 38, y: 32, cidade: 'Blumenau/SC', modalidade: 'natacao', compat: 92, km: 1.2,
    niveis: { natacao: 4, pedal: 2, corrida: 3 }, ajudaEm: ['natacao'], bio: 'Nadadora desde criança, adoro ajudar iniciantes a perder o medo da água.' },
  { nome: 'Eduardo Bazzi', x: 68, y: 58, cidade: 'Blumenau/SC', modalidade: 'pedal', compat: 88, km: 2.5,
    niveis: { natacao: 2, pedal: 3, corrida: 2 }, bio: 'Pedal é minha paixão, topo rodar em qualquer ritmo.' },
  { nome: 'Marina Schroeder', x: 60, y: 28, cidade: 'Blumenau/SC', modalidade: 'corrida', compat: 85, km: 0.8,
    niveis: { natacao: 2, pedal: 3, corrida: 3 }, bio: 'Corredora de rua buscando evoluir pro triathlon completo.' },
  { nome: 'Gustavo Lenzi', x: 15, y: 70, cidade: 'Gaspar/SC', modalidade: 'natacao', compat: 95, km: 6.1,
    niveis: { natacao: 5, pedal: 3, corrida: 3 }, ajudaEm: ['natacao'], bio: 'Ex-atleta de natação, hoje treino triathlon por hobby.' },
  { nome: 'Patrícia Fontana', x: 30, y: 75, cidade: 'Blumenau/SC', modalidade: 'pedal', compat: 70, km: 3.4,
    niveis: { natacao: 1, pedal: 2, corrida: 2 }, bio: 'Comecei a pedalar esse ano, buscando gente pra treinar junto.' },
  { nome: 'Vinícius Hahn', x: 82, y: 18, cidade: 'Indaial/SC', modalidade: 'corrida', compat: 90, km: 8.7,
    niveis: { natacao: 3, pedal: 4, corrida: 5 }, ajudaEm: ['corrida', 'pedal'], bio: 'Maratonista evoluindo pro triathlon, forte em resistência.' },
];

// ---------- AMIGOS ----------
export const gruposDeAmigos = [
  {
    titulo: '🏊 Natação — pra te ajudar a evoluir',
    modalidade: 'natacao',
    pessoas: [
      { nome: 'Camila Rezende', cidade: 'Blumenau/SC', ultimo: 'Natação técnica, há 2 dias', nivel: 5 },
      { nome: 'Diego Hoffmann', cidade: 'Gaspar/SC', ultimo: 'Natação longa, há 4 dias', nivel: 4 },
    ],
  },
  {
    titulo: '🚴 Pedal — no seu nível',
    modalidade: 'pedal',
    pessoas: [
      { nome: 'Rafael Tramontin', cidade: 'Blumenau/SC', ultimo: 'Pedal em grupo, há 1 dia', nivel: 3 },
      { nome: 'Bruna Zimmermann', cidade: 'Indaial/SC', ultimo: 'Pedal solo, há 3 dias', nivel: 4 },
    ],
  },
  {
    titulo: '🏃 Corrida — pra te ajudar a evoluir',
    modalidade: 'corrida',
    pessoas: [
      { nome: 'Thiago Vieira', cidade: 'Blumenau/SC', ultimo: 'Corrida intervalada, há 2 dias', nivel: 4 },
      { nome: 'Larissa Konzen', cidade: 'Gaspar/SC', ultimo: 'Corrida longa, há 5 dias', nivel: 3 },
    ],
  },
];

// ---------- PEDIDOS DE TREINO ----------
export const pedidosRecebidos = [
  { nome: 'Eduardo Bazzi', modalidade: 'pedal', status: 'pendente' },
  { nome: 'Patrícia Fontana', modalidade: 'pedal', status: 'pendente' },
];
export const pedidosEnviados = [
  { nome: 'Gustavo Lenzi', modalidade: 'natacao', status: 'pendente' },
  { nome: 'Marina Schroeder', modalidade: 'corrida', status: 'aceito' },
];

// ---------- TREINOS DA SEMANA ----------
// "dia": 0 = segunda ... 6 = domingo. "detalhes" aparece ao tocar em "Ver detalhes".
export const treinosDaSemana = [
  { id: 't1', dia: 0, modalidade: 'natacao', titulo: 'Natação técnica', comQuem: 'Camila Rezende', duracao: '45min', feito: true,
    detalhes: [['Séries', '6x100m nado livre'], ['Descanso', '20s entre séries'], ['Ritmo alvo', '2:05 / 100m'], ['Obs', 'focar na respiração bilateral.']] },
  { id: 't2', dia: 1, modalidade: 'corrida', titulo: 'Corrida leve', comQuem: null, duracao: '30min', feito: true,
    detalhes: [['Distância', '5km contínuo'], ['Ritmo alvo', '6:30/km'], ['Obs', 'manter ritmo de conversa, sem forçar.']] },
  { id: 't3', dia: 2, modalidade: 'pedal', titulo: 'Pedal em grupo', comQuem: 'Rafael Tramontin', duracao: '1h20', feito: true,
    detalhes: [['Distância', '40km'], ['Ritmo', 'moderado (zona 2)'], ['Pausas', '5min a cada 15km'], ['Obs', 'revezar na frente do grupo.']] },
  { id: 't4', dia: 3, modalidade: null, titulo: 'Descanso', comQuem: null, duracao: 'Dia de recuperação', feito: false,
    detalhes: [['Atividade', 'alongamento leve, 15min'], ['Obs', 'priorizar hidratação e sono.']] },
  { id: 't5', dia: 4, modalidade: 'natacao', titulo: 'Natação técnica', comQuem: 'Diego Hoffmann', duracao: '45min', feito: false,
    detalhes: [['Séries', '8x50m nado livre'], ['Descanso', '15s entre séries'], ['Foco', 'técnica de virada.']] },
  { id: 't6', dia: 5, modalidade: 'pedal', titulo: 'Pedal longo', comQuem: null, duracao: '2h', feito: false,
    detalhes: [['Distância', '70km'], ['Ritmo', 'zona 2'], ['Pausas', '2 paradas de 10min.']] },
  { id: 't7', dia: 6, modalidade: 'corrida', titulo: 'Corrida em grupo', comQuem: 'Thiago Vieira', duracao: '50min', feito: false,
    detalhes: [['Distância', '8km'], ['Ritmo alvo', '6:00/km'], ['Descanso', 'contínuo, sem paradas.']] },
];

export const estatisticasDoMes = [
  { modalidade: 'natacao', treinos: 4, tempo: '3h00', minutos: 180 },
  { modalidade: 'pedal', treinos: 5, tempo: '6h40', minutos: 400 },
  { modalidade: 'corrida', treinos: 6, tempo: '4h10', minutos: 250 },
];

export const historico = [
  { data: '22/10', modalidade: 'natacao', titulo: 'Natação técnica', duracao: '45min', feito: true },
  { data: '21/10', modalidade: 'corrida', titulo: 'Corrida leve', duracao: '30min', feito: true },
  { data: '20/10', modalidade: 'pedal', titulo: 'Pedal longo', duracao: '2h', feito: true },
  { data: '18/10', modalidade: 'natacao', titulo: 'Natação técnica', duracao: '45min', feito: false },
];

// ---------- REDE SOCIAL ----------
export const postsIniciais = [
  { id: 'p1', nome: 'Camila Rezende', cidade: 'Blumenau/SC', tempo: 'há 2 dias', curtidas: 14, curtido: false,
    texto: 'Dica pra quem tá travado na natação: foca na respiração bilateral antes de pensar em velocidade. Fez toda diferença no meu início! 🏊',
    comentarios: [
      { nome: 'Diego Hoffmann', texto: 'Verdade! Comigo foi igual.' },
      { nome: 'Henrique Volles', texto: 'Vou treinar isso amanhã, valeu!' },
    ] },
  { id: 'p2', nome: 'Rafael Tramontin', cidade: 'Blumenau/SC', tempo: 'há 3 dias', curtidas: 9, curtido: false,
    texto: 'Rolê de pedal saindo do centro até o Parque Vila Germânica nesse sábado, 7h. Quem topa? 🚴',
    comentarios: [{ nome: 'Bruna Zimmermann', texto: 'Tô dentro!' }] },
  { id: 'p3', nome: 'Thiago Vieira', cidade: 'Blumenau/SC', tempo: 'há 5 dias', curtidas: 22, curtido: false,
    texto: 'Bati meu recorde pessoal nos 10km hoje! Treinar em grupo fez toda a diferença no ritmo. 🏃‍♂️',
    comentarios: [] },
];

export const treinadores = [
  { nome: 'Prof. Marcela Dutra', modalidade: 'natacao', cidade: 'Blumenau/SC', especialidade: 'Especialista em técnica para iniciantes', nota: '★★★★★ 4,9',
    bio: 'Formada em Educação Física, 8 anos treinando nadadores iniciantes e atletas de triathlon. Foco em técnica e respiração antes de volume.',
    preco: 'R$ 80 a aula avulsa · pacote mensal sob consulta', horarios: 'Terças e quintas, 7h às 9h · Piscina Municipal de Blumenau' },
  { nome: 'Prof. André Kuhn', modalidade: 'pedal', cidade: 'Blumenau/SC', especialidade: 'Treinos de potência e prova de estrada', nota: '★★★★★ 4,8',
    bio: 'Ex-ciclista competitivo, hoje monta planilhas de potência pra quem quer evoluir no pedal sem se machucar.',
    preco: 'R$ 90 a aula avulsa · planilha mensal R$ 150', horarios: 'Segundas, quartas e sábados de manhã · Trilha da Rua Altamir / Vorstadt' },
  { nome: 'Prof. Sabrina Lopes', modalidade: 'corrida', cidade: 'Gaspar/SC', especialidade: 'Preparação para provas de 5 a 21km', nota: '★★★★★ 5,0',
    bio: 'Treinadora de corrida há 6 anos, especialista em levar corredor de 5km até a meia-maratona sem lesão.',
    preco: 'R$ 70 a aula avulsa · pacote de 8 aulas R$ 480', horarios: 'Terças, quintas e domingos de manhã · Orla de Gaspar' },
  { nome: 'Prof. Rodrigo Bittencourt', modalidade: 'triathlon', cidade: 'Blumenau/SC', especialidade: 'Montagem de plano completo pra prova', nota: '★★★★☆ 4,7',
    bio: 'Triatleta amador há 12 anos, hoje treina atletas pra provas sprint e olímpico com plano integrado das três modalidades.',
    preco: 'R$ 150 a avaliação inicial · acompanhamento mensal R$ 350', horarios: 'Agenda flexível, confirma por mensagem · Blumenau e região' },
];

// Todo mundo que aparece na busca de pessoas (matches + amigos).
export function todasAsPessoas() {
  const amigos = gruposDeAmigos.flatMap((g) => g.pessoas.map((p) => ({ ...p, modalidade: g.modalidade })));
  return [...matches.map((m) => ({ ...m, nivel: m.niveis[m.modalidade] })), ...amigos];
}

// ---------- CLUBES PARCEIROS ----------
export const clubes = [
  { id: 'tri-blumenau', nome: 'Clube Tri Blumenau', descricao: 'Grupo de treino geral multiesportivo', cidade: 'Blumenau/SC', emoji: '🏅', atletas: 48 },
  { id: 'runfast', nome: 'Assessoria RunFast', descricao: 'Assessoria especializada em corrida', cidade: 'Blumenau/SC', emoji: '🏃', atletas: 35 },
  { id: 'bike-vale', nome: 'Bike Clube Vale', descricao: 'Grupo de pedal de estrada e MTB', cidade: 'Gaspar/SC', emoji: '🚴', atletas: 27 },
  { id: 'natacao-vale', nome: 'Equipe Natação Vale', descricao: 'Treino de natação em piscina e águas abertas', cidade: 'Indaial/SC', emoji: '🏊', atletas: 22 },
];

// ---------- RECUPERAÇÃO ----------
export const checkinsIniciais = [
  { data: '08/12', energia: 4, dor: 2, descanso: false },
  { data: '07/12', energia: 3, dor: 3, descanso: false },
  { data: '06/12', energia: 2, dor: 4, descanso: true },
];

export const dicasRecuperacao = [
  '💧 Hidrate-se bem ao longo do dia, não só durante o treino.',
  '😴 Priorize o sono — é quando boa parte da adaptação ao treino acontece.',
  '🧘 Alterne treinos puxados com dias mais leves ou de descanso ativo.',
  '🩹 Dor que persiste ou piora merece avaliação de um profissional, não só descanso.',
];

// ---------- COACH ----------
// No demo o Coach não usa inteligência artificial: ele procura palavras-chave
// na sua pergunta e responde com uma dica pronta.
export const respostasCoach = [
  { palavras: ['nata', 'nadar', 'piscina', 'respira', 'agua', 'água'],
    resposta: 'Como você está no nível 1 em natação, foque em técnica antes de volume: respiração bilateral, pernada curta e educativos com prancha. Treinar com a Juliana Preiss (nível 4) pode acelerar muito sua evolução!' },
  { palavras: ['pedal', 'bike', 'bicicleta', 'pedalar'],
    resposta: 'No pedal você já é nível 3 — dá pra ajudar quem está começando! Para evoluir, inclua um treino longo em zona 2 por semana e um treino de subidas. Que tal convidar o Eduardo Bazzi?' },
  { palavras: ['corr', 'pace', 'ritmo', 'km'],
    resposta: 'Na corrida (nível 2), aumente o volume aos poucos: no máximo 10% a mais por semana. Faça a maior parte dos treinos em ritmo de conversa e um treino de tiros curtos.' },
  { palavras: ['prova', 'sprint', 'competi'],
    resposta: 'Sua prova Sprint Blumenau é em 15/12. Na última semana, diminua o volume, mantenha a intensidade baixa e treine a transição (sair da bike e correr) pelo menos uma vez.' },
  { palavras: ['dor', 'cansa', 'lesão', 'lesao', 'descanso'],
    resposta: 'Cansaço e dor fazem parte, mas escute o corpo: durma bem, hidrate-se e use a aba Recuperação para registrar como está. Se a dor persistir, procure um profissional de saúde.' },
  { palavras: ['comer', 'aliment', 'nutri', 'dieta'],
    resposta: 'Antes do treino, prefira algo leve com carboidrato (banana, pão). Depois, combine carboidrato com proteína. Para um plano detalhado, procure um nutricionista esportivo.' },
];
export const respostaPadraoCoach =
  'Boa pergunta! Posso dar dicas sobre natação, pedal, corrida, provas, recuperação e alimentação. Tente perguntar algo como "como melhorar na natação?".';

// ---------- GARMIN E TREINUS (dados simulados) ----------
export const infoApps = {
  garmin: {
    nome: 'Garmin Connect',
    emoji: '⌚',
    cor: '#007CC3',
    descricao: 'Importa automaticamente os treinos feitos no seu relógio: distância, pace, frequência cardíaca e calorias.',
  },
  treinus: {
    nome: 'Treinus',
    emoji: '📋',
    cor: '#E4572E',
    descricao: 'Traz para o calendário os treinos que sua assessoria planejou para você no Treinus.',
  },
};

// Dados que "chegariam" do relógio Garmin para os treinos já feitos (pelo id do treino).
export const dadosGarmin = {
  t1: { distancia: '1,2 km', pace: '2:12 /100m', fc: '138 bpm', calorias: '310 kcal' },
  t2: { distancia: '5,0 km', pace: '6:24 /km', fc: '152 bpm', calorias: '360 kcal' },
  t3: { distancia: '40,3 km', pace: '30,1 km/h', fc: '141 bpm', calorias: '890 kcal' },
  t5: { distancia: '0,8 km', pace: '2:08 /100m', fc: '135 bpm', calorias: '220 kcal' },
  t6: { distancia: '70,4 km', pace: '29,6 km/h', fc: '139 bpm', calorias: '1.540 kcal' },
  t7: { distancia: '8,1 km', pace: '6:02 /km', fc: '158 bpm', calorias: '590 kcal' },
};

// Quem planejou cada treino no Treinus.
export const assessoriaTreinus = { nome: 'Assessoria RunFast', treinador: 'Prof. Sabrina Lopes' };
