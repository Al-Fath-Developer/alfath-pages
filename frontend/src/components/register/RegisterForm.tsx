'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';

import PasswordInput from '@/components/login/PasswordInput';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreement?: string;
  general?: string;
}

type SubmitState = 'idle' | 'loading' | 'success';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreement, setAgreement] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const isFormValid = useMemo(() => {
    return (
      name.trim().length >= 2 &&
      EMAIL_REGEX.test(email) &&
      PASSWORD_REGEX.test(password) &&
      password === confirmPassword &&
      agreement
    );
  }, [name, email, password, confirmPassword, agreement]);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Nama wajib diisi.';
    else if (name.trim().length < 2) next.name = 'Nama minimal 2 karakter.';
    else if (name.length > 100) next.name = 'Nama maksimal 100 karakter.';

    if (!email) next.email = 'Email wajib diisi.';
    else if (!EMAIL_REGEX.test(email)) next.email = 'Format email tidak valid.';

    if (!password) next.password = 'Password wajib diisi.';
    else if (password.length < 8) next.password = 'Password minimal 8 karakter.';
    else if (!PASSWORD_REGEX.test(password))
      next.password = 'Password harus mengandung huruf dan angka.';

    if (!confirmPassword) next.confirmPassword = 'Konfirmasi password wajib diisi.';
    else if (password !== confirmPassword)
      next.confirmPassword = 'Konfirmasi password tidak sama.';

    if (!agreement) next.agreement = 'Centang persetujuan dulu, ya.';

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitState !== 'idle') return;

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitState('loading');

    try {
      const res = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const body = await res.json();

      if (!res.ok) {
        setErrors({ general: body.message || 'Gagal mendaftar' });
        setSubmitState('idle');
        return;
      }

      setSubmitState('success');
      setTimeout(() => router.push('/login'), 3000);
    } catch {
      setErrors({ general: 'Gagal terhubung ke server' });
      setSubmitState('idle');
    }
  }

  const buttonText =
    submitState === 'loading'
      ? 'Membuat akun...'
      : submitState === 'success'
        ? 'Akun berhasil dibuat ✓'
        : 'Buat Akun →';

  return (
    <motion.form
      onSubmit={handleSubmit}
      noValidate
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full max-w-md"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
          Selamat datang.
        </h1>
        <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
        <p className="text-neutral-500 mb-8">
          Buat akun untuk mulai menjelajah.
        </p>
      </motion.div>

      {submitState === 'success' && (
        <motion.div variants={itemVariants}>
          <p
            role="status"
            className="bg-primary-soft border border-primary/30 text-primary text-sm rounded-lg px-4 py-3 mb-6"
          >
            Akun berhasil dibuat. Mengarahkan kamu ke halaman masuk...
          </p>
        </motion.div>
      )}

      {errors.general && (
        <motion.div variants={itemVariants}>
          <p
            role="alert"
            className="bg-primary-soft border border-primary/30 text-primary text-sm rounded-lg px-4 py-3 mb-6"
          >
            {errors.general}
          </p>
        </motion.div>
      )}

      <div className="space-y-5">
        {/* Name */}
        <motion.div variants={itemVariants}>
          <label htmlFor="name" className="block text-sm font-bold text-ink mb-2">
            Nama Lengkap
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Nama lengkap kamu"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitState !== 'idle'}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={`w-full bg-white border-2 rounded-lg px-4 py-3 text-sm text-ink placeholder:text-neutral-400 transition-colors focus:outline-none ${
              errors.name
                ? 'border-primary focus:border-primary'
                : 'border-cream-200 focus:border-primary'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          />
          {errors.name && (
            <p id="name-error" className="text-xs text-primary mt-1.5" role="alert">
              {errors.name}
            </p>
          )}
        </motion.div>

        {/* Email */}
        <motion.div variants={itemVariants}>
          <label htmlFor="email" className="block text-sm font-bold text-ink mb-2">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitState !== 'idle'}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={`w-full bg-white border-2 rounded-lg px-4 py-3 text-sm text-ink placeholder:text-neutral-400 transition-colors focus:outline-none ${
              errors.email
                ? 'border-primary focus:border-primary'
                : 'border-cream-200 focus:border-primary'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          />
          {errors.email && (
            <p id="email-error" className="text-xs text-primary mt-1.5" role="alert">
              {errors.email}
            </p>
          )}
        </motion.div>

        {/* Password */}
        <motion.div variants={itemVariants}>
          <PasswordInput
            id="password"
            name="password"
            placeholder="Password baru"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitState !== 'idle'}
            error={errors.password}
            autoComplete="new-password"
          />
          {!errors.password && (
            <p className="text-xs text-neutral-500 mt-1.5">
              Min. 8 karakter, kombinasi huruf dan angka.
            </p>
          )}
        </motion.div>

        {/* Confirm Password */}
        <motion.div variants={itemVariants}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Konfirmasi Password"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={submitState !== 'idle'}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </motion.div>

        {/* Agreement */}
        <motion.div variants={itemVariants}>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreement}
              onChange={(e) => {
                setAgreement(e.target.checked);
                if (errors.agreement) setErrors((er) => ({ ...er, agreement: undefined }));
              }}
              disabled={submitState !== 'idle'}
              className="mt-0.5 h-4 w-4 rounded border-cream-300 text-primary focus:ring-primary cursor-pointer disabled:cursor-not-allowed"
            />
            <span className="text-sm text-neutral-600 leading-relaxed">
              Saya setuju dengan{' '}
              <span className="text-primary font-semibold cursor-not-allowed">
                Ketentuan Layanan
              </span>{' '}
              dan{' '}
              <span className="text-primary font-semibold cursor-not-allowed">
                Kebijakan Privasi
              </span>
              .
            </span>
          </label>
          {errors.agreement && (
            <p className="text-xs text-primary mt-1.5" role="alert">
              {errors.agreement}
            </p>
          )}
        </motion.div>
      </div>

      {/* Submit */}
      <motion.div variants={itemVariants} className="mt-8">
        <button
          type="submit"
          disabled={submitState !== 'idle' || !isFormValid}
          aria-label="Buat akun baru"
          className={`w-full bg-primary text-white font-bold text-sm rounded-lg py-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            submitState !== 'idle' || !isFormValid
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {buttonText}
        </button>
      </motion.div>

      {/* Footer */}
      <motion.div variants={itemVariants} className="mt-8 space-y-3 text-sm">
        <p className="text-neutral-500">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-primary font-semibold hover:text-primary-dark transition-colors">
            Masuk.
          </Link>
        </p>
        <div className="pt-4 border-t border-cream-200">
          <Link
            href="/"
            className="text-sm text-primary hover:text-primary-dark transition-colors"
          >
            ← Kembali ke beranda
          </Link>
        </div>
      </motion.div>
    </motion.form>
  );
}
