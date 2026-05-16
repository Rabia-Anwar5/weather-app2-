import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppLocation } from '../constants/LocationContext';
import { Colors } from '../constants/theme';
import { useTheme } from '../constants/ThemeContext';

type AppTheme = typeof Colors.light;

export default function WeatherDetailsScreen() {
  const { theme } = useTheme();
  const { weatherData } = useAppLocation();
  const router = useRouter();
  const styles = createStyles(theme);

  // Safe checks using logical OR fallbacks to guarantee strict Text string structures
  const current = weatherData?.current;
  const airQuality = "Good (35)"; 
  const uvIndex = current?.uv_index !== undefined ? String(Math.round(current.uv_index)) : "14";
  const windSpeed = current?.wind_speed_10m !== undefined ? `${Math.round(current.wind_speed_10m)}°C` : "7°C";
  const humidity = current?.relative_humidity_2m !== undefined ? `${current.relative_humidity_2m}%` : "9%";
  const feelsLike = current?.temperature_2m !== undefined ? `${Math.round(current.temperature_2m - 1)}°` : "12.5°";

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigation Custom Navbar */}
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={15} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Weather Details</Text>
        <View style={styles.headerSpacer} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* ROW 1: AIR QUALITY & UV INDEX */}
        <View style={styles.gridRow}>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>AIR QUALITY</Text>
            <MaterialCommunityIcons name="leaf" size={22} color="#4EFAA6" style={styles.cardIcon} />
            <Text style={styles.mainValueText}>{airQuality}</Text>
            <Text style={styles.subValueText}>Good under quality matrix</Text>
          </View>

          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>UV INDEX</Text>
            <MaterialCommunityIcons name="weather-sunny" size={22} color="#D8B4FE" style={styles.cardIcon} />
            <Text style={styles.mainValueText}>{uvIndex}</Text>
            <Text style={styles.subValueText}>Moderate risk levels</Text>
          </View>
        </View>

        {/* HORIZONTAL BANNER: SUNRISE & SUNSET (Fully theme responsive mapping) */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerItem}>
            <MaterialCommunityIcons name="weather-sunset-up" size={24} color="#FDE047" />
            <View>
              <Text style={styles.bannerLabel}>Sunrise</Text>
              <Text style={styles.bannerValue}>6:01 AM</Text>
            </View>
          </View>
          <View style={styles.bannerDivider} />
          <View style={styles.bannerItem}>
            <MaterialCommunityIcons name="weather-sunset-down" size={24} color="#FB923C" />
            <View>
              <Text style={styles.bannerLabel}>Sunset</Text>
              <Text style={styles.bannerValue}>6:45 PM</Text>
            </View>
          </View>
        </View>

        {/* ROW 2: WIND & RAINFALL */}
        <View style={styles.gridRow}>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>WIND</Text>
            <MaterialCommunityIcons name="weather-windy" size={22} color={theme.tabIconSelected} style={styles.cardIcon} />
            <Text style={styles.mainValueText}>{windSpeed}</Text>
            <Text style={styles.subValueText}>Windr area speed</Text>
          </View>

          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>RAINFALL</Text>
            <MaterialCommunityIcons name="water" size={22} color="#60A5FA" style={styles.cardIcon} />
            <Text style={styles.mainValueText}>1.0 in</Text>
            <Text style={styles.subValueText}>Rainfall accumulation</Text>
          </View>
        </View>

        {/* ROW 3: FEELS LIKE & HUMIDITY */}
        <View style={styles.gridRow}>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>FEELS LIKE</Text>
            <MaterialCommunityIcons name="thermometer" size={22} color="#F87171" style={styles.cardIcon} />
            <Text style={styles.mainValueText}>{feelsLike}</Text>
            <Text style={styles.subValueText}>Feels colder than ambient</Text>
          </View>

          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>HUMIDITY</Text>
            <MaterialCommunityIcons name="water-percent" size={22} color="#34D399" style={styles.cardIcon} />
            <Text style={styles.mainValueText}>{humidity}</Text>
            <Text style={styles.subValueText}>Moisture content status</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.background 
  },
  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 10,
  },
  backButton: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.text,
  },
  headerSpacer: { 
    width: 28 
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 14,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    minHeight: 135,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.tabIconDefault,
    letterSpacing: 0.8,
  },
  cardIcon: {
    marginVertical: 8,
  },
  mainValueText: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  subValueText: {
    fontSize: 11,
    color: theme.tabIconDefault,
    marginTop: 4,
    lineHeight: 14,
  },
  bannerCard: {
    flexDirection: 'row',
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#FFFBEB' : '#1E2F27', // Smart dynamic tracking color shift
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  bannerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerLabel: {
    fontSize: 12,
    color: theme.tabIconDefault,
    fontWeight: '500',
  },
  bannerValue: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text, // Text automatically updates color in contrast states now
  },
  bannerDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.border,
  }
});