import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NEWS, NewsItem } from '../data/news';
import { NewsCard } from '../components/NewsCard';

type SearchScreenProps = {
  onNewsPress: (item: NewsItem) => void;
};

const POPULAR = ['Ekonomi', 'Teknoloji', 'Seçimler', 'Enerji', 'Yapay Zeka', 'Spor'];

export const SearchScreen: React.FC<SearchScreenProps> = ({ onNewsPress }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;
  const [query, setQuery] = useState('');

  const results = query.trim().length > 1
    ? NEWS.filter(n =>
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.category.toLowerCase().includes(query.toLowerCase()) ||
        n.summary.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <Text style={[styles.headerTitle, { color: C.text }]}>Arama</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Search input */}
        <View style={styles.inputWrap}>
          <View style={[styles.inputRow, { backgroundColor: C.inputBackground }]}>
            <Ionicons name="search-outline" size={20} color={C.textMuted} />
            <TextInput
              style={[styles.input, { color: C.text }]}
              placeholder="Haberlerde ara..."
              placeholderTextColor={C.textMuted}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7}>
                <Ionicons name="close-circle" size={18} color={C.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Results */}
        {query.trim().length > 1 ? (
          <View>
            <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
              {results.length} sonuç bulundu
            </Text>
            {results.length > 0
              ? results.map(item => <NewsCard key={item.id} item={item} onPress={onNewsPress} />)
              : (
                <View style={styles.empty}>
                  <Ionicons name="search" size={48} color={C.textMuted} />
                  <Text style={[styles.emptyText, { color: C.textMuted }]}>Sonuç bulunamadı</Text>
                  <Text style={[styles.emptySubtext, { color: C.textMuted }]}>Farklı bir arama deneyin</Text>
                </View>
              )
            }
          </View>
        ) : (
          <View>
            {/* Popular searches */}
            <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>Popüler Aramalar</Text>
            <View style={styles.tagsWrap}>
              {POPULAR.map(tag => (
                <TouchableOpacity
                  key={tag}
                  onPress={() => setQuery(tag)}
                  style={[styles.popularTag, { backgroundColor: C.surfaceSecondary }]}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trending-up-outline" size={14} color={C.accent} />
                  <Text style={[styles.popularTagText, { color: C.text }]}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* All news */}
            <Text style={[styles.sectionLabel, { color: C.textSecondary, marginTop: 8 }]}>Tüm Haberler</Text>
            {NEWS.map(item => <NewsCard key={item.id} item={item} onPress={onNewsPress} />)}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  inputWrap: {
    padding: 14,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 12,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 20,
  },
  popularTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
  },
  popularTagText: {
    fontSize: 13,
    fontWeight: '500',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 13,
  },
});
