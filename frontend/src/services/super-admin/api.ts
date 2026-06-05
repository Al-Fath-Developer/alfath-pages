import { apiClient } from '@/lib/api-client';

const BASE = '/api/super-admin';

// Users
export async function getUsers() {
  const res = await apiClient(`${BASE}/users`);
  if (!res.ok) throw new Error('Gagal memuat pengguna');
  return res.json();
}

export async function getUser(id: string) {
  const res = await apiClient(`${BASE}/users/${id}`);
  if (!res.ok) throw new Error('Gagal memuat pengguna');
  return res.json();
}

export async function createUser(data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal membuat pengguna');
  return res.json();
}

export async function updateUser(id: string, data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal mengupdate pengguna');
  return res.json();
}

export async function deleteUser(id: string) {
  const res = await apiClient(`${BASE}/users/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus pengguna');
}

// Faculties
export async function getFaculties() {
  const res = await apiClient(`${BASE}/faculties`);
  if (!res.ok) throw new Error('Gagal memuat fakultas');
  return res.json();
}

export async function getFaculty(id: string) {
  const res = await apiClient(`${BASE}/faculties/${id}`);
  if (!res.ok) throw new Error('Gagal memuat fakultas');
  return res.json();
}

export async function createFaculty(data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/faculties`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal membuat fakultas');
  return res.json();
}

export async function updateFaculty(id: string, data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/faculties/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal mengupdate fakultas');
  return res.json();
}

export async function deleteFaculty(id: string) {
  const res = await apiClient(`${BASE}/faculties/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus fakultas');
}

// Bidangs
export async function getBidangs() {
  const res = await apiClient(`${BASE}/bidangs`);
  if (!res.ok) throw new Error('Gagal memuat bidang');
  return res.json();
}

export async function createBidang(data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/bidangs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal membuat bidang');
  return res.json();
}

export async function updateBidang(id: string, data: Record<string, unknown>) {
  const res = await apiClient(`${BASE}/bidangs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Gagal mengupdate bidang');
  return res.json();
}

export async function deleteBidang(id: string) {
  const res = await apiClient(`${BASE}/bidangs/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus bidang');
}

// Stats
export async function getStats() {
  const res = await apiClient(`${BASE}/stats`);
  if (!res.ok) throw new Error('Gagal memuat statistik');
  return res.json();
}
