import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import LightRays from '../components/LightRays';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LOGIN_HERO_IMAGE =
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80';

export function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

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
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#080808] text-[#F5F5F5]">
      {/* Editorial LightRays Panel (Desktop) */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden border-r border-[#292929] bg-[#111315] p-12">
        <div className="absolute inset-0">
          <LightRays
            raysOrigin="top-center"
            raysColor="#ffffff"
            raysSpeed={1}
            lightSpread={0.55}
            rayLength={3}
            glow={0.6}
            haze={0.25}
            followMouse
            mouseInfluence={0.1}
            rayDensity={1}
            tilt={0}
            raySharpness={0.35}
            atmosphere={1}
            intensity={1}
            fadeDistance={1}
            saturation={1}
            noiseAmount={0}
            distortion={0}
            pulsating={false}
            cursorShadow
            clickPulse
            intro
            lightMode={false}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/50"
        />

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5E5E5]">
            Editorial Ticketing
          </p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-[#F5F5F5]">
            Front-row access to{' '}
            <span className="font-editorial italic font-normal text-[#F5F5F5]">
              unforgettable
            </span>{' '}
            nights.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#929292]">
            Concerts, intimate theatre, championship finals, and design summits—curated
            in one place.
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex lg:col-span-6 items-center justify-center px-4 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <BrandLogo />
          </div>

          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-[#F5F5F5]">Sign in</h1>
              <p className="mt-1.5 text-sm text-[#929292]">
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
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
