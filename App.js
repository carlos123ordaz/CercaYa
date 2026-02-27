import React, { useEffect, useState } from 'react'
import { View, Text, Platform } from 'react-native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from './src/screens/HomeScreen';
import MapaScreen from './src/screens/MapaScreen';
import { MainScreen } from './src/contexts/MainScreen';
import SearchScreen from './src/screens/SearchScreen';
import PolicyScreen from './src/screens/PolicyScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from './src/theme/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Opciones de header compartidas estilo Waze
const screenOptions = {
  headerStyle: {
    backgroundColor: COLORS.darkBg,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTintColor: COLORS.textPrimary,
  headerTitleStyle: {
    fontWeight: '800',
    fontSize: 18,
  },
  headerShadowVisible: false,
};

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        ...screenOptions,
        tabBarStyle: {
          backgroundColor: COLORS.tabBarBg,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarActiveTintColor: COLORS.tabActive,
        tabBarInactiveTintColor: COLORS.tabInactive,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="home"
        component={HomeScreen}
        options={{
          title: 'CercaYa',
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="navigate" size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="mapa"
        component={MapaScreen}
        options={{
          title: 'Explorar',
          tabBarLabel: 'Explorar',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="map-search-outline" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('policyPermited').then(value => {
      if (!value) {
        setIsFirstLaunch(true);
      } else {
        setIsFirstLaunch(false);
      }
    });
  }, []);

  if (isFirstLaunch === null) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.darkBg, justifyContent: 'center', alignItems: 'center' }}>
        <MaterialCommunityIcons name="navigation-variant" size={48} color={COLORS.primary} />
      </View>
    );
  }

  return (
    <MainScreen>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={isFirstLaunch ? 'policy' : 'tabs'}
          screenOptions={screenOptions}
        >
          <Stack.Screen
            name='tabs'
            component={HomeTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name='search'
            component={SearchScreen}
            options={{
              title: 'Buscar destino',
              presentation: 'modal',
            }}
          />
          <Stack.Screen
            name='policy'
            component={PolicyScreen}
            options={{ title: 'Acerca de la aplicación' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </MainScreen>
  )
}