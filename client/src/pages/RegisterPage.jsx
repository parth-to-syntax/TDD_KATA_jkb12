import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import LightRays from '../components/LightRays';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

const REGISTER_HERO_IMAGE =
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80';

export function RegisterPage() {
  const { register, isAuthenticated, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const passwordRules = useMemo(
    () => [
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
      { label: 'One lowercase letter', met: /[a-z]/.test(password) },
      { label: 'One number', met: /\d/.test(password) },
    ],
    [password]
  );

  const allRulesMet = passwordRules.every((rule) => rule.met);
  const passwordsMatch = password === confirmPassword;

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setTouched({ password: true, confirmPassword: true });

    if (!name.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }

    if (!allRulesMet) {
      setError('Please ensure your password meets all requirements below.');
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      showToast({
        title: 'Account created',
        description: `Welcome to KATA, ${data.user?.name || name.trim()}.`,
        variant: 'success',
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account.');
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
            Member Access
          </p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-[#F5F5F5]">
            Your seat is{' '}
            <span className="font-editorial italic font-normal text-[#F5F5F5]">
              waiting
            </span>
            .
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#929292]">
            Create a KATA account to discover curated live events and manage
            your upcoming reservations.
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
              <h1 className="text-2xl font-bold text-[#F5F5F5]">Create account</h1>
              <p className="mt-1.5 text-sm text-[#929292]">
                Join KATA to explore upcoming concerts, theatre, and sports.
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="register-name">Full name</Label>
                <Input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="register-email">Email address</Label>
                <Input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck="false"
                  enterKeyHint="next"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="next"
                    required
                    placeholder="Create a strong password"
                    className="pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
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

                {(touched.password || password.length > 0) && (
                  <ul className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs">
                    {passwordRules.map((rule) => (
                      <li
                        key={rule.label}
                        className={cn(
                          'flex items-center gap-1.5 transition-colors',
                          rule.met ? 'text-[#929292]' : 'text-[#737373]'
                        )}
                      >
                        <CheckCircle2
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            rule.met ? 'text-[#E5E5E5]' : 'text-[#4B5158]'
                          )}
                        />
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <Label htmlFor="register-confirm-password">Confirm password</Label>
                <div className="relative">
                  <Input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    required
                    placeholder="Re-enter your password"
                    className="pr-11"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, confirmPassword: true }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#929292] hover:bg-[#292929] hover:text-[#F5F5F5] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {touched.confirmPassword && confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="mt-1.5 text-xs text-[#F5F5F5]">Passwords do not match.</p>
                )}
              </div>

              <Button type="submit" disabled={submitting} className="w-full mt-2" size="lg">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#929292]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#F5F5F5] hover:text-[#E5E5E5] transition-colors"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
