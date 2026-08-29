import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AppTabBar from './src/components/AppTabBar';
import Skeleton from './src/components/Skeleton'; // Import Skeleton di sini
import AuthScreen from './src/AuthScreen';
import HomeScreen from './src/HomeScreen';
import HistoryScreen from './src/HistoryScreen';
import ProfileScreen from './src/ProfileScreen';
import ServiceDetailScreen from './src/ServiceDetailScreen';
import OrderStatusScreen from './src/OrderStatusScreen';
import TrackingScreen from './src/TrackingScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      id="main-tabs"
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AppTabBar {...props} />}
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
    // Menampilkan UI Skeleton Full Screen saat checking session
    return (
      <View style={{ flex: 1, backgroundColor: '#F5F7FB', paddingTop: 60, paddingHorizontal: 20 }}>
        {/* Mockup Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
          <View>
            <Skeleton width={140} height={24} style={{ marginBottom: 8 }} />
            <Skeleton width={100} height={16} />
          </View>
          <Skeleton width={50} height={50} borderRadius={25} />
        </View>

        {/* Mockup Banner/Cards */}
        <Skeleton width="100%" height={140} borderRadius={16} style={{ marginBottom: 20 }} />
        
        {/* Mockup Menu/List */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          <Skeleton width="48%" height={100} borderRadius={16} />
          <Skeleton width="48%" height={100} borderRadius={16} />
        </View>
        <Skeleton width="100%" height={80} borderRadius={16} style={{ marginBottom: 12 }} />
        <Skeleton width="100%" height={80} borderRadius={16} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          id="main-stack"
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
    </SafeAreaProvider>
  );
}