import { HashRouter, Link, Route, Routes } from "react-router-dom";
import Scene3D from "./components/Scene3D";
import AdminBuilder from "./pages/AdminBuilder";
import { PrivacyPage, TermsPage } from "./pages/LegalPages";
import StudentForm from "./pages/StudentForm";

export default function App() {
  return (
    <HashRouter>
      <div className="relative min-h-screen flex flex-col bg-paper text-ink">
        <Scene3D />

        <header className="relative z-10 border-b border-line bg-stone">
          <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <Link to="/form/class-survey" className="font-mono text-sm font-medium text-ink">
              CLASS FORM PORTAL
            </Link>
            <nav className="flex items-center gap-4 text-xs font-mono">
              <Link to="/form/class-survey" className="text-ink hover:underline">
                Student Form
              </Link>
              <Link to="/admin" className="text-ink hover:underline">
                Admin
              </Link>
            </nav>
          </div>
        </header>

        <main className="relative z-10 flex-1 mx-auto w-full max-w-5xl px-4 py-8">
          <Routes>
            <Route path="/" element={<StudentForm />} />
            <Route path="/form/:formId" element={<StudentForm />} />
            <Route path="/admin" element={<AdminBuilder />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
          </Routes>
        </main>

        <footer className="relative z-10 border-t border-line bg-stone">
          <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-graphite">
            <span>Local CSV Academic Collection System</span>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="underline">
                Privacy Policy
              </Link>
              <Link to="/terms" className="underline">
                Terms of Service
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}