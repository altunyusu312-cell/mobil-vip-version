import React from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Share, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { NewsItem } from '../data/news';
import { BookmarkButton } from '../components/BookmarkButton';

type NewsDetailScreenProps = {
  item: NewsItem;
  onBack: () => void;
};

export const NewsDetailScreen: React.FC<NewsDetailScreenProps> = ({ item, onBack }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  const handleShare = async () => {
    if (Platform.OS === 'web') {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.summary });
      } else {
        await navigator.clipboard.writeText(item.title);
      }
    } else {
      await Share.share({ message: item.title });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Top bar */}
      <View style={[styles.topBar, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={[styles.categoryPill, { backgroundColor: C.accentLight }]}>
          <Text style={[styles.categoryPillText, { color: C.accent }]}>{item.category}</Text>
        </View>
        <View style={styles.topActions}>
          <BookmarkButton newsId={item.id} size={20} />
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7} style={{ padding: 4 }}>
            <Ionicons name="share-outline" size={20} color={C.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: item.image }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay} />
        </View>

        {/* Article body */}
        <View style={[styles.body, { backgroundColor: C.background }]}>
          {/* Title */}
          <Text style={[styles.title, { color: C.text }]}>{item.title}</Text>

          {/* Summary */}
          <Text style={[styles.summary, { color: C.textSecondary }]}>{item.summary}</Text>

          {/* Meta row */}
          <View style={[styles.metaRow, { borderBottomColor: C.border }]}>
            <View style={styles.sourceWrap}>
              <View style={[styles.sourceAvatar, { backgroundColor: C.accentLight }]}>
                <Ionicons name="newspaper" size={14} color={C.accent} />
              </View>
              <View>
                <Text style={[styles.sourceName, { color: C.text }]}>{item.source}</Text>
                <Text style={[styles.metaText, { color: C.textMuted }]}>{item.time}</Text>
              </View>
            </View>
            <View style={[styles.readTimeBadge, { backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="time-outline" size={12} color={C.textMuted} />
              <Text style={[styles.readTimeText, { color: C.textMuted }]}>{item.readTime} dk okuma</Text>
            </View>
          </View>

          {/* Content paragraphs */}
          {item.content.split('\n\n').map((para, i) => (
            <Text key={i} style={[styles.paragraph, { color: C.text }]}>{para}</Text>
          ))}

          {/* Tags row */}
          <View style={styles.tagsRow}>
            {[item.category, 'Haber', 'Gündem'].map(tag => (
              <View key={tag} style={[styles.tag, { backgroundColor: C.surfaceSecondary }]}>
                <Text style={[styles.tagText, { color: C.textSecondary }]}>#{tag}</Text>
              </View>
            ))}
          </View>

          {/* Bottom actions */}
          <View style={[styles.bottomActions, { borderTopColor: C.border }]}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: C.accent }]}
              onPress={handleShare}
              activeOpacity={0.85}
            >
              <Ionicons name="share-social-outline" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>Paylaş</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtnOutline, { borderColor: C.border }]}
              activeOpacity={0.7}
            >
              <Ionicons name="flag-outline" size={18} color={C.textMuted} />
              <Text style={[styles.actionBtnOutlineText, { color: C.textMuted }]}>Bildir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    flex: 1,
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  topActions: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  heroWrap: {
    height: 220,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  body: {
    padding: 18,
    paddingTop: 22,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 30,
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  summary: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '400',
    marginBottom: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 18,
    marginBottom: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sourceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sourceAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceName: {
    fontSize: 13,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 12,
    marginTop: 1,
  },
  readTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  readTimeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 26,
    marginBottom: 16,
    fontWeight: '400',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 18,
    marginBottom: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionBtnOutlineText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
