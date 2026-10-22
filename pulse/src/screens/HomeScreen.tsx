import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NEWS, NewsItem, CATEGORIES } from '../data/news';
import { CategoryTabs } from '../components/CategoryTabs';
import { FeaturedNewsCard } from '../components/FeaturedNewsCard';
import { NewsCard } from '../components/NewsCard';
import { BreakingNews } from '../components/BreakingNews';

type HomeScreenProps = {
  onNewsPress: (item: NewsItem) => void;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNewsPress }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;
  const [activeCategory, setActiveCategory] = useState('Tümü');
  const [refreshing, setRefreshing] = useState(false);

  const featured = NEWS.find(n => n.isFeatured) ?? NEWS[0];
  const filtered = activeCategory === 'Tümü'
    ? NEWS.filter(n => n.id !== featured.id)
    : NEWS.filter(n => n.category === activeCategory && n.id !== featured.id);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.background }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
    >
      {/* Category tabs */}
      <CategoryTabs active={activeCategory} onSelect={setActiveCategory} />

      {/* Breaking news */}
      <BreakingNews
        text="Merkez Bankası faiz kararını açıkladı — piyasalar tepkisiz kalmadı"
        onPress={() => onNewsPress(NEWS[1])}
      />

      {/* Section label */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Öne Çıkan</Text>
      </View>

      {/* Featured card */}
      <FeaturedNewsCard item={featured} onPress={onNewsPress} />

      {/* Son Haberler */}
      <View style={[styles.sectionRow, { marginTop: 20 }]}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Son Haberler</Text>
        <Text style={[styles.seeAll, { color: C.accent }]}>Tümü</Text>
      </View>

      {filtered.length > 0
        ? filtered.map(item => (
            <NewsCard key={item.id} item={item} onPress={onNewsPress} />
          ))
        : NEWS.map(item => (
            <NewsCard key={item.id} item={item} onPress={onNewsPress} />
          ))
      }

      <View style={{ height: 24 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
  },
});
