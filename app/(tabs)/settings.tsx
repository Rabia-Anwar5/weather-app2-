import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../constants/ThemeContext';
import { Colors } from '../../constants/theme';

type AppTheme = typeof Colors.light;

export default function SettingsScreen() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const styles = createStyles(theme);

  // Layout notification states matching the mockup controls
  const [prayerNotif, setPrayerNotif] = useState(true);
  const [weatherNotif, setWeatherNotif] = useState(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('F'); // Design defaults to Fahrenheit highlighted
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* SECTION 1: PRAYER SETTINGS */}
        <Text style={styles.sectionTitle}>Prayer</Text>
        <View style={styles.cardGroup}>
          <View style={styles.settingRow}>
            <Text style={styles.rowText}>Prayer Notifications</Text>
            <Switch 
              value={prayerNotif} 
              onValueChange={setPrayerNotif}
              trackColor={{ true: theme.tabIconSelected, false: theme.border }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={[styles.settingRow, styles.noBorder]}>
            <Text style={styles.rowText}>Iqamah Reminders</Text>
            <Switch 
              value={weatherNotif} 
              onValueChange={setWeatherNotif}
              trackColor={{ true: theme.tabIconSelected, false: theme.border }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* SECTION 2: WEATHER CONFIG */}
        <Text style={styles.sectionTitle}>Weather</Text>
        <View style={styles.cardGroup}>
          <TouchableOpacity style={[styles.settingRow, styles.noBorder, styles.interactiveRow]}>
            <View>
              <Text style={styles.rowText}>Calculation Method</Text>
              <Text style={styles.subText}>University of Islamic Sciences, Karachi</Text>
            </View>
            <MaterialCommunityIcons name="chevron-down" size={20} color={theme.tabIconDefault} />
          </TouchableOpacity>
        </View>

        {/* SECTION 3: SYSTEM PREFERENCES */}
        <Text style={styles.sectionTitle}>System</Text>
        <View style={styles.cardGroup}>
          <View style={styles.settingRow}>
            <Text style={styles.rowText}>Temperature Unit</Text>
            {/* Custom C/F Selector segment matching mockup style */}
            <View style={styles.segmentedControl}>
              <TouchableOpacity 
                style={[styles.segmentBtn, tempUnit === 'C' && styles.segmentActive]} 
                onPress={() => setTempUnit('C')}
              >
                <Text style={[styles.segmentText, tempUnit === 'C' && styles.segmentTextActive]}>C</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.segmentBtn, tempUnit === 'F' && styles.segmentActive]} 
                onPress={() => setTempUnit('F')}
              >
                <Text style={[styles.segmentText, tempUnit === 'F' && styles.segmentTextActive]}>F</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.rowText}>Display Theme Mode</Text>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              trackColor={{ true: theme.tabIconSelected, false: theme.border }}
              thumbColor="#FFFFFF"
            />
          </View>

          <TouchableOpacity style={[styles.settingRow, styles.noBorder, styles.interactiveRow]}>
            <Text style={styles.rowText}>Language</Text>
            <View style={styles.rightSelectorInline}>
              <Text style={styles.selectorValueText}>{selectedLanguage}</Text>
              <MaterialCommunityIcons name="chevron-down" size={18} color={theme.tabIconDefault} />
            </View>
          </TouchableOpacity>
        </View>

        {/* SECTION 4: LOCATION PIN INDICATOR */}
        <Text style={styles.sectionTitle}>System Location Pin</Text>
        <View style={[styles.cardGroup, styles.primaryLocationContainer]}>
          <View style={styles.leftInfoBlock}>
            <View style={styles.iconCircleBg}>
              <MaterialCommunityIcons name="map-marker" size={20} color={theme.tabIconSelected} />
            </View>
            <Text style={styles.locationNameText}>Sialkot</Text>
          </View>
          <Text style={styles.languageIndicatorTag}>Language</Text>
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
  header: { 
    paddingHorizontal: 20, 
    paddingTop: 20, 
    paddingBottom: 10 
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: theme.text 
  },
  scrollContent: { 
    paddingHorizontal: 16, 
    paddingBottom: 30 
  },
  sectionTitle: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: theme.tabIconSelected, 
    marginTop: 22, 
    marginBottom: 8,
    textTransform: 'capitalize',
    letterSpacing: 0.3
  },
  cardGroup: {
    backgroundColor: theme.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden'
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  interactiveRow: {
    width: '100%',
  },
  rowText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  subText: {
    fontSize: 12,
    color: theme.tabIconDefault,
    marginTop: 3,
  },
  rightSelectorInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  selectorValueText: {
    fontSize: 14,
    color: theme.tabIconDefault,
    fontWeight: '500',
  },
  // Custom segment controller styles for the C/F layout
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: theme.background,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: theme.border,
  },
  segmentBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#E2E8F0' : '#1E2D4A',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.tabIconDefault,
  },
  segmentTextActive: {
    color: theme.tabIconSelected,
  },
  // Pinned location badge at base of view
  primaryLocationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: theme.surface,
  },
  leftInfoBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircleBg: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#EBF8FF' : '#14223A',
  },
  locationNameText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  languageIndicatorTag: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.tabIconDefault,
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#F1F5F9' : '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  }
});