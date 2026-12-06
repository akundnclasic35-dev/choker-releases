'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { Modal } from '@/components/primitives/Modal';
import { Flag, UserX, Shield, X, Check, AlertTriangle } from 'lucide-react';
import { seedUsers } from '@/lib/seed-data';

const otherUser = seedUsers[1];

const reportReasons = [
  { value: 'spam', label: 'Spam', description: 'Unwanted messages or promotional content', icon: AlertTriangle },
  { value: 'harassment', label: 'Harassment', description: 'Threatening, abusive, or hateful behavior', icon: Shield },
  { value: 'inappropriate', label: 'Inappropriate Content', description: 'Nudity, violence, or sexual content', icon: AlertTriangle },
  { value: 'impersonation', label: 'Impersonation', description: 'Pretending to be someone else', icon: UserX },
  { value: 'scam', label: 'Scam or Fraud', description: 'Attempting to steal money or personal info', icon: AlertTriangle },
  { value: 'other', label: 'Other', description: 'Something else not listed here', icon: Flag },
];

export default function ReportBlockModalPage() {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customReason, setCustomReason] = useState('');
  const [blockUser, setBlockUser] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason && !customReason.trim()) return;
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    setIsSubmitting(false);
    setShowSuccess(true);
  };

  const handleBlock = () => {
    setShowBlockConfirm(true);
  };

  const confirmBlock = () => {
    setShowBlockConfirm(false);
    console.log('User blocked:', otherUser.id);
  };

  return (
    <AppLayout showTabBar={false} showHeader={false}>
      <div className="flex flex-col h-screen">
        {/* Modal-like full screen page */}
        <Modal open={true} onClose={() => {}} size="full" className="max-w-md mx-auto h-full rounded-none">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-text">Report & Block</h2>
              <button
                type="button"
                className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                onClick={() => {}}
                aria-label="Close"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Target User */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0">
                  <span className="text-xl font-bold text-accent">{otherUser.nickname.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text truncate">{otherUser.nickname}</p>
                  <p className="text-sm text-text-muted truncate">@{otherUser.nickname.toLowerCase().replace(/\s+/g, '')}</p>
                </div>
              </div>
            </div>

            {!showSuccess ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Report Section */}
                <section>
                  <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    Report User
                  </h3>
                  <p className="text-sm text-text-muted mb-4">Help keep the community safe. Select a reason for reporting this user.</p>

                  <ChipGroup
                    options={reportReasons.map(r => ({ value: r.value, label: r.label }))}
                    value={selectedReason}
                    onChange={setSelectedReason}
                    variant="filter"
                    className="gap-2 flex-wrap"
                    aria-label="Report reasons"
                  />

                  {selectedReason === 'other' && (
                    <Input
                      label="Please specify"
                      value={customReason}
                      onChange={e => setCustomReason(e.target.value)}
                      placeholder="Describe the issue..."
                      maxLength={500}
                      helperText={`${customReason.length}/500`}
                    />
                  )}

                  <div className="flex items-start gap-3 p-3 bg-surface-elevated rounded-lg">
                    <input
                      type="checkbox"
                      id="block-user"
                      checked={blockUser}
                      onChange={e => setBlockUser(e.target.checked)}
                      className="mt-1 h-4 w-4 text-accent border-border-input rounded focus:ring-accent"
                    />
                    <label htmlFor="block-user" className="text-sm text-text leading-relaxed">
                      <span className="font-medium">Also block this user</span>
                      They won't be able to message you, join your rooms, or send you gifts.
                    </label>
                  </div>
                </section>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                  <div className="h-16 w-16 rounded-full bg-success-soft flex items-center justify-center mx-auto mb-4">
                    <Check className="h-8 w-8 text-success" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-text mb-2">Report Submitted</h3>
                  <p className="text-text-muted mb-6">Thank you for helping keep our community safe. Our moderation team will review your report.</p>
                  <Button variant="primary" className="w-full" onClick={() => {}}>Done</Button>
                </div>
              </div>
            )}

            {/* Actions */}
            {!showSuccess && (
              <div className="p-4 border-t border-border bg-surface flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={() => {}}>Cancel</Button>
                <Button variant="danger" className="flex-1" loading={isSubmitting} onClick={handleSubmit}>
                  Submit Report
                </Button>
              </div>
            )}
          </div>
        </Modal>

        {/* Block Confirm Modal */}
        <Modal open={showBlockConfirm} onClose={() => setShowBlockConfirm(false)} title="Block User" size="sm">
          <div className="space-y-4">
            <p className="text-text">Block <strong>{otherUser.nickname}</strong>? They won't be able to:</p>
            <ul className="space-y-2 text-sm text-text-muted">
              <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-text-muted flex-shrink-0" /> Message you</li>
              <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-text-muted flex-shrink-0" /> Join your rooms</li>
              <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-text-muted flex-shrink-0" /> Send you gifts</li>
              <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-text-muted flex-shrink-0" /> See your online status</li>
            </ul>
            <p className="text-sm text-text-muted">You can unblock them later in Settings.</p>
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowBlockConfirm(false)}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={confirmBlock}>Block</Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}