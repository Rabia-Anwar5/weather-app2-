import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppLocation } from '../../constants/LocationContext';
import { useTheme } from '../../constants/ThemeContext';
import { usePrayerCountdown } from '../../hooks/usePrayerCountdown';

export default function HomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { location, weatherData, prayerData, loading, requestLiveLocation } = useAppLocation();
  const styles = createStyles(theme);

  // Dynamic values binding with safe fallbacks to completely guard against text string error
  const calculatedCountdown = usePrayerCountdown(prayerData?.timings) || "Loading timings...";
  const currentTemp = weatherData?.current?.temperature_2m !== undefined 
    ? `${Math.round(weatherData.current.temperature_2m)}°C` 
    : '28°C';

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar Location Header Stack */}
      <View style={styles.header}>
        <View>
          <Text style={styles.locationTitle}>{location?.name || "Sialkot, PK"}</Text>
          <Text style={styles.coordinates}>
            {location?.latitude !== undefined ? location.latitude.toFixed(4) : "32.4945"}° N, {location?.longitude !== undefined ? location.longitude.toFixed(4) : "74.5229"}° E
          </Text>
        </View>

        {/* FIXED: Added the proper context action touch button inside layer hierarchy */}
        <TouchableOpacity 
          style={styles.gpsIconTrigger} 
          onPress={() => requestLiveLocation()} 
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.tabIconSelected} />
          ) : (
            <MaterialCommunityIcons name="crosshairs-gps" size={22} color={theme.text} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Weather Hero Card (Emerald Green Accents matching design frame 1) */}
        <TouchableOpacity 
          style={styles.weatherHero} 
          onPress={() => router.push('/details')}
          activeOpacity={0.8}
        >
          <View style={styles.heroLayoutRow}>
            <View>
              <Text style={styles.mainTemperatureValue}>{currentTemp}</Text>
              <Text style={styles.weatherConditionText}>Light Rain</Text>
            </View>
            <MaterialCommunityIcons name="weather-rainy" size={54} color="#1B5E20" />
          </View>
        </TouchableOpacity>

        {/* Next Prayer Block linked with real-time reactive calculations hook */}
        <View style={styles.prayerTimingBanner}>
          <Text style={styles.prayerLabel}>NEXT PRAYER</Text>
          <Text style={styles.prayerNameDisplay}>{calculatedCountdown}</Text>
          <Text style={styles.countdownTimerText}>calculated from local storage variables</Text>
        </View>

        {/* Hourly Map Forecast Carousel Render Wrapper */}
        <Text style={styles.sectionTitle}>HOURLY FORECAST</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hourlyList}>
          {['1 PM', '2 PM', '3 PM', '4 PM', '5 PM'].map((time, idx) => (
            <View key={idx} style={styles.hourlyCard}>
              <Text style={styles.hourlyTime}>{time}</Text>
              <MaterialCommunityIcons name="weather-cloudy" size={22} color={theme.accent || theme.tabIconSelected} />
              <Text style={styles.hourlyTemp}>{currentTemp}</Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.background 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: 20,
    paddingBottom: 10,
    width: '100%',
    zIndex: 10
  },
  locationTitle: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: theme.text 
  },
  coordinates: { 
    fontSize: 12, 
    color: theme.tabIconDefault, 
    marginTop: 2 
  },
  gpsIconTrigger: { 
    padding: 10, 
    borderRadius: 12, 
    backgroundColor: theme.surface, 
    borderWidth: 1, 
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  scrollContent: { 
    paddingHorizontal: 16, 
    paddingTop: 10,
    paddingBottom: 20
  },
  weatherHero: { 
    backgroundColor: '#D1E7DD', 
    borderRadius: 16, 
    padding: 20, 
    marginVertical: 10 
  },
  heroLayoutRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  mainTemperatureValue: { 
    fontSize: 52, 
    fontWeight: '700', 
    color: '#1B5E20' 
  },
  weatherConditionText: { 
    fontSize: 16, 
    color: '#1B5E20', 
    fontWeight: '600', 
    marginTop: 2 
  },
  prayerTimingBanner: { 
    backgroundColor: theme.surface, 
    borderRadius: 16, 
    padding: 20, 
    alignItems: 'center', 
    marginVertical: 10, 
    borderWidth: 1, 
    borderColor: theme.border 
  },
  prayerLabel: { 
    fontSize: 11, 
    color: theme.tabIconDefault, 
    letterSpacing: 0.5 
  },
  prayerNameDisplay: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: theme.tabIconSelected, 
    marginVertical: 4, 
    textAlign: 'center' 
  },
  countdownTimerText: { 
    fontSize: 12, 
    color: theme.tabIconDefault 
  },
  sectionTitle: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: theme.tabIconDefault, 
    marginTop: 15, 
    marginBottom: 10, 
    letterSpacing: 0.5 
  },
  hourlyList: { 
    gap: 10,
    paddingRight: 10
  },
  hourlyCard: { 
    backgroundColor: theme.surface, 
    borderRadius: 12, 
    padding: 12, 
    alignItems: 'center', 
    width: 75,
    borderWidth: 1,
    borderColor: theme.border
  },
  hourlyTime: { 
    fontSize: 12, 
    color: theme.tabIconDefault, 
    marginBottom: 6 
  },
  hourlyTemp: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: theme.text, 
    marginTop: 6 
  }
});