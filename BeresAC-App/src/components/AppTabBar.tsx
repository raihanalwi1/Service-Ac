import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // <-- Tambah ini

const tabIcons: Record<string, string> = {
  Home: '⌂',
  History: '◷',
  Profile: '●',
};

export default function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  
  // Trik yang sama: paksa jarak aman di Android
  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 20 : 0);

  return (
    // Tambahin safeBottom ke padding & height bawaan lu tanpa ngubah aslinya
    <View style={[styles.container, { 
      paddingBottom: (Platform.OS === 'ios' ? 22 : 10) + safeBottom,
      height: (Platform.OS === 'ios' ? 82 : 68) + safeBottom 
    }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const icon = tabIcons[route.name] || '•';

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : { selected: false }}
            onPress={onPress}
            style={styles.tabItem}
          >
            <Text style={[styles.tabIcon, isFocused && styles.tabIconActive]}>{icon}</Text>
            <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{route.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    // paddingBottom & height dipindah ke inline-style di atas biar dinamis
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabIcon: {
    fontSize: 20,
    color: '#6B7280',
    marginBottom: 2,
  },
  tabIconActive: {
    color: '#007BFF',
  },
  tabLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#007BFF',
  },
});