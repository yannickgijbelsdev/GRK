import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'grk-cookie-consent';
// Raise this when the categories change: everyone is then asked again.
const VERSION = 2;
const MAX_AGE_MS = 183 * 24 * 60 * 60 * 1000; // 6 months, as advised by the Belgian DPA

/**
 * Cookie categories.
 *  - necessary: consent choice and what the radio player needs (always true)
 *  - media:     third-party embeds (YouTube, Vimeo, Spotify, …)
 */
export const DEFAULT_PREFS = {
  necessary: true,
  media: false,
};

const ALL_ACCEPTED = { necessary: true, media: true };

const readStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const age = Date.now() - new Date(parsed?.savedAt).getTime();
    if (parsed?.v === VERSION && parsed.prefs && age < MAX_AGE_MS) return parsed;
    return null;
  } catch { return null; }
};

// Only called on an actual choice, so a visit never extends the 6 months.
const store = (prefs) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, prefs, savedAt: new Date().toISOString() }));
  } catch { /* storage full or blocked */ }
};

const CookieConsentContext = createContext(null);

export const CookieConsentProvider = ({ children }) => {
  const [consent, setConsent] = useState(() => {
    const stored = readStored();
    return stored ? stored.prefs : null; // null = no decision made yet
  });
  const [bannerOpen, setBannerOpen] = useState(() => readStored() == null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  // A choice made in another window (the player popup) counts here too.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      const stored = readStored();
      setConsent(stored ? stored.prefs : null);
      setBannerOpen(!stored);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const savePreferences = useCallback((prefs) => {
    const next = { ...DEFAULT_PREFS, ...prefs, necessary: true };
    store(next);
    setConsent(next);
    setBannerOpen(false);
    setOptionsOpen(false);
  }, []);
  const acceptAll = useCallback(() => savePreferences(ALL_ACCEPTED), [savePreferences]);
  const rejectAll = useCallback(() => savePreferences(DEFAULT_PREFS), [savePreferences]);
  const allowMedia = useCallback(() => savePreferences({ media: true }), [savePreferences]);

  const openPreferences = useCallback(() => {
    setBannerOpen(true);
    setOptionsOpen(true);
  }, []);

  const isAllowed = useCallback((category) => {
    if (category === 'necessary') return true;
    return !!(consent && consent[category]);
  }, [consent]);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        bannerOpen,
        optionsOpen,
        setOptionsOpen,
        acceptAll,
        rejectAll,
        savePreferences,
        allowMedia,
        openPreferences,
        isAllowed,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
};

export const useCookieConsent = () => {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) throw new Error('useCookieConsent must be used within CookieConsentProvider');
  return ctx;
};
