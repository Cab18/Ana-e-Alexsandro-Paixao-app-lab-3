import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../servicos/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  useEffect(() => {
    async function carregarSessaoSalva() {
      try {
        const usuarioArmazenado = await AsyncStorage.getItem('@freto:usuario');
        const tokenArmazenado = await AsyncStorage.getItem('@freto:token');

        if (usuarioArmazenado && tokenArmazenado) {
          setUsuarioLogado(JSON.parse(usuarioArmazenado));
        }
      } catch (erro) {
        console.log('Erro ao restaurar sessão:', erro);
      } finally {
        setCarregandoSessao(false);
      }
    }

    carregarSessaoSalva();
  }, []);

  async function entrar(email, senha) {
    const resposta = await api.post('/autenticacao/login', { email, senha });
    const { usuario, token } = resposta.data;

    await AsyncStorage.setItem('@freto:token', token);
    await AsyncStorage.setItem('@freto:usuario', JSON.stringify(usuario));
    setUsuarioLogado(usuario);
  }

  async function cadastrar(dadosCadastro) {
    const resposta = await api.post('/autenticacao/cadastrar', dadosCadastro);
    const { usuario, token } = resposta.data;

    await AsyncStorage.setItem('@freto:token', token);
    await AsyncStorage.setItem('@freto:usuario', JSON.stringify(usuario));
    setUsuarioLogado(usuario);
  }

  async function atualizarDadosUsuario(novosDados) {
    await AsyncStorage.setItem('@freto:usuario', JSON.stringify(novosDados));
    setUsuarioLogado(novosDados);
  }

  async function sair() {
    await AsyncStorage.removeItem('@freto:token');
    await AsyncStorage.removeItem('@freto:usuario');
    setUsuarioLogado(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuarioLogado,
        carregandoSessao,
        entrar,
        cadastrar,
        atualizarDadosUsuario,
        sair,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}