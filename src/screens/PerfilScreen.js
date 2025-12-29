// Autor: Justin Baez - Matrícula: 20231760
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
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { obtenerPerfil, guardarPerfil } from '../database/database';
import { COLORS } from '../utils/constants';

export default function PerfilScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [matricula, setMatricula] = useState('');
  const [frase, setFrase] = useState('');
  const [fotoUri, setFotoUri] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarPerfil();
  }, []);

  const cargarPerfil = async () => {
    const perfil = await obtenerPerfil();
    if (perfil) {
      setNombre(perfil.nombre || '');
      setApellido(perfil.apellido || '');
      setMatricula(perfil.matricula || '');
      setFrase(perfil.frase || '');
      setFotoUri(perfil.foto_path || null);
    }
    setCargando(false);
  };

  const seleccionarFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permiso requerido',
        'Necesitamos acceso a tu galería para seleccionar una foto.'
      );
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setFotoUri(resultado.assets[0].uri);
    }
  };

  const tomarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permiso requerido',
        'Necesitamos acceso a tu cámara para tomar una foto.'
      );
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setFotoUri(resultado.assets[0].uri);
    }
  };

  const mostrarOpcionesFoto = () => {
    Alert.alert(
      'Seleccionar foto',
      'Elige una opción',
      [
        { text: 'Tomar foto', onPress: tomarFoto },
        { text: 'Elegir de galería', onPress: seleccionarFoto },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const guardar = async () => {
    if (!nombre.trim() || !apellido.trim() || !matricula.trim()) {
      Alert.alert('Error', 'Por favor completa los campos obligatorios (nombre, apellido y matrícula)');
      return;
    }

    const perfil = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      matricula: matricula.trim(),
      foto_path: fotoUri,
      frase: frase.trim() || 'La curiosidad es la esencia de la existencia humana.'
    };

    const exito = await guardarPerfil(perfil);
    
    if (exito) {
      Alert.alert(
        'Éxito',
        'Tu perfil ha sido guardado correctamente',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert('Error', 'No se pudo guardar el perfil. Intenta de nuevo.');
    }
  };

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="rocket" size={50} color={COLORS.accent} />
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Ionicons name="person-circle" size={40} color={COLORS.accent} />
          <Text style={styles.title}>Perfil del Observador</Text>
          <Text style={styles.subtitle}>
            Configura tu información personal
          </Text>
        </View>

        {/* Foto del perfil */}
        <TouchableOpacity style={styles.fotoContainer} onPress={mostrarOpcionesFoto}>
          {fotoUri ? (
            <Image source={{ uri: fotoUri }} style={styles.foto} />
          ) : (
            <View style={styles.fotoPlaceholder}>
              <Ionicons name="camera" size={50} color={COLORS.textMuted} />
              <Text style={styles.fotoPlaceholderText}>Agregar foto</Text>
            </View>
          )}
          <View style={styles.fotoIcono}>
            <Ionicons name="camera" size={20} color={COLORS.white} />
          </View>
        </TouchableOpacity>

        {/* Formulario */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color={COLORS.accent} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Tu nombre"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Apellido *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color={COLORS.accent} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={apellido}
                onChangeText={setApellido}
                placeholder="Tu apellido"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Matrícula *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="school" size={20} color={COLORS.accent} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={matricula}
                onChangeText={setMatricula}
                placeholder="Tu matrícula estudiantil"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Frase motivadora</Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <Ionicons name="sparkles" size={20} color={COLORS.accent} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={frase}
                onChangeText={setFrase}
                placeholder="Una frase sobre la curiosidad científica y la observación del cielo..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={4}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.btnGuardar} onPress={guardar}>
            <Ionicons name="save" size={24} color={COLORS.white} />
            <Text style={styles.btnGuardarText}>Guardar Perfil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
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
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  fotoContainer: {
    alignSelf: 'center',
    marginBottom: 30,
  },
  foto: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    borderColor: COLORS.accent,
  },
  fotoPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.textMuted,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fotoPlaceholderText: {
    marginTop: 10,
    color: COLORS.textMuted,
    fontSize: 12,
  },
  fotoIcono: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: COLORS.accent,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.background,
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 15,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    paddingVertical: 12,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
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
  btnGuardarText: {
    color: COLORS.background,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
