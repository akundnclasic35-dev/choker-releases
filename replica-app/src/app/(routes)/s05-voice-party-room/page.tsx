'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Avatar } from '@/components/primitives/Avatar';
import { Chip } from '@/components/primitives/Chip';
import { Toggle } from '@/components/primitives/Toggle';
import { Modal } from '@/components/primitives/Modal';
import { ParticipantGridItem } from '@/components/primitives/ParticipantGridItem';
import { ListItem } from '@/components/primitives/ListItem';
import { GiftItem } from '@/components/primitives/GiftItem';
import { Mic, MicOff, Volume2, VolumeX, MessageSquare, Gift, Users, X, Settings, MoreVertical, Heart, Share2, Flag } from 'lucide-react';
import { getRoomByIdClient, getParticipantsByRoomClient } from '@/lib/data/client/rooms';
import { getMessagesByRoomClient, sendRoomMessageClient } from '@/lib/data/client/messages';

export default function VoicePartyRoomPage() {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [showGifts, setShowGifts] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showRoomInfo, setShowRoomInfo] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [room, setRoom] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      // Use the first live room from Supabase (or fall back to first room)
      const { data: rooms } = await getRoomByIdClient('room-1');
      if (mounted && rooms) {
        setRoom({
          ...rooms,
          coverUrl: rooms.cover_url ?? undefined,
          isLive: rooms.status === 'live',
          listenerCount: rooms.current_listeners ?? 0,
          hostName: rooms.host?.nickname ?? 'Unknown',
          tags: rooms.tags ?? [],
        });
        const { data: parts } = await getParticipantsByRoomClient('room-1');
        if (mounted) setParticipants(parts || []);
        const { data: msgs } = await getMessagesByRoomClient('room-1');
        if (mounted) setMessages(msgs || []);
      }
      if (mounted) setIsLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const { data } = await sendRoomMessageClient('room-1', { type: 'text', content: chatInput });
    if (data) {
      setMessages(prev => [...prev, data]);
    }
    setChatInput('');
  };

  // Guard: show loading or not-found state while room is null
  if (isLoading || !room) {
    return (
      <AppLayout showTabBar={false} headerTitle={isLoading ? 'Loading…' : 'Room not found'}>
        <div className="p-6 text-center text-text-muted">
          {isLoading ? 'Loading room…' : 'Room not found'}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      showTabBar={false}
      headerTitle={room.title}
      rightAction={
        <button
          type="button"
          className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          onClick={() => setShowRoomInfo(true)}
          aria-label="Room info"
        >
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
        </button>
      }
    >
      <div className="h-full flex flex-col">
        {/* Participant Grid */}
        <section className="flex-1 overflow-y-auto p-4" aria-label="Participants">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {participants.map((user, index) => (
              <ParticipantGridItem
                key={user.id}
                user={user}
                isHost={index === 0}
                isSpeaking={index === 0 || index === 2}
                isMuted={index === 3}
                isSelf={index === 0}
                onClick={() => {
                  if (index !== 0) setShowParticipants(true);
                }}
              />
            ))}
            {/* Add participant placeholder */}
            <button
              type="button"
              className="aspect-square bg-surface border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 text-text-muted hover:border-accent hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Invite friends"
            >
              <Users className="h-8 w-8" aria-hidden="true" />
              <span className="text-sm font-medium">Invite</span>
            </button>
          </div>
        </section>

        {/* Bottom Controls */}
        <div className="p-4 space-y-4 border-t border-border bg-surface">
          {/* Room Info Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Chip variant="status" size="sm" className={room.isLive ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}>
                <Mic className="h-3 w-3" aria-hidden="true" />
                <span>{room.isLive ? 'Live' : 'Ended'}</span>
              </Chip>
              <Chip variant="filter" size="sm">
                {room.listenerCount} listeners
              </Chip>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowChat(true)}
                className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent relative"
                aria-label={`Chat ${messages.filter(m => m.type !== 'system').length > 0 ? `, ${messages.filter(m => m.type !== 'system').length} unread` : ''}`}
              >
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
                {messages.filter(m => m.type !== 'system').length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 bg-danger text-on-accent text-[10px] font-semibold rounded-full flex items-center justify-center px-1">
                    {messages.filter(m => m.type !== 'system').length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGifts(true)}
                className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Send gift"
              >
                <Gift className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setShowParticipants(true)}
                className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={`Participants: ${participants.length}`}
              >
                <Users className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Controls */}
          <div className="flex items-center justify-center gap-6">
            <Toggle
              variant="mic"
              checked={isMuted}
              onChange={setIsMuted}
              iconOn={MicOff}
              iconOff={Mic}
              labelOn="Muted"
              labelOff="Mic On"
              size="lg"
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            />
            <button
              type="button"
              onClick={() => {
                // Leave room
              }}
              className="h-14 w-14 rounded-full bg-danger flex items-center justify-center text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger transition-colors"
              aria-label="Leave room"
            >
              <X className="h-7 w-7" aria-hidden="true" />
            </button>
            <Toggle
              variant="speaker"
              checked={!isSpeakerOn}
              onChange={v => setIsSpeakerOn(!v)}
              iconOn={VolumeX}
              iconOff={Volume2}
              labelOn="Speaker Off"
              labelOff="Speaker On"
              size="lg"
              aria-label={isSpeakerOn ? 'Turn off speaker' : 'Turn on speaker'}
            />
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      <Modal
        open={showChat}
        onClose={() => setShowChat(false)}
        title="Room Chat"
        size="lg"
      >
        <div className="flex flex-col h-[60vh]">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <ListItem
                key={msg.id}
                avatar={msg.user?.avatar}
                avatarFallback={msg.user?.nickname}
                title={msg.user?.nickname || 'System'}
                subtitle={msg.text}
                trailing={msg.time}
                variant="chat"
              />
            ))}
          </div>
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 bg-surface-elevated border border-border-input rounded-lg text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Chat message"
              />
              <Button
                variant="primary"
                size="md"
                onClick={handleSendMessage}
                disabled={!chatInput.trim()}
                aria-label="Send message"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Gifts Modal */}
      <Modal
        open={showGifts}
        onClose={() => setShowGifts(false)}
        title="Send a Gift"
        size="lg"
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-text-muted">Your balance: </span>
            <span className="font-semibold text-text">1,250 <span className="text-text-muted">coins</span></span>
          </div>
          <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
            {[
              { id: 'rose', name: 'Rose', price: 50, icon: Heart },
              { id: 'diamond', name: 'Diamond', price: 200, icon: () => <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> },
              { id: 'crown', name: 'Crown', price: 500, icon: () => <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> },
              { id: 'car', name: 'Sports Car', price: 1000, icon: () => <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg> },
              { id: 'rocket', name: 'Rocket', price: 2000, icon: () => <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M4.5 16.5c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13.5-6c-.83 0-1.5-.67-1.5-1.5S16.67 7 17.5 7s1.5.67 1.5 1.5S18.33 10 17.5 10zm-9-2.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S13.33 10 12.5 10 11 9.33 11 8.5zM12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg> },
              { id: 'castle', name: 'Castle', price: 5000, icon: () => <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22 20v-9H2v9c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2zm-9-3h-3V9h3v8zm6.75-11.25L17 15h-1.5v-3h-3v3H7V15H5.5L3.25 5.75 12 1 20.75 5.75z"/></svg> },
            ].map(gift => (
              <GiftItem
                key={gift.id}
                name={gift.name}
                price={gift.price}
                icon={<gift.icon className="h-8 w-8 text-accent" />}
                onClick={() => {
                  console.log('Send gift:', gift.name);
                  setShowGifts(false);
                }}
              />
            ))}
          </div>
        </div>
      </Modal>

      {/* Participants Modal */}
      <Modal
        open={showParticipants}
        onClose={() => setShowParticipants(false)}
        title="Participants"
        size="md"
      >
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {participants.map((user, index) => (
            <ListItem
              key={user.id}
              avatar={user.avatar}
              avatarFallback={user.nickname}
              title={user.nickname}
              subtitle={index === 0 ? 'Host' : 'Listener'}
              trailing={
                <div className="flex items-center gap-2">
                  {index === 0 && <Chip variant="status" size="sm">Host</Chip>}
                  {index === 2 && <span className="text-xs text-accent flex items-center gap-1"><Mic className="h-3 w-3" /> Speaking</span>}
                  {index === 3 && <span className="text-xs text-text-muted flex items-center gap-1"><MicOff className="h-3 w-3" /> Muted</span>}
                </div>
              }
              onClick={() => {}}
            />
          ))}
        </div>
      </Modal>

      {/* Room Info Modal */}
      <Modal
        open={showRoomInfo}
        onClose={() => setShowRoomInfo(false)}
        title="Room Info"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar src={room.coverUrl} fallback={room.title} size="large" />
            <div>
              <h3 className="font-semibold text-text">{room.title}</h3>
              <p className="text-sm text-text-muted">Hosted by {room.hostName}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {room.tags.map((tag: string) => (
              <Chip key={tag} variant="filter" size="sm">{tag}</Chip>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 text-center p-4 bg-surface-elevated rounded-lg">
            <div>
              <p className="text-2xl font-bold text-text">{room.listenerCount}</p>
              <p className="text-xs text-text-muted">Listeners</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-text">{participants.length}</p>
              <p className="text-xs text-text-muted">Participants</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowRoomInfo(false)}>Close</Button>
            <Button variant="danger" className="flex-1">Report Room</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}