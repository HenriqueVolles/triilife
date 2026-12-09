// Deixa qualquer tela abrir a tela "Conta" (ex.: o botão "⚙️ Conta" do Perfil).
import { createContext, useContext } from 'react';
export const ContextoAbrirConta = createContext(() => {});
export const useAbrirConta = () => useContext(ContextoAbrirConta);
