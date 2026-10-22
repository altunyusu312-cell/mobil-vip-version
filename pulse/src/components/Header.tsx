import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

type HeaderProps = {
  onNotifications?: () => void;
  onProfile?: () => void;
};

export const Header: React.FC<HeaderProps> = ({ onNotifications, onProfile }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  const today = new Date();
  const dateStr = today.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <View style={[styles.container, { backgroundColor: C.header, borderBottomColor: C.border }]}>
      {/* Logo */}
      <View style={styles.logoWrap}>
        <View style={[styles.logoDot, { backgroundColor: C.accent }]} />
        <Text style={[styles.logoText, { color: C.text }]}>pulse</Text>
      </View>

      {/* Date */}
      <Text style={[styles.date, { color: C.textMuted }]}>{dateStr}</Text>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.surfaceSecondary }]} onPress={onNotifications} activeOpacity={0.7}>
          <Ionicons name="notifications-outline" size={18} color={C.text} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.accent }]} onPress={onProfile} activeOpacity={0.7}>
          <Ionicons name="person-outline" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 0 : 10,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(12px)' } as any : {}),
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  date: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
