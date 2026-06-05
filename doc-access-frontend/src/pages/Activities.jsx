import { useEffect, useState } from "react";
import { api } from "../api";

const ActivityIcon = ({ action }) => {
  const colors = {
    viewed: "bg-blue-100 text-blue-700",
    created: "bg-green-100 text-green-700",
  };
  const bgColor = colors[action] || "bg-slate-100 text-slate-700";
  return (
    <span
      className={`h-10 w-10 rounded-full ${bgColor} flex items-center justify-center font-bold text-sm flex-shrink-0`}
    >
      {action === "viewed" ? "👁️" : action === "created" ? "✨" : "📝"}
    </span>
  );
};

export default function Activities({ workspace }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [workspace._id]);

  const load = async () => {
    setLoading(true);
    const res = await api.getActivities(workspace._id);
    setActivities(res.activities || []);
    setLoading(false);
  };

  const badge = (action) => {
    const colors = {
      viewed: "bg-blue-50 text-blue-700 border border-blue-200",
      created: "bg-green-50 text-green-700 border border-green-200",
    };
    return (
      colors[action] || "bg-slate-50 text-slate-600 border border-slate-200"
    );
  };

  return (
    <div className="space-y-8 ">
      <div className="space-y-1">
        <div>
          <h1 className="text-3xl font-black text-slate-900\">Activity</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            {workspace.name}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <span className="h-6 w-6 border-3 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
            <p className="text-slate-600 font-medium">Loading activities...</p>
          </div>
        </div>
      ) : activities.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-600 font-semibold">No activity yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Actions in this workspace will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((a) => (
            <div
              key={a._id}
              className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-4"
            >
              <ActivityIcon action={a.action} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800 font-medium leading-relaxed">
                  <span className="font-bold text-slate-900">
                    {a.userId?.name || "Unknown User"}
                  </span>{" "}
                  {a.action === "viewed"
                    ? "viewed"
                    : a.action === "created"
                      ? "created"
                      : "updated"}{" "}
                  <span className="font-bold text-slate-900">
                    {a.documentId?.title || "a document"}
                  </span>
                </p>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  {new Date(a.createdAt).toLocaleString()}
                </p>
              </div>
              <span
                className={`text-xs px-3 py-1 rounded-full font-bold whitespace-nowrap ${badge(a.action)}`}
              >
                {a.action === "viewed"
                  ? "👁️ Viewed"
                  : a.action === "created"
                    ? "✨ Created"
                    : "📝 Updated"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
