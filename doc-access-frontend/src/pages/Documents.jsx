import { useState, useEffect } from "react";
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

const IconArrowLeft = () => (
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
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const IconDocument = () => (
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

export default function Documents({ workspace }) {
  const [docs, setDocs] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    load();
  }, [workspace._id]);

  const load = async () => {
    setLoading(true);
    const res = await api.getDocuments(workspace._id);
    setDocs(res.documents || []);
    setLoading(false);
  };

  const create = async () => {
    if (!form.title.trim()) return setError("Title is required");
    setError("");
    const res = await api.createDocument({
      ...form,
      workspaceId: workspace._id,
    });
    if (res.document) {
      setDocs([res.document, ...docs]);
      setForm({ title: "", content: "" });
    } else {
      setError(res.error);
    }
  };

  const openDoc = async (doc) => {
    await api.viewDocument(doc._id);
    setSelected(doc);
  };

  if (selected) {
    return (
      <div className="space-y-6">
        <button
          className="inline-flex items-center gap-2 text-sky-600 hover:text-sky-700 font-semibold transition"
          onClick={() => setSelected(null)}
        >
          <IconArrowLeft />
          Back to Documents
        </button>
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">
              {selected.title}
            </h2>
            <p className="text-sm text-slate-500 font-medium">
              {new Date(selected.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="prose prose-sm max-w-none">
            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
              {selected.content}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div>
          <h1 className="text-4xl font-black text-slate-900\">Documents</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            Manage and organize your documents in{" "}
            <span className="font-semibold">{workspace.name}</span>
          </p>
        </div>
      </div>

      {/* Create Document Section */}
      <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-sky-200 rounded-md p-3 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-8 w-8 rounded-lg bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-700">
            <IconPlus />
          </div>
          <h3 className="text-xl font-bold text-slate-900">New Document</h3>
        </div>

        <div className="space-y-1">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-0.5">
              Title
            </label>
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition font-medium"
              placeholder="e.g. Project Requirements"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-0.5">
              Content
            </label>
            <textarea
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition resize-none h-26 font-medium"
              placeholder="Write your document content here..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          {error && (
            <div className="text-sm text-rose-700 bg-rose-50 border border-rose-300 rounded-lg px-4 py-3 flex items-start gap-3">
              <span className="text-lg mt-0.5">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <button
            className="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-sky-600 to-sky-700 px-4 py-2 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-sky-700 hover:to-sky-800 transition-all"
            onClick={create}
          >
            <IconPlus />
            Create Document
          </button>
        </div>
      </div>

      {/* Documents List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <span className="h-6 w-6 border-3 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
              <p className="text-slate-600 font-medium">Loading documents...</p>
            </div>
          </div>
        ) : docs.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white p-12 text-center shadow-md">
            <div className="text-4xl mb-3">📄</div>
            <p className="text-slate-600 font-semibold">No documents yet</p>
            <p className="text-slate-500 text-sm mt-1">
              Create your first document above to get started
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {docs.map((doc) => (
              <div
                key={doc._id}
                className="bg-white border cursor-pointer border-slate-200 rounded-lg p-4 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex items-start justify-between"
                onClick={() => openDoc(doc)}
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="h-12 w-12 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700 flex-shrink-0">
                    <IconDocument />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 text-lg truncate">
                      {doc.title}
                    </p>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {doc.content || "No description"}
                    </p>
                    <p className="text-xs text-slate-400 mt-2 font-medium">
                      {new Date(doc.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  className="flex-shrink-0 ml-4 px-4 py-2 bg-sky-50 text-sky-600 font-bold rounded-lg hover:bg-sky-100 transition text-sm border border-sky-200"
                  onClick={() => openDoc(doc)}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
