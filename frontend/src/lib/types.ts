export type FieldType =
  | "short_text"
  | "long_text"
  | "number"
  | "radio"
  | "checkbox"
  | "select"
  | "file";

export interface FormFieldDef {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  accept?: string;
}

export interface FormSchema {
  id: string;
  title: string;
  description: string;
  published: boolean;
  fields: FormFieldDef[];
}