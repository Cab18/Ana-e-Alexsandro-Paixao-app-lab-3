import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import CabecalhoMarca from '../componentes/CabecalhoMarca';
import api from '../servicos/api';

const CATEGORIAS_CARRETO = [
  { chave: 'TODOS', rotulo: 'Todos', icone: 'apps-outline' },
  { chave: 'CARRINHO_DE_MAO', rotulo: 'Carrinho de Mão', icone: 'cart-outline' },
  { chave: 'MOTO', rotulo: 'Moto', icone: 'bicycle-outline' },
  { chave: 'UTILITARIO', rotulo: 'Utilitário', icone: 'car-outline' },
  { chave: 'CAMINHONETE', rotulo: 'Caminhonete', icone: 'car-sport-outline' },
  { chave: 'CAMINHAO_BAU', rotulo: 'Caminhão Baú', icone: 'bus-outline' },
];

export function obterDetalhesCategoria(tipoVeiculo) {
  const encontrado = CATEGORIAS_CARRETO.find((item) => item.chave === tipoVeiculo);
  return encontrado || { rotulo: tipoVeiculo, icone: 'cube-outline' };
}

export default function TelaBuscaCarretos({ navigation }) {
  const [termoCidade, setTermoCidade] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('TODOS');
  const [listaCarretos, setListaCarretos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');

  async function buscarCarretos(cidadeFiltro = termoCidade, categoriaFiltro = categoriaSelecionada) {
    try {
      setMensagemErro('');
      const parametros = {};
      if (cidadeFiltro.trim() !== '') {
        parametros.cidade = cidadeFiltro.trim();
      }
      if (categoriaFiltro !== 'TODOS') {
        parametros.tipo_veiculo = categoriaFiltro;
      }

      const resposta = await api.get('/carretos', { params: parametros });
      setListaCarretos(resposta.data);
    } catch (erro) {
      setMensagemErro(erro.response?.data?.erro || 'Erro ao carregar carretos disponíveis.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }


  useEffect(() => {
    setCarregando(true);
    const temporizador = setTimeout(() => {
      buscarCarretos(termoCidade, categoriaSelecionada);
    }, 400);

    return () => clearTimeout(temporizador);
  }, [termoCidade, categoriaSelecionada]);

  // Recarrega a lista sempre que o usuário voltar para esta aba
  useFocusEffect(
    useCallback(() => {
      buscarCarretos(termoCidade, categoriaSelecionada);
    }, [termoCidade, categoriaSelecionada])
  );

  function renderizarCartaoCarreto({ item }) {
    const infoCategoria = obterDetalhesCategoria(item.tipo_veiculo);
    const ehTransporteLeve =
      item.tipo_veiculo === 'CARRINHO_DE_MAO' || item.tipo_veiculo === 'MOTO';

    return (
      <TouchableOpacity
        style={estilos.cartao}
        onPress={() => navigation.navigate('TelaDetalhesCarreto', { carreto: item })}
      >
        <View style={estilos.linhaTopoCartao}>
          <View style={[estilos.badgeCategoria, ehTransporteLeve && estilos.badgeLeve]}>
            <Ionicons
              name={infoCategoria.icone}
              size={16}
              color={ehTransporteLeve ? '#065F46' : '#1E3A8A'}
            />
            <Text style={[estilos.textoBadge, ehTransporteLeve && estilos.textoBadgeLeve]}>
              {infoCategoria.rotulo}
            </Text>
          </View>

          <Text style={estilos.valorBase}>
            R$ {Number(item.valor_base).toFixed(2).replace('.', ',')}
          </Text>
        </View>

        <Text style={estilos.modeloVeiculo}>{item.modelo_veiculo}</Text>
        <Text style={estilos.nomeMotorista}>Prestador: {item.nome_motorista}</Text>

        <View style={estilos.rodapeCartao}>
          <View style={estilos.infoItem}>
            <Ionicons name="location-outline" size={15} color="#4B5563" />
            <Text style={estilos.textoInfo}>{item.cidade}</Text>
          </View>

          <View style={estilos.infoItem}>
            <Ionicons name="barbell-outline" size={15} color="#4B5563" />
            <Text style={estilos.textoInfo}>Até {item.capacidade_kg} kg</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={estilos.tela}>
      <CabecalhoMarca subtitulo="Encontre carretos disponíveis por cidade" />

      <View style={estilos.areaFiltros}>
        <View style={estilos.caixaBusca}>
          <Ionicons name="search-outline" size={20} color="#6B7280" />
          <TextInput
            style={estilos.campoBusca}
            placeholder="Filtrar por cidade (ex.: Salvador, Feira...)"
            value={termoCidade}
            onChangeText={setTermoCidade}
          />
          {termoCidade.length > 0 && (
            <TouchableOpacity onPress={() => setTermoCidade('')}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.listaChips}
        >
          {CATEGORIAS_CARRETO.map((categoria) => {
            const ativo = categoriaSelecionada === categoria.chave;
            return (
              <TouchableOpacity
                key={categoria.chave}
                style={[estilos.chip, ativo && estilos.chipAtivo]}
                onPress={() => setCategoriaSelecionada(categoria.chave)}
              >
                <Ionicons
                  name={categoria.icone}
                  size={16}
                  color={ativo ? '#FFFFFF' : '#374151'}
                />
                <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
                  {categoria.rotulo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {carregando ? (
        <View style={estilos.centralizado}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={estilos.textoAuxiliar}>Buscando carretos disponíveis...</Text>
        </View>
      ) : mensagemErro ? (
        <View style={estilos.centralizado}>
          <Text style={estilos.textoErro}>{mensagemErro}</Text>
          <TouchableOpacity style={estilos.botaoTentar} onPress={() => buscarCarretos()}>
            <Text style={estilos.textoBotaoTentar}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={listaCarretos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderizarCartaoCarreto}
          contentContainerStyle={estilos.conteudoLista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setAtualizando(true);
                buscarCarretos();
              }}
            />
          }
          ListEmptyComponent={
            <View style={estilos.centralizado}>
              <Ionicons name="alert-circle-outline" size={42} color="#9CA3AF" />
              <Text style={estilos.textoAuxiliar}>
                Nenhum carreto disponível encontrado para este filtro.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3F4F6' },
  areaFiltros: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  caixaBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    height: 46,
  },
  campoBusca: { flex: 1, marginLeft: 8, fontSize: 15, color: '#111827' },
  listaChips: { paddingVertical: 12, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    gap: 6,
  },
  chipAtivo: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  textoChip: { fontSize: 13, fontWeight: '600', color: '#374151' },
  textoChipAtivo: { color: '#FFFFFF' },
  conteudoLista: { paddingHorizontal: 16, paddingBottom: 24 },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  linhaTopoCartao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeCategoria: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  badgeLeve: { backgroundColor: '#D1FAE5' },
  textoBadge: { fontSize: 12, fontWeight: 'bold', color: '#1E3A8A' },
  textoBadgeLeve: { color: '#065F46' },
  valorBase: { fontSize: 16, fontWeight: 'bold', color: '#059669' },
  modeloVeiculo: { fontSize: 17, fontWeight: 'bold', color: '#1F2937' },
  nomeMotorista: { fontSize: 14, color: '#4B5563', marginTop: 2, marginBottom: 10 },
  rodapeCartao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  textoInfo: { fontSize: 13, color: '#4B5563' },
  centralizado: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  textoAuxiliar: { marginTop: 10, fontSize: 15, color: '#6B7280', textAlign: 'center' },
  textoErro: { fontSize: 15, color: '#DC2626', textAlign: 'center', marginBottom: 12 },
  botaoTentar: { backgroundColor: '#1E3A8A', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  textoBotaoTentar: { color: '#FFFFFF', fontWeight: 'bold' },
});