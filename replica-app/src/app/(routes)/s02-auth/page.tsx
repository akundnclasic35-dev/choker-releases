'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Checkbox } from '@/components/primitives/Toggle';
import { Mail, Lock, Chrome, Apple, Facebook } from 'lucide-react';

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Enter a valid email';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (isSignUp && password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (isSignUp && !termsAccepted) newErrors.terms = 'You must accept the terms';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isLoading) return;
    setIsLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    setIsLoading(false);
    // Navigate to next screen
  };

  const socialButtons = [
    { icon: Chrome, label: 'Continue with Google' },
    { icon: Apple, label: 'Continue with Apple' },
    { icon: Facebook, label: 'Continue with Facebook' },
  ];

  return (
    <AppLayout showTabBar={false} showHeader={false}>
      <div className="flex flex-col h-screen px-4 lg:px-8">
        <div className="flex-1 flex items-center justify-center py-12">
          <div className="w-full max-w-md space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-text">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </h1>
              <p className="text-text-muted">
                {isSignUp
                  ? 'Join voice parties and make new friends'
                  : 'Sign in to continue to VoiceChat'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                error={errors.email}
                placeholder="you@example.com"
                autoComplete="email"
                disabled={isLoading}
              />

              <Input
                label="Password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                error={errors.password}
                placeholder="••••••••"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                disabled={isLoading}
              />

              {isSignUp && (
                <Input
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  error={errors.confirmPassword}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  disabled={isLoading}
                />
              )}

              {isSignUp && (
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={termsAccepted}
                    onChange={setTermsAccepted}
                    id="terms"
                    disabled={isLoading}
                  />
                  <label htmlFor="terms" className="text-sm text-text-muted pt-1 leading-relaxed">
                    I agree to the{' '}
                    <a href="#" className="text-accent hover:underline">Terms of Service</a>{' '}
                    and{' '}
                    <a href="#" className="text-accent hover:underline">Privacy Policy</a>
                  </label>
                </div>
              )}

              {errors.terms && (
                <p className="text-sm text-danger" role="alert">{errors.terms}</p>
              )}

              <Button type="submit" size="lg" className="w-full" loading={isLoading}>
                {isSignUp ? 'Create Account' : 'Sign In'}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-bg text-text-muted">Or continue with</span>
              </div>
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-3 gap-3">
              {socialButtons.map((btn, i) => (
                <Button
                  key={i}
                  variant="secondary"
                  size="lg"
                  icon={<btn.icon className="h-5 w-5" />}
                  className="justify-center gap-2"
                  disabled={isLoading}
                >
                  {btn.label}
                </Button>
              ))}
            </div>

            {/* Switch mode */}
            <p className="text-center text-sm text-text-muted">
              {isSignUp ? 'Already have an account?' : 'Need an account?'}
              {' '}
              <button
                type="button"
                onClick={() => { setIsSignUp(!isSignUp); setErrors({}); }}
                className="text-accent hover:underline font-medium"
                disabled={isLoading}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}