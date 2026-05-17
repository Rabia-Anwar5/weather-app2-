import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppLocation } from '../../constants/LocationContext';
import { Colors } from '../../constants/theme';
import { useTheme } from '../../constants/ThemeContext';
import { formatTime12Hour } from '../../constants/weatherMapping';

type AppTheme = typeof Colors.light;

export default function PrayerScreen() {
  const { theme } = useTheme();
  const { location, prayerData, loading, t, language, calculationMethod } = useAppLocation();
  const styles = createStyles(theme);
  const [activePrayer, setActivePrayer] = useState<string>('');

  const timings = prayerData?.timings || {
    Fajr: '05:15',
    Dhuhr: '12:22',
    Asr: '15:45',
    Maghrib: '19:02',
    Isha: '20:30'
  };

  // Dynamic Highlighting Logic: Track standard interval window
  useEffect(() => {
    const calculateCurrentActiveSlot = () => {
      const now = new Date();
      
      const parseTime = (timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        return d;
      };

      const fajrTime = parseTime(timings.Fajr);
      const dhuhrTime = parseTime(timings.Dhuhr);
      const asrTime = parseTime(timings.Asr);
      const maghribTime = parseTime(timings.Maghrib);
      const ishaTime = parseTime(timings.Isha);

      // Check chronologic slots across 24-hour wheel
      if (now >= fajrTime && now < dhuhrTime) {
        setActivePrayer('Fajr');
      } else if (now >= dhuhrTime && now < asrTime) {
        setActivePrayer('Dhuhr');
      } else if (now >= asrTime && now < maghribTime) {
        setActivePrayer('Asr');
      } else if (now >= maghribTime && now < ishaTime) {
        setActivePrayer('Maghrib');
      } else {
        setActivePrayer('Isha'); // Night runtime wrapped state
      }
    };

    calculateCurrentActiveSlot();
    const intervalId = setInterval(calculateCurrentActiveSlot, 60000); // 1-minute tracking check

    return () => clearInterval(intervalId);
  }, [timings]);

  // Map elements with fully computed static-to-dynamic states
  const lines = [
    { name: language === 'Urdu' ? 'فجر' : 'Fajr', sub: language === 'Urdu' ? 'Fajr' : 'فجر', time: formatTime12Hour(timings.Fajr), active: activePrayer === 'Fajr' },
    { name: language === 'Urdu' ? 'ظہر' : 'Dhuhr', sub: language === 'Urdu' ? 'Dhuhr' : 'ظهر', time: formatTime12Hour(timings.Dhuhr), active: activePrayer === 'Dhuhr' },
    { name: language === 'Urdu' ? 'عصر' : 'Asr', sub: language === 'Urdu' ? 'Asr' : 'عصر', time: formatTime12Hour(timings.Asr), active: activePrayer === 'Asr' },
    { name: language === 'Urdu' ? 'مغرب' : 'Maghrib', sub: language === 'Urdu' ? 'Maghrib' : 'مغرب', time: formatTime12Hour(timings.Maghrib), active: activePrayer === 'Maghrib' },
    { name: language === 'Urdu' ? 'عشاء' : 'Isha', sub: language === 'Urdu' ? 'Isha' : 'عشاء', time: formatTime12Hour(timings.Isha), active: activePrayer === 'Isha' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t(location?.name || "Sialkot, PK").toUpperCase()}</Text>
        <Text style={styles.subtitle}>{t(calculationMethod?.name || 'University of Islamic Sciences, Karachi')}</Text>
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={theme.tabIconSelected} />
          <Text style={[styles.subtitle, { marginTop: 10 }]}>{t('Fetching dynamic prayer matrix...')}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {lines.map((item, index) => (
            <View 
              key={index} 
              style={[
                styles.row, 
                item.active && styles.rowActive
              ]}
            >
              <View style={styles.leftSide}>
                <Text style={[styles.nameText, item.active && styles.textActive]}>{item.name}</Text>
                <Text style={styles.arabicText}>{item.sub}</Text>
              </View>
              <Text style={[styles.timeText, item.active && styles.textActive]}>{item.time}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { padding: 20, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: theme.text, letterSpacing: 0.5 },
  subtitle: { fontSize: 12, color: theme.tabIconDefault, marginTop: 4 },
  loaderContainer: { flex: 0.7, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12 },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: theme.surface, 
    padding: 16, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: theme.border 
  },
  rowActive: { 
    borderColor: '#4EFAA6', 
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#E8F5E9' : '#142A22', 
    borderWidth: 1.5 
  },
  leftSide: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameText: { fontSize: 16, fontWeight: '600', color: theme.text },
  arabicText: { fontSize: 13, color: theme.tabIconDefault },
  timeText: { fontSize: 16, fontWeight: '700', color: theme.text },
  textActive: { color: theme.cardBg === '#FFFFFF' ? '#1B5E20' : '#4EFAA6' }
});