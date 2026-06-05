'use client';

import { useState } from 'react';
import { User, Mail, Phone, School, Hash, Calendar, Shield } from 'lucide-react';

import { useAuth } from '@/lib/auth-context';
import { getMoodById } from '@/data/login-moods';

export default function ProfilPage() {
  const { user: authUser, accessToken } = useAuth();
  const mood = authUser ? getMoodById(authUser.currentMood) : undefined;

  const [name, setName] = useState(authUser?.name ?? '');
  const [email, setEmail] = useState(authUser?.email ?? '');
  const [phone, setPhone] = useState(authUser?.phone ?? '');
  const [jurusan, setJurusan] = useState(authUser?.jurusan ?? '');
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<'idle' | 'saved' | 'error'>('idle');

  async function handleSave() {
    setSaving(true);
    setSaveMsg('idle');
    try {
      const res = await fetch('http://localhost:3001/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken || ''}`,
        },
        body: JSON.stringify({ name, email, phone, jurusan }),
      });

      if (!res.ok) {
        setSaveMsg('error');
        setSaving(false);
        return;
      }

      setSaveMsg('saved');
      setSaving(false);
      setEditMode(false);
    } catch {
      setSaveMsg('error');
      setSaving(false);
    }
  }

  if (!authUser) {
    return (
      <div className="p-8 text-center text-neutral-500">
        Memuat...
      </div>
    );
  }

  function getJabatanLabel(): string {
    const j = authUser.jabatan;
    const b = authUser.bidang;
    switch (j) {
      case 'KETUA': return 'Ketua';
      case 'WAKIL_KETUA': return 'Wakil Ketua';
      case 'SEKBEND': return 'SekBend';
      case 'KEPALA_BIDANG': return `Kepala Bidang ${b}`;
      case 'WAKIL_KEPALA_BIDANG': return `Wakil Kepala Bidang ${b}`;
      case 'SEKBEND_BIDANG': return `SekBend Bidang ${b}`;
      default: return `Anggota Bidang ${b}`;
    }
  }

  const levelLabel: Record<string, string> = {
    MULA: 'Mula', MUDA: 'Muda', MADYA: 'Madya', PURNA: 'Purna',
  };

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2">
          <User className="text-primary" size={28} />
          Profil Saya
        </h1>

        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="px-6 py-6 flex items-center gap-4 border-b border-cream-100">
            <div className="w-16 h-16 rounded-full bg-cream-100 flex items-center justify-center text-xl font-bold text-neutral-600 flex-shrink-0">
              {authUser.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-ink">{authUser.name}</h2>
              <p className="text-sm text-neutral-500 mt-0.5">{getJabatanLabel()}</p>
              <p className="text-sm text-neutral-400 mt-0.5">
                {authUser.faculty?.name} · Angkatan {authUser.angkatan}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${
                editMode
                  ? 'bg-ink text-white'
                  : 'text-primary hover:text-primary-dark border border-cream-200 hover:border-primary'
              }`}
            >
              {editMode ? 'Batal' : 'Edit'}
            </button>
          </div>

          <div className="px-6 py-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <User size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Nama</p>
                  {editMode ? (
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      className="text-sm font-semibold text-ink bg-white border border-cream-200 rounded px-2 py-1 w-full focus:outline-none focus:border-primary" />
                  ) : (
                    <p className="text-sm font-semibold text-ink">{name}</p>
                  )}
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <Mail size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Email</p>
                  {editMode ? (
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      className="text-sm font-semibold text-ink bg-white border border-cream-200 rounded px-2 py-1 w-full focus:outline-none focus:border-primary" />
                  ) : (
                    <p className="text-sm font-semibold text-ink">{email}</p>
                  )}
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <Phone size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">No Kontak</p>
                  {editMode ? (
                    <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                      className="text-sm font-semibold text-ink bg-white border border-cream-200 rounded px-2 py-1 w-full focus:outline-none focus:border-primary" />
                  ) : (
                    <p className="text-sm font-semibold text-ink">{phone || '-'}</p>
                  )}
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <School size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Jurusan</p>
                  {editMode ? (
                    <input type="text" value={jurusan} onChange={(e) => setJurusan(e.target.value)}
                      className="text-sm font-semibold text-ink bg-white border border-cream-200 rounded px-2 py-1 w-full focus:outline-none focus:border-primary" />
                  ) : (
                    <p className="text-sm font-semibold text-ink">{jurusan || '-'}</p>
                  )}
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <Hash size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Bidang</p>
                  <p className="text-sm font-semibold text-ink">{authUser.bidang || '-'}</p>
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <Shield size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Level</p>
                  <p className="text-sm font-semibold text-ink">
                    {levelLabel[authUser.level] || authUser.level}
                  </p>
                </div>
              </div>

              <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                <Calendar size={16} className="text-neutral-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Angkatan</p>
                  <p className="text-sm font-semibold text-ink">{authUser.angkatan}</p>
                </div>
              </div>

              {mood && (
                <div className="bg-cream-50 rounded-lg p-4 flex items-center gap-3">
                  <span className="text-lg flex-shrink-0">{mood.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Mood Hari Ini</p>
                    <p className="text-sm font-semibold text-ink">{mood.label}</p>
                  </div>
                </div>
              )}
            </div>

            {saveMsg === 'error' && (
              <p className="text-sm text-primary" role="alert">
                Gagal menyimpan perubahan. Coba lagi.
              </p>
            )}
            {saveMsg === 'saved' && (
              <p className="text-sm text-leaf-soft" role="status">
                Profil berhasil disimpan.
              </p>
            )}

            {editMode && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-primary text-white font-bold text-sm px-6 py-2.5 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
