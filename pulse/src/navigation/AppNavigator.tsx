import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NewsItem } from '../data/news';

import { Header } from '../components/Header';
import { BottomNavigation } from '../components/BottomNavigation';

import { HomeScreen } from '../screens/HomeScreen';
import { CategoryScreen } from '../screens/CategoryScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { NewsDetailScreen } from '../screens/NewsDetailScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';

type Tab = 'home' | 'news' | 'search' | 'saved' | 'profile';
type OverlayScreen = 'newsDetail' | 'notifications' | null;

export const AppNavigator: React.FC = () => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [overlay, setOverlay] = useState<OverlayScreen>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const openNews = (item: NewsItem) => {
    setSelectedNews(item);
    setOverlay('newsDetail');
  };

  const closeOverlay = () => {
    setOverlay(null);
    setSelectedNews(null);
  };

  const openNotifications = () => setOverlay('notifications');

  // Overlay screens (full screen, hide header+tabs)
  if (overlay === 'newsDetail' && selectedNews) {
    return (
      <View style={[styles.screen, { backgroundColor: C.background }]}>
        <NewsDetailScreen item={selectedNews} onBack={closeOverlay} />
      </View>
    );
  }

  if (overlay === 'notifications') {
    return (
      <View style={[styles.screen, { backgroundColor: C.background }]}>
        <NotificationsScreen onBack={closeOverlay} />
      </View>
    );
  }

  // Tab screens
  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen onNewsPress={openNews} />;
      case 'news':
        return <CategoryScreen onNewsPress={openNews} />;
      case 'search':
        return <SearchScreen onNewsPress={openNews} />;
      case 'saved':
        return <SavedScreen onNewsPress={openNews} />;
      case 'profile':
        return <ProfileScreen onNotificationsPress={openNotifications} />;
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: C.background }]}>
      <Header onNotifications={openNotifications} onProfile={() => setActiveTab('profile')} />
      <View style={styles.content}>{renderScreen()}</View>
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
