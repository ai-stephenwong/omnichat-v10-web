'use client';

import { useState, useCallback, useEffect } from 'react';

export type ConsentCategory = 'necessary' | 'analytics' | 'marketing';

export interface ConsentState {
  necessary: boolean; // always true
  analytics: boolean;
  marketing: boolean;
  decided: boolean;
}

const CONSENT_STORAGE_KEY = 'oc_cookie_consent';

const defaultConsent: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  decided: false,
};

function readConsent(): ConsentState {
  if (typeof window === 'undefined') return defaultConsent;
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored) return JSON.parse(stored) as ConsentState;
  } catch {
    // ignore parse errors
  }
  return defaultConsent;
}

export function useConsentState() {
  const [consent, setConsent] = useState<ConsentState>(defaultConsent);

  useEffect(() => {
    setConsent(readConsent());
  }, []);

  const updateConsent = useCallback((updates: Partial<Omit<ConsentState, 'necessary'>>) => {
    setConsent((prev) => {
      const next: ConsentState = {
        ...prev,
        ...updates,
        necessary: true,
        decided: true,
      };
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const acceptAll = useCallback(() => {
    updateConsent({ analytics: true, marketing: true });
  }, [updateConsent]);

  const rejectOptional = useCallback(() => {
    updateConsent({ analytics: false, marketing: false });
  }, [updateConsent]);

  return { consent, updateConsent, acceptAll, rejectOptional };
}
