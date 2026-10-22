import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NewsItem } from '../data/news';
import { BookmarkButton } from './BookmarkButton';

type NewsCardProps = {
  item: NewsItem;
  onPress: (item: NewsItem) => void;
};

export const NewsCard: React.FC<NewsCardProps> = ({ item, onPress }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: C.cardBackground, shadowColor: C.cardShadow }]}
      onPress={() => onPress(item)}
      activeOpacity={0.88}
    >
      {/* Thumbnail */}
      <Image
        source={{ uri: item.image }}
        style={styles.thumbnail}
        resizeMode="cover"
      />

      {/* Content */}
      <View style={styles.content}>
        <View style={[styles.categoryChip, { backgroundColor: C.accentLight }]}>
          <Text style={[styles.categoryText, { color: C.accent }]}>{item.category}</Text>
        </View>
        <Text style={[styles.title, { color: C.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.source, { color: C.textMuted }]}>{item.source}</Text>
          <View style={[styles.dot, { backgroundColor: C.textMuted }]} />
          <Text style={[styles.time, { color: C.textMuted }]}>{item.time}</Text>
          <View style={[styles.dot, { backgroundColor: C.textMuted }]} />
          <Text style={[styles.readTime, { color: C.textMuted }]}>{item.readTime} dk</Text>
        </View>
      </View>

      {/* Bookmark */}
      <BookmarkButton newsId={item.id} size={18} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 16,
    overflow: 'hidden',
    padding: 12,
    gap: 12,
    alignItems: 'center',
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 12,
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  source: {
    fontSize: 11,
    fontWeight: '500',
  },
  time: {
    fontSize: 11,
  },
  readTime: {
    fontSize: 11,
  },
  dot: {
    width: 2.5,
    height: 2.5,
    borderRadius: 2,
  },
});
