'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Modal } from '@/components/primitives/Modal';
import { AlertTriangle, Trash2, Check, X, Shield, Clock, UserX, Database, MessageSquare, Gift, Users, Key } from 'lucide-react';

const deleteReasons = [
  { value: 'privacy', label: 'Privacy Concerns', description: 'I\'m concerned about my data privacy' },
  { value: 'break', label: 'Taking a Break', description: 'I need time away from the app' },
  { value: 'harassment', label: 'Harassment', description: 'I\'m experiencing harassment or abuse' },
  { value: 'found_better', label: 'Found Alternative', description: 'I found another app I prefer' },
  { value: 'other', label: 'Other', description: 'Another reason not listed here' },
];

export default function DeleteAccountFlowPage() {
  const [step, setStep] = useState<'warning' | 'reason' | 'confirm' | 'deleting' | 'done'>('warning');
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = () => {
    if (step === 'warning') {
      setStep('reason');
    } else if (step === 'reason') {
      if (!selectedReason && !customReason.trim()) {
        setErrors({ reason: 'Please select a reason or provide details' });
        return;
      }
      setErrors({});
      setStep('confirm');
    } else if (step === 'confirm') {
      if (password !== 'password123') {
        setErrors({ password: 'Incorrect password' });
        return;
      }
      if (confirmText !== 'DELETE') {
        setErrors({ confirm: 'Please type DELETE to confirm' });
        return;
      }
      setErrors({});
      setStep('deleting');
      handleDelete();
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 3000));
    setIsLoading(false);
    setStep('done');
  };

  const handleBack = () => {
    if (step === 'reason') setStep('warning');
    else if (step === 'confirm') setStep('reason');
    else if (step === 'deleting') setStep('confirm');
    setErrors({});
  };

  return (
    <AppLayout showTabBar={false} headerTitle="Delete Account" showBack={step !== 'warning'} onBack={handleBack}>
      <div className="flex-1 overflow-y-auto p-4 lg:p-8 max-w-xl mx-auto space-y-6">
        {step === 'warning' && (
          <div className="space-y-6 text-center">
            <div className="h-20 w-20 rounded-full bg-danger-soft flex items-center justify-center mx-auto">
              <Trash2 className="h-10 w-10 text-danger" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text mb-2">Delete Your Account?</h1>
              <p className="text-text-muted">This action is permanent and cannot be undone.</p>
            </div>

            <div className="p-4 bg-danger-soft rounded-lg border border-danger text-left">
              <h3 className="font-semibold text-danger mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                What will be permanently deleted:
              </h3>
              <ul className="space-y-2 text-sm text-text">
                <li className="flex items-center gap-2"><Database className="h-4 w-4 text-danger flex-shrink-0" /> Your profile (avatar, nickname, bio, settings)</li>
                <li className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-danger flex-shrink-0" /> All messages and chat history</li>
                <li className="flex items-center gap-2"><Gift className="h-4 w-4 text-danger flex-shrink-0" /> All sent and received gifts</li>
                <li className="flex items-center gap-2"><Users className="h-4 w-4 text-danger flex-shrink-0" /> Your followers and following lists</li>
                <li className="flex items-center gap-2"><Key className="h-4 w-4 text-danger flex-shrink-0" /> Your coin balance and purchase history</li>
                <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-danger flex-shrink-0" /> Room history and hosting stats</li>
              </ul>
            </div>

            <div className="p-4 bg-surface-elevated rounded-lg border border-border text-left">
              <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-accent" aria-hidden="true" />
                30-Day Grace Period
              </h3>
              <p className="text-sm text-text-muted">
                After confirmation, your account enters a 30-day grace period.
                You can cancel deletion by logging in during this time.
                After 30 days, all data is permanently erased and cannot be recovered.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" onClick={() => {}}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={handleNext}>Continue</Button>
            </div>
          </div>
        )}

        {step === 'reason' && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-text mb-2">Why are you leaving?</h1>
              <p className="text-text-muted">Your feedback helps us improve.</p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Reason for deletion">
              {deleteReasons.map(reason => (
                <label
                  key={reason.value}
                  className={`
                    flex items-start gap-3 p-4 rounded-lg border transition-colors cursor-pointer
                    ${selectedReason === reason.value
                      ? 'border-accent bg-accent-soft'
                      : 'border-border hover:border-border-input hover:bg-surface-elevated'}
                  `}
                >
                  <input
                    type="radio"
                    name="delete-reason"
                    value={reason.value}
                    checked={selectedReason === reason.value}
                    onChange={() => { setSelectedReason(reason.value); setErrors({}); }}
                    className="sr-only"
                    aria-describedby={`${reason.value}-desc`}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-text">{reason.label}</p>
                    <p id={`${reason.value}-desc`} className="text-sm text-text-muted mt-0.5">{reason.description}</p>
                  </div>
                  <div className={`
                    h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors
                    ${selectedReason === reason.value ? 'border-accent bg-accent' : 'border-border'}
                  `}>
                    {selectedReason === reason.value && <div className="h-2.5 w-2.5 rounded-full bg-on-accent" />}
                  </div>
                </label>
              ))}
            </div>

            {selectedReason === 'other' && (
              <Input
                label="Please tell us more"
                value={customReason}
                onChange={e => setCustomReason(e.target.value)}
                placeholder="Your feedback..."
                maxLength={500}
                helperText={`${customReason.length}/500`}
                error={errors.reason}
              />
            )}

            {errors.reason && <p className="text-sm text-danger" role="alert">{errors.reason}</p>}

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" onClick={handleBack}>Back</Button>
              <Button variant="primary" className="flex-1" onClick={handleNext}>Continue</Button>
            </div>
          </div>
        )}

        {step === 'confirm' && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-text mb-2">Confirm Deletion</h1>
              <p className="text-text-muted">Final step. Please verify your identity.</p>
            </div>

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={errors.password}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isLoading}
            />

            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Type <code className="bg-surface-elevated px-1.5 py-0.5 rounded text-sm font-mono">DELETE</code> to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={e => setConfirmText(e.target.value)}
                className={`
                  w-full px-4 py-3 rounded-lg bg-surface border transition-colors font-mono text-center text-lg tracking-widest
                  ${errors.confirm ? 'border-danger focus-visible:ring-danger' : 'border-border-input focus-visible:ring-accent'}
                  text-text placeholder:text-text-muted
                  focus-visible:outline-none focus-visible:ring-2
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
                placeholder="DELETE"
                disabled={isLoading}
                aria-invalid={!!errors.confirm}
                aria-describedby={errors.confirm ? 'confirm-error' : undefined}
                maxLength={6}
              />
              {errors.confirm && <p id="confirm-error" className="mt-1 text-sm text-danger" role="alert">{errors.confirm}</p>}
            </div>

            <div className="p-4 bg-danger-soft rounded-lg border border-danger">
              <p className="text-sm text-danger font-medium">This is your last chance to cancel.</p>
              <p className="text-sm text-text-muted mt-1">Once you confirm, your account will be scheduled for permanent deletion after 30 days.</p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" onClick={handleBack}>Back</Button>
              <Button variant="danger" className="flex-1" loading={isLoading} onClick={handleNext}>
                Delete My Account
              </Button>
            </div>
          </div>
        )}

        {step === 'deleting' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-16 w-16 rounded-full border-4 border-border border-t-accent animate-spin mb-6" aria-label="Deleting account" />
            <h2 className="text-xl font-semibold text-text mb-2">Deleting Your Account</h2>
            <p className="text-text-muted">Please wait while we process your request...</p>
            <div className="w-full max-w-xs mt-6">
              <div className="h-2 bg-surface-elevated rounded-full overflow-hidden">
                <div className="h-full bg-accent animate-pulse" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-20 w-20 rounded-full bg-success-soft flex items-center justify-center mb-6">
              <Check className="h-10 w-10 text-success" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-bold text-text mb-2">Account Deletion Scheduled</h2>
            <p className="text-text-muted mb-6 max-w-sm">
              Your account has been scheduled for permanent deletion.
              You have 30 days to cancel by simply logging back in.
            </p>
            <div className="p-4 bg-surface-elevated rounded-lg border border-border text-left max-w-sm">
              <h3 className="font-semibold text-text mb-2">What happens next:</h3>
              <ul className="space-y-2 text-sm text-text-muted">
                <li className="flex items-center gap-2"><Clock className="h-4 w-4 flex-shrink-0" /> 30-day grace period started</li>
                <li className="flex items-center gap-2"><UserX className="h-4 w-4 flex-shrink-0" /> Profile hidden from other users</li>
                <li className="flex items-center gap-2"><Shield className="h-4 w-4 flex-shrink-0" /> No new messages or gifts can be received</li>
                <li className="flex items-center gap-2"><Database className="h-4 w-4 flex-shrink-0" /> Data permanently erased after 30 days</li>
              </ul>
            </div>
            <Button variant="primary" className="w-full max-w-xs mt-6" onClick={() => {}}>Return to Sign In</Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}