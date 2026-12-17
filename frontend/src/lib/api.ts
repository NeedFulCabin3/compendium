import { FormSchema } from "./types";

let cachedBaseUrl: string | null = null;

export async function getApiBaseUrl(): Promise<string> {
  if (cachedBaseUrl) return cachedBaseUrl;
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (envUrl && envUrl.trim()) {
    cachedBaseUrl = envUrl.trim().replace(/\/+$/, "");
    return cachedBaseUrl;
  }
  const res = await fetch(`${import.meta.env.BASE_URL}config.json`, { cache: "no-store" });
  const data = await res.json();
  cachedBaseUrl = String(data.apiBaseUrl || "http://127.0.0.1:8000").replace(/\/+$/, "");
  return cachedBaseUrl;
}

export function setRuntimeApiBaseUrl(url: string) {
  cachedBaseUrl = url.trim().replace(/\/+$/, "");
}

export async function loginAdmin(username: string, password: string): Promise<string> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Authentication failed");
  const data = await res.json();
  return data.access_token as string;
}

export async function fetchAdminForms(token: string): Promise<FormSchema[]> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/api/admin/forms`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Could not load forms");
  return res.json();
}

export async function saveFormSchema(token: string, schema: FormSchema): Promise<void> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/api/admin/forms`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(schema),
  });
  if (!res.ok) throw new Error("Failed to save form");
}

export async function downloadFormCsv(token: string, formId: string): Promise<void> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/api/admin/forms/${encodeURIComponent(formId)}/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("No CSV available for this form yet");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${formId}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function fetchPublicForm(formId: string): Promise<FormSchema> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/api/forms/${encodeURIComponent(formId)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Form unavailable");
  }
  return res.json();
}

export async function submitStudentForm(
  formId: string,
  answers: Record<string, unknown>,
  files: File[]
): Promise<void> {
  const base = await getApiBaseUrl();
  const formData = new FormData();
  formData.append("payload", JSON.stringify(answers));
  for (const file of files) {
    formData.append("files", file);
  }
  const res = await fetch(`${base}/api/forms/${encodeURIComponent(formId)}/submit`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Submission failed");
  }
}