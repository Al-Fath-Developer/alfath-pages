'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

import PasswordInput from '@/components/login/PasswordInput';

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

type ViewState = 'form' | 'success' | 'invalid';
type SubmitState = 'idle' | 'loading';

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
// Token sederhana validation: minimal 16 char alphanumeric
const TOKEN_REGEX = /^[A-Za-z0-9_-]{16,}$/;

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

interface ResetPasswordFormProps {
  token: string | undefined;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [view, setView] = useState<ViewState>('form');

  // Validate token on mount
  useEffect(() => {
    if (!token || !TOKEN_REGEX.test(token)) {
      setView('invalid');
    }
  }, [token]);

  const isFormValid = useMemo(() => {
    return PASSWORD_REGEX.test(password) && password === confirmPassword;
  }, [password, confirmPassword]);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!password) next.password = 'Password wajib diisi.';
    else if (password.length < 8) next.password = 'Password minimal 8 karakter.';
    else if (!PASSWORD_REGEX.test(password))
      next.password = 'Password harus mengandung huruf dan angka.';

    if (!confirmPassword) next.confirmPassword = 'Konfirmasi password wajib diisi.';
    else if (password !== confirmPassword)
      next.confirmPassword = 'Konfirmasi password tidak sama.';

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
      const res = await fetch('http://localhost:3001/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const body = await res.json();

      if (!res.ok) {
        setErrors({ password: body.message || 'Gagal mereset password' });
        setSubmitState('idle');
        return;
      }

      setSubmitState('idle');
      setView('success');
    } catch {
      setErrors({ password: 'Gagal terhubung ke server' });
      setSubmitState('idle');
    }
  }

  return (
    <AnimatePresence mode="wait">
      {view === 'invalid' && (
        <motion.div
          key="invalid"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div variants={itemVariants}>
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-soft text-primary mb-6">
              <AlertCircle size={26} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
              Link tidak valid.
            </h1>
            <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
            <p className="text-neutral-500 leading-relaxed">
              Link reset password sudah kadaluarsa atau tidak valid. Coba minta
              link baru.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8">
            <Link
              href="/lupa-password"
              className="inline-block w-full text-center bg-primary text-white font-bold text-sm rounded-lg py-4 hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              Minta Link Baru →
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-cream-200">
            <Link
              href="/login"
              className="text-sm text-primary hover:text-primary-dark transition-colors"
            >
              ← Kembali ke login
            </Link>
          </motion.div>
        </motion.div>
      )}

      {view === 'success' && (
        <motion.div
          key="success"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div variants={itemVariants}>
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-soft text-primary mb-6">
              <CheckCircle2 size={26} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
              Password berhasil diubah.
            </h1>
            <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
            <p className="text-neutral-500 leading-relaxed">
              Password kamu sudah diperbarui. Sekarang masuk dengan password baru.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8">
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="w-full bg-primary text-white font-bold text-sm rounded-lg py-4 hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Masuk Sekarang →
            </button>
          </motion.div>
        </motion.div>
      )}

      {view === 'form' && (
        <motion.form
          key="form"
          onSubmit={handleSubmit}
          noValidate
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
              Buat password baru.
            </h1>
            <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
            <p className="text-neutral-500 mb-8 leading-relaxed">
              Masukkan password baru untuk akun kamu.
            </p>
          </motion.div>

          <div className="space-y-5">
            <motion.div variants={itemVariants}>
              <PasswordInput
                id="password"
                name="password"
                label="Password Baru"
                placeholder="Password baru"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitState === 'loading'}
                error={errors.password}
                autoComplete="new-password"
              />
              {!errors.password && (
                <p className="text-xs text-neutral-500 mt-1.5">
                  Min. 8 karakter, kombinasi huruf dan angka.
                </p>
              )}
            </motion.div>

            <motion.div variants={itemVariants}>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                label="Konfirmasi Password"
                placeholder="Ulangi password baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitState === 'loading'}
                error={errors.confirmPassword}
                autoComplete="new-password"
              />
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="mt-8">
            <button
              type="submit"
              disabled={submitState === 'loading' || !isFormValid}
              className={`w-full bg-primary text-white font-bold text-sm rounded-lg py-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                submitState === 'loading' || !isFormValid
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {submitState === 'loading' ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-cream-200">
            <Link
              href="/login"
              className="text-sm text-primary hover:text-primary-dark transition-colors"
            >
              ← Kembali ke login
            </Link>
          </motion.div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
