"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "ai-investment-recent-searches";

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setRecentSearches(JSON.parse(stored) as string[]);
    }
  }, []);

  function addRecentSearch(search: string) {
    const clean = search.trim();
    if (!clean) {
      return;
    }

    setRecentSearches((current) => {
      const next = [clean, ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  return { recentSearches, addRecentSearch };
}
