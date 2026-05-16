import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Direct execution registry handler for global context deliveries
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
    // FIXED: Cleaned up unrecognized spec keys to ensure strict internal configuration stability
  }),
});

// Request system levels capabilities arrays and permissions matrix
export async function registerForPushNotificationsAsync(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('prayer-alerts', {
      name: 'Prayer Timetable Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.warn('System push permission block encountered.');
    return false;
  }
  return true;
}

// Map parameters inside local background trigger stack array safely
export async function schedulePrayerNotifications(prayerTimings: any) {
  // Overlapping records clear handlers
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!prayerTimings) return;

  const targetPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  
  for (const prayer of targetPrayers) {
    const timeString = prayerTimings[prayer]; // e.g., "05:14"
    if (!timeString) continue;

    // Split parameters out safely without processing alpha characters strings formatting
    const [hours, minutes] = timeString.split(':').map(Number);
    const triggerDate = new Date();
    triggerDate.setHours(hours);
    triggerDate.setMinutes(minutes);
    triggerDate.setSeconds(0);

    // If target timestamp boundary point array sequence has already elapsed today
    if (triggerDate < new Date()) {
      triggerDate.setDate(triggerDate.getDate() + 1);
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Time for ${prayer}`,
          body: `It is now time for ${prayer} prayers according to your synced coordinates.`,
          // 🔥 FIXED: Standardize sound property definition to ensure native type compliance across platform bridges
          sound: true, 
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
      console.log(`⏰ Notification pipeline queued: [${prayer}] at ${timeString}`);
    } catch (error) {
      console.error(`Failed to register notification stream context instance for ${prayer}:`, error);
    }
  }
}