'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import {useAuth} from '@/lib/auth-context';
import {useRouter} from 'next/navigation';
import MoodSelector from './MoodSelector';
import PasswordInput from './PasswordInput';
import type { MoodId } from '@/data/login-moods';

interface FormErrors {
  email?: string;
  password?: string;
  mood?: string;
  general?: string;
}

type SubmitState = 'idle' | 'loading' | 'success';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function LoginForm() {
  const {login} = useAuth();
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mood, setMood] = useState<MoodId | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const isFormValid = useMemo(() => {
    return (
      EMAIL_REGEX.test(email) &&
      password.length >= 6 &&
      mood !== null
    );
  }, [email, password, mood]);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!email) next.email = 'Email wajib diisi.';
    else if (!EMAIL_REGEX.test(email)) next.email = 'Format email tidak valid.';

    if (!password) next.password = 'Password wajib diisi.';
    else if (password.length < 6) next.password = 'Password minimal 6 karakter.';

    if (!mood) next.mood = 'Jangan lupa pilih mood kamu hari ini.';

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitState !== 'idle') return;

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitState('loading');

    try{
      await login(email, password, mood!);
      router.push('/internal/dashboard'); // Redirect ke dashboard setelah login berhasil
    } catch (error: any) {
      setErrors({general: error.message || 'Login gagal. Silakan coba lagi.'});
      setSubmitState('idle');
    }
  }

  const buttonText = submitState === 'loading' ? 'Memproses...' : 'Masuk';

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
        <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary mb-3">
          Assalamualaikum.
        </span>
      </motion.div>

      <motion.div variants={itemVariants}>
        <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
          Masuk untuk melanjutkan.
        </h1>
        <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
      </motion.div>

      {errors.general && (
        <motion.div variants={itemVariants}>
          <p
            role="alert"
            className="bg-primary/5 border border-primary/30 text-primary text-sm rounded-lg px-4 py-3 mb-6"
          >
            {errors.general}
          </p>
        </motion.div>
      )}

      <div className="space-y-5 mt-6">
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
            disabled={submitState === 'loading'}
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
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitState === 'loading'}
            error={errors.password}
          />
          <div className="flex justify-end mt-1.5">
            <Link
              href="/lupa-password"
              className="text-xs text-primary hover:text-primary-dark transition-colors"
            >
              Lupa password?
            </Link>
          </div>
        </motion.div>

        {/* Mood */}
        <motion.div variants={itemVariants}>
          <MoodSelector
            value={mood}
            onChange={(moodId) => {
              setMood(moodId);
              if (errors.mood) setErrors((e) => ({ ...e, mood: undefined }));
            }}
            error={errors.mood}
          />
        </motion.div>
      </div>

      {/* Submit */}
      <motion.div variants={itemVariants} className="mt-8">
        <button
          type="submit"
          disabled={submitState !== 'idle' || !isFormValid}
          aria-label="Masuk ke akun"
          className={`w-full bg-primary text-white font-bold text-sm rounded-lg py-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            submitState !== 'idle' || !isFormValid
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {buttonText}
        </button>
      </motion.div>

      {/* Footer links */}
      <motion.div variants={itemVariants} className="mt-8 space-y-3 text-sm">
        <p className="text-neutral-500">
          Belum punya akun?{' '}
          <Link
            href="/daftar"
            className="text-primary font-semibold hover:text-primary-dark transition-colors"
          >
            Daftar di sini.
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
