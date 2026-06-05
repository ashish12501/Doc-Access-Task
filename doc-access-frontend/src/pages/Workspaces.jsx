import { useEffect, useState } from "react";
import { api } from "../api";

const IconPlus = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconFolder = ({ color = "sky" }) => {
  const colors = {
    sky: "text-sky-700",
    purple: "text-purple-700",
    amber: "text-amber-700",
    slate: "text-slate-700",
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={colors[color]}
    >
      <path d="M3 7h5l2 3h11v9a2 2 0 0 1-2 2H3z" />
      <path d="M3 7V5a2 2 0 0 1 2-2h3l2 2h10a2 2 0 0 1 2 2v3" />
    </svg>
  );
};

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
};

export default function Workspaces({ onSelect }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const iconColors = ["sky", "purple", "amber", "slate"];

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    const res = await api.getWorkspaces();
    setWorkspaces(res.workspaces || []);
    setLoading(false);
  };

  const create = async () => {
    if (!form.name.trim()) return setError("Name is required");
    setError("");
    setCreating(true);
    const res = await api.createWorkspace(form);
    if (res.workspace) {
      setWorkspaces([...workspaces, res.workspace]);
      setForm({ name: "", description: "" });
      setShowModal(false);
    } else {
      setError(res.error || "Unable to create workspace");
    }
    setCreating(false);
  };

  const getIconColor = (index) => iconColors[index % iconColors.length];
  const getBackgroundColors = (color) => {
    const colors = {
      sky: "bg-sky-50 border-sky-200",
      purple: "bg-purple-50 border-purple-200",
      amber: "bg-amber-50 border-amber-200",
      slate: "bg-slate-50 border-slate-200",
    };
    return colors[color] || colors.sky;
  };

  const renderCard = (ws, index) => (
    <button
      key={ws._id}
      className="text-left border rounded-lg p-3 shadow-md hover:shadow-md transition bg-white hover:-translate-y-0.5"
      onClick={() => onSelect(ws)}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div
          className={`flex items-center justify-center h-10 w-10 rounded-lg border ${getBackgroundColors(getIconColor(index))}`}
        >
          <IconFolder color={getIconColor(index)} />
        </div>
        <div className="flex items-center gap-1">
          <p className="text-xs font-medium text-slate-700">
            {ws.members.length} member{ws.members.length !== 1 && "s"}
          </p>
        </div>
      </div>

      <div className="mb-2">
        <h3
          className="text-md font-bold text-slate-900 truncate"
          title={ws.name}
        >
          {ws.name}
        </h3>
        {ws.description && (
          <p
            className="text-sm text-slate-600 truncate mt-0.5"
            title={ws.description}
          >
            {ws.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        {/* <span className="text-xs text-slate-500 font-medium">Just now</span> */}
        <span className="inline-flex content-center items-center w-full gap-0.5 pl-5 py-2 border border-blue-300 rounded-md bg-sky-50 text-sky-600 text-sm font-semibold hover:bg-sky-100">
          Open Workspace →
        </span>
      </div>
    </button>
  );

  return (
    <div className="min-h-[calc(100vh-64px)] w-full py-3 px-6 md:px-10 lg:px-12 bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase tracking-wide bg-sky-100 border border-sky-200 rounded-full px-3 py-0.5">
            📁 Workspaces
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900\">
              Your Workspaces
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              Select an existing workspace or create a new environment for your
              team's documents.
            </p>
          </div>
        </div>

        {/* Create New Workspace Section */}
        <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-300 rounded-lg p-4 shadow-md">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-10 w-10 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
              <IconPlus />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Create New Workspace
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                WORKSPACE NAME
              </label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition text-sm font-medium"
                placeholder="e.g. Project Phoenix"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                DESCRIPTION
              </label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition text-sm font-medium"
                placeholder="Briefly describe the purpose of this workspace..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">
                CREATE
              </label>
              <button
                className="items-center w-full justify-center gap-1 rounded-lg bg-gradient-to-r from-sky-600 to-sky-700 px-4 py-2 text-md font-bold text-white shadow hover:shadow-md hover:from-sky-700 hover:to-sky-800 transition disabled:opacity-60"
                onClick={create}
                disabled={creating}
              >
                {creating ? (
                  <>
                    <span className="h-4 w-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>Create Workspace</>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-300 rounded-lg px-3 py-2 mb-3 flex items-start gap-2">
              <span className="mt-0.5">⚠️</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Existing Spaces Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Existing Spaces
            </h2>
            <span className="rounded-full bg-slate-200 border border-slate-300 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {workspaces.length} Total
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-12">
              <span className="h-6 w-6 border-3 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
              <p className="text-slate-600 font-medium">
                Loading workspaces...
              </p>
            </div>
          ) : workspaces.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
              <div className="text-3xl mb-2">📂</div>
              <p className="text-xs text-slate-600 font-semibold">
                No workspaces yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Create your first workspace above to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {workspaces.map((ws, idx) => renderCard(ws, idx))}
              <button
                className="text-left border border-dashed border-slate-300 rounded-lg p-4 shadow-md hover:border-sky-400 hover:bg-sky-50 transition bg-white"
                onClick={() => {
                  setShowModal(true);
                  setError("");
                }}
              >
                <div className="flex flex-col items-center justify-center gap-2 py-4">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-600">
                    <IconPlus />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Add Workspace
                    </p>
                    <p className="text-xs text-slate-600">Create new</p>
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm bg-white border border-slate-300 rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Create Workspace
              </h3>
              <button
                className="text-lg text-slate-400 hover:text-slate-600 transition"
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Name
                </label>
                <input
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  placeholder="e.g. Product Design"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Description
                </label>
                <input
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  placeholder="Optional context for collaborators"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              {error && (
                <div className="text-xs text-rose-700 bg-rose-50 border border-rose-300 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-sky-600 to-sky-700 px-3 py-2 text-xs font-bold text-white shadow hover:shadow-md hover:from-sky-700 hover:to-sky-800 transition disabled:opacity-60"
                  onClick={create}
                  disabled={creating}
                >
                  {creating && (
                    <span className="h-4 w-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                  )}
                  {creating ? "Creating..." : "Create"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
