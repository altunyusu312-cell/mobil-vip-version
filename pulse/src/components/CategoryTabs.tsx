import React, { useRef } from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';
import { CATEGORIES } from '../data/news';

type CategoryTabsProps = {
  active: string;
  onSelect: (cat: string) => void;
};

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ active, onSelect }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;
  const scrollRef = useRef<ScrollView>(null);

  return (
    <View style={[styles.wrapper, { backgroundColor: C.background }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {CATEGORIES.map(cat => {
          const isActive = cat === active;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => onSelect(cat)}
              activeOpacity={0.7}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? C.categoryChipActive : C.categoryChip,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isActive ? C.categoryChipTextActive : C.categoryChipText },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 10,
  },
  content: {
    paddingHorizontal: 14,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
