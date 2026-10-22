import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NEWS, NewsItem } from '../data/news';
import { NewsCard } from '../components/NewsCard';
import { FeaturedNewsCard } from '../components/FeaturedNewsCard';

type CategoryScreenProps = {
  onNewsPress: (item: NewsItem) => void;
};

const CATEGORY_INFO: Record<string, { emoji: string; desc: string }> = {
  Gündem:    { emoji: '🌍', desc: 'Türkiye ve dünyadan öne çıkan güncel gelişmeler' },
  Ekonomi:   { emoji: '📈', desc: 'Piyasalar, finans ve ekonomi dünyasından haberler' },
  Teknoloji: { emoji: '💻', desc: 'Teknoloji, yazılım ve dijital dönüşüm haberleri' },
  Spor:      { emoji: '⚽', desc: 'Spor dünyasından son dakika ve maç haberleri' },
  Kültür:    { emoji: '🎭', desc: 'Sanat, sinema, müzik ve kültür dünyasından haberler' },
  Yaşam:     { emoji: '🌿', desc: 'Sağlık, yaşam tarzı ve insan hikayeleri' },
};

export const CategoryScreen: React.FC<CategoryScreenProps> = ({ onNewsPress }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  const categories = Object.keys(CATEGORY_INFO);

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <Text style={[styles.headerTitle, { color: C.text }]}>Gündem</Text>
        <Text style={[styles.headerSub, { color: C.textMuted }]}>Kategorilere göre haberleri keşfet</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {categories.map(cat => {
          const info = CATEGORY_INFO[cat];
          const catNews = NEWS.filter(n => n.category === cat);
          const featured = catNews[0];
          const rest = catNews.slice(1);

          return (
            <View key={cat} style={styles.catSection}>
              {/* Category header */}
              <View style={styles.catHeader}>
                <Text style={styles.catEmoji}>{info.emoji}</Text>
                <View>
                  <Text style={[styles.catTitle, { color: C.text }]}>{cat}</Text>
                  <Text style={[styles.catDesc, { color: C.textMuted }]}>{info.desc}</Text>
                </View>
              </View>

              {featured ? (
                <FeaturedNewsCard item={featured} onPress={onNewsPress} />
              ) : (
                <View style={[styles.emptyCard, { backgroundColor: C.surfaceSecondary }]}>
                  <Text style={[styles.emptyCardText, { color: C.textMuted }]}>Bu kategoride henüz haber yok</Text>
                </View>
              )}

              {rest.map(item => (
                <NewsCard key={item.id} item={item} onPress={onNewsPress} />
              ))}

              <View style={[styles.divider, { backgroundColor: C.border }]} />
            </View>
          );
        })}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  catSection: {
    marginBottom: 4,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  catEmoji: {
    fontSize: 26,
  },
  catTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  catDesc: {
    fontSize: 12,
    marginTop: 1,
  },
  emptyCard: {
    marginHorizontal: 14,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyCardText: {
    fontSize: 13,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    marginTop: 16,
    opacity: 0.5,
  },
});
