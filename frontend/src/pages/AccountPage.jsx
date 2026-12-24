import { Link } from 'react-router-dom';
import { LogOut, ShoppingBag, User as UserIcon } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function AccountPage() {
  const { user, logout } = useAuth();

  return (
    <Layout>
      <section className="bg-sky-horizon py-20 sm:py-24">
        <Container>
          <div className="mx-auto max-w-xl border border-sky-900/10 bg-white/85 p-8 shadow-cloud sm:p-10">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center border border-sky-900/10 bg-sky-50 text-sky-700">
                <UserIcon className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                  Customer Profile
                </p>
                <h1 className="font-display text-3xl font-medium text-sky-900">
                  {user?.name}
                </h1>
              </div>
            </div>

            <dl className="mt-8 divide-y divide-sky-900/10 border-y border-sky-900/10 text-sm">
              <div className="flex justify-between py-3.5">
                <dt className="text-sky-900/60">Email</dt>
                <dd className="font-medium text-sky-900">{user?.email}</dd>
              </div>
              <div className="flex justify-between py-3.5">
                <dt className="text-sky-900/60">Account Role</dt>
                <dd className="capitalize font-medium text-sky-900">{user?.role}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/orders">
                <Button variant="primary">
                  <span>My Orders</span>
                </Button>
              </Link>
              <Link to="/cart">
                <Button variant="secondary">
                  <ShoppingBag className="h-4 w-4" />
                  <span>View Cart</span>
                </Button>
              </Link>
              <Button variant="ghost" onClick={logout}>
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </Layout>
  );
}
