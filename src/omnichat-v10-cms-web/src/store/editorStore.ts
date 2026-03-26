import { create } from 'zustand';
import type { SectionResponse, LocaleCode, FieldInput } from '@/types';

interface EditorState {
  pageId: string | null;
  locale: LocaleCode | null;
  sections: SectionResponse[];
  dirtyFields: Map<string, Map<string, string | null>>; // sectionId -> fieldId -> value
  isDirty: boolean;
  lastSavedAt: string | null;
  isSaving: boolean;
  saveError: string | null;

  setPage: (pageId: string, locale: LocaleCode) => void;
  setSections: (sections: SectionResponse[]) => void;
  updateFieldValue: (sectionId: string, fieldId: string, value: string | null) => void;
  markSaved: () => void;
  setSaving: (saving: boolean) => void;
  setSaveError: (error: string | null) => void;
  getDirtyFieldsForSection: (sectionId: string) => FieldInput[];
  getAllDirtyFields: () => Array<{ sectionId: string; fields: FieldInput[] }>;
  clearDirtyState: () => void;
  reset: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  pageId: null,
  locale: null,
  sections: [],
  dirtyFields: new Map(),
  isDirty: false,
  lastSavedAt: null,
  isSaving: false,
  saveError: null,

  setPage: (pageId, locale) =>
    set({ pageId, locale, dirtyFields: new Map(), isDirty: false, lastSavedAt: null, saveError: null }),

  setSections: (sections) =>
    set({ sections }),

  updateFieldValue: (sectionId, fieldId, value) => {
    const dirtyFields = new Map(get().dirtyFields);
    if (!dirtyFields.has(sectionId)) {
      dirtyFields.set(sectionId, new Map());
    }
    dirtyFields.get(sectionId)!.set(fieldId, value);
    set({ dirtyFields, isDirty: true });
  },

  markSaved: () =>
    set({
      isDirty: false,
      lastSavedAt: new Date().toISOString(),
      dirtyFields: new Map(),
      saveError: null,
    }),

  setSaving: (isSaving) =>
    set({ isSaving }),

  setSaveError: (saveError) =>
    set({ saveError }),

  getDirtyFieldsForSection: (sectionId) => {
    const sectionDirty = get().dirtyFields.get(sectionId);
    if (!sectionDirty) return [];
    return Array.from(sectionDirty.entries()).map(([field_id, value]) => ({
      field_id,
      value,
    }));
  },

  getAllDirtyFields: () => {
    const { dirtyFields } = get();
    return Array.from(dirtyFields.entries()).map(([sectionId, fields]) => ({
      sectionId,
      fields: Array.from(fields.entries()).map(([field_id, value]) => ({
        field_id,
        value,
      })),
    }));
  },

  clearDirtyState: () =>
    set({ dirtyFields: new Map(), isDirty: false }),

  reset: () =>
    set({
      pageId: null,
      locale: null,
      sections: [],
      dirtyFields: new Map(),
      isDirty: false,
      lastSavedAt: null,
      isSaving: false,
      saveError: null,
    }),
}));
