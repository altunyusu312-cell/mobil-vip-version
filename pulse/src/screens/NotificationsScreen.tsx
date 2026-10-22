import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

type Notification = {
  id: string;
  icon: string;
  iconColor: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'breaking' | 'saved' | 'system' | 'daily';
};

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    icon: 'flash',
    iconColor: '#E8394A',
    title: 'Son Dakika',
    body: 'Merkez Bankası faiz kararını açıkladı — piyasalar tepkisiz kalmadı',
    time: '5 dk önce',
    read: false,
    type: 'breaking',
  },
  {
    id: '2',
    icon: 'bookmark',
    iconColor: '#5B4FE9',
    title: 'Kaydettiğiniz konuda gelişme',
    body: 'İklim zirvesindeki anlaşmaya yeni ülkeler katılıyor',
    time: '1 saat önce',
    read: false,
    type: 'saved',
  },
  {
    id: '3',
    icon: 'newspaper',
    iconColor: '#22C55E',
    title: 'Günlük Özet Hazır',
    body: 'Bugünün en önemli 5 haberi sizi bekliyor',
    time: '3 saat önce',
    read: true,
    type: 'daily',
  },
  {
    id: '4',
    icon: 'flash',
    iconColor: '#E8394A',
    title: 'Son Dakika',
    body: 'Yapay zeka alanında küresel düzenleme çalışmaları hız kazandı',
    time: 'Dün',
    read: true,
    type: 'breaking',
  },
  {
    id: '5',
    icon: 'settings',
    iconColor: '#9B9EAD',
    title: 'Pulse Güncellemesi',
    body: 'Yeni özellikler ve iyileştirmeler mevcut',
    time: '2 gün önce',
    read: true,
    type: 'system',
  },
];

export const NotificationsScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { isDark } = useApp();
  const C = isDark ? Colors.dark : Colors.light;
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const unread = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: C.text }]}>Bildirimler</Text>
          {unread > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: C.breaking }]}>
              <Text style={styles.unreadText}>{unread}</Text>
            </View>
          )}
        </View>
        {unread > 0 && (
          <TouchableOpacity onPress={markAllRead} activeOpacity={0.7}>
            <Text style={[styles.markAll, { color: C.accent }]}>Tümünü oku</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="notifications-off-outline" size={40} color={C.textMuted} />
            </View>
            <Text style={[styles.emptyTitle, { color: C.text }]}>Bildirim yok</Text>
            <Text style={[styles.emptySubtitle, { color: C.textMuted }]}>
              Yeni gelişmeler olduğunda burada göreceksiniz
            </Text>
          </View>
        ) : (
          <View style={{ paddingTop: 8 }}>
            {notifications.map((notif, i) => (
              <TouchableOpacity
                key={notif.id}
                onPress={() => markRead(notif.id)}
                activeOpacity={0.85}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: notif.read ? C.background : (isDark ? C.surface : '#F8F8FF'),
                    borderBottomColor: C.border,
                  },
                ]}
              >
                {/* Icon circle */}
                <View style={[styles.iconCircle, { backgroundColor: notif.iconColor + '20' }]}>
                  <Ionicons name={notif.icon as any} size={20} color={notif.iconColor} />
                </View>

                {/* Text */}
                <View style={styles.notifBody}>
                  <View style={styles.notifTopRow}>
                    <Text style={[styles.notifTitle, { color: C.text, fontWeight: notif.read ? '500' : '700' }]}>
                      {notif.title}
                    </Text>
                    <Text style={[styles.notifTime, { color: C.textMuted }]}>{notif.time}</Text>
                  </View>
                  <Text style={[styles.notifText, { color: notif.read ? C.textSecondary : C.text }]} numberOfLines={2}>
                    {notif.body}
                  </Text>
                </View>

                {/* Unread dot */}
                {!notif.read && (
                  <View style={[styles.unreadDot, { backgroundColor: C.accent }]} />
                )}
              </TouchableOpacity>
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
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  markAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  notifBody: {
    flex: 1,
    gap: 4,
  },
  notifTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifTitle: {
    fontSize: 13,
    letterSpacing: 0,
  },
  notifTime: {
    fontSize: 11,
    flexShrink: 0,
    marginLeft: 8,
  },
  notifText: {
    fontSize: 14,
    lineHeight: 20,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    flexShrink: 0,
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
