import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
  Platform
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { obtenerObservacionPorId, eliminarObservacion } from '../database/database';
import { COLORS, formatearFechaHora, formatearDuracion, esCoordenadasValidas } from '../utils/constants';

export default function DetalleObservacionScreen({ route, navigation }) {
  const { observacionId } = route.params;
  const [observacion, setObservacion] = useState(null);
  const [sonido, setSonido] = useState(null);
  const [reproduciendoAudio, setReproduciendoAudio] = useState(false);

  useEffect(() => {
    cargarObservacion();
    
    return () => {
      if (sonido) {
        sonido.unloadAsync();
      }
    };
  }, []);

  const cargarObservacion = async () => {
    const obs = await obtenerObservacionPorId(observacionId);
    setObservacion(obs);
  };

  const reproducirAudio = async () => {
    try {
      if (!observacion.audio_path) return;

      if (sonido) {
        await sonido.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: observacion.audio_path },
        { shouldPlay: true }
      );

      setSonido(sound);
      setReproduciendoAudio(true);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setReproduciendoAudio(false);
        }
      });
    } catch (error) {
      console.error('Error al reproducir audio:', error);
      Alert.alert('Error', 'No se pudo reproducir la nota de voz');
    }
  };

  const detenerAudio = async () => {
    if (sonido) {
      await sonido.stopAsync();
      setReproduciendoAudio(false);
    }
  };

  const abrirMapa = () => {
    if (!esCoordenadasValidas(observacion.lat, observacion.lng)) {
      Alert.alert('GPS no disponible', 'Esta observación no tiene coordenadas GPS');
      return;
    }

    const url = Platform.OS === 'ios'
      ? `maps:0,0?q=${observacion.lat},${observacion.lng}`
      : `geo:0,0?q=${observacion.lat},${observacion.lng}`;

    Linking.openURL(url);
  };

  const confirmarEliminar = () => {
    Alert.alert(
      'Eliminar observación',
      '¿Estás seguro de que quieres eliminar esta observación? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const exito = await eliminarObservacion(observacionId);
            if (exito) {
              Alert.alert('Eliminado', 'La observación ha sido eliminada', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } else {
              Alert.alert('Error', 'No se pudo eliminar la observación');
            }
          }
        }
      ]
    );
  };

  if (!observacion) {
    return (
      <View style={styles.loading}>
        <Ionicons name="hourglass" size={50} color={COLORS.accent} />
        <Text style={styles.loadingText}>Cargando observación...</Text>
      </View>
    );
  }

  const tieneGPS = esCoordenadasValidas(observacion.lat, observacion.lng);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Imagen principal o ícono */}
      {observacion.foto_path ? (
        <Image source={{ uri: observacion.foto_path }} style={styles.imagenPrincipal} />
      ) : (
        <View style={styles.imagenPlaceholder}>
          <Ionicons name="telescope" size={80} color={COLORS.accent} />
        </View>
      )}

      {/* Contenido principal */}
      <View style={styles.contenido}>
        {/* Título y categoría */}
        <View style={styles.seccion}>
          <Text style={styles.titulo}>{observacion.titulo}</Text>
          <View style={styles.categoriaChip}>
            <Ionicons name="pricetag" size={16} color={COLORS.accent} />
            <Text style={styles.categoriaText}>{observacion.categoria}</Text>
          </View>
        </View>

        {/* Fecha y hora */}
        <View style={styles.seccion}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={20} color={COLORS.accent} />
            <View style={styles.infoTexto}>
              <Text style={styles.infoLabel}>Fecha y hora</Text>
              <Text style={styles.infoValue}>{formatearFechaHora(observacion.fecha_hora)}</Text>
            </View>
          </View>
        </View>

        {/* Ubicación */}
        <View style={styles.seccion}>
          <View style={styles.infoRow}>
            <Ionicons name="location" size={20} color={COLORS.info} />
            <View style={styles.infoTexto}>
              <Text style={styles.infoLabel}>Ubicación</Text>
              <Text style={styles.infoValue}>
                {observacion.ubicacion_texto || `${observacion.lat?.toFixed(6)}, ${observacion.lng?.toFixed(6)}`}
              </Text>
            </View>
          </View>

          {/* Mapa */}
          {tieneGPS && (
            <View style={styles.mapaContainer}>
              <MapView
                style={styles.mapa}
                initialRegion={{
                  latitude: observacion.lat,
                  longitude: observacion.lng,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: observacion.lat,
                    longitude: observacion.lng,
                  }}
                  title={observacion.titulo}
                  description={observacion.ubicacion_texto}
                />
              </MapView>
              <TouchableOpacity style={styles.btnAbrirMapa} onPress={abrirMapa}>
                <Ionicons name="navigate" size={20} color={COLORS.white} />
                <Text style={styles.btnAbrirMapaText}>Abrir en Mapas</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Condiciones del cielo */}
        <View style={styles.seccion}>
          <View style={styles.infoRow}>
            <Ionicons name="cloud" size={20} color={COLORS.skyDay} />
            <View style={styles.infoTexto}>
              <Text style={styles.infoLabel}>Condiciones del cielo</Text>
              <Text style={styles.infoValue}>{observacion.condiciones_cielo}</Text>
            </View>
          </View>
        </View>

        {/* Duración */}
        {observacion.duracion_seg && (
          <View style={styles.seccion}>
            <View style={styles.infoRow}>
              <Ionicons name="time" size={20} color={COLORS.warning} />
              <View style={styles.infoTexto}>
                <Text style={styles.infoLabel}>Duración</Text>
                <Text style={styles.infoValue}>{formatearDuracion(observacion.duracion_seg)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Descripción */}
        <View style={styles.seccion}>
          <View style={styles.descripcionHeader}>
            <Ionicons name="document-text" size={20} color={COLORS.accent} />
            <Text style={styles.infoLabel}>Descripción detallada</Text>
          </View>
          <Text style={styles.descripcion}>{observacion.descripcion}</Text>
        </View>

        {/* Nota de voz */}
        {observacion.audio_path && (
          <View style={styles.seccion}>
            <View style={styles.audioContainer}>
              <Ionicons name="mic" size={24} color={COLORS.success} />
              <Text style={styles.audioLabel}>Nota de voz</Text>
              <TouchableOpacity
                style={styles.btnAudio}
                onPress={reproduciendoAudio ? detenerAudio : reproducirAudio}
              >
                <Ionicons
                  name={reproduciendoAudio ? 'stop-circle' : 'play-circle'}
                  size={40}
                  color={reproduciendoAudio ? COLORS.error : COLORS.success}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Botón eliminar */}
        <TouchableOpacity style={styles.btnEliminar} onPress={confirmarEliminar}>
          <Ionicons name="trash" size={24} color={COLORS.white} />
          <Text style={styles.btnEliminarText}>Eliminar Observación</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: COLORS.text,
  },
  imagenPrincipal: {
    width: '100%',
    height: 300,
  },
  imagenPlaceholder: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contenido: {
    padding: 20,
  },
  seccion: {
    marginBottom: 20,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  categoriaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  categoriaText: {
    color: COLORS.text,
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoTexto: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.text,
  },
  mapaContainer: {
    marginTop: 15,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  mapa: {
    width: '100%',
    height: 200,
  },
  btnAbrirMapa: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.info,
    paddingVertical: 10,
  },
  btnAbrirMapaText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  descripcionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  descripcion: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  audioLabel: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 10,
  },
  btnAudio: {
    marginLeft: 10,
  },
  btnEliminar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.error,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  btnEliminarText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
