import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  value: string;
  onChange: (val: string) => void;
}

export default function NumberField({ field, value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-rust font-mono">*</span>}
      </label>
      <input
        type="number"
        required={field.required}
        value={value}
        min={field.min}
        max={field.max}
        step={field.step ?? "any"}
        placeholder={field.placeholder || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-rust focus:outline-none"
      />
    </div>
  );
}