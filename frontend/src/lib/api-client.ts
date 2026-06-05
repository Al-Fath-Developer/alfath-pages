// Kelas ini adalah klien API yang digunakan untuk melakukan permintaan HTTP ke backend.
// Tujuannya adalah untuk menyederhanakan proses pengiriman permintaan dengan menambahkan token otentikasi secara otomatis dan menangani pembaruan token jika diperlukan.
// Fungsi setTokenGetter digunakan untuk mengatur fungsi yang akan mengembalikan token otentikasi saat diperlukan.
// Fungsi apiClient digunakan untuk melakukan permintaan HTTP, dan jika menerima respons dengan status 401 (Unauthorized), ia akan mencoba untuk menyegarkan token dan mengulangi permintaan dengan token yang baru.
// Dengan menggunakan apiClient, komponen-komponen dalam aplikasi dapat dengan mudah melakukan permintaan ke backend tanpa harus khawatir tentang manajemen token otentikasi secara langsung.
// Kelas ini juga memastikan bahwa cookie disertakan dalam setiap permintaan untuk mendukung autentikasi berbasis cookie yang digunakan di backend.

let tokenGetter: (() => string | null) | null = null;

export function setTokenGetter(getter: () => string | null) {
    tokenGetter = getter;
}

export async function apiClient(input: RequestInfo, init?: RequestInit): Promise<Response> {
    if (!tokenGetter) {
        throw new Error('Token getter is not set. Please call setTokenGetter before using apiClient.');
    }

    const token = tokenGetter?.();
    const headers: Record<string, string> = {...(init?.headers as Record<string, string>)};
    if (token) headers['Authorization'] = `Bearer ${token}`; // Tambahkan header Authorization jika token tersedia

    let res = await fetch(`http://localhost:3001${input}`,{
        ...init,
        headers,
        credentials: 'include' // Pastikan cookie disertakan untuk setiap permintaan
    });

    if (res.status === 401) {
        // Jika status 401, coba refresh token
        const refreshRes = await fetch('http://localhost:3001/api/auth/refresh', {
            method: 'POST',
            credentials: 'include'
        });
        if (!refreshRes.ok) {
            throw new Error('Failed to refresh token');
        }

        const data = await refreshRes.json();
        const event = new CustomEvent('tokenRefreshed', {detail: data.accessToken});
        window.dispatchEvent(event); // Beri tahu aplikasi bahwa token telah diperbarui

        headers['Authorization'] = `Bearer ${data.accessToken}`; // Perbarui header Authorization

        // Coba kembali mengirim permintaan asli
        res = await fetch(`http://localhost:3001${input}`,{
            ...init,
            headers,
            credentials: 'include'
        });
    }

    return res;
}