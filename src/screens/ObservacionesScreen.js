import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { obtenerObservaciones } from '../database/database';
import { COLORS, formatearFechaHora, CATEGORIA_ICONOS } from '../utils/constants';

export default function ObservacionesScreen({ navigation }) {
  const [observaciones, setObservaciones] = useState([]);
  const [refrescando, setRefrescando] = useState(false);
  const [filtroActivo, setFiltroActivo] = useState(null);

  useFocusEffect(
    useCallback(() => {
      cargarObservaciones();
    }, [])
  );

  const cargarObservaciones = async (filtros = {}) => {
    const datos = await obtenerObservaciones(filtros);
    setObservaciones(datos);
  };

  const refrescar = async () => {
    setRefrescando(true);
    await cargarObservaciones();
    setRefrescando(false);
  };

  const aplicarFiltro = (tipo) => {
    if (filtroActivo === tipo) {
      setFiltroActivo(null);
      cargarObservaciones();
    } else {
      setFiltroActivo(tipo);
      cargarObservaciones({ categoria: tipo });
    }
  };

  const irADetalle = (observacion) => {
    navigation.navigate('DetalleObservacion', { observacionId: observacion.id });
  };

  const renderObservacion = ({ item }) => {
    const icono = CATEGORIA_ICONOS[item.categoria] || 'eye';
    
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => irADetalle(item)}
        activeOpacity={0.7}
      >
        {/* Imagen o ícono */}
        <View style={styles.cardImagen}>
          {item.foto_path ? (
            <Image source={{ uri: item.foto_path }} style={styles.imagen} />
          ) : (
            <View style={styles.iconoPlaceholder}>
              <Ionicons name={icono} size={40} color={COLORS.accent} />
            </View>
          )}
        </View>

        {/* Contenido */}
        <View style={styles.cardContenido}>
          <Text style={styles.cardTitulo} numberOfLines={1}>
            {item.titulo}
          </Text>
          
          <View style={styles.cardMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="pricetag" size={14} color={COLORS.accent} />
              <Text style={styles.metaText}>{item.categoria}</Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="time" size={14} color={COLORS.textSecondary} />
              <Text style={styles.metaText}>
                {new Date(item.fecha_hora).toLocaleDateString('es-DO')}
              </Text>
            </View>
          </View>

          <View style={styles.cardUbicacion}>
            <Ionicons name="location" size={14} color={COLORS.info} />
            <Text style={styles.ubicacionText} numberOfLines={1}>
              {item.ubicacion_texto || `${item.lat?.toFixed(4)}, ${item.lng?.toFixed(4)}`}
            </Text>
          </View>

          {/* Indicadores de multimedia */}
          <View style={styles.indicadores}>
            {item.foto_path && (
              <View style={styles.indicador}>
                <Ionicons name="image" size={16} color={COLORS.accent} />
              </View>
            )}
            {item.audio_path && (
              <View style={styles.indicador}>
                <Ionicons name="mic" size={16} color={COLORS.success} />
              </View>
            )}
            {item.lat && item.lng && (
              <View style={styles.indicador}>
                <Ionicons name="navigate" size={16} color={COLORS.info} />
              </View>
            )}
          </View>
        </View>

        <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
      </TouchableOpacity>
    );
  };

  const ListaVacia = () => (
    <View style={styles.vacio}>
      <Ionicons name="telescope" size={80} color={COLORS.textMuted} />
      <Text style={styles.vacioTitulo}>Sin observaciones</Text>
      <Text style={styles.vacioSubtitulo}>
        {filtroActivo
          ? `No hay observaciones de tipo "${filtroActivo}"`
          : 'Registra tu primera observación del cielo'}
      </Text>
      {!filtroActivo && (
        <TouchableOpacity
          style={styles.btnNuevo}
          onPress={() => navigation.navigate('NuevaObservacion')}
        >
          <Ionicons name="add-circle" size={24} color={COLORS.white} />
          <Text style={styles.btnNuevoText}>Nueva Observación</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header con estadísticas */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Ionicons name="moon" size={30} color={COLORS.accent} />
          <View style={styles.headerTexto}>
            <Text style={styles.headerTitulo}>Mis Observaciones</Text>
            <Text style={styles.headerSubtitulo}>
              {observaciones.length} {observaciones.length === 1 ? 'registro' : 'registros'}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.btnAgregar}
          onPress={() => navigation.navigate('NuevaObservacion')}
        >
          <Ionicons name="add" size={28} color={COLORS.background} />
        </TouchableOpacity>
      </View>

      {/* Filtros por categoría */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtros}
        contentContainerStyle={styles.filtrosContainer}
      >
        {['Fenómeno atmosférico', 'Astronomía', 'Aves', 'Aeronave/Objeto artificial', 'Otro'].map(cat => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.filtroChip,
              filtroActivo === cat && styles.filtroChipActivo
            ]}
            onPress={() => aplicarFiltro(cat)}
          >
            <Ionicons
              name={CATEGORIA_ICONOS[cat] || 'eye'}
              size={18}
              color={filtroActivo === cat ? COLORS.background : COLORS.accent}
            />
            <Text style={[
              styles.filtroChipText,
              filtroActivo === cat && styles.filtroChipTextActivo
            ]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Lista de observaciones */}
      <FlatList
        data={observaciones}
        renderItem={renderObservacion}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={ListaVacia}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={refrescar}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTexto: {
    marginLeft: 12,
  },
  headerTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitulo: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  btnAgregar: {
    backgroundColor: COLORS.accent,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtros: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
  },
  filtrosContainer: {
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  filtroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  filtroChipActivo: {
    backgroundColor: COLORS.accent,
  },
  filtroChipText: {
    color: COLORS.text,
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '600',
  },
  filtroChipTextActivo: {
    color: COLORS.background,
  },
  lista: {
    padding: 15,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  cardImagen: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 12,
  },
  imagen: {
    width: '100%',
    height: '100%',
  },
  iconoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContenido: {
    flex: 1,
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  cardMeta: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  cardUbicacion: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ubicacionText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  indicadores: {
    flexDirection: 'row',
    marginTop: 4,
  },
  indicador: {
    marginRight: 8,
  },
  vacio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  vacioTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 20,
  },
  vacioSubtitulo: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  btnNuevo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 25,
  },
  btnNuevoText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
