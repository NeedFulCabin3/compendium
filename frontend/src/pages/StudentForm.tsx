import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CheckboxField from "../components/fields/CheckboxField";
import FileField from "../components/fields/FileField";
import NumberField from "../components/fields/NumberField";
import RadioField from "../components/fields/RadioField";
import SelectField from "../components/fields/SelectField";
import TextField from "../components/fields/TextField";
import Skeleton from "../components/Skeleton";
import { fetchPublicForm, submitStudentForm } from "../lib/api";
import { FormSchema } from "../lib/types";

export default function StudentForm() {
  const { formId } = useParams();
  const activeId = formId || "class-info";

  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [filesByField, setFilesByField] = useState<Record<string, File>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchPublicForm(activeId)
      .then((data) => {
        if (active) setSchema(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!schema) return;
    setSubmitting(true);
    setError(null);

    try {
      const preparedAnswers: Record<string, unknown> = { ...answers };
      const fileList: File[] = [];
      for (const field of schema.fields) {
        if (field.type === "file" && filesByField[field.id]) {
          const f = filesByField[field.id];
          preparedAnswers[field.id] = f.name;
          fileList.push(f);
        }
      }
      await submitStudentForm(schema.id, preparedAnswers, fileList);
      setSubmitted(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton lines={5} />;
  }

  if (error && !schema) {
    return (
      <div className="border border-line bg-stone p-6 space-y-2">
        <h1 className="text-lg font-semibold text-ink">Form Unavailable</h1>
        <p className="text-sm text-graphite">{error}</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="border border-line bg-stone p-6 space-y-3">
        <h1 className="text-lg font-semibold text-ink">Response Recorded</h1>
        <p className="text-sm text-graphite">
          Your submission has been recorded into the instructor&apos;s local dataset.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setAnswers({});
            setFilesByField({});
          }}
          className="border border-line bg-paper px-4 py-2 text-sm font-medium text-ink"
        >
          Submit Another Response
        </button>
      </div>
    );
  }

  if (!schema) return null;

  return (
    <form onSubmit={handleSubmit} className="border border-line bg-stone p-6 md:p-8 space-y-6">
      <div className="border-b border-line pb-4 space-y-1">
        <p className="font-mono text-xs uppercase text-graphite">Form ID: {schema.id}</p>
        <h1 className="text-2xl font-semibold text-ink">{schema.title}</h1>
        {schema.description && <p className="text-sm text-graphite">{schema.description}</p>}
      </div>

      {error && (
        <div className="border border-rust bg-paper px-4 py-3 text-sm text-rust">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {schema.fields.map((field) => {
          if (field.type === "short_text" || field.type === "long_text") {
            return (
              <TextField
                key={field.id}
                field={field}
                value={String(answers[field.id] ?? "")}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [field.id]: val }))}
              />
            );
          }
          if (field.type === "number") {
            return (
              <NumberField
                key={field.id}
                field={field}
                value={String(answers[field.id] ?? "")}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [field.id]: val }))}
              />
            );
          }
          if (field.type === "radio") {
            return (
              <RadioField
                key={field.id}
                field={field}
                value={String(answers[field.id] ?? "")}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [field.id]: val }))}
              />
            );
          }
          if (field.type === "checkbox") {
            return (
              <CheckboxField
                key={field.id}
                field={field}
                value={(answers[field.id] as string[]) || []}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [field.id]: val }))}
              />
            );
          }
          if (field.type === "select") {
            return (
              <SelectField
                key={field.id}
                field={field}
                value={String(answers[field.id] ?? "")}
                onChange={(val) => setAnswers((prev) => ({ ...prev, [field.id]: val }))}
              />
            );
          }
          if (field.type === "file") {
            return (
              <FileField
                key={field.id}
                field={field}
                fileName={filesByField[field.id]?.name || ""}
                onFileSelect={(file) =>
                  setFilesByField((prev) => {
                    const next = { ...prev };
                    if (file) next[field.id] = file;
                    else delete next[field.id];
                    return next;
                  })
                }
              />
            );
          }
          return null;
        })}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full border border-rustDark bg-rust px-4 py-2.5 text-sm font-medium text-paper disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Information"}
      </button>
    </form>
  );
}