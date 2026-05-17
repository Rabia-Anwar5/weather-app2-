import axios from 'axios';
import * as Location from 'expo-location';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { registerForPushNotificationsAsync, schedulePrayerNotifications } from './notifications'; // NEW IMPORT
import { CalculationMethod, CALCULATION_METHODS, DEFAULT_LOCATION, storage, STORAGE_KEYS } from './storage';
import { Language, translate } from './translations';

interface LocationData {
  name: string;
  latitude: number;
  longitude: number;
}

interface LocationContextType {
  location: LocationData;
  weatherData: any;
  prayerData: any;
  loading: boolean;
  errorMsg: string | null;
  requestLiveLocation: () => Promise<void>;
  updateManualLocation: (lat: number, lon: number, name: string) => Promise<void>;
  tempUnit: 'C' | 'F';
  setTempUnit: (unit: 'C' | 'F') => void;
  formatTemp: (tempCelsius?: number) => string;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  calculationMethod: CalculationMethod;
  setCalculationMethod: (method: CalculationMethod) => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocationState] = useState<LocationData>(DEFAULT_LOCATION);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [prayerData, setPrayerData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tempUnit, setTempUnitState] = useState<'C' | 'F'>('C');
  const [language, setLanguageState] = useState<Language>('English');
  const [calculationMethod, setCalculationMethodState] = useState<CalculationMethod>(() => {
    const saved = storage.getString(STORAGE_KEYS.CALCULATION_METHOD);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return CALCULATION_METHODS[0];
  });

  useEffect(() => {
    const saved = storage.getString(STORAGE_KEYS.SAVED_LOCATION);
    let initialLat = DEFAULT_LOCATION.latitude;
    let initialLon = DEFAULT_LOCATION.longitude;
    if (saved) {
      const parsed = JSON.parse(saved);
      setLocationState(parsed);
      initialLat = parsed.latitude;
      initialLon = parsed.longitude;
    } else {
      storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(DEFAULT_LOCATION));
    }
    fetchAllData(initialLat, initialLon, calculationMethod.id);

    const savedUnit = storage.getString(STORAGE_KEYS.TEMP_UNIT) as 'C' | 'F' | undefined;
    if (savedUnit === 'C' || savedUnit === 'F') {
      setTempUnitState(savedUnit);
    }

    const savedLang = storage.getString(STORAGE_KEYS.LANGUAGE) as Language | undefined;
    if (savedLang === 'English' || savedLang === 'Urdu') {
      setLanguageState(savedLang);
    }
  }, []);

  const fetchAllData = async (lat: number, lon: number, methodId: number = calculationMethod.id) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [weatherRes, prayerRes] = await Promise.all([
        axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index,precipitation&hourly=temperature_2m,weather_code&daily=sunrise,sunset&timezone=auto`),
        axios.get(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=${methodId}`)
      ]);

      setWeatherData(weatherRes.data);
      
      const responseData = prayerRes.data?.data;
      setPrayerData(responseData);

      // 🔥 EXPLICIT NOTIFICATION SCHEDULING PIPELINE SYNC
      if (responseData && responseData.timings) {
        const isPermissionGranted = await registerForPushNotificationsAsync();
        if (isPermissionGranted) {
          await schedulePrayerNotifications(responseData.timings);
        }
      }
      
    } catch (err) {
      setErrorMsg('API calls failed. Using cached layout states.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const requestLiveLocation = async () => {
    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLoading(false);
        return;
      }

      let geoPoint = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      let cityName = 'Current Location';
      let countryName = '';
      let adminRegion = undefined;

      try {
        let geocode = await Location.reverseGeocodeAsync({
          latitude: geoPoint.coords.latitude,
          longitude: geoPoint.coords.longitude,
        });

        if (geocode && geocode.length > 0) {
          const addr = geocode[0];
          cityName = addr.city || addr.subregion || addr.district || addr.region || 'Current Location';
          countryName = addr.country || addr.isoCountryCode || '';
          adminRegion = addr.region || undefined;
        }
      } catch (geocodeErr) {
        console.warn('Reverse geocoding failed:', geocodeErr);
      }

      const fullCityName = countryName ? `${cityName}, ${countryName}` : cityName;

      const updatedLoc = {
        name: fullCityName,
        latitude: geoPoint.coords.latitude,
        longitude: geoPoint.coords.longitude,
      };

      setLocationState(updatedLoc);
      storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(updatedLoc));

      // Save to search/location history
      const liveCity = {
        name: cityName,
        country: countryName || 'GPS Coordinates',
        admin1: adminRegion,
        latitude: geoPoint.coords.latitude,
        longitude: geoPoint.coords.longitude,
      };
      const cached = storage.getString(STORAGE_KEYS.SEARCH_HISTORY);
      let history: any[] = [];
      if (cached) {
        try { history = JSON.parse(cached); } catch (e) {}
      }
      const updatedHistory = [
        liveCity,
        ...history.filter(c => c.name !== 'Live Location' && !(c.latitude === liveCity.latitude && c.longitude === liveCity.longitude))
      ].slice(0, 5);
      storage.set(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(updatedHistory));

      await fetchAllData(geoPoint.coords.latitude, geoPoint.coords.longitude, calculationMethod.id);
    } catch (err) {
      setErrorMsg('Error fetching hardware GPS data.');
    } finally {
      setLoading(false);
    }
  };

  const updateManualLocation = async (lat: number, lon: number, name: string) => {
    const manualLoc = { name, latitude: lat, longitude: lon };
    setLocationState(manualLoc);
    storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(manualLoc));
    await fetchAllData(lat, lon, calculationMethod.id);
  };

  const setTempUnit = (unit: 'C' | 'F') => {
    setTempUnitState(unit);
    storage.set(STORAGE_KEYS.TEMP_UNIT, unit);
  };

  const formatTemp = (tempCelsius?: number) => {
    if (tempCelsius === undefined || tempCelsius === null) return `--°${tempUnit}`;
    if (tempUnit === 'F') {
      const f = Math.round((tempCelsius * 9) / 5 + 32);
      return `${f}°F`;
    }
    return `${Math.round(tempCelsius)}°C`;
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    storage.set(STORAGE_KEYS.LANGUAGE, lang);
  };

  const setCalculationMethod = (method: CalculationMethod) => {
    setCalculationMethodState(method);
    storage.set(STORAGE_KEYS.CALCULATION_METHOD, JSON.stringify(method));
    fetchAllData(location.latitude, location.longitude, method.id);
  };

  const t = (key: string) => {
    return translate(key, language);
  };

  return (
    <LocationContext.Provider value={{ location, weatherData, prayerData, loading, errorMsg, requestLiveLocation, updateManualLocation, tempUnit, setTempUnit, formatTemp, language, setLanguage, t, calculationMethod, setCalculationMethod }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useAppLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useAppLocation must be wrapped inside LocationProvider');
  return context;
};