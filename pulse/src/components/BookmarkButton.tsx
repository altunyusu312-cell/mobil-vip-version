import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

type BookmarkButtonProps = {
  newsId: string;
  size?: number;
};

export const BookmarkButton: React.FC<BookmarkButtonProps> = ({ newsId, size = 20 }) => {
  const { isDark, toggleSave, isSaved } = useApp();
  const C = isDark ? Colors.dark : Colors.light;
  const saved = isSaved(newsId);
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.35, duration: 120, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    toggleSave(newsId);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8} style={styles.btn}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={saved ? 'bookmark' : 'bookmark-outline'}
          size={size}
          color={saved ? C.accent : C.textMuted}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    padding: 4,
  },
});
