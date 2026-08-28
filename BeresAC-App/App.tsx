import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AuthScreen from './src/AuthScreen';
import HomeScreen from './src/HomeScreen';
import HistoryScreen from './src/HistoryScreen';
import ProfileScreen from './src/ProfileScreen';
import ServiceDetailScreen from './src/ServiceDetailScreen';
import OrderStatusScreen from './src/OrderStatusScreen';
import TrackingScreen from './src/TrackingScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator(); // Inisialisasi Stack

// Tab Navigator lu gua pindahin ke dalam function ini (kode lu tetep utuh 100%)
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Atur icon berdasarkan nama tab
        tabBarIcon: ({ focused, color, size }) => {
          let icon = '⌂';

          if (route.name === 'Home') {
            icon = '⌂';
          } else if (route.name === 'History') {
            icon = '◷';
          } else if (route.name === 'Profile') {
            icon = focused ? '●' : '○';
          }

          return <Text style={{ color, fontSize: size }}>{icon}</Text>;
        },
        tabBarActiveTintColor: '#007BFF', // Warna biru saat aktif
        tabBarInactiveTintColor: 'gray',
        headerShown: false, // Sembunyin header bawaan biar bisa kita custom nanti
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const token = await AsyncStorage.getItem('beresac_user_token');
        setIsLoggedIn(Boolean(token));
      } catch (error) {
        console.log('Gagal membaca sesi login:', error);
        setIsLoggedIn(false);
      } finally {
        setIsReady(true);
      }
    };

    loadSession();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FB' }}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={isLoggedIn ? 'MainTabs' : 'Auth'}
      >
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
        <Stack.Screen name="OrderStatus" component={OrderStatusScreen} />
        <Stack.Screen name="Tracking" component={TrackingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}