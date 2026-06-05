'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Mail } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

interface FormErrors {
  email?: string;
  general?: string;
}

type ViewState = 'form' | 'success';
type SubmitState = 'idle' | 'loading';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_COOLDOWN_SECONDS = 60;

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

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [view, setView] = useState<ViewState>('form');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resendStatus, setResendStatus] = useState<'idle' | 'sent'>('idle');

  // Countdown effect
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function validate(emailValue: string): FormErrors {
    const next: FormErrors = {};
    if (!emailValue) next.email = 'Email wajib diisi.';
    else if (!EMAIL_REGEX.test(emailValue)) next.email = 'Format email tidak valid.';
    return next;
  }

  async function sendResetLink(emailValue: string) {
    setSubmitState('loading');

    try {
      const res = await fetch('http://localhost:3001/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue }),
      });

      const body = await res.json();
      if (!res.ok) {
        setErrors({ general: body.message || 'Gagal mengirim link reset' });
      }
    } catch {
      setErrors({ general: 'Gagal terhubung ke server' });
    }

    setSubmitState('idle');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitState !== 'idle') return;

    const validation = validate(email);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    await sendResetLink(email);

    setSubmittedEmail(email);
    setView('success');
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  async function handleResend() {
    if (cooldown > 0 || submitState !== 'idle') return;
    setResendStatus('idle');
    await sendResetLink(submittedEmail);
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setResendStatus('sent');
    setTimeout(() => setResendStatus('idle'), 4000);
  }

  return (
    <AnimatePresence mode="wait">
      {view === 'form' ? (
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
              Lupa password?
            </h1>
            <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
            <p className="text-neutral-500 mb-8 leading-relaxed">
              Tidak apa-apa. Masukkan email yang terdaftar, kami akan kirimkan
              link reset password.
            </p>
          </motion.div>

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

          <motion.div variants={itemVariants} className="mt-8">
            <button
              type="submit"
              disabled={submitState === 'loading'}
              className={`w-full bg-primary text-white font-bold text-sm rounded-lg py-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                submitState === 'loading'
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {submitState === 'loading' ? 'Mengirim...' : 'Kirim Link Reset →'}
            </button>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8 space-y-3 text-sm">
            <p className="text-neutral-500">
              Ingat password?{' '}
              <Link
                href="/login"
                className="text-primary font-semibold hover:text-primary-dark transition-colors"
              >
                Masuk.
              </Link>
            </p>
            <div className="pt-4 border-t border-cream-200">
              <Link
                href="/login"
                className="text-sm text-primary hover:text-primary-dark transition-colors"
              >
                ← Kembali ke login
              </Link>
            </div>
          </motion.div>
        </motion.form>
      ) : (
        <motion.div
          key="success"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div variants={itemVariants}>
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-soft text-primary mb-6">
              <Mail size={26} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
              Email terkirim.
            </h1>
            <div aria-hidden="true" className="w-12 h-px bg-primary/60 my-4" />
            <p className="text-neutral-500 mb-2 leading-relaxed">
              Kami sudah kirim link reset password ke{' '}
              <span className="font-bold text-ink">{submittedEmail}</span>.
            </p>
            <p className="text-neutral-500 leading-relaxed">
              Cek inbox kamu — termasuk folder spam.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8">
            <p className="text-sm text-neutral-500">
              Tidak menerima email?{' '}
              {cooldown > 0 ? (
                <span className="text-neutral-400">
                  Kirim ulang dalam <strong>{cooldown}</strong> detik.
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={submitState === 'loading'}
                  className="text-primary font-semibold hover:text-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitState === 'loading' ? 'Mengirim...' : 'Kirim ulang'}
                </button>
              )}
            </p>
            {resendStatus === 'sent' && (
              <p className="text-xs text-primary mt-2" role="status">
                Email dikirim ulang.
              </p>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="mt-10 pt-6 border-t border-cream-200">
            <Link
              href="/login"
              className="text-sm text-primary hover:text-primary-dark transition-colors"
            >
              ← Kembali ke login
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
