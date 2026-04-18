'use client';

import { useEffect, useRef, useCallback } from 'react';
import api from '@/lib/api';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface UseDraftOptions {
  /** Current step (0-4). Draft is saved whenever this changes. */
  activeStep: number;
  /** The full form data object from the parent page state. */
  formData: Record<string, unknown>;
  /** Called with restored form_data + step when a draft is found on mount. */
  onDraftRestored: (formData: Record<string, unknown>, step: number) => void;
  /** Called with 'saving' | 'saved' | 'error' | 'idle' for UI indicator. */
  onStatusChange: (status: SaveStatus) => void;
}

interface UseDraftReturn {
  /** Manually trigger a save — useful after final submit to clear the draft. */
  clearDraft: () => Promise<void>;
  /** Trigger a save immediately (e.g. on "Save & Continue"). */
  saveNow: () => Promise<void>;
}

/**
 * useDraft — JNF multi-step form draft persistence hook.
 *
 * Behaviour:
 * - On mount: fetches existing draft for the company, restores form data + step
 * - On activeStep change: saves current formData to backend (debounced 300ms)
 * - On unmount / manual clear: can delete the draft after final submission
 */
export function useDraft({
  activeStep,
  formData,
  onDraftRestored,
  onStatusChange,
}: UseDraftOptions): UseDraftReturn {
  // Refs so callbacks always have fresh values without re-registering effects
  const formDataRef = useRef(formData);
  const activeStepRef = useRef(activeStep);
  const companyIdRef = useRef<number | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep refs up-to-date
  useEffect(() => { formDataRef.current = formData; }, [formData]);
  useEffect(() => { activeStepRef.current = activeStep; }, [activeStep]);

  // ─── Resolve company_id from localStorage ────────────────────────────────
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      companyIdRef.current = user?.company_id ?? null;
    } catch {
      companyIdRef.current = null;
    }
  }, []);

  // ─── Core save function ───────────────────────────────────────────────────
  const save = useCallback(async () => {
    const companyId = companyIdRef.current;
    if (!companyId) return;

    onStatusChange('saving');
    try {
      await api.post('/jnf-draft/save', {
        company_id:   companyId,
        current_step: activeStepRef.current,
        form_data:    formDataRef.current,
      });
      onStatusChange('saved');
    } catch {
      onStatusChange('error');
    }
  }, [onStatusChange]);

  // ─── On mount: restore draft ──────────────────────────────────────────────
  useEffect(() => {
    const companyId = (() => {
      try { return JSON.parse(localStorage.getItem('user') || '{}')?.company_id ?? null; }
      catch { return null; }
    })();
    if (!companyId) return;

    companyIdRef.current = companyId;

    api.get('/jnf-draft', { params: { company_id: companyId } })
      .then(res => {
        const draft = res.data?.draft;
        if (draft?.form_data && Object.keys(draft.form_data).length > 0) {
          onDraftRestored(draft.form_data, draft.current_step ?? 0);
          onStatusChange('saved');
        }
      })
      .catch(() => {
        // No draft or network error — silently ignore, start fresh
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Auto-save on step change ─────────────────────────────────────────────
  useEffect(() => {
    // Don't save on the very first render (step 0 with empty form)
    if (activeStep === 0 && Object.keys(formData).length === 0) return;

    // Clear any pending debounce
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    // Small debounce to batch rapid updates
    saveTimerRef.current = setTimeout(() => {
      save();
    }, 400);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  // We intentionally only trigger on activeStep change, not on every formData keystroke
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep]);

  // ─── clearDraft — call after successful final submission ──────────────────
  const clearDraft = useCallback(async () => {
    const companyId = companyIdRef.current;
    if (!companyId) return;
    try {
      await api.delete('/jnf-draft', { params: { company_id: companyId } });
    } catch {
      // Non-critical — if delete fails, the draft will just sit until next save
    }
  }, []);

  // ─── saveNow — triggered from "Save & Continue" button click ─────────────
  const saveNow = useCallback(async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await save();
  }, [save]);

  return { clearDraft, saveNow };
}
