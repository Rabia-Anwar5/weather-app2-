import axios from 'axios';
import * as Location from 'expo-location';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { registerForPushNotificationsAsync, schedulePrayerNotifications } from './notifications'; // NEW IMPORT
import { DEFAULT_LOCATION, storage, STORAGE_KEYS } from './storage';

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
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocationState] = useState<LocationData>(DEFAULT_LOCATION);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [prayerData, setPrayerData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = storage.getString(STORAGE_KEYS.SAVED_LOCATION);
    if (saved) {
      const parsed = JSON.parse(saved);
      setLocationState(parsed);
      fetchAllData(parsed.latitude, parsed.longitude);
    } else {
      storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(DEFAULT_LOCATION));
      fetchAllData(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
    }
  }, []);

  const fetchAllData = async (lat: number, lon: number) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [weatherRes, prayerRes] = await Promise.all([
        axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,uv_index`),
        axios.get(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=1`)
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

      const updatedLoc = {
        name: 'Live Location',
        latitude: geoPoint.coords.latitude,
        longitude: geoPoint.coords.longitude,
      };

      setLocationState(updatedLoc);
      storage.set(STORAGE_KEYS.SAVED_LOCATION, JSON.stringify(updatedLoc));
      await fetchAllData(geoPoint.coords.latitude, geoPoint.coords.longitude);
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
    await fetchAllData(lat, lon);
  };

  return (
    <LocationContext.Provider value={{ location, weatherData, prayerData, loading, errorMsg, requestLiveLocation, updateManualLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useAppLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useAppLocation must be wrapped inside LocationProvider');
  return context;
};