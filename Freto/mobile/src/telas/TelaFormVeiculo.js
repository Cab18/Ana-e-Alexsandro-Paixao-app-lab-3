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
import api from '../servicos/api';

const OPCOES_TIPO_CARRETO = [
  {
    chave: 'CARRINHO_DE_MAO',
    rotulo: 'Carrinho de Mão',
    icone: 'cart-outline',
    placeholderModelo: 'Ex.: Carrinho de mão reforçado / Carroça manual',
    sugestaoKg: '100',
  },
  {
    chave: 'MOTO',
    rotulo: 'Moto',
    icone: 'bicycle-outline',
    placeholderModelo: 'Ex.: Honda CG 160 + Bauleto 80L',
    sugestaoKg: '30',
  },
  {
    chave: 'UTILITARIO',
    rotulo: 'Utilitário',
    icone: 'car-outline',
    placeholderModelo: 'Ex.: Fiat Fiorino / Kangoo',
    sugestaoKg: '650',
  },
  {
    chave: 'CAMINHONETE',
    rotulo: 'Caminhonete',
    icone: 'car-sport-outline',
    placeholderModelo: 'Ex.: Fiat Strada / Saveiro / Hilux',
    sugestaoKg: '1000',
  },
  {
    chave: 'CAMINHAO_BAU',
    rotulo: 'Caminhão Baú',
    icone: 'bus-outline',
    placeholderModelo: 'Ex.: Hyundai HR / Kia Bongo Baú',
    sugestaoKg: '1800',
  },
];

export default function TelaFormVeiculo({ route, navigation }) {
  const anuncioExistente = route.params?.anuncio || null;
  const modoEdicao = Boolean(anuncioExistente);

  const [cidade, setCidade] = useState(anuncioExistente?.cidade || '');
  const [tipoVeiculo, setTipoVeiculo] = useState(
    anuncioExistente?.tipo_veiculo || 'CARRINHO_DE_MAO'
  );
  const [modeloVeiculo, setModeloVeiculo] = useState(anuncioExistente?.modelo_veiculo || '');
  const [capacidadeKg, setCapacidadeKg] = useState(
    anuncioExistente ? String(anuncioExistente.capacidade_kg) : ''
  );
  const [valorBase, setValorBase] = useState(
    anuncioExistente ? String(anuncioExistente.valor_base) : ''
  );
  const [descricao, setDescricao] = useState(anuncioExistente?.descricao || '');
  const [salvando, setSalvando] = useState(false);

  const opcaoAtual =
    OPCOES_TIPO_CARRETO.find((op) => op.chave === tipoVeiculo) || OPCOES_TIPO_CARRETO[0];

  function selecionarCategoria(chave) {
    setTipoVeiculo(chave);
    if (!modoEdicao && !capacidadeKg) {
      const encontrada = OPCOES_TIPO_CARRETO.find((op) => op.chave === chave);
      if (encontrada) setCapacidadeKg(encontrada.sugestaoKg);
    }
  }

  async function salvarAnuncio() {
    const capNumero = parseInt(capacidadeKg, 10);
    const valorNumero = parseFloat(valorBase.replace(',', '.'));

    if (!cidade.trim() || !modeloVeiculo.trim() || isNaN(capNumero) || isNaN(valorNumero)) {
      Alert.alert('Campos obrigatórios', 'Preencha cidade, equipamento/veículo, capacidade e valor.');
      return;
    }

    const payload = {
      cidade: cidade.trim(),
      tipo_veiculo: tipoVeiculo,
      modelo_veiculo: modeloVeiculo.trim(),
      capacidade_kg: capNumero,
      valor_base: valorNumero,
      descricao: descricao.trim(),
    };

    try {
      setSalvando(true);
      if (modoEdicao) {
        await api.put(`/carretos/${anuncioExistente.id}`, payload);
        Alert.alert('Atualizado!', 'Os dados do seu carreto foram salvos.');
      } else {
        await api.post('/carretos', payload);
        Alert.alert('Cadastrado!', 'Seu serviço já está visível para clientes.');
      }
      navigation.goBack();
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.erro || 'Não foi possível salvar o anúncio.');
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao() {
    Alert.alert(
      'Excluir Anúncio',
      'Tem certeza que deseja remover seu anúncio de carreto? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setSalvando(true);
              await api.delete(`/carretos/${anuncioExistente.id}`);
              Alert.alert('Excluído', 'Seu anúncio foi removido.');
              navigation.goBack();
            } catch (erro) {
              Alert.alert('Erro', erro.response?.data?.erro || 'Erro ao excluir anúncio.');
            } finally {
              setSalvando(false);
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <Text style={estilos.rotulo}>Selecione o Tipo de Carreto *</Text>
      <View style={estilos.gradeCategorias}>
        {OPCOES_TIPO_CARRETO.map((opcao) => {
          const selecionada = tipoVeiculo === opcao.chave;
          return (
            <TouchableOpacity
              key={opcao.chave}
              style={[estilos.cartaoCategoria, selecionada && estilos.cartaoCategoriaAtiva]}
              onPress={() => selecionarCategoria(opcao.chave)}
            >
              <Ionicons
                name={opcao.icone}
                size={20}
                color={selecionada ? '#FFFFFF' : '#1E3A8A'}
              />
              <Text
                style={[
                  estilos.textoCategoria,
                  selecionada && estilos.textoCategoriaAtiva,
                ]}
              >
                {opcao.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={estilos.rotulo}>Cidade de Atuação *</Text>
      <TextInput
        style={estilos.campo}
        placeholder="Ex.: Salvador"
        value={cidade}
        onChangeText={setCidade}
      />

      <Text style={estilos.rotulo}>Equipamento / Modelo do Veículo *</Text>
      <TextInput
        style={estilos.campo}
        placeholder={opcaoAtual.placeholderModelo}
        value={modeloVeiculo}
        onChangeText={setModeloVeiculo}
      />

      <Text style={estilos.rotulo}>Capacidade Máxima de Carga (kg) *</Text>
      <TextInput
        style={estilos.campo}
        placeholder={`Ex.: ${opcaoAtual.sugestaoKg}`}
        keyboardType="numeric"
        value={capacidadeKg}
        onChangeText={setCapacidadeKg}
      />

      <Text style={estilos.rotulo}>Valor Base do Serviço (R$) *</Text>
      <TextInput
        style={estilos.campo}
        placeholder="Ex.: 35.00"
        keyboardType="decimal-pad"
        value={valorBase}
        onChangeText={setValorBase}
      />

      <Text style={estilos.rotulo}>Descrição / Regiões que atende</Text>
      <TextInput
        style={[estilos.campo, estilos.campoMultilinha]}
        placeholder="Ex.: Faço fretes rápidos na feira, mercado e centro..."
        multiline
        numberOfLines={3}
        value={descricao}
        onChangeText={setDescricao}
      />

      <TouchableOpacity style={estilos.botaoSalvar} onPress={salvarAnuncio} disabled={salvando}>
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={estilos.textoBotao}>
            {modoEdicao ? 'Salvar Alterações' : 'Publicar Carreto'}
          </Text>
        )}
      </TouchableOpacity>

      {modoEdicao && (
        <TouchableOpacity
          style={estilos.botaoExcluir}
          onPress={confirmarExclusao}
          disabled={salvando}
        >
          <Text style={estilos.textoBotaoExcluir}>Excluir Anúncio</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  gradeCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  cartaoCategoria: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  cartaoCategoriaAtiva: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  textoCategoria: { fontSize: 13, fontWeight: '600', color: '#1F2937' },
  textoCategoriaAtiva: { color: '#FFFFFF' },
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
  botaoSalvar: {
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  textoBotao: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  botaoExcluir: {
    marginTop: 16,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
  },
  textoBotaoExcluir: { color: '#DC2626', fontSize: 15, fontWeight: 'bold' },
});