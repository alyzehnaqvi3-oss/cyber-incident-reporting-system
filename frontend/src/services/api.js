import axios from "axios";

export const TOKEN_KEY = "cir_token";
export const USER_KEY = "cir_user";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });

api.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.startsWith("/auth/login") && !url.startsWith("/auth/register")) {
      window.dispatchEvent(new Event("cir:session-expired"));
    }
    return Promise.reject(err);
  }
);

// evidence files need the token, so we download them with axios and then open the blob
export async function openAttachment(reportId, attachment) {
  const res = await api.get(`/reports/${reportId}/attachments/${attachment._id}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  if (attachment.mimeType.startsWith("image/") || attachment.mimeType === "application/pdf") a.target = "_blank";
  else a.download = attachment.originalName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export default api;
