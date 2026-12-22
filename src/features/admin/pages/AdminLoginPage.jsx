import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useBusiness } from '../../../context/BusinessContext.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { BRAND_ASSETS } from '../../../config/assets.js';
import { BRAND_FALLBACK } from '../../../utils/constants.js';
import Button from '../../../components/common/Button.jsx';

export default function AdminLoginPage() {
  useDocumentTitle('Admin Login');
  const { isAuthenticated, loginAdmin } = useAuth();
  const { business } = useBusiness();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await loginAdmin({ email: email.trim(), password });
      toast.success('Signed in to admin dashboard.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#5F4B51] hover:text-[#5A1221] mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to website
        </Link>

        <div className="bg-white border border-[#E4D8CA] rounded-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <img
              src={BRAND_ASSETS.logo}
              alt={`${business?.businessName || BRAND_FALLBACK.name} logo`}
              className="h-12 w-12 rounded-full object-cover border border-[#C8A45D]/50 bg-white"
            />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#3F0A15] leading-tight">
                Admin Portal
              </h1>
              <p className="text-xs text-[#826D73] mt-0.5">
                {business?.businessName || BRAND_FALLBACK.name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error ? (
              <div
                className="px-3.5 py-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-sm"
                role="alert"
              >
                {error}
              </div>
            ) : null}

            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>

            <Button type="submit" loading={submitting} className="w-full py-3 mt-2">
              <Lock className="h-4 w-4" aria-hidden="true" />
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
