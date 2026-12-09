// VALIDAÇÕES DO CADASTRO (CPF e data de nascimento)

// Deixa só os números: "123.456.789-09" -> "12345678909"
export const soNumeros = (t = '') => t.replace(/\D/g, '');

// Coloca a máscara enquanto a pessoa digita: 000.000.000-00
export function mascaraCpf(t) {
  const n = soNumeros(t).slice(0, 11);
  return n.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

// Confere os 2 dígitos verificadores do CPF.
export function cpfValido(t) {
  const c = soNumeros(t);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const digito = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) soma += parseInt(base[i], 10) * (base.length + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(c.slice(0, 9)) === parseInt(c[9], 10) && digito(c.slice(0, 10)) === parseInt(c[10], 10);
}

// Máscara da data: DD/MM/AAAA
export function mascaraData(t) {
  const n = soNumeros(t).slice(0, 8);
  return n.replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
}

// "25/03/1994" -> "1994-03-25" (ou null se a data não existir ou a idade for estranha)
export function dataParaIso(t) {
  const m = (t || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [_, d, mes, a] = m.map(Number);
  const data = new Date(a, mes - 1, d);
  if (data.getFullYear() !== a || data.getMonth() !== mes - 1 || data.getDate() !== d) return null;
  const idade = (Date.now() - data.getTime()) / (365.25 * 24 * 3600 * 1000);
  if (idade < 13 || idade > 100) return null;
  return `${a}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
