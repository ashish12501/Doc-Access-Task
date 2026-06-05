const BASE = "https://doc-access-task.onrender.com";

const getToken = () => localStorage.getItem("token");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const api = {
  // Auth
  register: (data) =>
    fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  login: (data) =>
    fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  me: () =>
    fetch(`${BASE}/auth/me`, { headers: headers() }).then((r) => r.json()),
  logout: () =>
    fetch(`${BASE}/auth/logout`, { method: "POST", headers: headers() }).then(
      (r) => r.json(),
    ),

  // Workspaces
  getWorkspaces: () =>
    fetch(`${BASE}/workspaces`, { headers: headers() }).then((r) => r.json()),
  getWorkspace: (id) =>
    fetch(`${BASE}/workspaces/${id}`, { headers: headers() }).then((r) =>
      r.json(),
    ),
  createWorkspace: (data) =>
    fetch(`${BASE}/workspaces`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  addMember: (id, data) =>
    fetch(`${BASE}/workspaces/${id}/members`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  updateMemberRole: (wsId, userId, data) =>
    fetch(`${BASE}/workspaces/${wsId}/members/${userId}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  // Documents
  getDocuments: (workspaceId) =>
    fetch(`${BASE}/documents?workspaceId=${workspaceId}`, {
      headers: headers(),
    }).then((r) => r.json()),
  createDocument: (data) =>
    fetch(`${BASE}/documents`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  viewDocument: (id) =>
    fetch(`${BASE}/documents/${id}/view`, {
      method: "POST",
      headers: headers(),
    }).then((r) => r.json()),

  // Activities
  getActivities: (workspaceId) =>
    fetch(`${BASE}/activities?workspaceId=${workspaceId}`, {
      headers: headers(),
    }).then((r) => r.json()),
};
