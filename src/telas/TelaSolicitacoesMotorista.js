import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import api from '../servicos/api';

const CORES_STATUS = {
  PENDENTE: { fundo: '#FEF3C7', texto: '#92400E' },
  ACEITA: { fundo: '#DBEAFE', texto: '#1E40AF' },
  CONCLUIDA: { fundo: '#D1FAE5', texto: '#065F46' },
  CANCELADA: { fundo: '#FEE2E2', texto: '#991B1B' },
};

export default function TelaSolicitacoesMotorista() {
  const [listaSolicitacoes, setListaSolicitacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarSolicitacoes() {
    try {
      setCarregando(true);
      const resposta = await api.get('/reservas');
      setListaSolicitacoes(resposta.data);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível carregar as solicitações.');
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarSolicitacoes();
    }, [])
  );

  async function atualizarStatusReserva(reservaId, novoStatus) {
    try {
      await api.patch(`/reservas/${reservaId}/status`, { status: novoStatus });
      const mensagemSucesso =
        novoStatus === 'ACEITA'
          ? 'Solicitação aceita! Entre em contato com o cliente.'
          : novoStatus === 'CONCLUIDA'
          ? 'Carreto concluído! Seu status voltou para DISPONÍVEL.'
          : 'Solicitação recusada. Seu status voltou para DISPONÍVEL.';

      Alert.alert('Atualizado', mensagemSucesso);
      carregarSolicitacoes();
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.erro || 'Não foi possível atualizar o status.');
    }
  }

  function renderizarSolicitacao({ item }) {
    const estiloStatus = CORES_STATUS[item.status] || CORES_STATUS.PENDENTE;

    return (
      <View style={estilos.cartao}>
        <View style={estilos.topoCartao}>
          <Text style={estilos.nomeCliente}>Cliente: {item.nome_cliente}</Text>
          <View style={[estilos.badgeStatus, { backgroundColor: estiloStatus.fundo }]}>
            <Text style={[estilos.textoStatus, { color: estiloStatus.texto }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={estilos.linhaInfo}>Telefone: {item.telefone_cliente}</Text>
        <Text style={estilos.linhaInfo}>Origem: {item.endereco_origem}</Text>
        <Text style={estilos.linhaInfo}>Destino: {item.endereco_destino}</Text>
        <Text style={estilos.linhaInfo}>
          Data/Hora: {String(item.data_agendada).slice(0, 16).replace('T', ' ')}
        </Text>
        {item.observacoes ? <Text style={estilos.obs}>Carga: {item.observacoes}</Text> : null}

        {item.status === 'PENDENTE' && (
          <View style={estilos.barraAcoes}>
            <TouchableOpacity
              style={estilos.botaoAceitar}
              onPress={() => atualizarStatusReserva(item.id, 'ACEITA')}
            >
              <Text style={estilos.textoBotaoBranco}>Aceitar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoRecusar}
              onPress={() => atualizarStatusReserva(item.id, 'CANCELADA')}
            >
              <Text style={estilos.textoBotaoRecusar}>Recusar</Text>
            </TouchableOpacity>
          </View>
        )}

        {item.status === 'ACEITA' && (
          <TouchableOpacity
            style={[estilos.botaoAceitar, { marginTop: 12, backgroundColor: '#059669' }]}
            onPress={() => atualizarStatusReserva(item.id, 'CONCLUIDA')}
          >
            <Text style={estilos.textoBotaoBranco}>Finalizar e Liberar Agenda</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={estilos.tela}>
      <CabecalhoMarca subtitulo="Pedidos de carreto recebidos" />

      {carregando ? (
        <View style={estilos.centralizado}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      ) : (
        <FlatList
          data={listaSolicitacoes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderizarSolicitacao}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <Text style={estilos.vazio}>Nenhuma solicitação recebida até o momento.</Text>
          }
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  centralizado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  topoCartao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nomeCliente: { fontSize: 16, fontWeight: 'bold', color: '#111827', flex: 1 },
  badgeStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  textoStatus: { fontSize: 12, fontWeight: 'bold' },
  linhaInfo: { fontSize: 14, color: '#4B5563', marginBottom: 3 },
  obs: { fontSize: 13, fontStyle: 'italic', color: '#6B7280', marginTop: 4 },
  barraAcoes: { flexDirection: 'row', gap: 10, marginTop: 12 },
  botaoAceitar: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoBranco: { color: '#FFFFFF', fontWeight: 'bold' },
  botaoRecusar: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#DC2626',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoRecusar: { color: '#DC2626', fontWeight: 'bold' },
  vazio: { textAlign: 'center', color: '#6B7280', marginTop: 40, fontSize: 15 },
});