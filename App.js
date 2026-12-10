import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/contextos/AuthContext';
import TelaLogin from './src/telas/TelaLogin';
import TelaCadastro from './src/telas/TelaCadastro';
import TelaBuscaCarretos from './src/telas/TelaBuscaCarretos';
import TelaDetalhesCarreto from './src/telas/TelaDetalhesCarreto';
import TelaMinhasReservas from './src/telas/TelaMinhasReservas';
import TelaPerfil from './src/telas/TelaPerfil';
import TelaPainelMotorista from './src/telas/TelaPainelMotorista';
import TelaFormVeiculo from './src/telas/TelaFormVeiculo';
import TelaSolicitacoesMotorista from './src/telas/TelaSolicitacoesMotorista';

const Pilha = createNativeStackNavigator();
const Abas = createBottomTabNavigator();

function PilhaBuscaCliente() {
  return (
    <Pilha.Navigator screenOptions={{ headerShown: false }}>
      <Pilha.Screen name="TelaBuscaCarretos" component={TelaBuscaCarretos} />
      <Pilha.Screen
        name="TelaDetalhesCarreto"
        component={TelaDetalhesCarreto}
        options={{ headerShown: true, title: 'Reservar Carreto' }}
      />
    </Pilha.Navigator>
  );
}

function AbasCliente() {
  return (
    <Abas.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1E3A8A',
        tabBarIcon: ({ color, size }) => {
          let nomeIcone = 'search';
          if (route.name === 'Buscar') nomeIcone = 'search';
          if (route.name === 'Reservas') nomeIcone = 'list';
          if (route.name === 'Perfil') nomeIcone = 'person';
          return <Ionicons name={nomeIcone} size={size} color={color} />;
        },
      })}
    >
      <Abas.Screen name="Buscar" component={PilhaBuscaCliente} />
      <Abas.Screen name="Reservas" component={TelaMinhasReservas} />
      <Abas.Screen name="Perfil" component={TelaPerfil} />
    </Abas.Navigator>
  );
}

function PilhaPainelMotorista() {
  return (
    <Pilha.Navigator screenOptions={{ headerShown: false }}>
      <Pilha.Screen name="TelaPainelMotorista" component={TelaPainelMotorista} />
      <Pilha.Screen
        name="TelaFormVeiculo"
        component={TelaFormVeiculo}
        options={{ headerShown: true, title: 'Meu Serviço de Carreto' }}
      />
    </Pilha.Navigator>
  );
}

function AbasMotorista() {
  return (
    <Abas.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1E3A8A',
        tabBarIcon: ({ color, size }) => {
          let nomeIcone = 'speedometer';
          if (route.name === 'Painel') nomeIcone = 'speedometer';
          if (route.name === 'Solicitações') nomeIcone = 'clipboard';
          if (route.name === 'Perfil') nomeIcone = 'person';
          return <Ionicons name={nomeIcone} size={size} color={color} />;
        },
      })}
    >
      <Abas.Screen name="Painel" component={PilhaPainelMotorista} />
      <Abas.Screen name="Solicitações" component={TelaSolicitacoesMotorista} />
      <Abas.Screen name="Perfil" component={TelaPerfil} />
    </Abas.Navigator>
  );
}

function RotasAplicativo() {
  const { usuarioLogado, carregandoSessao } = useAuth();

  if (carregandoSessao) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1E3A8A" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!usuarioLogado ? (
        <Pilha.Navigator screenOptions={{ headerShown: false }}>
          <Pilha.Screen name="TelaLogin" component={TelaLogin} />
          <Pilha.Screen name="TelaCadastro" component={TelaCadastro} />
        </Pilha.Navigator>
      ) : usuarioLogado.perfil === 'CLIENTE' ? (
        <AbasCliente />
      ) : (
        <AbasMotorista />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RotasAplicativo />
    </AuthProvider>
  );
}