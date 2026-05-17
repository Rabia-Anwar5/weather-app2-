import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Keyboard, Modal, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppLocation } from '../../constants/LocationContext';
import { storage, STORAGE_KEYS } from '../../constants/storage';
import { useTheme } from '../../constants/ThemeContext';

interface CityResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

type ModalState = {
  visible: boolean;
  type: 'clear' | 'select' | 'success' | 'error';
  city?: CityResult;
  message?: string;
};

export default function ExploreScreen() {
  const { theme } = useTheme();
  const { location, updateManualLocation, t } = useAppLocation(); 
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityResult[]>([]);
  const [recentCities, setRecentCities] = useState<CityResult[]>([]); 
  const [searchLoading, setSearchLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [modalState, setModalState] = useState<ModalState>({ visible: false, type: 'select' });

  const styles = createStyles(theme);

  // Sync recent searches from internal custom registry memory tracking on bootup
  useEffect(() => {
    const cachedHistory = storage.getString(STORAGE_KEYS.SEARCH_HISTORY);
    if (cachedHistory) {
      try {
        setRecentCities(JSON.parse(cachedHistory));
      } catch (e) {
        console.error("Failed to parse city history logic stack", e);
      }
    }
  }, []);

  const handleCitySearch = async () => {
    if (!searchQuery.trim()) return;
    
    Keyboard.dismiss();
    setSearchLoading(true);
    setErrorText('');
    setSearchResults([]);

    try {
      const response = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
      );

      if (response.data && response.data.results) {
        setSearchResults(response.data.results);
      } else {
        setErrorText(t('No cities found. Try another name!'));
      }
    } catch (error) {
      console.error("Geocoding Error:", error);
      setErrorText(t('Network issue. Could not fetch cities.'));
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectCity = async (city: CityResult) => {
    const fullCityName = `${city.name}, ${city.country}`;
    
    try {
      // 1. Core global coordinates update trigger
      await updateManualLocation(city.latitude, city.longitude, fullCityName);
      
      const activeLocation = {
        name: fullCityName,
        latitude: city.latitude,
        longitude: city.longitude,
      };
      storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(activeLocation));
      
      // 2. Save/Update history stack array safely without duplicates (Max 5 records)
      const updatedHistory = [
        city, 
        ...recentCities.filter(c => !(c.latitude === city.latitude && c.longitude === city.longitude))
      ].slice(0, 5);

      setRecentCities(updatedHistory);
      storage.set(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(updatedHistory));

      // 3. Reset input forms UI layout parameters
      setSearchQuery('');
      setSearchResults([]);
      setModalState({
        visible: true,
        type: 'success',
        message: `${t('Location synced to')} ${fullCityName}!`,
      });
    } catch (e) {
      console.error("Sync Error: ", e);
      setModalState({
        visible: true,
        type: 'error',
        message: t('Could not synchronize new city parameters.'),
      });
    }
  };

  const clearHistory = () => {
    setRecentCities([]);
    storage.set(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify([]));
  };

  const confirmClearHistory = () => {
    setModalState({ visible: true, type: 'clear' });
  };

  const confirmSelectCity = (city: CityResult) => {
    const isAlreadyActive = Math.abs(city.latitude - location.latitude) < 0.001 && Math.abs(city.longitude - location.longitude) < 0.001;
    if (isAlreadyActive) return;
    setModalState({ visible: true, type: 'select', city });
  };

  const handleModalConfirm = () => {
    if (modalState.type === 'clear') {
      clearHistory();
      setModalState({ ...modalState, visible: false });
    } else if (modalState.type === 'select' && modalState.city) {
      handleSelectCity(modalState.city);
    } else {
      setModalState({ ...modalState, visible: false });
    }
  };

  const isSearching = searchQuery.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('Explore Cities')}</Text>
        <Text style={styles.subtitle}>{t('Search any global region to sync timetables')}</Text>
      </View>

      {/* Input Form Field Container */}
      <View style={styles.searchBarContainer}>
        <MaterialCommunityIcons name="magnify" size={22} color={theme.tabIconDefault} style={styles.searchIcon} />
        <TextInput
          style={styles.inputField}
          placeholder={t('Search City (e.g., Lahore, London)...')}
          placeholderTextColor={theme.tabIconDefault}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleCitySearch}
          returnKeyType="search"
          autoCorrect={false}
        />
        {isSearching ? (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearTrigger}>
            <MaterialCommunityIcons name="close-circle" size={18} color={theme.tabIconDefault} />
          </TouchableOpacity>
        ) : null}
      </View>

      {searchLoading && (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={theme.tabIconSelected} />
          <Text style={[styles.subtitle, { marginTop: 10 }]}>{t('Searching data matrices...')}</Text>
        </View>
      )}

      {errorText.length > 0 && !searchLoading && (
        <View style={styles.centeredState}>
          <MaterialCommunityIcons name="alert-circle-outline" size={32} color="#F87171" />
          <Text style={[styles.subtitle, { marginTop: 8, color: '#F87171' }]}>{errorText}</Text>
        </View>
      )}

      {/* RESULTS GRID / RECENT HISTORY VIEWS */}
      {!searchLoading && errorText.length === 0 && (
        <FlatList
          data={isSearching ? searchResults : recentCities}
          keyExtractor={(item, index) => `${item.latitude}-${item.longitude}-${index}`}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => {
            const isAlreadyActive = Math.abs(item.latitude - location.latitude) < 0.001 && Math.abs(item.longitude - location.longitude) < 0.001;
            return (
              <TouchableOpacity 
                style={[styles.cityCard, isAlreadyActive && { borderColor: theme.tabIconSelected, backgroundColor: theme.cardBg === '#FFFFFF' ? '#F8FAFC' : '#0F172A' }]} 
                onPress={() => confirmSelectCity(item)} 
                disabled={isAlreadyActive}
                activeOpacity={0.7}
              >
                <View style={styles.cityInfoBlock}>
                  <MaterialCommunityIcons 
                    name={isAlreadyActive ? "check-circle" : (isSearching ? "map-marker-outline" : "history")} 
                    size={22} 
                    color={theme.tabIconSelected} 
                  />
                  <View>
                    <Text style={styles.cityNameText}>{item.name}</Text>
                    <Text style={styles.citySubText}>
                      {item.admin1 ? `${item.admin1}, ` : ''}{item.country}
                    </Text>
                  </View>
                </View>
                {isAlreadyActive ? (
                  <View style={styles.activePill}>
                    <Text style={styles.activePillText}>{t('Active')}</Text>
                  </View>
                ) : (
                  <MaterialCommunityIcons name="chevron-right" size={20} color={theme.tabIconDefault} />
                )}
              </TouchableOpacity>
            );
          }}
          ListHeaderComponent={() => {
            if (!isSearching && recentCities.length > 0) {
              return (
                <View style={styles.historyHeader}>
                  <Text style={styles.historySectionTitle}>{t('RECENT SEARCHES')}</Text>
                  <TouchableOpacity onPress={confirmClearHistory}>
                    <Text style={styles.clearHistoryBtn}>{t('Clear All')}</Text>
                  </TouchableOpacity>
                </View>
              );
            }
            return null;
          }}
          ListEmptyComponent={() => {
            if (!isSearching) {
              return (
                <View style={styles.centeredState}>
                  <MaterialCommunityIcons name="earth" size={48} color={theme.border} />
                  <Text style={[styles.subtitle, { marginTop: 10, textAlign: 'center' }]}>
                    {t('Type a city name above. Your recently synced regions will be safely saved right here.')}
                  </Text>
                </View>
              );
            }
            return null;
          }}
        />
      )}

      {/* CUSTOM CONFIRMATION MODAL */}
      <Modal
        transparent
        visible={modalState.visible}
        animationType="fade"
        statusBarTranslucent={true}
        navigationBarTranslucent={true}
        onRequestClose={() => setModalState({ ...modalState, visible: false })}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalState({ ...modalState, visible: false })}
        >
          <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.modalIconWrapper}>
              <View style={[styles.modalIconBg, { 
                backgroundColor: modalState.type === 'clear' || modalState.type === 'error' ? '#FEE2E2' : (modalState.type === 'success' ? '#D1FAE5' : (theme.cardBg === '#FFFFFF' ? '#EBF8FF' : '#14223A')) 
              }]}>
                <MaterialCommunityIcons 
                  name={modalState.type === 'clear' ? "trash-can-outline" : (modalState.type === 'success' ? "check-decagram" : (modalState.type === 'error' ? "alert-circle-outline" : "map-marker-radius"))} 
                  size={32} 
                  color={modalState.type === 'clear' || modalState.type === 'error' ? "#EF4444" : (modalState.type === 'success' ? "#10B981" : theme.tabIconSelected)} 
                />
              </View>
            </View>

            <Text style={styles.modalTitle}>
              {modalState.type === 'clear' ? t('Clear Search History') : (modalState.type === 'success' ? t('Success!') : (modalState.type === 'error' ? t('Error') : t('Set Active Location')))}
            </Text>
            
            <Text style={styles.modalDescription}>
              {modalState.type === 'clear' 
                ? t('Are you sure you want to clear your recent location history? This action cannot be undone.')
                : (modalState.type === 'success' || modalState.type === 'error' 
                  ? (modalState.message || '')
                  : `${t('Are you sure you want to set your active location to')} ${modalState.city ? `${modalState.city.name}, ${modalState.city.country}` : ''}?`)
              }
            </Text>

            <View style={styles.modalButtonGroup}>
              {modalState.type === 'clear' || modalState.type === 'select' ? (
                <>
                  <TouchableOpacity 
                    style={styles.modalBtnCancel} 
                    onPress={() => setModalState({ ...modalState, visible: false })}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.modalBtnCancelText}>{t('Cancel')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.modalBtnConfirm, { backgroundColor: modalState.type === 'clear' ? '#EF4444' : theme.tabIconSelected }]} 
                    onPress={handleModalConfirm}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.modalBtnConfirmText}>
                      {modalState.type === 'clear' ? t('Clear') : t('Confirm')}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity 
                  style={[styles.modalBtnConfirm, { backgroundColor: modalState.type === 'success' ? '#10B981' : '#EF4444', width: '100%' }]} 
                  onPress={() => setModalState({ ...modalState, visible: false })}
                  activeOpacity={0.7}
                >
                  <Text style={styles.modalBtnConfirmText}>{t('Done')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: '700', color: theme.text },
  subtitle: { fontSize: 13, color: theme.tabIconDefault, marginTop: 2, lineHeight: 18 },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.border,
    height: 50,
  },
  searchIcon: { marginRight: 8 },
  inputField: { flex: 1, color: theme.text, fontSize: 15, fontWeight: '500', height: '100%' },
  clearTrigger: { padding: 4 },
  listContainer: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 20, gap: 10 },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  historySectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.tabIconDefault,
    letterSpacing: 0.8,
  },
  clearHistoryBtn: {
    fontSize: 12,
    color: '#F87171',
    fontWeight: '600',
  },
  cityCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cityInfoBlock: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cityNameText: { fontSize: 16, fontWeight: '600', color: theme.text },
  citySubText: { fontSize: 12, color: theme.tabIconDefault, marginTop: 2 },
  centeredState: { flex: 0.6, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingTop: 40 },
  modalOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  modalIconWrapper: {
    marginBottom: 16,
    alignItems: 'center',
  },
  modalIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  modalDescription: {
    fontSize: 14,
    color: theme.tabIconDefault,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 26,
    paddingHorizontal: 10,
  },
  modalButtonGroup: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtnCancel: {
    flex: 1,
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#F1F5F9' : '#1E293B',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.tabIconDefault,
  },
  modalBtnConfirm: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  modalBtnConfirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  activePill: {
    backgroundColor: theme.cardBg === '#FFFFFF' ? '#EBF8FF' : '#14223A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.tabIconSelected,
  },
  activePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.tabIconSelected,
  },
});