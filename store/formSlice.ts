import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormState, FormField, ConditionalRule, FieldType } from './types';

const STORAGE_KEY = 'formBuilderState';

const loadFromLocalStorage = (): FormState | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const initialState: FormState = loadFromLocalStorage() || {
  fields: [],
  conditionalRules: [],
  formName: 'My Form',
  lastSaved: null,
  selectedFieldId: null,
  isDarkMode: false,
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    addField: (state, action: PayloadAction<FieldType>) => {
      const newField: FormField = {
        id: `field-${Date.now()}`,
        type: action.payload,
        label: `New ${action.payload.charAt(0).toUpperCase() + action.payload.slice(1)} Field`,
        placeholder: '',
        required: false,
        options: action.payload === 'radio' || action.payload === 'dropdown' ? ['Option 1', 'Option 2'] : undefined,
      };
      state.fields.push(newField);
      state.selectedFieldId = newField.id;
    },
    updateField: (state, action: PayloadAction<{ id: string; updates: Partial<FormField> }>) => {
      const field = state.fields.find(f => f.id === action.payload.id);
      if (field) {
        Object.assign(field, action.payload.updates);
      }
    },
    deleteField: (state, action: PayloadAction<string>) => {
      state.fields = state.fields.filter(f => f.id !== action.payload);
      state.conditionalRules = state.conditionalRules.filter(
        r => r.targetFieldId !== action.payload && r.sourceFieldId !== action.payload
      );
      if (state.selectedFieldId === action.payload) {
        state.selectedFieldId = null;
      }
    },
    reorderFields: (state, action: PayloadAction<FormField[]>) => {
      state.fields = action.payload;
    },
    selectField: (state, action: PayloadAction<string | null>) => {
      state.selectedFieldId = action.payload;
    },
    addConditionalRule: (state, action: PayloadAction<ConditionalRule>) => {
      state.conditionalRules.push(action.payload);
      const field = state.fields.find(f => f.id === action.payload.targetFieldId);
      if (field) {
        field.conditionalRules = field.conditionalRules || [];
        field.conditionalRules.push(action.payload.id);
      }
    },
    updateConditionalRule: (state, action: PayloadAction<{ id: string; updates: Partial<ConditionalRule> }>) => {
      const rule = state.conditionalRules.find(r => r.id === action.payload.id);
      if (rule) {
        Object.assign(rule, action.payload.updates);
      }
    },
    deleteConditionalRule: (state, action: PayloadAction<string>) => {
      const rule = state.conditionalRules.find(r => r.id === action.payload);
      if (rule) {
        const field = state.fields.find(f => f.id === rule.targetFieldId);
        if (field?.conditionalRules) {
          field.conditionalRules = field.conditionalRules.filter(id => id !== action.payload);
        }
      }
      state.conditionalRules = state.conditionalRules.filter(r => r.id !== action.payload);
    },
    saveForm: (state) => {
      state.lastSaved = new Date().toLocaleString();
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    },
    loadForm: (state, action: PayloadAction<FormState>) => {
      return action.payload;
    },
    resetForm: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
      return {
        fields: [],
        conditionalRules: [],
        formName: 'My Form',
        lastSaved: null,
        selectedFieldId: null,
        isDarkMode: false,
      };
    },
    updateFormName: (state, action: PayloadAction<string>) => {
      state.formName = action.payload;
    },
    toggleDarkMode: (state) => {
      state.isDarkMode = !state.isDarkMode;
    },
  },
});

export const {
  addField,
  updateField,
  deleteField,
  reorderFields,
  selectField,
  addConditionalRule,
  updateConditionalRule,
  deleteConditionalRule,
  saveForm,
  loadForm,
  resetForm,
  updateFormName,
  toggleDarkMode,
} = formSlice.actions;

export default formSlice.reducer;
