import { useEffect, useRef, useCallback } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { contentApi } from '@/services/api';

const AUTOSAVE_INTERVAL_MS = 30_000; // 30 seconds

/**
 * Autosave hook for the page editor.
 * Saves draft every 30 seconds after the last change (debounced).
 * Only saves fields in 'draft' status.
 */
export function useAutosave() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    pageId,
    locale,
    isDirty,
    isSaving,
    getAllDirtyFields,
    markSaved,
    setSaving,
    setSaveError,
  } = useEditorStore();

  const save = useCallback(async () => {
    if (!pageId || !locale || !isDirty || isSaving) return;

    const dirtyFields = getAllDirtyFields();
    if (dirtyFields.length === 0) return;

    setSaving(true);
    setSaveError(null);

    try {
      const sections = dirtyFields.map(({ sectionId, fields }) => ({
        id: sectionId,
        fields,
      }));

      await contentApi.updateTranslation(pageId, locale, { sections });
      markSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Autosave failed';
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  }, [pageId, locale, isDirty, isSaving, getAllDirtyFields, markSaved, setSaving, setSaveError]);

  // Reset timer on each dirty change (debounce)
  useEffect(() => {
    if (!isDirty) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      save();
    }, AUTOSAVE_INTERVAL_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isDirty, save]);

  // Keyboard shortcut: Ctrl/Cmd + S for manual save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        save();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [save]);

  // Warn on unload if dirty
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  return { save };
}
