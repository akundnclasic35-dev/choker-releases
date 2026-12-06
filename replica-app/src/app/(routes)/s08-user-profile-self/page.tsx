'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Avatar } from '@/components/primitives/Avatar';
import { Chip } from '@/components/primitives/Chip';
import { Toggle } from '@/components/primitives/Toggle';
import { Modal } from '@/components/primitives/Modal';
import { Camera, Settings, Edit2, ChevronRight, Trash2, LogOut, Moon, Bell, Shield, HelpCircle, FileText, User, Lock, Palette } from 'lucide-react';
import { seedUsers } from '@/lib/seed-data';

const currentUser = seedUsers[0];
const currentUserRooms = seedUsers.filter(u => u.id === currentUser.id); // just for count

export default function UserProfileSelfPage() {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentUser.avatarUrl);
  const [nickname, setNickname] = useState(currentUser.nickname);
  const [bio, setBio] = useState(currentUser.bio);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleAvatarClick = () => {
    if (!isEditing) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => setAvatarUrl(reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!nickname.trim()) newErrors.nickname = 'Nickname is required';
    else if (nickname.length > 20) newErrors.nickname = 'Nickname must be 20 characters or less';
    if (bio.length > 160) newErrors.bio = 'Bio must be 160 characters or less';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || isLoading) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsLoading(false);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setNickname(currentUser.nickname);
    setBio(currentUser.bio);
    setAvatarUrl(currentUser.avatarUrl || null);
    setErrors({});
    setIsEditing(false);
  };

  return (
    <AppLayout showTabBar={false} headerTitle="Profile" rightAction={
      <button
        type="button"
        className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        onClick={() => {}}
        aria-label="Settings"
      >
        <Settings className="h-5 w-5" aria-hidden="true" />
      </button>
    }>
      <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
        {/* Header Stats */}
        <div className="flex flex-col items-center space-y-4 text-center">
          <button
            type="button"
            onClick={handleAvatarClick}
            className="relative"
            disabled={!isEditing}
            aria-label={isEditing ? 'Change avatar' : 'View avatar'}
          >
            <Avatar
              src={avatarUrl}
              fallback={nickname}
              size="xlarge"
              className="ring-4 ring-accent-soft"
            />
            {isEditing && (
              <span className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-accent flex items-center justify-center text-on-accent">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
          </button>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-text">{nickname}</h1>
            <p className="text-text-muted">@{nickname.toLowerCase().replace(/\s+/g, '')}</p>
            {isEditing && errors.nickname && (
              <p className="text-sm text-danger" role="alert">{errors.nickname}</p>
            )}
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-center gap-8 pt-2">
            <div className="text-center">
              <p className="text-xl font-bold text-text">{currentUser.followersCount.toLocaleString()}</p>
              <p className="text-xs text-text-muted">Followers</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xl font-bold text-text">{currentUser.followingCount.toLocaleString()}</p>
              <p className="text-xs text-text-muted">Following</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xl font-bold text-text">{currentUser.roomsHostedCount}</p>
              <p className="text-xs text-text-muted">Rooms Hosted</p>
            </div>
          </div>

          {/* Coins Balance */}
          <div className="flex items-center gap-2 px-4 py-2 bg-surface-elevated rounded-pill">
            <span className="text-lg font-bold text-text">{currentUser.coinsBalance.toLocaleString()}</span>
            <svg className="h-5 w-5 text-amber-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            <span className="text-sm text-text-muted">Coins</span>
            <Button variant="ghost" size="sm" className="ml-1">Add</Button>
          </div>
        </div>

        {/* Bio */}
        <div className="px-4">
          {isEditing ? (
            <div>
              <label className="block text-sm font-medium text-text mb-2">Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                maxLength={160}
                rows={3}
                className={`
                  w-full px-4 py-3 rounded-lg bg-surface border transition-colors
                  ${errors.bio ? 'border-danger focus-visible:ring-danger' : 'border-border-input focus-visible:ring-accent'}
                  text-text placeholder:text-text-muted
                  focus-visible:outline-none focus-visible:ring-2
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
                placeholder="Tell people about yourself..."
                aria-invalid={!!errors.bio}
                aria-describedby={errors.bio ? 'bio-error' : 'bio-hint'}
              />
              <div className="flex justify-between mt-1">
                <span id="bio-hint" className="text-xs text-text-muted">{bio.length}/160</span>
                {errors.bio && <span id="bio-error" className="text-xs text-danger" role="alert">{errors.bio}</span>}
              </div>
            </div>
          ) : bio ? (
            <p className="text-text whitespace-pre-wrap">{bio}</p>
          ) : (
            <p className="text-text-muted italic">No bio yet. Tap edit to add one.</p>
          )}
        </div>

        {/* Edit/Save Buttons */}
        <div className="flex gap-3 px-4">
          {isEditing ? (
            <>
              <Button variant="secondary" className="flex-1" onClick={handleCancel}>Cancel</Button>
              <Button variant="primary" className="flex-1" loading={isLoading} onClick={handleSave}>
                Save Changes
              </Button>
            </>
          ) : (
            <Button variant="primary" className="flex-1" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-4 w-4 mr-2" aria-hidden="true" />
              Edit Profile
            </Button>
          )}
        </div>

        {/* Settings Sections */}
        <div className="space-y-4 px-4 border-t border-border pt-4">
          {/* Account Section */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Account</h3>
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<User className="h-5 w-5" />}>
                Edit Profile
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<Lock className="h-5 w-5" />}>
                Change Password
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<Palette className="h-5 w-5" />}>
                Appearance
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<Bell className="h-5 w-5" />}>
                Notifications
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<Shield className="h-5 w-5" />}>
                Privacy & Safety
              </Button>
            </div>
          </div>

          {/* Support Section */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Support</h3>
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<HelpCircle className="h-5 w-5" />}>
                Help Center
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<FileText className="h-5 w-5" />}>
                Terms of Service
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<FileText className="h-5 w-5" />}>
                Privacy Policy
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3" icon={<FileText className="h-5 w-5" />}>
                Community Guidelines
              </Button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Danger Zone</h3>
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start gap-3 text-danger" icon={<Trash2 className="h-5 w-5" />} onClick={() => setShowDeleteModal(true)}>
                Delete Account
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3 text-danger" icon={<LogOut className="h-5 w-5" />} onClick={() => setShowLogoutModal(true)}>
                Log Out
              </Button>
            </div>
          </div>
        </div>

        <p className="text-xs text-text-muted text-center px-4 pb-8">
          App version 1.0.0
        </p>
      </div>

      {/* Delete Account Modal */}
      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Account" size="md">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-danger-soft rounded-lg">
            <div className="h-10 w-10 rounded-full bg-danger flex items-center justify-center text-on-accent">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-semibold text-danger">Permanent Action</h4>
              <p className="text-sm text-text-muted">This cannot be undone. All your data will be permanently deleted.</p>
            </div>
          </div>
          <p className="text-sm text-text">
            Deleting your account will remove your profile, rooms, messages, gifts, coins, and followers.
            This action is irreversible.
          </p>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" className="flex-1" onClick={() => {}}>Delete Permanently</Button>
          </div>
        </div>
      </Modal>

      {/* Logout Modal */}
      <Modal open={showLogoutModal} onClose={() => setShowLogoutModal(false)} title="Log Out" size="sm">
        <div className="space-y-4">
          <p className="text-text">Are you sure you want to log out? You can always sign back in later.</p>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowLogoutModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={() => {}}>Log Out</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}