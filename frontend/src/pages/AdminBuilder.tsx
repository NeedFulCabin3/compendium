import { useEffect, useState } from "react";
import Skeleton from "../components/Skeleton";
import {
  downloadFormCsv,
  fetchAdminForms,
  getApiBaseUrl,
  saveFormSchema,
  setRuntimeApiBaseUrl,
} from "../lib/api";
import { FieldType, FormFieldDef, FormSchema } from "../lib/types";
import AdminLogin from "./AdminLogin";

const EMPTY_FORM: FormSchema = {
  id: "class-survey",
  title: "Class Information Collection",
  description: "Provide your academic details below.",
  published: true,
  fields: [
    { id: "full_name", label: "Full Name", type: "short_text", required: true, placeholder: "Enter full name" },
    { id: "roll_number", label: "Roll Number", type: "number", required: true, min: 1 },
    {
      id: "section",
      label: "Section",
      type: "radio",
      required: true,
      options: ["Section A", "Section B", "Section C"],
    },
    { id: "notes", label: "Additional Remarks", type: "long_text", required: false },
    { id: "document", label: "Supporting File", type: "file", required: false },
  ],
};

export default function AdminBuilder() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem("admin_jwt"));
  const [forms, setForms] = useState<FormSchema[]>([]);
  const [draft, setDraft] = useState<FormSchema>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [tunnelUrl, setTunnelUrl] = useState("");

  useEffect(() => {
    getApiBaseUrl().then(setTunnelUrl).catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetchAdminForms(token)
      .then((list) => {
        setForms(list);
        if (list.length > 0) setDraft(list[0]);
      })
      .catch(() => {
        sessionStorage.removeItem("admin_jwt");
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <AdminLogin
        onAuthenticated={(jwt) => {
          sessionStorage.setItem("admin_jwt", jwt);
          setToken(jwt);
        }}
      />
    );
  }

  const addField = (type: FieldType) => {
    const idx = draft.fields.length + 1;
    const newField: FormFieldDef = {
      id: `field_${idx}`,
      label: `Question ${idx}`,
      type,
      required: false,
      options: type === "radio" || type === "checkbox" || type === "select" ? ["Option 1", "Option 2"] : undefined,
    };
    setDraft({ ...draft, fields: [...draft.fields, newField] });
  };

  const updateField = (index: number, patch: Partial<FormFieldDef>) => {
    const next = [...draft.fields];
    next[index] = { ...next[index], ...patch };
    setDraft({ ...draft, fields: next });
  };

  const removeField = (index: number) => {
    setDraft({ ...draft, fields: draft.fields.filter((_, i) => i !== index) });
  };

  const handleSave = async () => {
    setStatusMsg(null);
    try {
      await saveFormSchema(token, draft);
      const updated = await fetchAdminForms(token);
      setForms(updated);
      setStatusMsg(`Saved form "${draft.id}" to local server.`);
    } catch (err) {
      setStatusMsg((err as Error).message);
    }
  };

  const handleCsvDownload = async () => {
    setStatusMsg(null);
    try {
      await downloadFormCsv(token, draft.id);
      setStatusMsg(`Downloaded ${draft.id}.csv`);
    } catch (err) {
      setStatusMsg((err as Error).message);
    }
  };

  const shareUrl = `${window.location.origin}${import.meta.env.BASE_URL}#/form/${draft.id}`;

  return (
    <div className="space-y-6">
      <div className="border border-line bg-stone p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <span className="font-mono text-xs text-graphite">API Endpoint:</span>
          <input
            type="text"
            value={tunnelUrl}
            onChange={(e) => setTunnelUrl(e.target.value)}
            className="border border-line bg-paper px-2.5 py-1 font-mono text-xs text-ink flex-1 min-w-[200px]"
          />
          <button
            type="button"
            onClick={() => {
              setRuntimeApiBaseUrl(tunnelUrl);
              setStatusMsg("Updated active API endpoint for this session.");
            }}
            className="border border-line bg-paper px-3 py-1 text-xs font-medium text-ink"
          >
            Apply Endpoint
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem("admin_jwt");
            setToken(null);
          }}
          className="border border-line bg-paper px-3 py-1 text-xs font-medium text-ink"
        >
          Sign Out
        </button>
      </div>

      {statusMsg && (
        <div className="border border-line bg-stone px-4 py-2.5 font-mono text-xs text-ink">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <Skeleton lines={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 border border-line bg-stone p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink">Saved Forms</h2>
              <button
                type="button"
                onClick={() => setDraft({ ...EMPTY_FORM, id: `form-${Date.now().toString().slice(-4)}`, fields: [] })}
                className="border border-line bg-paper px-2.5 py-1 text-xs font-medium text-ink"
              >
                New Form
              </button>
            </div>

            <div className="space-y-1.5">
              {forms.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDraft(f)}
                  className={`w-full text-left border px-3 py-2 text-xs ${
                    draft.id === f.id ? "border-rust bg-paper font-medium" : "border-line bg-paper/60"
                  }`}
                >
                  <div className="font-mono text-ink">{f.id}</div>
                  <div className="text-graphite truncate">{f.title}</div>
                </button>
              ))}
            </div>
          </aside>

          <section className="lg:col-span-8 border border-line bg-stone p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <h1 className="text-xl font-semibold text-ink">Form Builder &amp; Publisher</h1>
                <p className="font-mono text-xs text-graphite break-all">Student Link: {shareUrl}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCsvDownload}
                  className="border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink"
                >
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="border border-rustDark bg-rust px-4 py-1.5 text-xs font-medium text-paper"
                >
                  Save &amp; Publish
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">Form Slug / ID</label>
                <input
                  type="text"
                  value={draft.id}
                  onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                  className="w-full border border-line bg-paper px-3 py-1.5 font-mono text-sm text-ink"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.published}
                    onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                    className="accent-rust"
                  />
                  <span>Published (Accepting Student Submissions)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">Form Title</label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full border border-line bg-paper px-3 py-1.5 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1">Description</label>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full border border-line bg-paper px-3 py-1.5 text-sm text-ink"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink">Fields</span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["short_text", "+ Short"],
                      ["long_text", "+ Long"],
                      ["number", "+ Number"],
                      ["radio", "+ Radio"],
                      ["checkbox", "+ Checkbox"],
                      ["select", "+ Select"],
                      ["file", "+ File"],
                    ] as [FieldType, string][]
                  ).map(([t, label]) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => addField(t)}
                      className="border border-line bg-paper px-2.5 py-1 font-mono text-xs text-ink"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {draft.fields.map((field, idx) => (
                <div key={idx} className="border border-line bg-paper p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={field.id}
                      placeholder="field_key"
                      onChange={(e) => updateField(idx, { id: e.target.value })}
                      className="border border-line bg-stone px-2.5 py-1 font-mono text-xs text-ink"
                    />
                    <input
                      type="text"
                      value={field.label}
                      placeholder="Question label"
                      onChange={(e) => updateField(idx, { label: e.target.value })}
                      className="sm:col-span-2 border border-line bg-stone px-2.5 py-1 text-sm text-ink"
                    />
                  </div>

                  {(field.type === "radio" || field.type === "checkbox" || field.type === "select") && (
                    <input
                      type="text"
                      value={(field.options || []).join(", ")}
                      placeholder="Comma-separated options"
                      onChange={(e) =>
                        updateField(idx, {
                          options: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full border border-line bg-stone px-2.5 py-1 text-xs text-ink"
                    />
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-4 text-xs text-graphite font-mono">
                      <span>Type: {field.type}</span>
                      <label className="flex items-center gap-1.5 text-ink cursor-pointer">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateField(idx, { required: e.target.checked })}
                          className="accent-rust"
                        />
                        <span>Required</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeField(idx)}
                      className="border border-line px-2.5 py-1 text-xs text-rust"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}