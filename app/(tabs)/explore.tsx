import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Keyboard, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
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

export default function ExploreScreen() {
  const { theme } = useTheme();
  const { updateManualLocation, t } = useAppLocation(); 
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityResult[]>([]);
  const [recentCities, setRecentCities] = useState<CityResult[]>([]); 
  const [searchLoading, setSearchLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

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
      Alert.alert(t('Success'), `${t('Location synced to')} ${fullCityName}!`);
    } catch (e) {
      console.error("Sync Error: ", e);
      Alert.alert("Error", "Could not synchronize new city parameters.");
    }
  };

  const clearHistory = () => {
    setRecentCities([]);
    storage.set(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify([]));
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
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.cityCard} onPress={() => handleSelectCity(item)} activeOpacity={0.7}>
              <View style={styles.cityInfoBlock}>
                <MaterialCommunityIcons 
                  name={isSearching ? "map-marker-outline" : "history"} 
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
              <MaterialCommunityIcons name="chevron-right" size={20} color={theme.tabIconDefault} />
            </TouchableOpacity>
          )}
          ListHeaderComponent={() => {
            if (!isSearching && recentCities.length > 0) {
              return (
                <View style={styles.historyHeader}>
                  <Text style={styles.historySectionTitle}>{t('RECENT SEARCHES')}</Text>
                  <TouchableOpacity onPress={clearHistory}>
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
    marginBottom: 12, // Adjusted margin formatting layout alignment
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
});