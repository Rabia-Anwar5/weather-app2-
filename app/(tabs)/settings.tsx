import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useAppLocation } from '../../constants/LocationContext';
import { CALCULATION_METHODS, storage, STORAGE_KEYS } from '../../constants/storage';
import { Colors } from '../../constants/theme';
import { useTheme } from '../../constants/ThemeContext';

type AppTheme = typeof Colors.light;

export default function SettingsScreen() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const { location, tempUnit, setTempUnit, language, setLanguage, t, calculationMethod, setCalculationMethod } = useAppLocation();
  const styles = createStyles(theme);

  // Layout notification states matching the mockup controls
  const [prayerNotif, setPrayerNotif] = useState(true);
  const [iqamahReminders, setIqamahReminders] = useState(false);
  const [methodModalVisible, setMethodModalVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('Settings')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* SECTION 1: PRAYER SETTINGS */}
        <Text style={styles.sectionTitle}>{t('Prayer')}</Text>
        <View style={styles.cardGroup}>
          <View style={styles.settingRow}>
            <Text style={styles.rowText}>{t('Prayer Notifications')}</Text>
            <Switch 
              value={prayerNotif} 
              onValueChange={setPrayerNotif}
              trackColor={{ true: theme.tabIconSelected, false: theme.border }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.rowText}>{t('Iqamah Reminders')}</Text>
            <Switch 
              value={iqamahReminders} 
              onValueChange={setIqamahReminders}
              trackColor={{ true: theme.tabIconSelected, false: theme.border }}
              thumbColor="#FFFFFF"
            />
          </View>
          <TouchableOpacity 
            style={[styles.settingRow, styles.noBorder, styles.interactiveRow]} 
            onPress={() => setMethodModalVisible(true)}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.rowText}>{t('Calculation Method')}</Text>
              <Text style={styles.subText}>{t(calculationMethod?.name || 'University of Islamic Sciences, Karachi')}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-down" size={20} color={theme.tabIconDefault} />
          </TouchableOpacity>
        </View>

        {/* SECTION 2: WEATHER CONFIG */}
        <Text style={styles.sectionTitle}>{t('Weather')}</Text>
        <View style={styles.cardGroup}>
          <View style={[styles.settingRow, styles.noBorder]}>
            <Text style={styles.rowText}>{t('Temperature Unit')}</Text>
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
        </View>

        {/* SECTION 3: SYSTEM PREFERENCES */}
        <Text style={styles.sectionTitle}>{t('System')}</Text>
        <View style={styles.cardGroup}>

          <View style={styles.settingRow}>
            <Text style={styles.rowText}>{t('Display Theme Mode')}</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity 
                style={[styles.segmentBtn, !isDarkMode && styles.segmentActive]} 
                onPress={() => isDarkMode && toggleTheme()}
              >
                <Text style={[styles.segmentText, !isDarkMode && styles.segmentTextActive]}>{t('Light')}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.segmentBtn, isDarkMode && styles.segmentActive]} 
                onPress={() => !isDarkMode && toggleTheme()}
              >
                <Text style={[styles.segmentText, isDarkMode && styles.segmentTextActive]}>{t('Dark')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingRow, styles.noBorder]}>
            <Text style={styles.rowText}>{t('Language')}</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity 
                style={[styles.segmentBtn, language === 'English' && styles.segmentActive]} 
                onPress={() => setLanguage('English')}
              >
                <Text style={[styles.segmentText, language === 'English' && styles.segmentTextActive]}>{t('English')}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.segmentBtn, language === 'Urdu' && styles.segmentActive]} 
                onPress={() => setLanguage('Urdu')}
              >
                <Text style={[styles.segmentText, language === 'Urdu' && styles.segmentTextActive]}>{t('Urdu')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* SECTION 4: LOCATION PIN INDICATOR */}
        <Text style={styles.sectionTitle}>{t('System Location Pin')}</Text>
        <View style={[styles.cardGroup, styles.primaryLocationContainer]}>
          <View style={styles.leftInfoBlock}>
            <View style={styles.iconCircleBg}>
              <MaterialCommunityIcons name="map-marker" size={20} color={theme.tabIconSelected} />
            </View>
            <Text style={styles.locationNameText}>{location?.name || "Sialkot, PK"}</Text>
          </View>
          <Text style={styles.languageIndicatorTag}>{t('Pinned')}</Text>
        </View>

      </ScrollView>

      {/* METHOD SELECTION MODAL */}
      <Modal
        transparent
        visible={methodModalVisible}
        animationType="fade"
        statusBarTranslucent={true}
        navigationBarTranslucent={true}
        onRequestClose={() => setMethodModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setMethodModalVisible(false)}
        >
          <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('Calculation Method')}</Text>
              <TouchableOpacity onPress={() => setMethodModalVisible(false)} hitSlop={10}>
                <MaterialCommunityIcons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>
            {CALCULATION_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.modalOption,
                  calculationMethod?.id === method.id && styles.modalOptionActive,
                ]}
                onPress={() => {
                  setCalculationMethod(method);
                  setMethodModalVisible(false);
                }}
              >
                <Text style={[styles.modalOptionText, calculationMethod?.id === method.id && styles.modalOptionTextActive]}>
                  {t(method.name)}
                </Text>
                {calculationMethod?.id === method.id && (
                  <MaterialCommunityIcons name="check-circle" size={20} color={theme.tabIconSelected} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
  },
  modalOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
  },
  modalOptionActive: {
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#EBF8FF' : '#14223A',
  },
  modalOptionText: {
    fontSize: 15,
    color: theme.text,
    fontWeight: '500',
  },
  modalOptionTextActive: {
    color: theme.tabIconSelected,
    fontWeight: '700',
  },
});