import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { isValidEmail } from '../../../utils/validators.js';
import { BRAND_ASSETS } from '../../../config/assets.js';
import Button from '../../../components/common/Button.jsx';

/**
 * Restricted admin account setup page (POST /api/admin/register).
 * Intentionally NOT linked from the public customer website.
 */
export default function AdminRegisterPage() {
  useDocumentTitle('Admin Setup');
  const { registerAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Admin name is required.');
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await registerAdmin({ name, email, password });
      if (res?.success === false) {
        setError(res.message || 'Unable to register admin account.');
        return;
      }
      toast.success(res?.message || 'Admin registered successfully. Please sign in.');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please verify backend registration settings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-2 text-sm text-[#5F4B51] hover:text-[#5A1221] mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Admin Login
        </Link>

        <div className="bg-white border border-[#E4D8CA] rounded-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <img
              src={BRAND_ASSETS.logo}
              alt="Paaru's logo"
              className="h-11 w-11 rounded-full object-cover border border-[#C8A45D]/50 bg-white"
            />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#3F0A15] leading-tight">
                Admin Account Setup
              </h1>
              <p className="text-xs text-[#826D73] mt-0.5">Restricted setup route</p>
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
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Admin Name"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-[#24161A] mb-1.5">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCF9F5] border border-[#D8C8B6] rounded-sm focus:bg-white focus:border-[#5A1221] focus:outline-none"
              />
            </div>

            <Button type="submit" loading={submitting} className="w-full py-3 mt-2">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Create Admin Account
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
