import { useEffect, useState } from 'react';

export function usePrayerCountdown(timings: any) {
  const [countdownStr, setCountdownStr] = useState('00h 00m remaining');

  useEffect(() => {
    if (!timings) return;

    const parsePrayerTimeToDate = (timeStr: string) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      const target = new Date();
      target.setHours(hours, minutes, 0, 0);
      return target;
    };

    const runChronometerInterval = () => {
      const now = new Date();
      
      const prayerQueue = [
        { name: 'Fajr', date: parsePrayerTimeToDate(timings.Fajr) },
        { name: 'Dhuhr', date: parsePrayerTimeToDate(timings.Dhuhr) },
        { name: 'Asr', date: parsePrayerTimeToDate(timings.Asr) },
        { name: 'Maghrib', date: parsePrayerTimeToDate(timings.Maghrib) },
        { name: 'Isha', date: parsePrayerTimeToDate(timings.Isha) },
      ];

      // Sort chronological queues to capture next sequential asset points
      let nextPrayer = prayerQueue.find(p => p.date > now);

      // Transition fallback context array if all day slots elapsed (Wrap to tomorrow's Fajr)
      if (!nextPrayer) {
        nextPrayer = { ...prayerQueue[0] };
        nextPrayer.date.setDate(nextPrayer.date.getDate() + 1);
      }

      const diffMs = nextPrayer.date.getTime() - now.getTime();
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      setCountdownStr(`${nextPrayer.name} in ${diffHrs}h ${diffMins}m`);
    };

    runChronometerInterval();
    const clockId = setInterval(runChronometerInterval, 60000); // Sync every minute safely

    return () => clearInterval(clockId);
  }, [timings]);

  return countdownStr;
}