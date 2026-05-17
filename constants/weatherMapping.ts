import { Language, translate } from './translations';

export interface WeatherCondition {
  label: string;
  icon: any;
  color: string;
  bgColor: string;
}

export function getWeatherCondition(weatherCode?: number, isDark?: boolean, language: Language = 'English'): WeatherCondition {
  if (weatherCode === undefined || weatherCode === null) {
    return {
      label: translate('Clear Sky', language),
      icon: 'weather-sunny',
      color: '#E3A008', // Warm Amber
      bgColor: isDark ? '#1F2A38' : '#FEF3C7',
    };
  }

  // WMO Weather interpretation codes
  switch (weatherCode) {
    case 0: // Clear sky
      return {
        label: translate('Clear Sky', language),
        icon: 'weather-sunny',
        color: '#E3A008', // Amber
        bgColor: isDark ? '#1F2A38' : '#FEF3C7',
      };
    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        label: translate('Partly Cloudy', language),
        icon: 'weather-partly-cloudy',
        color: '#3B82F6', // Blue
        bgColor: isDark ? '#1E293B' : '#E0F2FE',
      };
    case 3: // Overcast
      return {
        label: translate('Overcast', language),
        icon: 'weather-cloudy',
        color: '#6B7280', // Gray
        bgColor: isDark ? '#1E293B' : '#F3F4F6',
      };
    case 45:
    case 48: // Fog and depositing rime fog
      return {
        label: translate('Foggy', language),
        icon: 'weather-fog',
        color: '#9CA3AF',
        bgColor: isDark ? '#1E293B' : '#F3F4F6',
      };
    case 51:
    case 53:
    case 55: // Drizzle
    case 56:
    case 57: // Freezing Drizzle
      return {
        label: translate('Drizzle', language),
        icon: 'weather-rainy',
        color: '#06B6D4', // Cyan
        bgColor: isDark ? '#162E3B' : '#CFFAFE',
      };
    case 61: // Rain slight
    case 63: // Rain moderate
    case 65: // Rain heavy
    case 80:
    case 81:
    case 82: // Rain showers
      return {
        label: translate('Rainy', language),
        icon: 'weather-pouring',
        color: '#2563EB', // Blue
        bgColor: isDark ? '#1E293B' : '#DBEAFE',
      };
    case 66:
    case 67: // Freezing Rain
      return {
        label: translate('Freezing Rain', language),
        icon: 'weather-snowy-rainy',
        color: '#3B82F6',
        bgColor: isDark ? '#1E293B' : '#DBEAFE',
      };
    case 71:
    case 73:
    case 75:
    case 77: // Snow fall & grains
    case 85:
    case 86: // Snow showers
      return {
        label: translate('Snow', language),
        icon: 'weather-snowy',
        color: '#60A5FA', // Sky blue
        bgColor: isDark ? '#1E293B' : '#EFF6FF',
      };
    case 95: // Thunderstorm
    case 96:
    case 99: // Thunderstorm with hail
      return {
        label: translate('Thunderstorm', language),
        icon: 'weather-lightning',
        color: '#7C3AED', // Purple
        bgColor: isDark ? '#2E1F49' : '#EDE9FE',
      };
    default:
      return {
        label: translate('Clear Sky', language),
        icon: 'weather-sunny',
        color: '#E3A008',
        bgColor: isDark ? '#1F2A38' : '#FEF3C7',
      };
  }
}

export function formatTime12Hour(timeStr?: string): string {
  if (!timeStr) return '--:--';
  const cleanStr = timeStr.split(' ')[0];
  const parts = cleanStr.split(':');
  if (parts.length < 2) return cleanStr;
  let h = parseInt(parts[0], 10);
  const m = parts[1].substring(0, 2);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  return `${h}:${m} ${ampm}`;
}
