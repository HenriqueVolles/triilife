// INFORMAÇÕES DO APP (aparecem na tela "Conta")
// Preencha o e-mail de suporte quando tiver um. Vazio = o botão "Falar com o suporte" fica escondido.
export const SUPORTE_EMAIL = '';
export const SUPORTE_INSTAGRAM = ''; // ex.: 'trilife.app' (sem @)
export const VERSAO = '1.1.0';

// Plano pago (ainda não cobra nada: só mostra como seria).
export const planoPro = {
  nome: 'Tri Life Pro',
  preco: 'R$ 19,90/mês',
  beneficios: [
    'Plano alimentar completo para cada dia de treino',
    'Matches ilimitados e filtros avançados',
    'Estatísticas detalhadas do Garmin',
    'Coach com planos de treino personalizados',
    'Sem anúncios',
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
