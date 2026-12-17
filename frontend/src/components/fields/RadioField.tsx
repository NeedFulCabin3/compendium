import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  value: string;
  onChange: (val: string) => void;
}

export default function RadioField({ field, value, onChange }: Props) {
  const options = field.options || [];
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-rust font-mono">*</span>}
      </legend>
      <div className="space-y-1.5">
        {options.map((opt) => (
          <label
            key={opt}
            className="flex items-center gap-3 border border-line bg-paper px-3 py-2 text-sm text-ink cursor-pointer"
          >
            <input
              type="radio"
              name={field.id}
              required={field.required && !value}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="accent-rust"
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}