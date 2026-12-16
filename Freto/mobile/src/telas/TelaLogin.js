import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import { useAuth } from '../contextos/AuthContext';

export default function TelaLogin({ navigation }) {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function lidarComLogin() {
    if (!email.trim() || !senha) {
      Alert.alert('Atenção', 'Preencha seu e-mail e senha.');
      return;
    }

    try {
      setCarregando(true);
      await entrar(email.trim(), senha);
    } catch (erro) {
      const mensagem = erro.response?.data?.erro || 'Não foi possível conectar ao servidor.';
      Alert.alert('Erro no Login', mensagem);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={estilos.tela}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <CabecalhoMarca subtitulo="Carretos e entregas rápidas na sua cidade" />

      <View style={estilos.formulario}>
        <Text style={estilos.titulo}>Entrar na conta</Text>

        <Text style={estilos.rotulo}>E-mail</Text>
        <TextInput
          style={estilos.campo}
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={estilos.rotulo}>Senha</Text>
        <TextInput
          style={estilos.campo}
          placeholder="Digite sua senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
        />

        <TouchableOpacity
          style={estilos.botaoPrincipal}
          onPress={lidarComLogin}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={estilos.textoBotao}>Entrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={estilos.linkCadastro}
          onPress={() => navigation.navigate('TelaCadastro')}
        >
          <Text style={estilos.textoLink}>
            Ainda não tem conta? <Text style={estilos.destaqueLink}>Cadastre-se</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  formulario: { padding: 24, marginTop: 12 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', marginBottom: 20 },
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
  botaoPrincipal: {
    backgroundColor: '#1E3A8A',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotao: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  linkCadastro: { marginTop: 20, alignItems: 'center' },
  textoLink: { fontSize: 14, color: '#4B5563' },
  destaqueLink: { color: '#1E3A8A', fontWeight: 'bold' },
});