import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  value: string;
  onChange: (val: string) => void;
}

export default function TextField({ field, value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-rust font-mono">*</span>}
      </label>
      {field.type === "long_text" ? (
        <textarea
          rows={4}
          required={field.required}
          value={value}
          placeholder={field.placeholder || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-rust focus:outline-none"
        />
      ) : (
        <input
          type="text"
          required={field.required}
          value={value}
          placeholder={field.placeholder || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-rust focus:outline-none"
        />
      )}
    </div>
  );
}