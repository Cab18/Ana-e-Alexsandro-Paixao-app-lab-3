import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function CabecalhoMarca({ subtitulo }) {
  return (
    <View style={estilos.container}>
      <View style={estilos.areaLogo}>
        <Image
          source={require('../../assets/icon.png')}
          style={estilos.imagemLogo}
          resizeMode="contain"
        />
        <Text style={estilos.nomeMarca}>Fretô </Text>
      </View>

      {subtitulo ? <Text style={estilos.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    backgroundColor: '#1E3A8A',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  areaLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    gap: 10,
  },
  imagemLogo: {
    width: 46,
    height: 46,
    borderRadius: 10,
  },
  nomeMarca: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  subtitulo: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 4,
  },
});