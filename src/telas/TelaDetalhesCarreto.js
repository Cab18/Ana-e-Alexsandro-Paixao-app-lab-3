import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { obterDetalhesCategoria } from './TelaBuscaCarretos';
import api from '../servicos/api';

export default function TelaDetalhesCarreto({ route, navigation }) {
  const { carreto } = route.params;
  const infoCategoria = obterDetalhesCategoria(carreto.tipo_veiculo);

  const [enderecoOrigem, setEnderecoOrigem] = useState('');
  const [enderecoDestino, setEnderecoDestino] = useState('');
  const [dataAgendada, setDataAgendada] = useState('2026-12-15 14:00');
  const [observacoes, setObservacoes] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function confirmarReserva() {
    if (!enderecoOrigem.trim() || !enderecoDestino.trim() || !dataAgendada.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha origem, destino e data/hora.');
      return;
    }

    try {
      setEnviando(true);
      await api.post('/reservas', {
        carreto_id: carreto.id,
        endereco_origem: enderecoOrigem.trim(),
        endereco_destino: enderecoDestino.trim(),
        data_agendada: dataAgendada.trim(),
        observacoes: observacoes.trim(),
      });

      Alert.alert('Reserva Confirmada!', 'Seu pedido foi enviado ao prestador.', [
        {
          text: 'Ver Minhas Reservas',
          onPress: () => {
            navigation.popToTop();
            navigation.navigate('Reservas');
          },
        },
      ]);
    } catch (erro) {
      const mensagem = erro.response?.data?.erro || 'Não foi possível concluir a reserva.';
      Alert.alert('Aviso', mensagem);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={{ padding: 18, paddingBottom: 36 }}>
      <View style={estilos.cartaoResumo}>
        <View style={estilos.linhaCategoria}>
          <Ionicons name={infoCategoria.icone} size={22} color="#1E3A8A" />
          <Text style={estilos.categoriaTexto}>{infoCategoria.rotulo}</Text>
        </View>

        <Text style={estilos.tituloVeiculo}>{carreto.modelo_veiculo}</Text>
        <Text style={estilos.subInfo}>Prestador: {carreto.nome_motorista}</Text>
        <Text style={estilos.subInfo}>Contato: {carreto.telefone_motorista}</Text>
        <Text style={estilos.subInfo}>
          Cidade: {carreto.cidade} • Capacidade: {carreto.capacidade_kg} kg
        </Text>
        <Text style={estilos.preco}>
          Valor base: R$ {Number(carreto.valor_base).toFixed(2).replace('.', ',')}
        </Text>

        {carreto.descricao ? (
          <Text style={estilos.descricao}>"{carreto.descricao}"</Text>
        ) : null}
      </View>

      <Text style={estilos.tituloSecao}>Dados da Solicitação</Text>

      <Text style={estilos.rotulo}>Local de Retirada (Origem) *</Text>
      <TextInput
        style={estilos.campo}
        placeholder="Rua, número, bairro ou ponto de referência"
        value={enderecoOrigem}
        onChangeText={setEnderecoOrigem}
      />

      <Text style={estilos.rotulo}>Local de Entrega (Destino) *</Text>
      <TextInput
        style={estilos.campo}
        placeholder="Rua, número, bairro de destino"
        value={enderecoDestino}
        onChangeText={setEnderecoDestino}
      />

      <Text style={estilos.rotulo}>Data e Hora (AAAA-MM-DD HH:MM) *</Text>
      <TextInput
        style={estilos.campo}
        placeholder="2026-12-15 14:00"
        value={dataAgendada}
        onChangeText={setDataAgendada}
      />

      <Text style={estilos.rotulo}>Descrição da carga / Observações</Text>
      <TextInput
        style={[estilos.campo, estilos.campoMultilinha]}
        placeholder="Ex.: 1 geladeira, 4 caixas médias, feira do mês..."
        multiline
        numberOfLines={3}
        value={observacoes}
        onChangeText={setObservacoes}
      />

      <TouchableOpacity
        style={estilos.botaoConfirmar}
        onPress={confirmarReserva}
        disabled={enviando}
      >
        {enviando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={estilos.textoBotao}>Solicitar Reserva</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  cartaoResumo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  linhaCategoria: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  categoriaTexto: { fontSize: 14, fontWeight: 'bold', color: '#1E3A8A' },
  tituloVeiculo: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 6 },
  subInfo: { fontSize: 14, color: '#4B5563', marginBottom: 3 },
  preco: { fontSize: 17, fontWeight: 'bold', color: '#059669', marginTop: 8 },
  descricao: { fontSize: 14, fontStyle: 'italic', color: '#6B7280', marginTop: 8 },
  tituloSecao: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 12 },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 14,
  },
  campoMultilinha: { height: 80, textAlignVertical: 'top' },
  botaoConfirmar: {
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  textoBotao: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});