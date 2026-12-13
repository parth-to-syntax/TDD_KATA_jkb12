import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import Galaxy from '../components/Galaxy';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/discover';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!authLoading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      showToast({
        title: `Welcome back, ${data.user?.name || 'Guest'}`,
        description: 'You are now signed in to KATA.',
        variant: 'success',
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#080808] text-[#F5F5F5] px-4 py-12 overflow-hidden">
      {/* Full-bleed Galaxy Background */}
      <div className="absolute inset-0 z-0 opacity-85">
        <Galaxy
          density={1}
          glowIntensity={0.3}
          flareIntensity={1}
          starSpeed={0.5}
          saturation={0}
          mouseRepulsion
          clickWarp
        />
      </div>

      {/* Foreground Content */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-6 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <p className="mt-3 text-sm text-[#929292] leading-relaxed">
            Discover &amp; book live concerts, stadium sports, theatre, and
            conferences across India with interactive seat maps.
          </p>
        </div>

        <Card className="p-6 sm:p-8 bg-[#111111]/90 backdrop-blur-md border-white/10">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#F5F5F5]">Sign in</h1>
            <p className="mt-1 text-sm text-[#929292]">
              Enter your credentials to access your KATA account.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#F5F5F5]/40 bg-[#F5F5F5]/10 px-3.5 py-3 text-sm text-[#F5F5F5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5F5F5]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  placeholder="Enter your password"
                  className="pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#929292] hover:bg-[#292929] hover:text-[#F5F5F5] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#929292]">
            New to KATA?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#F5F5F5] hover:text-[#E5E5E5] transition-colors"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-6 border-t border-[#292929] pt-5">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-wider text-[#929292]">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={submitting}
                onClick={async () => {
                  setError('');
                  setSubmitting(true);
                  try {
                    await login({ email: 'user@kata.in', password: 'DemoUser123!' });
                    navigate(from, { replace: true });
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                Login as User
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={submitting}
                onClick={async () => {
                  setError('');
                  setSubmitting(true);
                  try {
                    await login({ email: 'admin@kata.in', password: 'DemoAdmin123!' });
                    navigate('/admin', { replace: true });
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                Login as Admin
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
