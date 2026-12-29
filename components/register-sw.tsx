'use client';

import { useEffect } from 'react';
import { hapticTaps } from '@/utils/haptics';
import '@/utils/installPrompt'; // Loaded on every page, so the install event is never missed.

export default function RegisterSW() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => console.log('SW registered'))
        .catch((err) => console.log('SW failed', err));
    }
  }, []);

  useEffect(hapticTaps, []);

  return null;
}