// INFORMAÇÕES DO APP (aparecem na tela "Conta")
// Preencha o e-mail de suporte quando tiver um. Vazio = o botão "Falar com o suporte" fica escondido.
export const SUPORTE_EMAIL = '';
export const SUPORTE_INSTAGRAM = ''; // ex.: 'trilife.app' (sem @)
export const VERSAO = '1.1.0';

// PLANOS (ainda não cobra nada e nada fica bloqueado no app: só mostra como vai ser).
// Free: para conhecer e achar parceiros. Pro: a experiência completa.
// "curto" = texto pequeno usado na tela de apresentação.
export const planoFree = {
  nome: 'Tri Life Free',
  beneficios: [
    { texto: 'Perfil com seus níveis de 1 a 5 em natação, pedal e corrida', curto: 'Perfil e níveis' },
    { texto: 'Buscar atletas e ajudantes na sua cidade', curto: 'Achar parceiros' },
    { texto: 'Até 3 pedidos de treino em dupla por mês', curto: '3 duplas por mês' },
    { texto: 'Ver o feed da rede social e curtir os posts', curto: 'Ver o feed' },
  ],
};

export const planoPro = {
  nome: 'Tri Life Pro',
  preco: 'R$ 19,90/mês',
  beneficios: [
    { texto: 'Treinos em dupla sem limite e calendário completo da semana', curto: 'Duplas sem limite' },
    { texto: 'Rede social completa: postar treinos, comentar e participar de grupos e clubes', curto: 'Postar e grupos' },
    { texto: 'Coach com planos de treino personalizados', curto: 'Coach pessoal' },
    { texto: 'Plano alimentar completo para cada dia de treino', curto: 'Alimentação' },
    { texto: 'Estatísticas de evolução e do Garmin', curto: 'Estatísticas' },
    { texto: 'Mapa de atletas e filtros avançados', curto: 'Mapa e filtros' },
  ],
};

export const perguntasFrequentes = [
  { p: 'Como funciona o match de treino?',
    r: 'Comparamos o seu nível (1 a 5) em natação, pedal e corrida com o de outros atletas da sua cidade. Quanto mais parecido o nível e a disponibilidade, maior a compatibilidade.' },
  { p: 'Como mudo meu nível ou minha cidade?',
    r: 'Em Conta > Editar perfil. Seja honesto: o nível certo faz os treinos em dupla renderem mais.' },
  { p: 'Como conecto meu Garmin?',
    r: 'No Perfil, em "Apps conectados". Os treinos feitos no relógio aparecem na aba Treinos.' },
  { p: 'Como a Alimentação calcula as refeições?',
    r: 'Usamos seu peso, altura, idade e objetivo para estimar o gasto do dia, e somamos o gasto dos treinos marcados. Os carboidratos sobem nos dias de treino longo e as refeições se organizam em volta do horário do treino.' },
  { p: 'Meus dados estão seguros?',
    r: 'Sua senha é guardada criptografada e só você pode alterar o seu perfil. Outros atletas logados veem só nome, cidade, níveis, disponibilidade e contato.' },
  { p: 'Esqueci minha senha. E agora?',
    r: 'Na tela de entrar, digite seu e-mail e toque em "Esqueci minha senha". Abra o link no celular e escolha uma senha nova.' },
];

export const textoPrivacidade =
  'O Tri Life guarda apenas o que você informa no perfil (nome, cidade, frase, níveis, disponibilidade e contato) e o seu e-mail de login. ' +
  'Esses dados ficam num banco de dados protegido e só atletas com conta conseguem ver o seu perfil. ' +
  'Os dados de alimentação (peso, altura, idade) ficam salvos só no seu celular. ' +
  'Você pode apagar sua conta e todos os seus dados a qualquer momento em Conta > Excluir conta.';

export const textoTermos =
  'O Tri Life é uma comunidade para encontrar parceiros de treino. Respeite os outros atletas, combine treinos em locais seguros e não compartilhe dados de outras pessoas. ' +
  'As sugestões de treino e de alimentação são gerais e educativas: não substituem a orientação de um médico, nutricionista ou treinador.';
