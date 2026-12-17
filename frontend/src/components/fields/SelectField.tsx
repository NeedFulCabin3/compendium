import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  value: string;
  onChange: (val: string) => void;
}

export default function SelectField({ field, value, onChange }: Props) {
  const options = field.options || [];
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-rust font-mono">*</span>}
      </label>
      <select
        required={field.required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-rust focus:outline-none"
      >
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}