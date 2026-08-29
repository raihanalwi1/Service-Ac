import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ActionFooterProps = {
  children: React.ReactNode;
};

export default function ActionFooter({ children }: ActionFooterProps) {
  const insets = useSafeAreaInsets();

  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 20 : 0);
  const bottomPadding = safeBottom + (Platform.OS === 'ios' ? 12 : 10);

  return (
    <View style={[styles.footer, { paddingBottom: bottomPadding, minHeight: Platform.OS === 'ios' ? 86 : 74 }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});