'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Avatar } from '@/components/primitives/Avatar';
import { ListItem } from '@/components/primitives/ListItem';
import { GiftItem } from '@/components/primitives/GiftItem';
import { VoiceNoteRecorder } from '@/components/primitives/VoiceNoteRecorder';
import { Mic, Send, Gift, MoreVertical, Paperclip, Smile, ArrowLeft } from 'lucide-react';
import { seedUsers, getDirectMessages } from '@/lib/seed-data';

const otherUser = seedUsers[1];
const messages = getDirectMessages('user-1', 'user-2');

export default function OneOnOneChatPage() {
  const [messageInput, setMessageInput] = useState('');
  const [showGifts, setShowGifts] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [localMessages, setLocalMessages] = useState(messages);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: 'user-1',
      recipientId: 'user-2',
      type: 'text' as const,
      content: messageInput,
      createdAt: new Date().toISOString(),
    };
    setLocalMessages(prev => [...prev, newMsg]);
    setMessageInput('');
  };

  const handleVoiceNote = (url: string) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: 'user-1',
      recipientId: 'user-2',
      type: 'voice' as const,
      content: url,
      createdAt: new Date().toISOString(),
    };
    setLocalMessages(prev => [...prev, newMsg]);
    setShowVoiceRecorder(false);
  };

  return (
    <AppLayout showTabBar={false} headerTitle={otherUser.nickname} showBack>
      <div className="flex flex-col h-full">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" role="log" aria-live="polite">
          {localMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-text-muted">
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm mt-1">Say hello to start the conversation</p>
            </div>
          ) : (
            localMessages.map(msg => {
              const isOwn = msg.senderId === 'user-1';
              const sender = seedUsers.find(u => u.id === msg.senderId);
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`
                      max-w-[75%] rounded-2xl px-4 py-2
                      ${isOwn
                        ? 'bg-accent text-on-accent rounded-tr-sm'
                        : 'bg-surface-elevated text-text rounded-tl-sm'}
                    `}
                  >
                    {!isOwn && (
                      <p className="text-xs text-text-muted mb-1 ml-1">{sender?.nickname}</p>
                    )}
                    {msg.type === 'voice' ? (
                      <div className="flex items-center gap-2">
                        <button className="p-1 rounded-full hover:bg-black/10">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </button>
                        <span className="text-xs text-text-muted">Voice message</span>
                      </div>
                    ) : msg.type === 'gift' ? (
                      <div className="flex items-center gap-2">
                        <GiftItem name={msg.content} price={0} icon={<Gift className="h-5 w-5" />} />
                        <span className="text-sm">Sent a gift</span>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                    <p className={`text-[10px] mt-1 ${isOwn ? 'text-on-accent/60' : 'text-text-muted/60'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Voice recorder overlay */}
        {showVoiceRecorder && (
          <VoiceNoteRecorder onComplete={handleVoiceNote} onCancel={() => setShowVoiceRecorder(false)} />
        )}

        {/* Input Area */}
        <div className="p-4 space-y-2 border-t border-border bg-surface">
          {/* Gift bar */}
          {showGifts && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { id: 'rose', name: 'Rose', price: 50, icon: <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> },
                { id: 'diamond', name: 'Diamond', price: 200, icon: <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> },
                { id: 'crown', name: 'Crown', price: 500, icon: <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> },
                { id: 'car', name: 'Sports Car', price: 1000, icon: <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg> },
              ].map(gift => (
                <GiftItem
                  key={gift.id}
                  name={gift.name}
                  price={gift.price}
                  icon={gift.icon}
                  onClick={() => { console.log('Send gift:', gift.name); setShowGifts(false); }}
                />
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => setShowGifts(!showGifts)}
              className="p-2.5 rounded-full text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent flex-shrink-0"
              aria-label={showGifts ? 'Hide gifts' : 'Send gift'}
            >
              <Gift className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
              className="p-2.5 rounded-full text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent flex-shrink-0"
              aria-label={showVoiceRecorder ? 'Cancel voice note' : 'Record voice note'}
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
            </button>
            <Input
              value={messageInput}
              onChange={e => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 min-w-0"
              disabled={showVoiceRecorder}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
            />
            <Button
              variant="primary"
              size="icon"
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || showVoiceRecorder}
              aria-label="Send message"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}