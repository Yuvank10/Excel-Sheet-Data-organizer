import { useState, useEffect, useCallback } from 'react';

const DAILY_LIMIT = Infinity;
const STORAGE_KEY = 'messy-data-interpreter-usage';

interface UsageData {
  date: string;
  count: number;
}

export function useUsageLimit() {
  const [usage, setUsage] = useState<UsageData>({ date: '', count: 0 });

  const getTodayString = () => new Date().toISOString().split('T')[0];

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: UsageData = JSON.parse(stored);
      if (data.date === getTodayString()) {
        setUsage(data);
      } else {
        // New day, reset
        const newData = { date: getTodayString(), count: 0 };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
        setUsage(newData);
      }
    } else {
      const newData = { date: getTodayString(), count: 0 };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      setUsage(newData);
    }
  }, []);

  const incrementUsage = useCallback(() => {
    const today = getTodayString();
    const newCount = usage.date === today ? usage.count + 1 : 1;
    const newData = { date: today, count: newCount };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    setUsage(newData);
  }, [usage]);

  const remaining = Math.max(0, DAILY_LIMIT - (usage.date === getTodayString() ? usage.count : 0));
  const canProcess = remaining > 0;

  return { remaining, canProcess, incrementUsage, dailyLimit: DAILY_LIMIT };
}
