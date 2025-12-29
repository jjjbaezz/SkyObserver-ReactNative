import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { agregarObservacion } from '../database/database';
import { COLORS, CATEGORIAS, CONDICIONES_CIELO } from '../utils/constants';

export default function NuevaObservacionScreen({ navigation }) {
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [condicionesCielo, setCondicionesCielo] = useState(CONDICIONES_CIELO[0]);
  const [descripcion, setDescripcion] = useState('');
  const [ubicacionTexto, setUbicacionTexto] = useState('');
  const [duracionSeg, setDuracionSeg] = useState('');
  const [latitud, setLatitud] = useState(null);
  const [longitud, setLongitud] = useState(null);
  const [fotoUri, setFotoUri] = useState(null);
  const [audioUri, setAudioUri] = useState(null);
  const [grabando, setGrabando] = useState(false);
  const [grabacion, setGrabacion] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    return () => {
      // Limpiar grabación al desmontar
      if (grabacion) {
        grabacion.stopAndUnloadAsync();
      }
    };
  }, []);

  const obtenerUbicacion = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permiso denegado',
          'No se puede acceder a la ubicación. Puedes ingresar la ubicación manualmente.'
        );
        return;
      }

      Alert.alert('Obteniendo ubicación', 'Buscando tu posición GPS...');
      
      const ubicacion = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitud(ubicacion.coords.latitude);
      setLongitud(ubicacion.coords.longitude);

      // Intentar obtener dirección
      try {
        const direcciones = await Location.reverseGeocodeAsync({
          latitude: ubicacion.coords.latitude,
          longitude: ubicacion.coords.longitude,
        });

        if (direcciones.length > 0) {
          const dir = direcciones[0];
          const ubicacionStr = [
            dir.street,
            dir.city,
            dir.region,
            dir.country
          ].filter(Boolean).join(', ');
          
          setUbicacionTexto(ubicacionStr || `${ubicacion.coords.latitude.toFixed(6)}, ${ubicacion.coords.longitude.toFixed(6)}`);
        }
      } catch (e) {
        setUbicacionTexto(`${ubicacion.coords.latitude.toFixed(6)}, ${ubicacion.coords.longitude.toFixed(6)}`);
      }

      Alert.alert('Éxito', 'Ubicación GPS obtenida correctamente');
    } catch (error) {
      console.error('Error al obtener ubicación:', error);
      Alert.alert(
        'Error',
        'No se pudo obtener la ubicación GPS. Ingresa la ubicación manualmente.'
      );
    }
  };

  const seleccionarFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setFotoUri(resultado.assets[0].uri);
    }
  };

  const tomarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a tu cámara.');
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setFotoUri(resultado.assets[0].uri);
    }
  };

  const mostrarOpcionesFoto = () => {
    Alert.alert(
      'Agregar foto',
      'Elige una opción',
      [
        { text: 'Tomar foto', onPress: tomarFoto },
        { text: 'Elegir de galería', onPress: seleccionarFoto },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const iniciarGrabacion = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos acceso al micrófono.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setGrabacion(recording);
      setGrabando(true);
    } catch (error) {
      console.error('Error al iniciar grabación:', error);
      Alert.alert('Error', 'No se pudo iniciar la grabación de audio.');
    }
  };

  const detenerGrabacion = async () => {
    if (!grabacion) return;

    try {
      setGrabando(false);
      await grabacion.stopAndUnloadAsync();
      const uri = grabacion.getURI();
      setAudioUri(uri);
      setGrabacion(null);
      Alert.alert('Éxito', 'Nota de voz guardada correctamente');
    } catch (error) {
      console.error('Error al detener grabación:', error);
      Alert.alert('Error', 'No se pudo guardar la nota de voz.');
    }
  };

  const eliminarAudio = () => {
    Alert.alert(
      'Eliminar audio',
      '¿Estás seguro de que quieres eliminar la nota de voz?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => setAudioUri(null)
        }
      ]
    );
  };

  const guardarObservacion = async () => {
    if (!titulo.trim()) {
      Alert.alert('Error', 'Debes ingresar un título para la observación');
      return;
    }

    if (!descripcion.trim()) {
      Alert.alert('Error', 'Debes ingresar una descripción de lo observado');
      return;
    }

    if (!ubicacionTexto.trim() && !latitud) {
      Alert.alert('Error', 'Debes ingresar una ubicación o capturar el GPS');
      return;
    }

    setGuardando(true);

    const observacion = {
      titulo: titulo.trim(),
      fecha_hora: new Date().toISOString(),
      lat: latitud,
      lng: longitud,
      ubicacion_texto: ubicacionTexto.trim(),
      duracion_seg: duracionSeg ? parseInt(duracionSeg) : null,
      categoria,
      condiciones_cielo: condicionesCielo,
      descripcion: descripcion.trim(),
      foto_path: fotoUri,
      audio_path: audioUri,
    };

    const id = await agregarObservacion(observacion);

    setGuardando(false);

    if (id) {
      Alert.alert(
        '¡Observación guardada!',
        'La observación se ha registrado correctamente',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Observaciones');
            }
          }
        ]
      );
    } else {
      Alert.alert('Error', 'No se pudo guardar la observación. Intenta de nuevo.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="telescope" size={40} color={COLORS.accent} />
        <Text style={styles.title}>Nueva Observación</Text>
        <Text style={styles.subtitle}>Registra lo que has visto en el cielo</Text>
      </View>

      <View style={styles.form}>
        {/* Título */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Título *</Text>
          <TextInput
            style={styles.input}
            value={titulo}
            onChangeText={setTitulo}
            placeholder="Ej: Halo solar, Nube lenticular, Satélite Starlink"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        {/* Categoría */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Categoría *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={categoria}
              onValueChange={setCategoria}
              style={styles.picker}
              dropdownIconColor={COLORS.accent}
            >
              {CATEGORIAS.map(cat => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Condiciones del cielo */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Condiciones del cielo</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={condicionesCielo}
              onValueChange={setCondicionesCielo}
              style={styles.picker}
              dropdownIconColor={COLORS.accent}
            >
              {CONDICIONES_CIELO.map(cond => (
                <Picker.Item key={cond} label={cond} value={cond} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Ubicación */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ubicación *</Text>
          <TextInput
            style={styles.input}
            value={ubicacionTexto}
            onChangeText={setUbicacionTexto}
            placeholder="Sector, municipio, provincia"
            placeholderTextColor={COLORS.textMuted}
          />
          <TouchableOpacity style={styles.btnGps} onPress={obtenerUbicacion}>
            <Ionicons name="location" size={20} color={COLORS.white} />
            <Text style={styles.btnGpsText}>Obtener GPS</Text>
          </TouchableOpacity>
          {latitud && longitud && (
            <Text style={styles.coordenadas}>
              GPS: {latitud.toFixed(6)}, {longitud.toFixed(6)}
            </Text>
          )}
        </View>

        {/* Duración */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Duración (segundos)</Text>
          <TextInput
            style={styles.input}
            value={duracionSeg}
            onChangeText={setDuracionSeg}
            placeholder="Duración aproximada en segundos"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
          />
        </View>

        {/* Descripción */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Descripción detallada *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Qué viste, dirección en el cielo (norte/sur/este/oeste), altura estimada..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={6}
          />
        </View>

        {/* Foto */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Foto (opcional)</Text>
          {fotoUri ? (
            <View style={styles.mediaContainer}>
              <Image source={{ uri: fotoUri }} style={styles.imagen} />
              <TouchableOpacity
                style={styles.btnEliminarMedia}
                onPress={() => setFotoUri(null)}
              >
                <Ionicons name="close-circle" size={30} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.btnMedia} onPress={mostrarOpcionesFoto}>
              <Ionicons name="camera" size={30} color={COLORS.accent} />
              <Text style={styles.btnMediaText}>Agregar foto</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Audio */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nota de voz (opcional)</Text>
          {audioUri ? (
            <View style={styles.audioContainer}>
              <Ionicons name="mic" size={30} color={COLORS.success} />
              <Text style={styles.audioText}>Nota de voz guardada</Text>
              <TouchableOpacity onPress={eliminarAudio}>
                <Ionicons name="trash" size={24} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ) : grabando ? (
            <TouchableOpacity style={styles.btnGrabando} onPress={detenerGrabacion}>
              <View style={styles.pulso} />
              <Ionicons name="stop-circle" size={30} color={COLORS.error} />
              <Text style={styles.btnGrabandoText}>Detener grabación</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.btnMedia} onPress={iniciarGrabacion}>
              <Ionicons name="mic" size={30} color={COLORS.accent} />
              <Text style={styles.btnMediaText}>Grabar nota de voz</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Botón guardar */}
        <TouchableOpacity
          style={[styles.btnGuardar, guardando && styles.btnGuardarDisabled]}
          onPress={guardarObservacion}
          disabled={guardando}
        >
          <Ionicons name="save" size={24} color={COLORS.white} />
          <Text style={styles.btnGuardarText}>
            {guardando ? 'Guardando...' : 'Guardar Observación'}
          </Text>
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
  header: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
    textAlign: 'center',
  },
  form: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    overflow: 'hidden',
  },
  picker: {
    color: COLORS.text,
  },
  btnGps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.info,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  btnGpsText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  coordenadas: {
    marginTop: 8,
    fontSize: 12,
    color: COLORS.success,
    textAlign: 'center',
  },
  btnMedia: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderStyle: 'dashed',
    paddingVertical: 20,
    borderRadius: 10,
  },
  btnMediaText: {
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 10,
  },
  mediaContainer: {
    position: 'relative',
  },
  imagen: {
    width: '100%',
    height: 250,
    borderRadius: 10,
  },
  btnEliminarMedia: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.background,
    borderRadius: 15,
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  audioText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 10,
  },
  btnGrabando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.error,
    paddingVertical: 20,
    borderRadius: 10,
  },
  btnGrabandoText: {
    color: COLORS.error,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  pulso: {
    position: 'absolute',
    left: '35%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.error,
    opacity: 0.3,
  },
  btnGuardar: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  btnGuardarDisabled: {
    opacity: 0.6,
  },
  btnGuardarText: {
    color: COLORS.background,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
