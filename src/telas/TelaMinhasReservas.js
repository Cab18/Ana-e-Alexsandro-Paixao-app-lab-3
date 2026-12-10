import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import { obterDetalhesCategoria } from './TelaBuscaCarretos';
import api from '../servicos/api';

const CORES_STATUS = {
  PENDENTE: { fundo: '#FEF3C7', texto: '#92400E' },
  ACEITA: { fundo: '#DBEAFE', texto: '#1E40AF' },
  CONCLUIDA: { fundo: '#D1FAE5', texto: '#065F46' },
  CANCELADA: { fundo: '#FEE2E2', texto: '#991B1B' },
};

export default function TelaMinhasReservas() {
  const [listaReservas, setListaReservas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Estados para o modal de edição
  const [modalVisivel, setModalVisivel] = useState(false);
  const [reservaEditando, setReservaEditando] = useState(null);
  const [origemEdit, setOrigemEdit] = useState('');
  const [destinoEdit, setDestinoEdit] = useState('');
  const [dataEdit, setDataEdit] = useState('');
  const [obsEdit, setObsEdit] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  async function carregarReservas() {
    try {
      setCarregando(true);
      const resposta = await api.get('/reservas');
      setListaReservas(resposta.data);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível carregar suas reservas.');
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarReservas();
    }, [])
  );

  function abrirModalEdicao(reserva) {
    setReservaEditando(reserva);
    setOrigemEdit(reserva.endereco_origem);
    setDestinoEdit(reserva.endereco_destino);
    setDataEdit(String(reserva.data_agendada).slice(0, 16).replace('T', ' '));
    setObsEdit(reserva.observacoes || '');
    setModalVisivel(true);
  }

  async function salvarEdicaoReserva() {
    if (!origemEdit.trim() || !destinoEdit.trim() || !dataEdit.trim()) {
      Alert.alert('Atenção', 'Preencha origem, destino e data.');
      return;
    }

    try {
      setSalvandoEdicao(true);
      await api.put(`/reservas/${reservaEditando.id}`, {
        endereco_origem: origemEdit.trim(),
        endereco_destino: destinoEdit.trim(),
        data_agendada: dataEdit.trim(),
        observacoes: obsEdit.trim(),
      });
      setModalVisivel(false);
      Alert.alert('Sucesso', 'Reserva atualizada!');
      carregarReservas();
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.erro || 'Falha ao editar reserva.');
    } finally {
      setSalvandoEdicao(false);
    }
  }

  function confirmarCancelamento(reservaId) {
    Alert.alert(
      'Cancelar Reserva',
      'Deseja realmente cancelar este carreto? O prestador ficará disponível novamente.',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, Cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.patch(`/reservas/${reservaId}/status`, { status: 'CANCELADA' });
              Alert.alert('Cancelada', 'Sua reserva foi cancelada.');
              carregarReservas();
            } catch (erro) {
              Alert.alert('Erro', erro.response?.data?.erro || 'Erro ao cancelar reserva.');
            }
          },
        },
      ]
    );
  }

  function renderizarReserva({ item }) {
    const estiloStatus = CORES_STATUS[item.status] || CORES_STATUS.PENDENTE;
    const infoCategoria = obterDetalhesCategoria(item.tipo_veiculo);

    return (
      <View style={estilos.cartao}>
        <View style={estilos.topoCartao}>
          <Text style={estilos.categoria}>{infoCategoria.rotulo} • {item.modelo_veiculo}</Text>
          <View style={[estilos.badgeStatus, { backgroundColor: estiloStatus.fundo }]}>
            <Text style={[estilos.textoStatus, { color: estiloStatus.texto }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={estilos.infoLinha}>Prestador: {item.nome_motorista} ({item.telefone_motorista})</Text>
        <Text style={estilos.infoLinha}>Origem: {item.endereco_origem}</Text>
        <Text style={estilos.infoLinha}>Destino: {item.endereco_destino}</Text>
        <Text style={estilos.infoLinha}>
          Agendado: {String(item.data_agendada).slice(0, 16).replace('T', ' ')}
        </Text>
        {item.observacoes ? <Text style={estilos.obs}>Obs.: {item.observacoes}</Text> : null}

        {(item.status === 'PENDENTE' || item.status === 'ACEITA') && (
          <View style={estilos.barraAcoes}>
            {item.status === 'PENDENTE' && (
              <TouchableOpacity
                style={estilos.botaoEditar}
                onPress={() => abrirModalEdicao(item)}
              >
                <Text style={estilos.textoBotaoEditar}>Editar</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={() => confirmarCancelamento(item.id)}
            >
              <Text style={estilos.textoBotaoCancelar}>Cancelar Reserva</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={estilos.tela}>
      <CabecalhoMarca subtitulo="Histórico e acompanhamento dos seus pedidos" />

      {carregando ? (
        <View style={estilos.centralizado}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      ) : (
        <FlatList
          data={listaReservas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderizarReserva}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <Text style={estilos.vazio}>Você ainda não realizou nenhuma reserva.</Text>
          }
        />
      )}

      {/* Modal de Edição de Reserva Pendente */}
      <Modal visible={modalVisivel} animationType="slide" transparent>
        <View style={estilos.fundoModal}>
          <View style={estilos.caixaModal}>
            <Text style={estilos.tituloModal}>Editar Reserva</Text>

            <TextInput
              style={estilos.campoModal}
              placeholder="Origem"
              value={origemEdit}
              onChangeText={setOrigemEdit}
            />
            <TextInput
              style={estilos.campoModal}
              placeholder="Destino"
              value={destinoEdit}
              onChangeText={setDestinoEdit}
            />
            <TextInput
              style={estilos.campoModal}
              placeholder="Data (AAAA-MM-DD HH:MM)"
              value={dataEdit}
              onChangeText={setDataEdit}
            />
            <TextInput
              style={estilos.campoModal}
              placeholder="Observações"
              value={obsEdit}
              onChangeText={setObsEdit}
            />

            <View style={estilos.acoesModal}>
              <TouchableOpacity
                style={estilos.botaoFecharModal}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={{ color: '#374151', fontWeight: 'bold' }}>Fechar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={estilos.botaoSalvarModal}
                onPress={salvarEdicaoReserva}
                disabled={salvandoEdicao}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                  {salvandoEdicao ? 'Salvando...' : 'Salvar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  categoria: { fontSize: 15, fontWeight: 'bold', color: '#1F2937', flex: 1, marginRight: 8 },
  badgeStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  textoStatus: { fontSize: 12, fontWeight: 'bold' },
  infoLinha: { fontSize: 14, color: '#4B5563', marginBottom: 3 },
  obs: { fontSize: 13, fontStyle: 'italic', color: '#6B7280', marginTop: 4 },
  barraAcoes: { flexDirection: 'row', gap: 10, marginTop: 12 },
  botaoEditar: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    alignItems: 'center',
  },
  textoBotaoEditar: { color: '#1E3A8A', fontWeight: 'bold' },
  botaoCancelar: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#DC2626',
    alignItems: 'center',
  },
  textoBotaoCancelar: { color: '#DC2626', fontWeight: 'bold' },
  vazio: { textAlign: 'center', color: '#6B7280', marginTop: 40, fontSize: 15 },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  caixaModal: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20 },
  tituloModal: { fontSize: 18, fontWeight: 'bold', marginBottom: 14, color: '#111827' },
  campoModal: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  acoesModal: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  botaoFecharModal: { padding: 12 },
  botaoSalvarModal: { backgroundColor: '#1E3A8A', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
});