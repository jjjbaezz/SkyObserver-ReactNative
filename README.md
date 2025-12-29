# 🌌 Sky Observer - Observaciones del Cielo

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-Expo-61dafb.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**Sky Observer** es una aplicación móvil desarrollada en React Native para observadores del cielo en República Dominicana 🇩🇴. Permite registrar de forma rápida y sin conexión fenómenos o eventos visibles en el cielo como nubes inusuales, fases lunares, lluvias de meteoros, halos solares, aves migratorias, satélites y más.

## ✨ Características Principales

### 📝 Registro Completo de Observaciones
- ✅ Título descriptivo del evento
- 📅 Fecha y hora automática
- 📍 Ubicación GPS con captura automática
- ⏱️ Duración del evento en segundos/minutos
- 🏷️ Categorización (Fenómeno atmosférico, Astronomía, Aves, Aeronave, Otro)
- 🌤️ Condiciones del cielo
- 📝 Descripción detallada con dirección cardinal y altura
- 📷 Captura de fotografías
- 🎤 Grabación de notas de voz

### 🔍 Visualización y Gestión
- 📋 Listado completo de observaciones
- 🔎 Filtros por categoría
- 👁️ Vista detallada con toda la información
- 🗺️ Mapas interactivos con ubicación GPS
- 🎵 Reproducción de notas de voz
- 🖼️ Galería de imágenes

### 👤 Perfil del Observador
- 🖼️ Foto de perfil
- 📝 Nombre y apellido
- 🆔 Matrícula estudiantil
- 💬 Frase motivadora personalizable

### 🔒 Seguridad y Privacidad
- 🗑️ Función "Borrar Todo" con doble confirmación
- 💾 Almacenamiento 100% local (SQLite)
- 🚫 Funcionalidad completamente OFFLINE

### 🎨 Diseño Astronómico
- 🌙 Interfaz temática nocturna
- ⭐ Paleta de colores inspirada en el cielo
- 🎯 Iconos astronómicos y meteorológicos
- 📱 Diseño responsivo y moderno

## 📁 Estructura del Proyecto

```
SkyObserver/
├── App.js                      # Punto de entrada principal con navegación
├── app.json                    # Configuración de Expo
├── package.json                # Dependencias del proyecto
├── assets/                     # Recursos estáticos (iconos, splash screen)
├── src/
│   ├── screens/               # Pantallas de la aplicación
│   │   ├── HomeScreen.js          # Inicio con estadísticas
│   │   ├── ObservacionesScreen.js # Lista de observaciones
│   │   ├── NuevaObservacionScreen.js # Formulario de registro
│   │   ├── DetalleObservacionScreen.js # Vista detallada
│   │   └── PerfilScreen.js        # Configuración de perfil
│   ├── database/              # Base de datos SQLite
│   │   └── database.js           # Funciones CRUD y esquema
│   ├── utils/                 # Utilidades y constantes
│   │   └── constants.js          # Colores, categorías, funciones helper
│   └── components/            # Componentes reutilizables (futuro)
└── README.md                   # Este archivo
```

## 🛠️ Tecnologías Utilizadas

### Core
- **React Native** - Framework multiplataforma
- **Expo** - Plataforma de desarrollo
- **React Navigation** - Navegación entre pantallas

### Base de Datos
- **expo-sqlite** - Base de datos local SQLite

### Funcionalidades
- **expo-location** - Acceso a GPS
- **expo-image-picker** - Cámara y galería
- **expo-av** - Grabación y reproducción de audio
- **react-native-maps** - Mapas interactivos
- **@expo/vector-icons** - Iconos (Ionicons)

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js (v14 o superior)
- npm o yarn
- Expo CLI (opcional)
- Android Studio / Xcode (para emuladores)
- O dispositivo móvil con Expo Go

### Pasos de Instalación

1. **Clonar o extraer el proyecto**
```bash
cd SkyObserver
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Iniciar el servidor de desarrollo**
```bash
npm start
# o
npx expo start
```

4. **Ejecutar en dispositivo/emulador**

**Android:**
```bash
npm run android
```

**iOS (solo macOS):**
```bash
npm run ios
```

**Expo Go (Dispositivo físico):**
- Escanea el código QR con la app Expo Go
- Disponible en Play Store / App Store

## 📱 Uso de la Aplicación

### 1️⃣ Configurar Perfil
1. Ve a la pestaña **Perfil**
2. Completa tu información:
   - Nombre y apellido
   - Matrícula estudiantil
   - Agrega una foto (opcional)
   - Escribe una frase motivadora
3. Presiona **Guardar Perfil**

### 2️⃣ Registrar Observación
1. Presiona el botón **+ Nueva** en la barra inferior
2. Completa el formulario:
   - Título del fenómeno
   - Categoría
   - Ubicación (manual o GPS)
   - Descripción detallada
   - Opcionalmente: foto, audio, duración
3. Presiona **Guardar Observación**

### 3️⃣ Ver Observaciones
1. Ve a la pestaña **Observaciones**
2. Filtra por categoría deslizando horizontalmente
3. Toca cualquier observación para ver detalles completos

### 4️⃣ Borrar Datos (Seguridad)
1. Ve a la pestaña **Inicio**
2. Desplázate hasta **Zona de Peligro**
3. Presiona **Borrar Todos los Datos**
4. Confirma dos veces (acción irreversible)

## 🗄️ Esquema de Base de Datos

### Tabla: `observacion`
```sql
CREATE TABLE observacion (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  fecha_hora TEXT NOT NULL,
  lat REAL,
  lng REAL,
  ubicacion_texto TEXT,
  duracion_seg INTEGER,
  categoria TEXT NOT NULL,
  condiciones_cielo TEXT,
  descripcion TEXT,
  foto_path TEXT,
  audio_path TEXT,
  creado_en TEXT NOT NULL
);
```

### Tabla: `perfil`
```sql
CREATE TABLE perfil (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  matricula TEXT NOT NULL,
  foto_path TEXT,
  frase TEXT
);
```

## 🎨 Paleta de Colores

| Color | Código | Uso |
|-------|--------|-----|
| **Primary** | `#1a237e` | Fondos principales, headers |
| **Accent** | `#ffd700` | Botones, destacados, iconos |
| **Background** | `#0f1419` | Fondo oscuro general |
| **Surface** | `#1e2328` | Tarjetas y superficies |
| **Text** | `#e8eaed` | Texto principal |
| **Success** | `#34a853` | Indicadores positivos |
| **Error** | `#ea4335` | Errores y eliminaciones |
| **Info** | `#4285f4` | Información y enlaces |

## 📝 Funcionalidades Detalladas

### 🌍 GPS y Ubicación
- Captura automática de coordenadas
- Conversión a dirección legible (geocoding inverso)
- Mapas interactivos con marcadores
- Opción de ingreso manual si no hay GPS

### 📸 Captura de Medios
- **Fotos**: Cámara o galería
- **Audio**: Grabación directa con controles
- Almacenamiento local seguro
- Visualización/reproducción en detalles

### 🔍 Filtros y Búsqueda
- Filtro por categoría (5 opciones)
- Ordenamiento por fecha descendente
- Indicadores visuales de contenido multimedia

### 📊 Estadísticas
- Total de observaciones
- Distribución por categoría
- Vista en tiempo real

## 🔒 Privacidad y Seguridad

- ✅ Todos los datos se almacenan **localmente** en SQLite
- ✅ **No se requiere conexión a internet**
- ✅ **No se envían datos** a servidores externos
- ✅ Función de **borrado total** para limpieza de dispositivo
- ✅ Doble confirmación antes de eliminar datos

## 🐛 Solución de Problemas

### La app no arranca
```bash
# Limpiar caché
npx expo start --clear
```

### Error con dependencias
```bash
# Reinstalar node_modules
rm -rf node_modules
npm install
```

### Error de permisos en Android
- Ve a Configuración > Apps > Sky Observer > Permisos
- Habilita: Ubicación, Cámara, Micrófono, Almacenamiento

### Base de datos corrupta
- Usa la función "Borrar Todo" para resetear
- O reinstala la aplicación

## 📦 Compilación para Producción

### Android APK
```bash
npx eas build --platform android --profile preview
```

### iOS (requiere cuenta Apple Developer)
```bash
npx eas build --platform ios --profile preview
```

### Configurar EAS Build
```bash
npm install -g eas-cli
eas login
eas build:configure
```

## 🤝 Contribuciones

Este es un proyecto académico desarrollado para ITLA. 

### Desarrollado por:
- **Nombre**: Justin Baez
- **Matrícula**: 20231760
- **Curso**: Programación Móvil
- **Tarea**: 9-10

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la [Licencia MIT](LICENSE).

## 🌟 Características Futuras (Roadmap)

- [ ] Exportar observaciones a JSON/CSV
- [ ] Compartir observaciones via WhatsApp/Email
- [ ] Modo oscuro/claro configurable
- [ ] Recordatorios para observar eventos astronómicos
- [ ] Integración con APIs de astronomía
- [ ] Backup y restauración en la nube (opcional)
- [ ] Widget para el home screen
- [ ] Soporte multiidioma (inglés/español)

## 📞 Soporte

Para preguntas o problemas:
- 📧 Email: [tu-email@ejemplo.com]
- 🎓 Instituto: ITLA (Instituto Tecnológico de Las Américas)

## 🙏 Agradecimientos

- ITLA por la formación en desarrollo móvil
- Comunidad de React Native
- Expo por simplificar el desarrollo
- Observadores del cielo en República Dominicana 🇩🇴

---

**🌟 Sky Observer** - *"La curiosidad es la esencia de la existencia humana"* 🔭

Hecho con ❤️ en República Dominicana
