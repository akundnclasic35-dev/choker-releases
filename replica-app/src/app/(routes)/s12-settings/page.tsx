'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Toggle } from '@/components/primitives/Toggle';
import { Modal } from '@/components/primitives/Modal';
import { ListItem } from '@/components/primitives/ListItem';
import { User, Bell, Shield, Moon, Palette, HelpCircle, FileText, LogOut, Trash2, Key, Globe, ChevronRight } from 'lucide-react';
import { seedUsers } from '@/lib/seed-data';

const currentUser = seedUsers[0];

export default function SettingsPage() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [roomInvites, setRoomInvites] = useState(true);
  const [giftNotifications, setGiftNotifications] = useState(true);
  const [followNotifications, setFollowNotifications] = useState(true);
  const [privateAccount, setPrivateAccount] = useState(currentUser.isPrivate);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);

  return (
    <AppLayout headerTitle="Settings" showBack>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Account Section */}
        <section>
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Account</h2>
          <div className="space-y-2">
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><User className="h-5 w-5 text-text-muted" /></div>}
              title="Edit Profile"
              subtitle="Change avatar, nickname, bio"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><Key className="h-5 w-5 text-text-muted" /></div>}
              title="Change Password"
              subtitle="Update your password"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><Globe className="h-5 w-5 text-text-muted" /></div>}
              title="Language"
              subtitle="English"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
          </div>
        </section>

        {/* Notifications Section */}
        <section>
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Notifications</h2>
          <div className="space-y-2">
            <Toggle
              label="Push Notifications"
              description="Receive notifications when app is closed"
              checked={pushNotifications}
              onChange={setPushNotifications}
            />
            <Toggle
              label="Room Invites"
              description="Get notified when invited to rooms"
              checked={roomInvites}
              onChange={setRoomInvites}
              disabled={!pushNotifications}
            />
            <Toggle
              label="Gift Notifications"
              description="Get notified when you receive a gift"
              checked={giftNotifications}
              onChange={setGiftNotifications}
              disabled={!pushNotifications}
            />
            <Toggle
              label="Follow Notifications"
              description="Get notified when someone follows you"
              checked={followNotifications}
              onChange={setFollowNotifications}
              disabled={!pushNotifications}
            />
          </div>
        </section>

        {/* Privacy & Safety Section */}
        <section>
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Privacy & Safety</h2>
          <div className="space-y-2">
            <Toggle
              label="Private Account"
              description="Only approved followers can see your rooms"
              checked={privateAccount}
              onChange={setPrivateAccount}
            />
            <Toggle
              label="Show Online Status"
              description="Let others see when you're online"
              checked={showOnlineStatus}
              onChange={setShowOnlineStatus}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><Shield className="h-5 w-5 text-text-muted" /></div>}
              title="Blocked Users"
              subtitle="Manage who you've blocked"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><Shield className="h-5 w-5 text-text-muted" /></div>}
              title="Report History"
              subtitle="View your submitted reports"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
          </div>
        </section>

        {/* Appearance Section */}
        <section>
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Appearance</h2>
          <div className="space-y-2">
            <Toggle
              label="Dark Mode"
              description="Use dark theme throughout the app"
              checked={darkMode}
              onChange={setDarkMode}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><Palette className="h-5 w-5 text-text-muted" /></div>}
              title="Theme Color"
              subtitle="Accent color for the app"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
          </div>
        </section>

        {/* Support Section */}
        <section>
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Support</h2>
          <div className="space-y-2">
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><HelpCircle className="h-5 w-5 text-text-muted" /></div>}
              title="Help Center"
              subtitle="FAQs and troubleshooting"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><FileText className="h-5 w-5 text-text-muted" /></div>}
              title="Terms of Service"
              subtitle="Read our terms and conditions"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><FileText className="h-5 w-5 text-text-muted" /></div>}
              title="Privacy Policy"
              subtitle="How we handle your data"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><FileText className="h-5 w-5 text-text-muted" /></div>}
              title="Community Guidelines"
              subtitle="Rules for a positive community"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><FileText className="h-5 w-5 text-text-muted" /></div>}
              title="Data Deletion Policy"
              subtitle="Your data rights and deletion"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
              onClick={() => {}}
            />
          </div>
        </section>

        {/* Danger Zone */}
        <section className="border-t border-border pt-6">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Danger Zone</h2>
          <div className="space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-3 text-danger" icon={<LogOut className="h-5 w-5" />} onClick={() => setShowLogoutModal(true)}>
              Log Out
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-danger" icon={<Trash2 className="h-5 w-5" />} onClick={() => setShowDeleteModal(true)}>
              Delete Account
            </Button>
          </div>
        </section>

        <p className="text-xs text-text-muted text-center pb-8">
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
            This action is irreversible. There is a 30-day grace period during which you can cancel deletion.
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