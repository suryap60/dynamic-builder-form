export type FieldType = 'text' | 'email' | 'number' | 'date' | 'checkbox' | 'radio' | 'dropdown';

export interface ValidationRule {
  min?: number;
  max?: number;
  regex?: string;
  customError?: string;
  minAge?: number;
  maxAge?: number;
}

export interface ConditionalRule {
  id: string;
  action: 'show' | 'hide' | 'enable' | 'disable';
  targetFieldId: string;
  sourceFieldId: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan';
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  validation?: ValidationRule;
  options?: string[]; // For radio and dropdown
  conditionalRules?: string[]; // IDs of rules that affect this field
}

export interface FormState {
  fields: FormField[];
  conditionalRules: ConditionalRule[];
  formName: string;
  lastSaved: string | null;
  selectedFieldId: string | null;
  isDarkMode: boolean;
}
