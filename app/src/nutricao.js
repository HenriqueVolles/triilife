// CÁLCULOS DA ALIMENTAÇÃO
// Fórmulas gerais usadas em nutrição esportiva. São estimativas, não uma prescrição.

// Gasto aproximado de cada modalidade (MET = quantas vezes o gasto em repouso).
const MET = { natacao: 8, pedal: 7.5, corrida: 9.5 };

// Converte "1h20" ou "45min" em minutos.
export function emMinutos(texto = '') {
  const h = texto.match(/(\d+)h/);
  const m = texto.match(/(\d+)min/) || texto.match(/h(\d+)/);
  return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0);
}

// Gasto em repouso (fórmula de Mifflin-St Jeor).
function gastoBasal({ peso, altura, idade, sexo }) {
  return 10 * peso + 6.25 * altura - 5 * idade + (sexo === 'f' ? -161 : 5);
}

// Tipo do dia conforme o treino.
export function tipoDoDia(treino) {
  if (!treino || !treino.modalidade) return { id: 'descanso', nome: 'Dia de descanso', emoji: '😴' };
  const min = emMinutos(treino.duracao);
  if (min >= 90) return { id: 'longo', nome: 'Treino longo', emoji: '🔥', minutos: min };
  if (min >= 60) return { id: 'moderado', nome: 'Treino moderado', emoji: '💪', minutos: min };
  return { id: 'leve', nome: 'Treino leve', emoji: '🙂', minutos: min };
}

// Carboidrato por kg de peso, conforme o dia (g/kg).
const carboPorKg = { descanso: 3.5, leve: 5, moderado: 6, longo: 7.5 };

// Monta as metas do dia: calorias, carboidrato, proteína, gordura e água.
export function metasDoDia(dados, treino) {
  const dia = tipoDoDia(treino);
  const basal = gastoBasal(dados);
  const gastoTreino = treino?.modalidade ? Math.round((MET[treino.modalidade] * dados.peso * dia.minutos) / 60) : 0;
  let kcal = basal * 1.35 + gastoTreino; // 1,35 = rotina do dia a dia sem contar o treino
  if (dados.objetivo === 'perder') kcal *= 0.85;
  if (dados.objetivo === 'ganhar') kcal *= 1.1;
  kcal = Math.round(kcal / 10) * 10;

  const carbo = Math.round(dados.peso * carboPorKg[dia.id] * (dados.objetivo === 'perder' ? 0.85 : 1));
  const proteina = Math.round(dados.peso * (dados.objetivo === 'perder' ? 2.0 : 1.8));
  const gordura = Math.max(Math.round((kcal - carbo * 4 - proteina * 4) / 9), Math.round(dados.peso * 0.8));
  const agua = Math.round((dados.peso * 35 + (dia.minutos || 0) * 10) / 100) / 10; // litros

  return { dia, kcal, carbo, proteina, gordura, agua, gastoTreino };
}

// Refeições do dia, organizadas em volta do horário do treino.
// Cada refeição tem uma fatia das calorias (parte) e sugestões de comida.
const R = {
  cafe: { nome: 'Café da manhã', emoji: '☕', ideias: ['Pão integral com ovos mexidos e uma fruta', 'Tapioca com queijo branco e café com leite', 'Iogurte natural com aveia, banana e mel'] },
  almoco: { nome: 'Almoço', emoji: '🍛', ideias: ['Arroz, feijão, frango grelhado e salada à vontade', 'Batata-doce, carne magra, legumes refogados', 'Macarrão integral com carne moída e salada'] },
  lanche: { nome: 'Lanche da tarde', emoji: '🍎', ideias: ['Fruta com castanhas', 'Sanduíche natural de frango', 'Iogurte com granola'] },
  jantar: { nome: 'Jantar', emoji: '🍽️', ideias: ['Omelete com legumes e arroz', 'Peixe, purê de batata e salada', 'Frango, quinoa ou arroz e legumes'] },
  ceia: { nome: 'Ceia (opcional)', emoji: '🌙', ideias: ['Iogurte natural ou um copo de leite', 'Queijo branco com uma fruta pequena'] },
  pre: { nome: 'Pré-treino', emoji: '⚡', dica: '30 a 60 min antes. Leve, rico em carboidrato e pouca gordura/fibra.',
    ideias: ['Banana com mel ou pasta de amendoim', 'Pão branco com geleia', 'Tapioca com mel'] },
  pos: { nome: 'Pós-treino', emoji: '🔄', dica: 'Até 1h depois. Carboidrato para repor energia + proteína para recuperar o músculo.',
    ideias: ['Vitamina de banana com leite e aveia', 'Pão com ovos e suco de fruta', 'Iogurte com fruta e granola'] },
};

// Em que horário o treino acontece -> ordem das refeições e fatia de cada uma.
const planos = {
  descanso: [['cafe', 0.25], ['almoco', 0.32], ['lanche', 0.15], ['jantar', 0.23], ['ceia', 0.05]],
  manha: [['pre', 0.08], ['pos', 0.22], ['almoco', 0.30], ['lanche', 0.15], ['jantar', 0.25]],
  tarde: [['cafe', 0.22], ['almoco', 0.28], ['pre', 0.12], ['pos', 0.13], ['jantar', 0.25]],
  noite: [['cafe', 0.22], ['almoco', 0.28], ['lanche', 0.12], ['pre', 0.10], ['pos', 0.28]],
};

// Onde fica cada refeição no dia (para mostrar a hora aproximada).
const horarios = {
  descanso: ['7h', '12h', '16h', '19h30', '22h'],
  manha: ['6h', '8h', '12h30', '16h', '19h30'],
  tarde: ['7h30', '12h', '16h', '18h30', '20h30'],
  noite: ['7h30', '12h', '15h30', '18h', '21h'],
};

export function refeicoesDoDia(metas, horario) {
  const chave = metas.dia.id === 'descanso' ? 'descanso' : horario;
  const lista = planos[chave].map(([id, parte], i) => {
    const r = R[id];
    // Antes e depois do treino concentram mais carboidrato; jantar e ceia, menos.
    const pesoCarbo = id === 'pre' || id === 'pos' ? 1.35 : id === 'ceia' || (id === 'jantar' && chave !== 'noite') ? 0.75 : 1;
    const pesoProt = id === 'pre' ? 0.4 : id === 'pos' ? 1.3 : 1;
    // O jantar depois do treino da noite vira o pós-treino.
    const nome = chave === 'noite' && id === 'pos' ? 'Jantar pós-treino' : r.nome;
    return {
      id, nome, emoji: r.emoji, dica: r.dica, ideias: r.ideias,
      hora: horarios[chave][i],
      kcal: Math.round((metas.kcal * parte) / 10) * 10,
      proteina: metas.proteina * parte * pesoProt,
      carboBruto: metas.carbo * parte * pesoCarbo,
    };
  });
  // Ajusta para a soma das refeições bater com a meta do dia.
  const somaC = lista.reduce((s, r) => s + r.carboBruto, 0);
  const somaP = lista.reduce((s, r) => s + r.proteina, 0);
  return lista.map(({ carboBruto, ...r }) => ({
    ...r,
    carbo: Math.round((carboBruto * metas.carbo) / somaC),
    proteina: Math.round((r.proteina * metas.proteina) / somaP),
  }));
}

// Dica extra para treinos longos.
export function dicaDuranteTreino(metas) {
  if (metas.dia.id !== 'longo') return null;
  return `Treino de ${metas.dia.minutos} min: depois da 1ª hora, consuma 30 a 60 g de carboidrato por hora (gel, banana, isotônico) e beba 400 a 800 ml de água por hora.`;
}
