export type FieldType = 'text' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date';

export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'email' | 'password';
  value?: number | string;
  message: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  defaultValue: string;
  validationRules: ValidationRule[];
  isDerived: boolean;
  parentFields: string[];
  formula: string;
  options?: string[]; // For select and radio fields
}

export interface Form {
  id: string;
  name: string;
  fields: FormField[];
  createdAt: string;
}

export interface FormBuilderState {
  currentForm: Form | null;
  savedForms: Form[];
  previewData: Record<string, any>;
} 