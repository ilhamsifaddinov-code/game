"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { dictionaries, type Dictionary, type Lang } from "@/lib/i18n";
import { setGlobalSoundEnabled, playClick } from "@/lib/sound";
import {
  getSavedLang,
  getSavedSound,
  saveLang,
  saveSound,
} from "@/lib/storage";

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: Dictionary;
  soundEnabled: boolean;
  toggleSound: () => void;
  mounted: boolean;
}

const listeners = new Set<() => void>();

function subscribePrefs(callback: () => void) {
  listeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyPrefs() {
  listeners.forEach((cb) => cb());
}

const AppContext = createContext<AppContextValue>({
  lang: "uz",
  setLang: () => {},
  toggleLang: () => {},
  t: dictionaries.uz,
  soundEnabled: true,
  toggleSound: () => {},
  mounted: false,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(
    subscribePrefs,
    getSavedLang,
    () => "uz"
  );
  const soundEnabled = useSyncExternalStore<boolean>(
    subscribePrefs,
    getSavedSound,
    () => true
  );
  const mounted = useSyncExternalStore<boolean>(
    subscribePrefs,
    () => true,
    () => false
  );

  useEffect(() => {
    setGlobalSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const setLang = (next: Lang) => {
    saveLang(next);
    notifyPrefs();
    playClick();
  };

  const toggleLang = () => {
    const next: Lang = lang === "uz" ? "kaa" : "uz";
    setLang(next);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    saveSound(next);
    setGlobalSoundEnabled(next);
    notifyPrefs();
    if (next) {
      playClick();
    }
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: dictionaries[lang],
        soundEnabled,
        toggleSound,
        mounted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
