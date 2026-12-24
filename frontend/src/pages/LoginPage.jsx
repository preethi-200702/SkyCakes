import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/shop';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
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
              Welcome Back
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium text-sky-900">
              Sign in to SkyCakes
            </h1>
            <p className="mt-2 text-sm text-sky-900/65">
              Access your saved cart and bakery account.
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
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Email
                </label>
                <input
                  id="login-email"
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
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-sky-900/70">
              New to SkyCakes?{' '}
              <Link to="/register" className="font-semibold text-sky-700 hover:text-sky-900">
                Create an account
              </Link>
            </p>
          </motion.div>
        </Container>
      </section>
    </Layout>
  );
}
