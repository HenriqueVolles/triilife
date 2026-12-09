// CONEXÕES COM OUTROS APPS (Garmin e Treinus) — SIMULADAS NO DEMO
// Usamos um "Contexto" do React: é uma forma de várias telas
// compartilharem a mesma informação. Assim, quando você conecta o Garmin
// no Perfil, a tela de Treinos fica sabendo na hora.
import { createContext, useContext, useState } from 'react';
import { temDadosReais, atualizadoEm } from './garminReal';

const ContextoConexoes = createContext(null);

const inicial = { conectado: false, conectando: false, ultimaSync: null };

export function ProvedorConexoes({ children }) {
  // Se já existem dados reais do Garmin, ele começa conectado.
  const garminInicial = temDadosReais ? { conectado: true, conectando: false, ultimaSync: atualizadoEm, real: true } : inicial;
  const [apps, setApps] = useState({ garmin: garminInicial, treinus: inicial });

  function horaAgora() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // Finge que está conectando por 1,5 segundo e depois marca como conectado.
  function conectar(app) {
    setApps((a) => ({ ...a, [app]: { ...a[app], conectando: true } }));
    setTimeout(() => {
      setApps((a) => ({ ...a, [app]: { conectado: true, conectando: false, ultimaSync: horaAgora() } }));
    }, 1500);
  }

  function desconectar(app) {
    setApps((a) => ({ ...a, [app]: inicial }));
  }

  function sincronizar(app) {
    setApps((a) => ({ ...a, [app]: { ...a[app], ultimaSync: horaAgora() } }));
  }

  return (
    <ContextoConexoes.Provider value={{ apps, conectar, desconectar, sincronizar }}>
      {children}
    </ContextoConexoes.Provider>
  );
}

// Use isto dentro de uma tela: const { apps, conectar } = useConexoes();
export function useConexoes() {
  return useContext(ContextoConexoes);
}
