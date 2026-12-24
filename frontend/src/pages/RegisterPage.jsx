import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/shop', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="bg-sky-horizon py-20 sm:py-28">
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-md border border-sky-900/10 bg-white/85 p-8 shadow-cloud backdrop-blur-sm sm:p-10"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
              Join SkyCakes
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium text-sky-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-sky-900/65">
              Save your favourite confections and manage your shopping bag.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 border border-blush-400/40 bg-blush-100/80 px-4 py-3 text-sm text-sky-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                  placeholder="Clara Vance"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Email
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                  placeholder="At least 8 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="register-confirm"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Confirm Password
                </label>
                <input
                  id="register-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                  placeholder="Repeat password"
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-sky-900/70">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-900">
                Sign in
              </Link>
            </p>
          </motion.div>
        </Container>
      </section>
    </Layout>
  );
}
