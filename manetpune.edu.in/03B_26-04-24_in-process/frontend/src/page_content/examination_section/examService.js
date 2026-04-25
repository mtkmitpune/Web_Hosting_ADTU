const API_BASE = process.env.REACT_APP_API_BASE_URL || 'https://api.mitadtu.in';

export const fetchNotices = async () => {
  const res = await fetch(`${API_BASE}/api/admin/exam-notices/public`);
  if (!res.ok) throw new Error("Failed to fetch examination updates");
  const json = await res.json();
  return json.notices?.notice || [];
};
