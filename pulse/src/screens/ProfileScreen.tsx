import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

type ProfileScreenProps = {
  onNotificationsPress: () => void;
};

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNotificationsPress }) => {
  const { isDark, toggleTheme } = useApp();
  const C = isDark ? Colors.dark : Colors.light;

  type SettingRowProps = {
    icon: string;
    iconColor: string;
    label: string;
    value?: string;
    hasToggle?: boolean;
    toggleValue?: boolean;
    onToggle?: (v: boolean) => void;
    onPress?: () => void;
    danger?: boolean;
  };

  const SettingRow: React.FC<SettingRowProps> = ({
    icon, iconColor, label, value, hasToggle, toggleValue, onToggle, onPress, danger,
  }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[styles.settingRow, { borderBottomColor: C.border }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconColor + '18' }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={[styles.settingLabel, { color: danger ? C.breaking : C.text }]}>{label}</Text>
      <View style={styles.settingRight}>
        {value && <Text style={[styles.settingValue, { color: C.textMuted }]}>{value}</Text>}
        {hasToggle && (
          <Switch
            value={toggleValue}
            onValueChange={onToggle}
            trackColor={{ false: C.border, true: C.accent }}
            thumbColor="#fff"
          />
        )}
        {!hasToggle && onPress && (
          <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <Text style={[styles.headerTitle, { color: C.text }]}>Profil</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar & info */}
        <View style={[styles.profileCard, { backgroundColor: C.surface }]}>
          <View style={[styles.avatar, { backgroundColor: C.accentLight }]}>
            <Ionicons name="person" size={34} color={C.accent} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: C.text }]}>Misafir Kullanıcı</Text>
            <Text style={[styles.profileSub, { color: C.textMuted }]}>Henüz giriş yapılmadı</Text>
          </View>
          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: C.accent }]}
            activeOpacity={0.85}
          >
            <Text style={styles.loginBtnText}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { backgroundColor: C.surface, borderColor: C.border }]}>
          {[
            { label: 'Kaydedilen', value: '—' },
            { label: 'Okundu', value: '—' },
            { label: 'Takip', value: '—' },
          ].map((s, i) => (
            <View key={s.label} style={[styles.statItem, i < 2 && { borderRightColor: C.border, borderRightWidth: StyleSheet.hairlineWidth }]}>
              <Text style={[styles.statValue, { color: C.text }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: C.textMuted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Tercihler */}
        <Text style={[styles.sectionHeader, { color: C.textMuted }]}>TERCİHLER</Text>
        <View style={[styles.settingsGroup, { backgroundColor: C.surface }]}>
          <SettingRow
            icon="notifications-outline"
            iconColor="#5B4FE9"
            label="Bildirimler"
            onPress={onNotificationsPress}
          />
          <SettingRow
            icon={isDark ? 'moon' : 'sunny-outline'}
            iconColor="#F59E0B"
            label="Karanlık Mod"
            hasToggle
            toggleValue={isDark}
            onToggle={() => toggleTheme()}
          />
          <SettingRow
            icon="text-outline"
            iconColor="#22C55E"
            label="Yazı Boyutu"
            value="Normal"
            onPress={() => {}}
          />
          <SettingRow
            icon="globe-outline"
            iconColor="#0EA5E9"
            label="Dil"
            value="Türkçe"
            onPress={() => {}}
          />
        </View>

        {/* Kategori tercihleri */}
        <Text style={[styles.sectionHeader, { color: C.textMuted }]}>İÇERİK</Text>
        <View style={[styles.settingsGroup, { backgroundColor: C.surface }]}>
          <SettingRow
            icon="grid-outline"
            iconColor="#8B5CF6"
            label="Kategori Tercihleri"
            onPress={() => {}}
          />
          <SettingRow
            icon="newspaper-outline"
            iconColor="#EC4899"
            label="Takip Edilen Kaynaklar"
            onPress={() => {}}
          />
        </View>

        {/* Hakkında */}
        <Text style={[styles.sectionHeader, { color: C.textMuted }]}>UYGULAMA</Text>
        <View style={[styles.settingsGroup, { backgroundColor: C.surface }]}>
          <SettingRow
            icon="information-circle-outline"
            iconColor="#64748B"
            label="Hakkında"
            value="v1.0.0"
            onPress={() => {}}
          />
          <SettingRow
            icon="shield-checkmark-outline"
            iconColor="#64748B"
            label="Gizlilik Politikası"
            onPress={() => {}}
          />
          <SettingRow
            icon="document-text-outline"
            iconColor="#64748B"
            label="Kullanım Koşulları"
            onPress={() => {}}
          />
          <SettingRow
            icon="log-out-outline"
            iconColor="#E8394A"
            label="Çıkış Yap"
            danger
            onPress={() => {}}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLogoRow}>
            <View style={[styles.footerDot, { backgroundColor: C.accent }]} />
            <Text style={[styles.footerLogo, { color: C.textMuted }]}>pulse</Text>
          </View>
          <Text style={[styles.footerSub, { color: C.textMuted }]}>Haber uygulaması prototipi</Text>
        </View>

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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 14,
    padding: 16,
    borderRadius: 18,
    gap: 14,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
  },
  profileSub: {
    fontSize: 13,
  },
  loginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginBottom: 4,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
  },
  settingsGroup: {
    marginHorizontal: 14,
    borderRadius: 18,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  settingLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    fontSize: 13,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 28,
    gap: 6,
  },
  footerLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  footerLogo: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  footerSub: {
    fontSize: 12,
  },
});
