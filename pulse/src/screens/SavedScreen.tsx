import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NEWS, NewsItem } from '../data/news';
import { NewsCard } from '../components/NewsCard';

type SavedScreenProps = {
  onNewsPress: (item: NewsItem) => void;
};

export const SavedScreen: React.FC<SavedScreenProps> = ({ onNewsPress }) => {
  const { isDark, savedNews } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  const saved = NEWS.filter(n => savedNews.includes(n.id));

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <Text style={[styles.headerTitle, { color: C.text }]}>Kaydedilenler</Text>
        {saved.length > 0 && (
          <View style={[styles.countBadge, { backgroundColor: C.accentLight }]}>
            <Text style={[styles.countText, { color: C.accent }]}>{saved.length}</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {saved.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="bookmark-outline" size={40} color={C.textMuted} />
            </View>
            <Text style={[styles.emptyTitle, { color: C.text }]}>Henüz kaydedilmiş haber yok</Text>
            <Text style={[styles.emptySubtitle, { color: C.textMuted }]}>
              Haber kartlarındaki{' '}
              <Ionicons name="bookmark-outline" size={13} color={C.textMuted} />
              {' '}ikonuna basarak haberleri kaydet
            </Text>
          </View>
        ) : (
          <View style={{ paddingTop: 12 }}>
            {saved.map(item => (
              <NewsCard key={item.id} item={item} onPress={onNewsPress} />
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 14,
  },
  emptyIconWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});
