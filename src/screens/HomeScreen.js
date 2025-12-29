// Autor: Justin Baez - Matrícula: 20231760
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { obtenerPerfil, obtenerEstadisticas, borrarTodo } from '../database/database';
import { COLORS } from '../utils/constants';

export default function HomeScreen({ navigation }) {
  const [perfil, setPerfil] = useState(null);
  const [estadisticas, setEstadisticas] = useState({ total: 0, porCategoria: [] });

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [])
  );

  const cargarDatos = async () => {
    const perfilData = await obtenerPerfil();
    const stats = await obtenerEstadisticas();
    setPerfil(perfilData);
    setEstadisticas(stats);
  };

  const confirmarBorrarTodo = () => {
    Alert.alert(
      'Borrar Todos los Datos',
      'Esta acción eliminará PERMANENTEMENTE:\n\n• Todas las observaciones registradas\n• Tu perfil de observador\n• Fotos y notas de voz\n\n¿Estás completamente seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'SÍ, BORRAR TODO',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirmación Final',
              '¿REALMENTE quieres borrar TODOS los datos? Esta acción NO se puede deshacer.',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Borrar definitivamente',
                  style: 'destructive',
                  onPress: async () => {
                    const exito = await borrarTodo();
                    if (exito) {
                      Alert.alert(
                        'Datos eliminados',
                        'Todos los datos han sido borrados del dispositivo',
                        [{ text: 'OK', onPress: () => cargarDatos() }]
                      );
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header con gradiente */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="planet" size={50} color={COLORS.accent} />
          <Text style={styles.appTitle}>Sky Observer</Text>
          <Text style={styles.appSubtitle}>Observaciones del Cielo - República Dominicana</Text>
        </View>
      </View>

      {/* Perfil del observador */}
      <View style={styles.seccion}>
        <View style={styles.seccionHeader}>
          <Ionicons name="person-circle" size={24} color={COLORS.accent} />
          <Text style={styles.seccionTitulo}>Observador</Text>
        </View>

        {perfil ? (
          <TouchableOpacity
            style={styles.perfilCard}
            onPress={() => navigation.navigate('Perfil')}
          >
            {perfil.foto_path ? (
              <Image source={{ uri: perfil.foto_path }} style={styles.perfilFoto} />
            ) : (
              <View style={styles.perfilFotoPlaceholder}>
                <Ionicons name="person" size={40} color={COLORS.textMuted} />
              </View>
            )}
            <View style={styles.perfilInfo}>
              <Text style={styles.perfilNombre}>
                {perfil.nombre} {perfil.apellido}
              </Text>
              <Text style={styles.perfilMatricula}>Mat: {perfil.matricula}</Text>
              {perfil.frase && (
                <Text style={styles.perfilFrase} numberOfLines={2}>
                  "{perfil.frase}"
                </Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.perfilVacio}
            onPress={() => navigation.navigate('Perfil')}
          >
            <Ionicons name="person-add" size={40} color={COLORS.accent} />
            <Text style={styles.perfilVacioText}>Configurar perfil</Text>
            <Text style={styles.perfilVacioSubtext}>
              Agrega tu información personal
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Estadísticas */}
      <View style={styles.seccion}>
        <View style={styles.seccionHeader}>
          <Ionicons name="stats-chart" size={24} color={COLORS.accent} />
          <Text style={styles.seccionTitulo}>Estadísticas</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="eye" size={30} color={COLORS.accent} />
            <Text style={styles.statNumero}>{estadisticas.total}</Text>
            <Text style={styles.statLabel}>Observaciones</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="list" size={30} color={COLORS.info} />
            <Text style={styles.statNumero}>{estadisticas.porCategoria.length}</Text>
            <Text style={styles.statLabel}>Categorías</Text>
          </View>
        </View>

        {estadisticas.porCategoria.length > 0 && (
          <View style={styles.categorias}>
            <Text style={styles.categoriasTitle}>Por categoría:</Text>
            {estadisticas.porCategoria.map((cat, index) => (
              <View key={index} style={styles.categoriaItem}>
                <Text style={styles.categoriaTexto}>{cat.categoria}</Text>
                <View style={styles.categoriaBadge}>
                  <Text style={styles.categoriaCantidad}>{cat.cantidad}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Acciones rápidas */}
      <View style={styles.seccion}>
        <View style={styles.seccionHeader}>
          <Ionicons name="flash" size={24} color={COLORS.accent} />
          <Text style={styles.seccionTitulo}>Acciones Rápidas</Text>
        </View>

        <TouchableOpacity
          style={styles.accionBtn}
          onPress={() => navigation.navigate('NuevaObservacion')}
        >
          <View style={styles.accionIcono}>
            <Ionicons name="add-circle" size={30} color={COLORS.accent} />
          </View>
          <View style={styles.accionTexto}>
            <Text style={styles.accionTitulo}>Nueva Observación</Text>
            <Text style={styles.accionSubtitulo}>Registra un nuevo evento del cielo</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.accionBtn}
          onPress={() => navigation.navigate('Observaciones')}
        >
          <View style={styles.accionIcono}>
            <Ionicons name="list" size={30} color={COLORS.info} />
          </View>
          <View style={styles.accionTexto}>
            <Text style={styles.accionTitulo}>Ver Observaciones</Text>
            <Text style={styles.accionSubtitulo}>Explora tus registros guardados</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Información de la app */}
      <View style={styles.seccion}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.info} />
          <Text style={styles.infoTexto}>
            Esta aplicación funciona completamente OFFLINE. 
            Todos tus datos están guardados localmente en tu dispositivo.
          </Text>
        </View>
      </View>

      {/* Botón de borrado total (seguridad) */}
      <View style={styles.seccionPeligro}>
        <View style={styles.peligroHeader}>
          <Ionicons name="warning" size={24} color={COLORS.error} />
          <Text style={styles.peligroTitulo}>Zona de Peligro</Text>
        </View>

        <TouchableOpacity style={styles.btnBorrar} onPress={confirmarBorrarTodo}>
          <Ionicons name="trash-bin" size={24} color={COLORS.white} />
          <Text style={styles.btnBorrarText}>Borrar Todos los Datos</Text>
        </TouchableOpacity>
        
        <Text style={styles.peligroAdvertencia}>
          ADVERTENCIA: Esta acción eliminará permanentemente TODAS las observaciones y tu perfil del dispositivo. 
          Úsala al finalizar tu jornada para proteger tu privacidad.
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Sky Observer v1.0
        </Text>
        <Text style={styles.footerSubtext}>
          Desarrollado para observadores del cielo en República Dominicana
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.accent,
    marginTop: 15,
  },
  appSubtitle: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 5,
  },
  seccion: {
    padding: 20,
  },
  seccionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  seccionTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginLeft: 10,
  },
  perfilCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  perfilFoto: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  perfilFotoPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.textMuted,
  },
  perfilInfo: {
    flex: 1,
    marginLeft: 15,
  },
  perfilNombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  perfilMatricula: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  perfilFrase: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 6,
  },
  perfilVacio: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderStyle: 'dashed',
  },
  perfilVacioText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 15,
  },
  perfilVacioSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  statNumero: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.accent,
    marginTop: 10,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 5,
    textAlign: 'center',
  },
  categorias: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  categoriasTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  categoriaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  categoriaTexto: {
    fontSize: 14,
    color: COLORS.text,
  },
  categoriaBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoriaCantidad: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  accionBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  accionIcono: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accionTexto: {
    flex: 1,
    marginLeft: 15,
  },
  accionTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  accionSubtitulo: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.info,
  },
  infoTexto: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
    lineHeight: 20,
  },
  seccionPeligro: {
    padding: 20,
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.error,
  },
  peligroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  peligroTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.error,
    marginLeft: 10,
  },
  btnBorrar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.error,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  btnBorrarText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  peligroAdvertencia: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.accent,
  },
  footerSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 5,
    textAlign: 'center',
  },
});
