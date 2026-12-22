import { useEffect } from 'react';

export function useDocumentTitle(title, suffix = "Paaru's Saree Pre-Pleating") {
  useEffect(() => {
    if (!title) {
      document.title = `${suffix} — Drape It, Flaunt It, Follow It.`;
      return;
    }
    document.title = `${title} · ${suffix}`;
  }, [title, suffix]);
}
