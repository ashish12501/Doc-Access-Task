import React from "react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  if (parts.length === 0) return "DA";
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "DA";
}

const IconLogo = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export default function Navbar({ user, workspace, onBack, onLogout }) {
  const initials = getInitials(user?.name);

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-white via-sky-50/50 to-white/80 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-sky-600 to-sky-700 flex items-center justify-center text-white shadow-md">
                <IconLogo />
              </div>
              <div className="text-slate-900 font-black text-xl tracking-tight">
                Doc Access
              </div>
            </div>

            {workspace && (
              <>
                <div className="h-6 w-px bg-slate-300 mx-2" />
                <button
                  className=" text-sky-600 hover:text-sky-700 font-bold transition whitespace-nowrap hover:bg-sky-50 px-2 py-0.5 rounded-lg"
                  onClick={onBack}
                >
                  ← Back to Workspaces
                </button>
              </>
            )}

            {/* <span className="text-md text-slate-500 truncate font-semibold">
              {workspace ? workspace.name : "Dashboard"}
            </span> */}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm hover:shadow-md transition">
              <span className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-500 to-sky-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
                {initials}
              </span>
              <div className="leading-tight hidden sm:block">
                <div className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                  {user?.name}
                </div>
                <div className="text-xs text-slate-500 font-medium">Online</div>
              </div>
            </div>
            <button
              className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg transition border border-transparent hover:border-rose-200"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
