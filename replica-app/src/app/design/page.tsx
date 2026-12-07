'use client';

import { useState } from 'react';
import { Home, Compass, Plus, Bell, User, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Avatar } from '@/components/primitives/Avatar';
import { Chip } from '@/components/primitives/Chip';
import { Toggle } from '@/components/primitives/Toggle';
import { Toast } from '@/components/primitives/Toast';
import { Skeleton } from '@/components/primitives/Skeleton';
import { EmptyState } from '@/components/primitives/EmptyState';
import { Modal } from '@/components/primitives/Modal';
import { BottomSheet } from '@/components/primitives/BottomSheet';
import { TabBar } from '@/components/primitives/TabBar';
import { NavBar } from '@/components/primitives/NavBar';
import { RoomCard } from '@/components/primitives/RoomCard';
import { ParticipantGridItem } from '@/components/primitives/ParticipantGridItem';
import { GiftItem } from '@/components/primitives/GiftItem';
import { ListItem } from '@/components/primitives/ListItem';
import { Slider } from '@/components/primitives/Slider';
import { VoiceNoteRecorder } from '@/components/primitives/VoiceNoteRecorder';

export default function DesignPage() {
  const [toasts, setToasts] = useState<Array<{ id: number; type: string; message: string }>>([]);
  const [showModal, setShowModal] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [sliderValue, setSliderValue] = useState(50);
  const [micOn, setMicOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [followOn, setFollowOn] = useState(false);
  const [giftSelected, setGiftSelected] = useState<string | null>(null);

  const addToast = (type: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, message: `${type} toast message` }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  return (
    <div className="min-h-screen bg-bg text-text p-4 space-y-12">
      <header className="mb-8">
        <h1 className="text-display font-bold">Design System Primitives</h1>
        <p className="text-muted mt-2">Built in isolation following the build order. All tokens from design system.</p>
      </header>

      {/* 1. Button */}
      <section id="button" className="space-y-4">
        <h2 className="text-2xl font-semibold">1. Button</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="sm">Primary Small</Button>
          <Button variant="primary" size="md">Primary Medium</Button>
          <Button variant="primary" size="lg">Primary Large</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm">Secondary Small</Button>
          <Button variant="secondary" size="md">Secondary Medium</Button>
          <Button variant="secondary" size="lg">Secondary Large</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" size="sm">Ghost Small</Button>
          <Button variant="ghost" size="md">Ghost Medium</Button>
          <Button variant="ghost" size="lg">Ghost Large</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="danger" size="sm">Danger Small</Button>
          <Button variant="danger" size="md">Danger Medium</Button>
          <Button variant="danger" size="lg">Danger Large</Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="icon-only" size="sm" aria-label="Settings" />
          <Button variant="icon-only" size="md" aria-label="Settings" />
          <Button variant="icon-only" size="lg" aria-label="Settings" />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="md" disabled>Disabled</Button>
          <Button variant="primary" size="md" loading>Loading</Button>
        </div>
      </section>

      {/* 2. Input */}
      <section id="input" className="space-y-4">
        <h2 className="text-2xl font-semibold">2. Input</h2>
        <div className="flex flex-col gap-3 max-w-xs">
          <Input label="Text Input" placeholder="Enter text" />
          <Input label="Email" type="email" placeholder="email@example.com" />
          <Input label="Password" type="password" placeholder="••••••••" />
          <Input label="Search" type="search" placeholder="Search..." />
          <Input label="With Error" error="This field is required" />
          <Input label="Disabled" disabled placeholder="Cannot edit" />
          <Input
            label="Textarea"
            as="textarea"
            placeholder="Enter longer text..."
            rows={4}
          />
        </div>
      </section>

      {/* 3. Avatar */}
      <section id="avatar" className="space-y-4">
        <h2 className="text-2xl font-semibold">3. Avatar</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="small" name="JD" />
          <Avatar size="medium" name="John Doe" />
          <Avatar size="large" name="John Doe" />
          <Avatar size="large" src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop" name="John Doe" />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="small" name="A" />
          <Avatar size="medium" />
          <Avatar size="large" />
        </div>
      </section>

      {/* 4. Chip/Tag */}
      <section id="chip" className="space-y-4">
        <h2 className="text-2xl font-semibold">4. Chip / Tag</h2>
        <div className="flex flex-wrap gap-2">
          <Chip variant="filter">Music</Chip>
          <Chip variant="filter" selected>Games</Chip>
          <Chip variant="filter">Chill</Chip>
          <Chip variant="filter">Art</Chip>
          <Chip variant="filter" disabled>Disabled</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip variant="category">Entertainment</Chip>
          <Chip variant="category">Music</Chip>
          <Chip variant="category">Gaming</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip variant="status" status="live">Live</Chip>
          <Chip variant="status" status="private">Private</Chip>
          <Chip variant="status" status="friends">Friends</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip variant="filter" size="sm">Small</Chip>
          <Chip variant="filter" size="md">Medium</Chip>
          <Chip variant="filter" size="lg">Large</Chip>
        </div>
      </section>

      {/* 5. Toggle */}
      <section id="toggle" className="space-y-4">
        <h2 className="text-2xl font-semibold">5. Toggle</h2>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <Toggle
              variant="mic"
              checked={micOn}
              onChange={setMicOn}
              aria-label="Microphone"
            />
            <span>Microphone: {micOn ? 'On' : 'Off'}</span>
          </div>
          <div className="flex items-center gap-3">
            <Toggle
              variant="speaker"
              checked={speakerOn}
              onChange={setSpeakerOn}
              aria-label="Speaker"
            />
            <span>Speaker: {speakerOn ? 'On' : 'Off'}</span>
          </div>
          <div className="flex items-center gap-3">
            <Toggle
              variant="follow"
              checked={followOn}
              onChange={setFollowOn}
              aria-label="Follow"
            />
            <span>Follow: {followOn ? 'Following' : 'Follow'}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Toggle variant="mic" checked={true} disabled aria-label="Mic disabled" />
          <span>Disabled</span>
          <Toggle variant="speaker" checked={true} loading aria-label="Speaker loading" />
          <span>Loading</span>
        </div>
      </section>

      {/* 6. Toast/Snackbar */}
      <section id="toast" className="space-y-4">
        <h2 className="text-2xl font-semibold">6. Toast / Snackbar</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" onClick={() => addToast('success')}>Success</Button>
          <Button variant="secondary" size="sm" onClick={() => addToast('error')}>Error</Button>
          <Button variant="secondary" size="sm" onClick={() => addToast('warning')}>Warning</Button>
          <Button variant="secondary" size="sm" onClick={() => addToast('info')}>Info</Button>
        </div>
        <ToastContainer toasts={toasts} onDismiss={id => setToasts(t => t.filter(x => x.id !== id))} />
      </section>

      {/* 7. Loading Skeleton */}
      <section id="skeleton" className="space-y-4">
        <h2 className="text-2xl font-semibold">7. Loading Skeleton</h2>
        <div className="flex flex-wrap gap-4">
          <Skeleton variant="card" className="w-64" />
          <Skeleton variant="list" className="w-80" />
          <Skeleton variant="grid" className="w-32 h-32" />
          <Skeleton variant="avatar" size="large" />
          <Skeleton variant="avatar" size="medium" />
          <Skeleton variant="avatar" size="small" />
        </div>
      </section>

      {/* 8. Empty State */}
      <section id="empty" className="space-y-4">
        <h2 className="text-2xl font-semibold">8. Empty State</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EmptyState
            title="No Rooms Yet"
            description="Be the first to create a voice room and invite friends to join."
            actionLabel="Create Room"
            onAction={() => setShowBottomSheet(true)}
          />
          <EmptyState
            title="No Messages"
            description="Start a conversation by sending a message or voice note."
            illustration="chat"
          />
        </div>
      </section>

      {/* 9. Modal */}
      <section id="modal" className="space-y-4">
        <h2 className="text-2xl font-semibold">9. Modal</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>Open Center Modal</Button>
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Create Room"
          variant="center"
        >
          <div className="space-y-4">
            <Input label="Room Title" placeholder="My Awesome Room" />
            <div className="flex flex-wrap gap-2">
              <Chip variant="filter">Music</Chip>
              <Chip variant="filter">Games</Chip>
              <Chip variant="filter">Chill</Chip>
            </div>
            <Button variant="primary" className="w-full" onClick={() => setShowModal(false)}>Create</Button>
          </div>
        </Modal>
      </section>

      {/* 10. Bottom Sheet */}
      <section id="bottom-sheet" className="space-y-4">
        <h2 className="text-2xl font-semibold">10. Bottom Sheet</h2>
        <Button variant="primary" onClick={() => setShowBottomSheet(true)}>Open Bottom Sheet</Button>
        <BottomSheet
          isOpen={showBottomSheet}
          onClose={() => setShowBottomSheet(false)}
          title="Send Gift"
          snapPoints={['50%', '90%']}
        >
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-4 gap-3">
              {['🎁', '🌹', '💎', '🚗', '🏰', '🦄', '🌈', '⚡'].map((icon, i) => (
                <GiftItem
                  key={i}
                  name={`Gift ${i + 1}`}
                  price={100 * (i + 1)}
                  icon={icon}
                  selected={giftSelected === `gift-${i}`}
                  onSelect={() => setGiftSelected(`gift-${i}`)}
                />
              ))}
            </div>
            {giftSelected && (
              <Button variant="primary" className="w-full" onClick={() => setShowBottomSheet(false)}>
                Send {giftSelected}
              </Button>
            )}
          </div>
        </BottomSheet>
      </section>

      {/* 11. Tab Bar / Nav Bar */}
      <section id="nav" className="space-y-4">
        <h2 className="text-2xl font-semibold">11. Tab Bar / Nav Bar</h2>
        <TabBar
          items={[
            { id: 'home', label: 'Home', icon: <Home className="h-6 w-6" /> },
            { id: 'discover', label: 'Discover', icon: <Compass className="h-6 w-6" /> },
            { id: 'create', label: 'Create', icon: <Plus className="h-6 w-6" /> },
            { id: 'notifications', label: 'Alerts', icon: <Bell className="h-6 w-6" />, badge: 3 },
            { id: 'profile', label: 'Profile', icon: <User className="h-6 w-6" /> },
          ]}
          activeItem={activeTab}
          onChange={setActiveTab}
        />
        <NavBar
          title="Room Title"
          showBack
          onBack={() => {}}
          rightAction={<button type="button" aria-label="More"><MoreHorizontal className="h-5 w-5" /></button>}
        />
      </section>

      {/* 12. Room Card */}
      <section id="room-card" className="space-y-4">
        <h2 className="text-2xl font-semibold">12. Room Card</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <RoomCard
            title="Chill Vibes Only"
            hostName="DJ Mike"
            listenerCount={42}
            tags={['Music', 'Chill']}
            isLive
            coverUrl="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop"
          />
          <RoomCard
            title="Gaming Night"
            hostName="ProGamer"
            listenerCount={128}
            tags={['Games', 'FPS']}
            isLive
            coverUrl="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=300&fit=crop"
          />
          <RoomCard
            title="Art Therapy"
            hostName="CreativeSoul"
            listenerCount={23}
            tags={['Art', 'Relax']}
            coverUrl="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop"
          />
        </div>
      </section>

      {/* 13. Participant Grid Item */}
      <section id="participant" className="space-y-4">
        <h2 className="text-2xl font-semibold">13. Participant Grid Item</h2>
        <div className="grid grid-cols-4 gap-4">
          <ParticipantGridItem
            name="DJ Mike"
            role="host" isHost
            isSpeaking={true}
            avatar="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
          />
          <ParticipantGridItem
            name="Sarah"
            role="speaker"
            isSpeaking={true}
            avatar="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
          />
          <ParticipantGridItem
            name="Alex"
            role="listener"
            avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
          />
          <ParticipantGridItem
            name="You"
            role="listener" isSelf
            avatar="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop"
          />
        </div>
        <div className="grid grid-cols-4 gap-4">
          <ParticipantGridItem name="Muted User" role="listener" isMuted />
          <ParticipantGridItem name="Disconnected" role="listener" />
        </div>
      </section>

      {/* 14. Gift Item */}
      <section id="gift-item" className="space-y-4">
        <h2 className="text-2xl font-semibold">14. Gift Item</h2>
        <div className="grid grid-cols-4 gap-4">
          <GiftItem name="Rose" price={50} icon="🌹" />
          <GiftItem name="Diamond" price={500} icon="💎" selected />
          <GiftItem name="Car" price={1000} icon="🚗" />
          <GiftItem name="Castle" price={5000} icon="🏰" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          <GiftItem name="Unicorn" price={200} icon="🦄" />
          <GiftItem name="Rainbow" price={300} icon="🌈" />
          <GiftItem name="Lightning" price={150} icon="⚡" />
          <GiftItem name="Rocket" price={800} icon="🚀" />
        </div>
      </section>

      {/* 15. List Item */}
      <section id="list-item" className="space-y-4">
        <h2 className="text-2xl font-semibold">15. List Item</h2>
        <div className="space-y-1 bg-surface rounded-lg overflow-hidden max-w-md">
          <ListItem
            variant="notification"
            title="John followed you"
            subtitle="2 minutes ago"
            avatar="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
            unread
          />
          <ListItem
            variant="notification"
            title="You received a gift: Rose"
            subtitle="5 minutes ago"
            avatar="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
          />
          <ListItem
            variant="chat"
            title="Sarah"
            subtitle="Hey, are you joining the room?"
            avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
            time="10:30 AM"
            unread
          />
          <ListItem
            variant="user"
            title="Alex Chen"
            subtitle="Music lover • 1.2k followers"
            avatar="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop"
            trailing={<Button variant="ghost" size="sm">Follow</Button>}
          />
        </div>
      </section>

      {/* 16. Slider */}
      <section id="slider" className="space-y-4">
        <h2 className="text-2xl font-semibold">16. Slider</h2>
        <div className="max-w-md space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Max Listeners: {sliderValue}</label>
            <Slider
              value={sliderValue}
              onChange={setSliderValue}
              min={10}
              max={200}
              step={10}
              aria-label="Maximum listeners"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Volume: {sliderValue}%</label>
            <Slider
              value={sliderValue}
              onChange={setSliderValue}
              min={0}
              max={100}
              step={1}
              aria-label="Volume"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Disabled</label>
            <Slider
              value={50}
              onChange={() => {}}
              min={0}
              max={100}
              disabled
              aria-label="Disabled slider"
            />
          </div>
        </div>
      </section>

      {/* 17. Voice Note Recorder */}
      <section id="voice-note" className="space-y-4">
        <h2 className="text-2xl font-semibold">17. Voice Note Recorder</h2>
        <div className="max-w-md">
          <VoiceNoteRecorder
            onSend={(blob) => {
              console.log('Voice note sent:', blob);
              addToast('success');
            }}
            maxDuration={60}
          />
        </div>
      </section>
    </div>
  );
}

function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: Array<{ id: number; type: string; message: string }>;
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          type={toast.type as any}
          message={toast.message}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </div>
  );
}