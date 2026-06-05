import { useEffect, useState } from "react";
import { api } from "./api";
import Auth from "./pages/Auth";
import Workspaces from "./pages/Workspaces";
import WorkspaceDetail from "./pages/WorkspaceDetail";
import Documents from "./pages/Documents";
import Activities from "./pages/Activities";
import Navbar from "./components/Navbar";

const TABS = [
  { key: "Documents", label: "📄 Documents" },
  { key: "Members", label: "👥 Members" },
  { key: "Activity", label: "📊 Activity" },
];

const IconDocuments = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [workspace, setWorkspace] = useState(null);
  const [tab, setTab] = useState("Documents");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setChecking(false);
      return;
    }
    api.me().then((res) => {
      if (res.user) setUser(res.user);
      else localStorage.removeItem("token");
      setChecking(false);
    });
  }, []);

  const logout = async () => {
    await api.logout();
    localStorage.removeItem("token");
    setUser(null);
    setWorkspace(null);
  };

  if (checking)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 border-4 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
          <p className="text-lg font-semibold">Loading...</p>
        </div>
      </div>
    );
  if (!user) return <Auth onLogin={setUser} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900">
      <Navbar
        user={user}
        workspace={workspace}
        onBack={() => setWorkspace(null)}
        onLogout={logout}
      />

      {!workspace ? (
        <div className="px-3 sm:px-4 lg:px-6 py-6">
          <Workspaces
            onSelect={(ws) => {
              setWorkspace(ws);
              setTab("Documents");
            }}
          />
        </div>
      ) : (
        <div className="min-h-[calc(100vh-64px)]  py-3 px-24 md:px-40 lg:px-48 bg">
          <div className="bg-white border-b border-slate-200 px-6 sm:px-10 lg:px-12 py-3 flex justify-center gap-2">
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-md font-bold border transition-all ${
                    active
                      ? "border-sky-300 bg-sky-50 text-sky-700"
                      : "border-transparent hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <main className="flex-1 px-4 sm:px-6 py-4 overflow-y-auto">
            {tab === "Documents" && <Documents workspace={workspace} />}
            {tab === "Members" && <WorkspaceDetail workspace={workspace} />}
            {tab === "Activity" && <Activities workspace={workspace} />}
          </main>
        </div>
      )}
    </div>
  );
}
