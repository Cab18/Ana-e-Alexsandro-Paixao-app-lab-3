import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import { useAuth } from '../contextos/AuthContext';
import api from '../servicos/api';

export default function TelaPerfil() {
  const { usuarioLogado, atualizarDadosUsuario, sair } = useAuth();
  const [nome, setNome] = useState(usuarioLogado?.nome || '');
  const [telefone, setTelefone] = useState(usuarioLogado?.telefone || '');
  const [salvando, setSalvando] = useState(false);

  async function salvarPerfil() {
    if (!nome.trim() || !telefone.trim()) {
      Alert.alert('Atenção', 'Nome e telefone são obrigatórios.');
      return;
    }

    try {
      setSalvando(true);
      const resposta = await api.put('/autenticacao/perfil', {
        nome: nome.trim(),
        telefone: telefone.trim(),
      });
      await atualizarDadosUsuario(resposta.data.usuario);
      Alert.alert('Sucesso', 'Dados do perfil atualizados!');
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.erro || 'Erro ao atualizar perfil.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={estilos.tela}>
      <CabecalhoMarca subtitulo="Configurações da sua conta" />

      <View style={estilos.conteudo}>
        <View style={estilos.cartaoPerfil}>
          <Text style={estilos.etiquetaPerfil}>
            Perfil: {usuarioLogado?.perfil === 'MOTORISTA' ? 'Prestador de Carretos' : 'Cliente'}
          </Text>
          <Text style={estilos.emailTexto}>{usuarioLogado?.email}</Text>
        </View>

        <Text style={estilos.rotulo}>Nome</Text>
        <TextInput style={estilos.campo} value={nome} onChangeText={setNome} />

        <Text style={estilos.rotulo}>Telefone / WhatsApp</Text>
        <TextInput
          style={estilos.campo}
          value={telefone}
          onChangeText={setTelefone}
          keyboardType="phone-pad"
        />

        <TouchableOpacity style={estilos.botaoSalvar} onPress={salvarPerfil} disabled={salvando}>
          {salvando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={estilos.textoBotao}>Salvar Alterações</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={estilos.botaoSair} onPress={sair}>
          <Text style={estilos.textoBotaoSair}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  conteudo: { padding: 20 },
  cartaoPerfil: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  etiquetaPerfil: { fontWeight: 'bold', color: '#1E3A8A', fontSize: 15 },
  emailTexto: { color: '#6B7280', marginTop: 4 },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  botaoSalvar: {
    backgroundColor: '#1E3A8A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotao: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  botaoSair: {
    marginTop: 24,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DC2626',
    alignItems: 'center',
  },
  textoBotaoSair: { color: '#DC2626', fontWeight: 'bold', fontSize: 16 },
});