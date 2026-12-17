import { FormEvent, useState } from "react";
import { loginAdmin } from "../lib/api";

interface Props {
  onAuthenticated: (token: string) => void;
}

export default function AdminLogin({ onAuthenticated }: Props) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = await loginAdmin(username, password);
      onAuthenticated(token);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="max-w-md border border-line bg-stone p-6 space-y-4">
      <div className="border-b border-line pb-3">
        <p className="font-mono text-xs uppercase text-graphite">Instructor Access</p>
        <h1 className="text-xl font-semibold text-ink">Admin Sign In</h1>
      </div>

      {error && <div className="border border-rust bg-paper px-3 py-2 text-sm text-rust">{error}</div>}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-ink">Username</label>
        <input
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-ink">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-line bg-paper px-3 py-2 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full border border-rustDark bg-rust px-4 py-2 text-sm font-medium text-paper"
      >
        {loading ? "Verifying..." : "Sign In"}
      </button>
    </form>
  );
}