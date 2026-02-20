import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from 'adhan';

export interface PrayerTimeDisplay {
  name: string;
  time: string;
  isNext: boolean;
  date: Date;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

// Get user's current location
export const getUserLocation = (): Promise<GeoLocation> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          reject(error);
        }
      );
    }
  });
};

// Calculate prayer times
export const calculatePrayerTimes = (coords: GeoLocation, date: Date = new Date()): PrayerTimeDisplay[] => {
  try {
      const coordinates = new Coordinates(coords.latitude, coords.longitude);
      
      // Use Umm Al Qura as a reputable default (Makkah authority)
      const params = CalculationMethod.UmmAlQura();
      params.madhab = Madhab.Shafi; 
      
      const prayerTimes = new PrayerTimes(coordinates, date, params);
      
      // Helper to format time
      const formatTime = (d: Date) => {
        return new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }).format(d);
      };

      const nextPrayer = prayerTimes.nextPrayer(); // returns 'fajr', 'sunrise', etc. or 'none'

      const list = [
        { name: 'Fajr', time: formatTime(prayerTimes.fajr), date: prayerTimes.fajr, id: 'fajr' },
        { name: 'Sunrise', time: formatTime(prayerTimes.sunrise), date: prayerTimes.sunrise, id: 'sunrise' },
        { name: 'Dhuhr', time: formatTime(prayerTimes.dhuhr), date: prayerTimes.dhuhr, id: 'dhuhr' },
        { name: 'Asr', time: formatTime(prayerTimes.asr), date: prayerTimes.asr, id: 'asr' },
        { name: 'Maghrib', time: formatTime(prayerTimes.maghrib), date: prayerTimes.maghrib, id: 'maghrib' },
        { name: 'Isha', time: formatTime(prayerTimes.isha), date: prayerTimes.isha, id: 'isha' },
      ];

      return list.map(p => ({
        name: p.name,
        time: p.time,
        date: p.date,
        isNext: nextPrayer === p.id
      }));
  } catch (e) {
      console.error("Error calculating prayer times", e);
      return [];
  }
};

// Get Gregorian Date String
export const getGregorianDate = (date: Date): string => {
  try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(date);
  } catch (e) {
      return date.toDateString();
  }
};

// Get Hijri Date String using Umm Al Qura Calendar (Credible Authority)
export const getHijriDate = (date: Date): string => {
  try {
      // Try Umm al-Qura calendar
      return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
  } catch (e) {
      console.warn("Hijri calendar not supported, falling back to standard islamic", e);
      try {
          // Fallback to generic islamic
          return new Intl.DateTimeFormat('en-US-u-ca-islamic', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }).format(date);
      } catch (e2) {
          return "Hijri Date Unavailable";
      }
  }
};