import { FormFieldDef } from "../../lib/types";

interface Props {
  field: FormFieldDef;
  fileName: string;
  onFileSelect: (file: File | null) => void;
}

export default function FileField({ field, fileName, onFileSelect }: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-rust font-mono">*</span>}
      </label>
      <div className="border border-line bg-paper p-3 space-y-2">
        <input
          type="file"
          required={field.required && !fileName}
          accept={field.accept || ".pdf,.png,.jpg,.jpeg,.docx,.txt,.csv"}
          onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
          className="block w-full text-xs font-mono text-graphite file:mr-3 file:border file:border-line file:bg-stone file:px-3 file:py-1.5 file:text-xs file:font-mono file:text-ink"
        />
        {fileName && (
          <p className="text-xs font-mono text-graphite">Selected: {fileName}</p>
        )}
      </div>
    </div>
  );
}