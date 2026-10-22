import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

type Tab = 'home' | 'news' | 'search' | 'saved' | 'profile';

type BottomNavigationProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
};

const TABS: { id: Tab; label: string; icon: string; iconActive: string }[] = [
  { id: 'home', label: 'Keşfet', icon: 'compass-outline', iconActive: 'compass' },
  { id: 'news', label: 'Gündem', icon: 'newspaper-outline', iconActive: 'newspaper' },
  { id: 'search', label: 'Ara', icon: 'search-outline', iconActive: 'search' },
  { id: 'saved', label: 'Kaydedilenler', icon: 'bookmark-outline', iconActive: 'bookmark' },
  { id: 'profile', label: 'Profil', icon: 'person-outline', iconActive: 'person' },
];

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeTab, onTabChange }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <View style={[styles.container, { backgroundColor: C.tabBar, borderTopColor: C.tabBarBorder }]}>
      {TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => onTabChange(tab.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrap, isActive && { backgroundColor: C.accentLight }]}>
              <Ionicons
                name={(isActive ? tab.iconActive : tab.icon) as any}
                size={22}
                color={isActive ? C.tabActive : C.tabInactive}
              />
            </View>
            <Text style={[styles.label, { color: isActive ? C.tabActive : C.tabInactive, fontWeight: isActive ? '600' : '400' }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 40,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
});
