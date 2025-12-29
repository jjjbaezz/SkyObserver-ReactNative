// Autor: Justin Baez - Matrícula: 20231760
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import ObservacionesScreen from './src/screens/ObservacionesScreen';
import NuevaObservacionScreen from './src/screens/NuevaObservacionScreen';
import DetalleObservacionScreen from './src/screens/DetalleObservacionScreen';
import PerfilScreen from './src/screens/PerfilScreen';

// Database
import { initDatabase } from './src/database/database';
import { COLORS } from './src/utils/constants';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack de observaciones (incluye lista y detalle)
function ObservacionesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.accent,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="ObservacionesList" 
        component={ObservacionesScreen}
        options={{ title: 'Observaciones' }}
      />
      <Stack.Screen 
        name="DetalleObservacion" 
        component={DetalleObservacionScreen}
        options={{ title: 'Detalle de Observación' }}
      />
    </Stack.Navigator>
  );
}

// Tabs principales
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Inicio') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Observaciones') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Nueva') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.primary,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.accent,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Inicio" 
        component={HomeScreen}
        options={{ title: 'Sky Observer' }}
      />
      <Tab.Screen 
        name="Observaciones" 
        component={ObservacionesStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Nueva" 
        component={NuevaObservacionScreen}
        options={{ title: 'Nueva Observación' }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={PerfilScreen}
        options={{ title: 'Mi Perfil' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    // Inicializar la base de datos al arrancar la app
    initDatabase();
  }, []);

  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      <NavigationContainer>
        <MainTabs />
      </NavigationContainer>
    </>
  );
}
