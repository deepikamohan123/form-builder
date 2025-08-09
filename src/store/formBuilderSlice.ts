import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormBuilderState, Form, FormField } from '../types';

const initialState: FormBuilderState = {
  currentForm: null,
  savedForms: JSON.parse(localStorage.getItem('savedForms') || '[]'),
  previewData: {}
};

const formBuilderSlice = createSlice({
  name: 'formBuilder',
  initialState,
  reducers: {
    setCurrentForm: (state, action: PayloadAction<Form | null>) => {
      state.currentForm = action.payload;
    },
    addField: (state, action: PayloadAction<FormField>) => {
      if (state.currentForm) {
        state.currentForm.fields.push(action.payload);
      }
    },
    updateField: (state, action: PayloadAction<{ id: string; field: Partial<FormField> }>) => {
      if (state.currentForm) {
        const index = state.currentForm.fields.findIndex(f => f.id === action.payload.id);
        if (index !== -1) {
          state.currentForm.fields[index] = { ...state.currentForm.fields[index], ...action.payload.field };
        }
      }
    },
    removeField: (state, action: PayloadAction<string>) => {
      if (state.currentForm) {
        state.currentForm.fields = state.currentForm.fields.filter(f => f.id !== action.payload);
      }
    },
    reorderFields: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      if (state.currentForm) {
        const { fromIndex, toIndex } = action.payload;
        const fields = [...state.currentForm.fields];
        const [removed] = fields.splice(fromIndex, 1);
        fields.splice(toIndex, 0, removed);
        state.currentForm.fields = fields;
      }
    },
    saveForm: (state, action: PayloadAction<Form>) => {
      const existingIndex = state.savedForms.findIndex(f => f.id === action.payload.id);
      if (existingIndex !== -1) {
        state.savedForms[existingIndex] = action.payload;
      } else {
        state.savedForms.push(action.payload);
      }
      localStorage.setItem('savedForms', JSON.stringify(state.savedForms));
    },
    deleteForm: (state, action: PayloadAction<string>) => {
      state.savedForms = state.savedForms.filter(f => f.id !== action.payload);
      localStorage.setItem('savedForms', JSON.stringify(state.savedForms));
    },
    setPreviewData: (state, action: PayloadAction<Record<string, any>>) => {
      state.previewData = action.payload;
    },
    updatePreviewData: (state, action: PayloadAction<{ fieldId: string; value: any }>) => {
      state.previewData[action.payload.fieldId] = action.payload.value;
    }
  }
});

export const {
  setCurrentForm,
  addField,
  updateField,
  removeField,
  reorderFields,
  saveForm,
  deleteForm,
  setPreviewData,
  updatePreviewData
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer; 