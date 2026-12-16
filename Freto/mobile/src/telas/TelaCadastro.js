import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import { useAuth } from '../contextos/AuthContext';

export default function TelaCadastro({ navigation }) {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState('CLIENTE');
  const [carregando, setCarregando] = useState(false);

  async function lidarComCadastro() {
    if (!nome.trim() || !email.trim() || !telefone.trim() || senha.length < 6) {
      Alert.alert('Atenção', 'Preencha todos os campos (senha mínima de 6 caracteres).');
      return;
    }

    try {
      setCarregando(true);
      await cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        senha,
        perfil,
      });
    } catch (erro) {
      const mensagem = erro.response?.data?.erro || 'Erro ao criar conta.';
      Alert.alert('Erro no Cadastro', mensagem);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      <CabecalhoMarca subtitulo="Crie sua conta no Fretô  " />

      <View style={estilos.formulario}>
        <Text style={estilos.rotulo}>Como deseja usar o aplicativo?</Text>
        <View style={estilos.seletorPerfil}>
          <TouchableOpacity
            style={[estilos.opcaoPerfil, perfil === 'CLIENTE' && estilos.opcaoAtiva]}
            onPress={() => setPerfil('CLIENTE')}
          >
            <Text style={[estilos.textoOpcao, perfil === 'CLIENTE' && estilos.textoOpcaoAtiva]}>
              Quero Contratar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[estilos.opcaoPerfil, perfil === 'MOTORISTA' && estilos.opcaoAtiva]}
            onPress={() => setPerfil('MOTORISTA')}
          >
            <Text style={[estilos.textoOpcao, perfil === 'MOTORISTA' && estilos.textoOpcaoAtiva]}>
              Faço Carretos
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={estilos.rotulo}>Nome completo</Text>
        <TextInput
          style={estilos.campo}
          placeholder="Ex.: João da Silva"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={estilos.rotulo}>E-mail</Text>
        <TextInput
          style={estilos.campo}
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={estilos.rotulo}>Telefone / WhatsApp</Text>
        <TextInput
          style={estilos.campo}
          placeholder="(71) 99999-0000"
          keyboardType="phone-pad"
          value={telefone}
          onChangeText={setTelefone}
        />

        <Text style={estilos.rotulo}>Senha (mínimo 6 caracteres)</Text>
        <TextInput
          style={estilos.campo}
          placeholder="Crie uma senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />

        <TouchableOpacity
          style={estilos.botaoPrincipal}
          onPress={lidarComCadastro}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={estilos.textoBotao}>Criar Conta</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={estilos.linkVoltar} onPress={() => navigation.goBack()}>
          <Text style={estilos.textoLink}>Já tenho conta — Voltar para o Login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  formulario: { padding: 24 },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  seletorPerfil: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  opcaoPerfil: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  opcaoAtiva: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  textoOpcao: { fontWeight: '600', color: '#374151' },
  textoOpcaoAtiva: { color: '#FFFFFF' },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 14,
  },
  botaoPrincipal: {
    backgroundColor: '#1E3A8A',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotao: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  linkVoltar: { marginTop: 18, alignItems: 'center' },
  textoLink: { color: '#1E3A8A', fontWeight: '600' },
});