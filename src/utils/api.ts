import type { ContactInquiry, PortfolioData } from '../types/portfolio.ts';

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchPublicPortfolio(): Promise<PortfolioData> {
  const res = await fetch('/api/portfolio');
  return parseJson<PortfolioData>(res);
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; id: string; message: string }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchAdminStatus(token?: string): Promise<{
  configured: boolean;
  needsBootstrap: boolean;
  source: 'env' | 'claimed' | 'none';
  authenticated: boolean;
}> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('/api/admin/status', { headers });
  return parseJson(res);
}

export async function bootstrapAdmin(passcode: string): Promise<{ ok: boolean; token: string }> {
  const res = await fetch('/api/admin/bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  return parseJson(res);
}

export async function loginAdmin(passcode: string): Promise<{ ok: boolean; token: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  return parseJson(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminPortfolio(token: string): Promise<PortfolioData> {
  const res = await fetch('/api/admin/portfolio', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson(res);
}

export async function saveAdminPortfolio(
  token: string,
  portfolio: PortfolioData,
): Promise<{ ok: boolean; portfolio: PortfolioData }> {
  const res = await fetch('/api/admin/portfolio', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(portfolio),
  });
  return parseJson(res);
}

export async function uploadMediaFile(
  token: string,
  dataBase64: string,
  filename: string,
): Promise<{ ok: boolean; url: string; filename: string; mimeType: string; sizeBytes: number }> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataBase64, filename }),
  });
  return parseJson(res);
}

export async function deleteMediaFile(token: string, url: string): Promise<void> {
  if (!url.startsWith('/api/media/')) return;
  const filename = url.replace('/api/media/', '');
  await fetch(`/api/admin/media/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminInquiries(token: string): Promise<{ inquiries: ContactInquiry[] }> {
  const res = await fetch('/api/admin/inquiries', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson(res);
}

export async function updateInquiryStatus(
  token: string,
  id: string,
  status: ContactInquiry['status'],
): Promise<void> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  await parseJson(res);
}

export async function deleteInquiry(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson(res);
}
