import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import { obterDetalhesCategoria } from './TelaBuscaCarretos';
import api from '../servicos/api';

export default function TelaPainelMotorista({ navigation }) {
  const [meuAnuncio, setMeuAnuncio] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [alterandoStatus, setAlterandoStatus] = useState(false);

  async function carregarMeuAnuncio() {
    try {
      setCarregando(true);
      const resposta = await api.get('/carretos/meu-anuncio');
      setMeuAnuncio(resposta.data);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível carregar os dados do seu serviço.');
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarMeuAnuncio();
    }, [])
  );

  async function alternarDisponibilidade(novoValor) {
    if (!meuAnuncio) return;

    try {
      setAlterandoStatus(true);
      const resposta = await api.patch(`/carretos/${meuAnuncio.id}/disponibilidade`, {
        disponivel: novoValor,
      });
      setMeuAnuncio(resposta.data);
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.erro || 'Falha ao mudar disponibilidade.');
    } finally {
      setAlterandoStatus(false);
    }
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={{ paddingBottom: 30 }}>
      <CabecalhoMarca subtitulo="Painel do Prestador de Carretos" />

      {carregando ? (
        <View style={estilos.centralizado}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      ) : !meuAnuncio ? (
        <View style={estilos.cartaoVazio}>
          <Ionicons name="add-circle-outline" size={54} color="#1E3A8A" />
          <Text style={estilos.tituloVazio}>Você ainda não cadastrou seu carreto</Text>
          <Text style={estilos.textoVazio}>
            Cadastre seu Carrinho de Mão, Moto, Utilitário, Caminhonete ou Caminhão para aparecer nas buscas dos clientes.
          </Text>

          <TouchableOpacity
            style={estilos.botaoPrincipal}
            onPress={() => navigation.navigate('TelaFormVeiculo', { anuncio: null })}
          >
            <Text style={estilos.textoBotao}>Cadastrar Meu Serviço</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={estilos.conteudo}>
          {/* Cartão de Controle Rápido: Disponível / Ocupado */}
          <View
            style={[
              estilos.cartaoStatus,
              meuAnuncio.disponivel ? estilos.fundoDisponivel : estilos.fundoOcupado,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={estilos.rotuloStatus}>Status Atual nas Buscas</Text>
              <Text
                style={[
                  estilos.valorStatus,
                  { color: meuAnuncio.disponivel ? '#065F46' : '#991B1B' },
                ]}
              >
                {meuAnuncio.disponivel ? 'DISPONÍVEL' : 'OCUPADO'}
              </Text>
              <Text style={estilos.dicaStatus}>
                {meuAnuncio.disponivel
                  ? 'Clientes na sua cidade podem solicitar reserva agora.'
                  : 'Seu anúncio está oculto das buscas enquanto estiver ocupado.'}
              </Text>
            </View>

            {alterandoStatus ? (
              <ActivityIndicator size="small" color="#1E3A8A" />
            ) : (
              <Switch
                value={meuAnuncio.disponivel}
                onValueChange={alternarDisponibilidade}
                trackColor={{ false: '#FCA5A5', true: '#6EE7B7' }}
                thumbColor={meuAnuncio.disponivel ? '#059669' : '#DC2626'}
              />
            )}
          </View>

          {/* Resumo do Anúncio Cadastrado */}
          <View style={estilos.cartaoResumo}>
            <View style={estilos.linhaCategoria}>
              <Ionicons
                name={obterDetalhesCategoria(meuAnuncio.tipo_veiculo).icone}
                size={22}
                color="#1E3A8A"
              />
              <Text style={estilos.textoCategoria}>
                {obterDetalhesCategoria(meuAnuncio.tipo_veiculo).rotulo}
              </Text>
            </View>

            <Text style={estilos.modelo}>{meuAnuncio.modelo_veiculo}</Text>
            <Text style={estilos.detalhe}>Cidade de atuação: {meuAnuncio.cidade}</Text>
            <Text style={estilos.detalhe}>Capacidade máxima: {meuAnuncio.capacidade_kg} kg</Text>
            <Text style={estilos.preco}>
              Valor base: R$ {Number(meuAnuncio.valor_base).toFixed(2).replace('.', ',')}
            </Text>

            {meuAnuncio.descricao ? (
              <Text style={estilos.descricao}>"{meuAnuncio.descricao}"</Text>
            ) : null}

            <TouchableOpacity
              style={estilos.botaoEditar}
              onPress={() => navigation.navigate('TelaFormVeiculo', { anuncio: meuAnuncio })}
            >
              <Ionicons name="create-outline" size={18} color="#FFFFFF" />
              <Text style={estilos.textoBotao}>Editar ou Excluir Anúncio</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  centralizado: { marginTop: 60, alignItems: 'center' },
  conteudo: { padding: 18 },
  cartaoVazio: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 24,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tituloVazio: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginTop: 12, textAlign: 'center' },
  textoVazio: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginVertical: 12 },
  cartaoStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 14,
    marginBottom: 18,
    borderWidth: 1,
  },
  fundoDisponivel: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  fundoOcupado: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  rotuloStatus: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  valorStatus: { fontSize: 22, fontWeight: 'bold', marginVertical: 2 },
  dicaStatus: { fontSize: 12, color: '#4B5563', paddingRight: 10 },
  cartaoResumo: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  linhaCategoria: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  textoCategoria: { fontSize: 14, fontWeight: 'bold', color: '#1E3A8A' },
  modelo: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 6 },
  detalhe: { fontSize: 14, color: '#4B5563', marginBottom: 4 },
  preco: { fontSize: 17, fontWeight: 'bold', color: '#059669', marginTop: 6 },
  descricao: { fontSize: 14, fontStyle: 'italic', color: '#6B7280', marginTop: 8 },
  botaoPrincipal: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 8,
  },
  botaoEditar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1E3A8A',
    padding: 14,
    borderRadius: 10,
    marginTop: 18,
  },
  textoBotao: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
});