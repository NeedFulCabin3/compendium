import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  value: string[];
  onChange: (val: string[]) => void;
}

export default function CheckboxField({ field, value, onChange }: Props) {
  const options = field.options || [];
  const selected = Array.isArray(value) ? value : [];

  const toggle = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((item) => item !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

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
              type="checkbox"
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
              className="accent-rust"
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}