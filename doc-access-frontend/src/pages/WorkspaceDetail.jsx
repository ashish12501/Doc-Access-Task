import { useState, useEffect } from "react";
import { api } from "../api";

const IconPlus = () => (
  <svg
    width="16"
    height="16"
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

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
};

const getRoleColor = (role) => {
  const colors = {
    owner: "bg-purple-100 text-purple-700 border border-purple-200",
    editor: "bg-sky-100 text-sky-700 border border-sky-200",
    viewer: "bg-slate-100 text-slate-700 border border-slate-200",
  };
  return colors[role] || colors.viewer;
};

export default function WorkspaceDetail({ workspace }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ email: "", role: "editor" });
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    load();
  }, [workspace._id]);

  const load = async () => {
    const res = await api.getWorkspace(workspace._id);
    setData(res.workspace);
  };

  const addMember = async () => {
    if (!form.email.trim()) return setError("Email is required");
    setError("");
    setMsg("");
    const res = await api.addMember(workspace._id, form);
    if (res.workspace) {
      setMsg("Member added successfully!");
      setForm({ email: "", role: "editor" });
      load();
    } else setError(res.error);
  };

  const updateRole = async (userId, role) => {
    const res = await api.updateMemberRole(workspace._id, userId, { role });
    if (res.workspace) {
      setMsg("Role updated successfully!");
      load();
    } else setError(res.error);
  };

  if (!data)
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <span className="h-6 w-6 border-3 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    );

  return (
    <div className="space-y-4 ">
      <div className="space-y-1">
        <div>
          <h1 className="text-3xl font-black text-slate-900\">{data.name}</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            {data.description}
          </p>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-white border border-slate-200 rounded-md p-4 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Members</h3>
            <p className="text-sm text-slate-600 mt-1">
              {data.members.length}{" "}
              {data.members.length === 1 ? "member" : "members"} in this
              workspace
            </p>
          </div>
          <span className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-sky-100 border border-sky-200 text-sky-700 font-bold text-sm">
            {data.members.length}
          </span>
        </div>

        <div className="space-y-2">
          {data.members.length === 0 ? (
            <div className="text-center py-4 text-slate-500">
              <p className="text-sm">No members yet. Add one below.</p>
            </div>
          ) : (
            data.members.map((m) => (
              <div
                key={m.userId?._id || m.userId}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                    {getInitials(m?.userId?.name || "U")}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">
                      {m?.userId?.name || "—"}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {m?.userId?.email}
                    </p>
                  </div>
                </div>
                <select
                  className={`border-2 rounded-lg px-3 py-2 text-sm font-bold cursor-pointer transition ${getRoleColor(m.role)}`}
                  value={m.role}
                  onChange={(e) =>
                    updateRole(m.userId?._id || m.userId, e.target.value)
                  }
                >
                  <option value="owner">👑 Owner</option>
                  <option value="editor">✏️ Editor</option>
                  <option value="viewer">👁️ Viewer</option>
                </select>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Member */}
      <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-sky-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-8 w-8 rounded-md bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-700">
            <IconPlus />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Add Member</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition font-medium"
              placeholder="user@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Role
            </label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition cursor-pointer"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="editor">✏️ Editor</option>
              <option value="viewer">👁️ Viewer</option>
              <option value="owner">👑 Owner</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="text-sm text-rose-700 bg-rose-50 border border-rose-300 rounded-lg px-4 py-3 mb-4 flex items-start gap-3">
            <span className="text-lg mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {msg && (
          <div className="text-sm text-green-700 bg-green-50 border border-green-300 rounded-lg px-4 py-3 mb-4 flex items-start gap-3">
            <span className="text-lg mt-0.5">✓</span>
            <span>{msg}</span>
          </div>
        )}

        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-sky-600 to-sky-700 px-3 py-2 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-sky-700 hover:to-sky-800 transition-all"
          onClick={addMember}
        >
          <IconPlus />
          Add Member
        </button>
      </div>
    </div>
  );
}
