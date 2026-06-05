import { useState } from "react";
import { api } from "../api";

const IconLogo = () => (
  <svg
    width="32"
    height="32"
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

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      const res = isLogin ? await api.login(form) : await api.register(form);
      if (res.token) {
        localStorage.setItem("token", res.token);
        onLogin(res.user);
      } else {
        setError(res.error || "Something went wrong");
      }
    } catch {
      setError("Server unreachable");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-blue-50 text-slate-900 relative overflow-hidden flex items-center justify-center px-4">
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute -left-40 -top-40 h-80 w-80 bg-gradient-to-br from-sky-200 via-blue-200 to-cyan-200 rounded-full blur-3xl" />
        <div className="absolute -right-32 -bottom-32 h-72 w-72 bg-gradient-to-tr from-blue-200 via-purple-200 to-pink-200 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-600 to-sky-700 text-white shadow-lg mb-4 mx-auto">
            <IconLogo />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Doc Access
          </h1>
          <p className="text-slate-600 mt-3 text-base">
            {isLogin ? "Sign in to your account" : "Create a new account"} to
            access your secure documents.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl relative">
          <div className="space-y-6">
            <div className="flex items-center bg-slate-100 p-1 rounded-full border border-slate-200">
              <button
                className={`flex-1 px-4 py-2 text-sm font-bold rounded-full transition-all ${
                  isLogin
                    ? "bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-md"
                    : "text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => {
                  setIsLogin(true);
                  setError("");
                }}
              >
                Login
              </button>
              <button
                className={`flex-1 px-4 py-2 text-sm font-bold rounded-full transition-all ${
                  !isLogin
                    ? "bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-md"
                    : "text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => {
                  setIsLogin(false);
                  setError("");
                }}
              >
                Register
              </button>
            </div>

            <div className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">
                    Full Name
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition font-medium"
                    name="name"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={handle}
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Email Address
                </label>
                <input
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition font-medium"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handle}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Password
                </label>
                <input
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition font-medium"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handle}
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-rose-700 bg-rose-50 border border-rose-300 rounded-xl px-4 py-3 flex items-start gap-3">
                <span className="text-lg mt-0.5">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-sky-700 px-4 py-4 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-sky-700 hover:to-sky-800 transition-all duration-300 disabled:opacity-60"
              onClick={submit}
              disabled={loading}
            >
              {loading && (
                <span className="h-4 w-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
              )}
              <span>
                {loading
                  ? "Processing..."
                  : isLogin
                    ? "Login to Account"
                    : "Create Account"}
              </span>
            </button>

            <p className="text-sm text-center text-slate-600 font-medium">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                className="text-sky-600 font-bold hover:text-sky-700 transition underline"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setForm({ name: "", email: "", password: "" });
                }}
              >
                {isLogin ? "Sign up" : "Login"}
              </button>
            </p>

            <p className="text-xs text-center text-slate-500">
              🔒 Your data is encrypted and secure. Powered by Doc Access API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
