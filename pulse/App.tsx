import React from 'react';
import { View, StyleSheet, Platform, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';
const MOBILE_BREAKPOINT = 480;
const APP_WIDTH = 400;

const AppShell: React.FC = () => {
  const { isDark } = useApp();

  // On web desktop: wrap in centered phone container
  if (IS_WEB && SCREEN_WIDTH > MOBILE_BREAKPOINT) {
    return (
      <View style={styles.desktopBg}>
        {/* Background ambient elements */}
        <View style={[styles.ambientBlob1, { backgroundColor: isDark ? '#5B4FE920' : '#5B4FE912' }]} />
        <View style={[styles.ambientBlob2, { backgroundColor: isDark ? '#8B7FFF15' : '#8B7FFF10' }]} />

        {/* Phone frame */}
        <View style={[
          styles.phoneFrame,
          {
            backgroundColor: isDark ? '#0F1115' : '#F5F6FA',
            shadowColor: isDark ? '#000' : '#2a2a4a',
          },
        ]}>
          {/* Notch bar */}
          <View style={[styles.notchBar, { backgroundColor: isDark ? '#1A1D24' : '#fff' }]}>
            <View style={[styles.notch, { backgroundColor: isDark ? '#0F1115' : '#E8E9F0' }]} />
          </View>

          {/* App content inside safe area */}
          <SafeAreaProvider style={{ flex: 1 }}>
            <View style={{ flex: 1, overflow: 'hidden' }}>
              <AppNavigator />
            </View>
          </SafeAreaProvider>

          {/* Home indicator */}
          <View style={[styles.homeBar, { backgroundColor: isDark ? '#1A1D24' : '#fff' }]}>
            <View style={[styles.homeIndicator, { backgroundColor: isDark ? '#3A3E4A' : '#C8CAD4' }]} />
          </View>
        </View>

        {/* Label below phone */}
        <View style={styles.phoneLabel}>
          <View style={[styles.labelDot, { backgroundColor: '#5B4FE9' }]} />
          <View>
            <View style={styles.labelTextRow}>
              <View style={[styles.labelDot, { backgroundColor: '#5B4FE9', width: 4, height: 4, borderRadius: 2 }]} />
              <React.Fragment />
            </View>
          </View>
        </View>
      </View>
    );
  }

  // On actual mobile / narrow web: full screen
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F1115' : '#F5F6FA' }}>
        <AppNavigator />
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  desktopBg: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh' as any,
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' as any,
    backgroundColor: '#1a1a2e',
    position: 'relative',
    overflow: 'hidden',
  },
  ambientBlob1: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    top: -80,
    left: -80,
  },
  ambientBlob2: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    bottom: -60,
    right: -60,
  },
  phoneFrame: {
    width: APP_WIDTH,
    height: 820,
    borderRadius: 44,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.5,
    shadowRadius: 50,
    elevation: 30,
    // Web-specific ring
    ...(IS_WEB ? {
      boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.05)',
      outline: 'none',
    } as any : {}),
  },
  notchBar: {
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notch: {
    width: 110,
    height: 20,
    borderRadius: 10,
  },
  homeBar: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  homeIndicator: {
    width: 100,
    height: 4,
    borderRadius: 2,
  },
  phoneLabel: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  labelTextRow: {
    flexDirection: 'row',
    gap: 4,
  },
});
