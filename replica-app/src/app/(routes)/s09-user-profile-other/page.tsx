'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Avatar } from '@/components/primitives/Avatar';
import { Chip } from '@/components/primitives/Chip';
import { Modal } from '@/components/primitives/Modal';
import { MessageSquare, Gift, MoreVertical, Flag, UserPlus, UserCheck, UserX, Share2, ChevronRight } from 'lucide-react';
import { seedUsers } from '@/lib/seed-data';

const otherUser = seedUsers[1];
const isFollowing = true;
const isBlocked = false;

export default function UserProfileOtherPage() {
  const [followStatus, setFollowStatus] = useState<'following' | 'not_following' | 'pending'>('following');
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  const handleFollow = () => {
    if (followStatus === 'following') {
      setFollowStatus('not_following');
    } else if (followStatus === 'not_following') {
      if (otherUser.isPrivate) {
        setFollowStatus('pending');
      } else {
        setFollowStatus('following');
      }
    } else if (followStatus === 'pending') {
      setFollowStatus('not_following');
    }
  };

  const handleBlock = () => {
    setShowBlockConfirm(true);
  };

  const confirmBlock = () => {
    setShowBlockConfirm(false);
    // In real app: call block API
  };

  return (
    <AppLayout showTabBar={false} headerTitle={otherUser.nickname} rightAction={
      <button
        type="button"
        className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        onClick={() => setShowReportModal(true)}
        aria-label="More options"
      >
        <MoreVertical className="h-5 w-5" aria-hidden="true" />
      </button>
    }>
      <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center space-y-4 text-center">
          <Avatar src={otherUser.avatarUrl} fallback={otherUser.nickname} size="xlarge" className="ring-4 ring-accent-soft" />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-text">{otherUser.nickname}</h1>
            <p className="text-text-muted">@{otherUser.nickname.toLowerCase().replace(/\s+/g, '')}</p>
            <Chip variant="status" size="sm" className={otherUser.isOnline ? 'bg-success-soft text-success' : 'bg-text-muted/10 text-text-muted'}>
              {otherUser.isOnline ? 'Online' : `Last seen ${new Date(otherUser.lastActiveAt).toLocaleDateString()}`}
            </Chip>
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-center gap-8 pt-2">
            <div className="text-center">
              <p className="text-xl font-bold text-text">{otherUser.followersCount.toLocaleString()}</p>
              <p className="text-xs text-text-muted">Followers</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xl font-bold text-text">{otherUser.followingCount.toLocaleString()}</p>
              <p className="text-xs text-text-muted">Following</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xl font-bold text-text">{otherUser.roomsHostedCount}</p>
              <p className="text-xs text-text-muted">Rooms Hosted</p>
            </div>
          </div>

          {/* Gifts Received */}
          <div className="flex items-center gap-2 px-4 py-2 bg-surface-elevated rounded-pill">
            <span className="text-lg font-bold text-text">{otherUser.giftsReceivedCount.toLocaleString()}</span>
            <Gift className="h-5 w-5 text-accent" aria-hidden="true" />
            <span className="text-sm text-text-muted">Gifts Received</span>
          </div>
        </div>

        {/* Bio */}
        <div className="px-4">
          {otherUser.bio ? (
            <p className="text-text whitespace-pre-wrap text-center">{otherUser.bio}</p>
          ) : (
            <p className="text-text-muted italic text-center">No bio yet</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 px-4">
          <Button
            variant={followStatus === 'following' ? 'secondary' : followStatus === 'pending' ? 'ghost' : 'primary'}
            className="flex-1"
            onClick={handleFollow}
            icon={
              followStatus === 'following' ? <UserCheck className="h-4 w-4" /> :
              followStatus === 'pending' ? <UserX className="h-4 w-4" /> :
              <UserPlus className="h-4 w-4" />
            }
            iconPosition="start"
          >
            {followStatus === 'following' ? 'Following' : followStatus === 'pending' ? 'Requested' : 'Follow'}
          </Button>
          <Button variant="primary" className="flex-1" icon={<MessageSquare className="h-4 w-4" />} iconPosition="start">
            Chat
          </Button>
          <Button variant="secondary" className="flex-1" icon={<Gift className="h-4 w-4" />} iconPosition="start">
            Gift
          </Button>
        </div>

        {/* Additional Info */}
        <div className="px-4 space-y-4 border-t border-border pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-surface-elevated rounded-lg text-center">
              <p className="text-2xl font-bold text-text">{otherUser.roomsHostedCount}</p>
              <p className="text-xs text-text-muted">Rooms Created</p>
            </div>
            <div className="p-4 bg-surface-elevated rounded-lg text-center">
              <p className="text-2xl font-bold text-text">{otherUser.giftsReceivedCount}</p>
              <p className="text-xs text-text-muted">Gifts Received</p>
            </div>
          </div>

          {otherUser.isPrivate && (
            <div className="flex items-center gap-2 p-3 bg-surface-elevated rounded-lg">
              <svg className="h-5 w-5 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-sm text-text-muted">This account is private. Only approved followers can see their rooms and activity.</span>
            </div>
          )}
        </div>

        <p className="text-xs text-text-muted text-center pb-8">
          Joined {new Date(otherUser.lastActiveAt).getFullYear()}
        </p>
      </div>

      {/* Report Modal */}
      <Modal open={showReportModal} onClose={() => setShowReportModal(false)} title="Report User" size="md">
        <div className="space-y-4">
          <p className="text-text">Help keep the community safe. Select a reason for reporting <strong>{otherUser.nickname}</strong>.</p>
          <div className="space-y-2">
            {[
              { value: 'spam', label: 'Spam', description: 'Unwanted messages or promotional content' },
              { value: 'harassment', label: 'Harassment', description: 'Threatening, abusive, or hateful behavior' },
              { value: 'inappropriate', label: 'Inappropriate Content', description: 'Nudity, violence, or sexual content' },
              { value: 'impersonation', label: 'Impersonation', description: 'Pretending to be someone else' },
              { value: 'other', label: 'Other', description: 'Something else not listed here' },
            ].map(reason => (
              <label
                key={reason.value}
                className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-border-input hover:bg-surface-elevated cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={reason.value}
                  className="mt-1 h-4 w-4 text-accent border-border-input focus:ring-accent"
                />
                <div>
                  <p className="font-medium text-text">{reason.label}</p>
                  <p className="text-sm text-text-muted">{reason.description}</p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowReportModal(false)}>Cancel</Button>
            <Button variant="danger" className="flex-1" onClick={() => { setShowReportModal(false); }}>Submit Report</Button>
          </div>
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
    </AppLayout>
  );
}