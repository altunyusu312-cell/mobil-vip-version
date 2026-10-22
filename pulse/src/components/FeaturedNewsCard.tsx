import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NewsItem } from '../data/news';
import { BookmarkButton } from './BookmarkButton';

type FeaturedNewsCardProps = {
  item: NewsItem;
  onPress: (item: NewsItem) => void;
};

export const FeaturedNewsCard: React.FC<FeaturedNewsCardProps> = ({ item, onPress }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  return (
    <TouchableOpacity
      style={[styles.container, { shadowColor: C.cardShadow }]}
      onPress={() => onPress(item)}
      activeOpacity={0.92}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          resizeMode="cover"
        />
        {/* Gradient overlay */}
        <View style={styles.gradient} />

        {/* Category badge */}
        <View style={[styles.categoryBadge, { backgroundColor: C.accent }]}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>

        {/* Bookmark on image */}
        <View style={styles.bookmarkOnImage}>
          <BookmarkButton newsId={item.id} size={18} />
        </View>

        {/* Text overlay on image */}
        <View style={styles.textOverlay}>
          <Text style={styles.title} numberOfLines={3}>{item.title}</Text>
          <View style={styles.meta}>
            <Text style={styles.source}>{item.source}</Text>
            <View style={styles.dot} />
            <Text style={styles.time}>{item.time}</Text>
            <View style={styles.dot} />
            <Text style={styles.readTime}>{item.readTime} dk okuma</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 14,
    marginBottom: 6,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  imageWrap: {
    height: 240,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    background: 'linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.85) 100%)' as any,
    backgroundColor: 'transparent',
  },
  categoryBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  bookmarkOnImage: {
    position: 'absolute',
    top: 10,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 18,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 18,
    background: 'linear-gradient(transparent, rgba(0,0,0,0.9))' as any,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.2,
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  source: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
  time: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  readTime: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
});
