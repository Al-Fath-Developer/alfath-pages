import { useState, useCallback } from 'react';

export function useSaveError() {
  const [saveError, setSaveError] = useState<string | null>(null);
  const wrapSave = useCallback(async (fn: () => Promise<void>, errorMsg: string) => {
    setSaveError(null);
    try { await fn(); } catch { setSaveError(errorMsg); }
  }, []);
  return { saveError, setSaveError, wrapSave };
}
