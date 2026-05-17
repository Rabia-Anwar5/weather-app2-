import AsyncStorage from '@react-native-async-storage/async-storage';

class ApplicationStorageEngine {
  private static instance: ApplicationStorageEngine;
  private runtimeRegistry = new Map<string, string>();

  constructor() {
    this.loadFromDevice();
  }

  public static getInstance(): ApplicationStorageEngine {
    if (!ApplicationStorageEngine.instance) {
      ApplicationStorageEngine.instance = new ApplicationStorageEngine();
    }
    return ApplicationStorageEngine.instance;
  }

  // Application boot hote hi storage se memory registry sync karna
  private async loadFromDevice() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const pairs = await AsyncStorage.multiGet(keys);
      pairs.forEach(([key, value]: [string, string | null]) => {
        if (value) this.runtimeRegistry.set(key, value);
      });
      
      // Default empty array configuration if search history is missing
      if (!this.runtimeRegistry.has('user_search_history')) {
        this.set('user_search_history', JSON.stringify([]));
      }
    } catch (e) {
      console.error("Failed to boot local disk matrix", e);
    }
  }

  getString(key: string): string | undefined {
    return this.runtimeRegistry.get(key);
  }

  set(key: string, value: string): void {
    this.runtimeRegistry.set(key, value);
    // Silent background persistent syncing invocation
    AsyncStorage.setItem(key, value).catch((e: unknown) => console.error("AsyncStorage Sync Error", e));
  }

  delete(key: string): void {
    this.runtimeRegistry.delete(key);
    AsyncStorage.removeItem(key).catch((e: unknown) => console.error("AsyncStorage Delete Error", e));
  }

  // 🔥 CUSTOM MONITOR FUNCTION: Isko run karke aap dekh sakte hain kya save hai
  public async logAllData() {
    console.log("=== CURRENT STORAGE REGISTRY MATRIX ===");
    this.runtimeRegistry.forEach((value, key) => {
      console.log(`🔑 KEY: [${key}] --> 📝 VALUE:`, JSON.parse(value));
    });
    console.log("=======================================");
  }
}

export const storage = ApplicationStorageEngine.getInstance();

export const STORAGE_KEYS = {
  SAVED_LOCATION: 'user_saved_location',
  SEARCH_HISTORY: 'user_search_history',
  TEMP_UNIT: 'user_temp_unit',
  LANGUAGE: 'user_language',
  CALCULATION_METHOD: 'user_calculation_method',
};

export const DEFAULT_LOCATION = {
  name: 'Sialkot, PK',
  latitude: 32.4945,
  longitude: 74.5229,
};

export interface CalculationMethod {
  id: number;
  name: string;
}

export const CALCULATION_METHODS: CalculationMethod[] = [
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 3, name: 'Muslim World League (MWL)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority of Survey' },
];