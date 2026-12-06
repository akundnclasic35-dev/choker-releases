'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { ListItem } from '@/components/primitives/ListItem';
import { EmptyState } from '@/components/primitives/EmptyState';
import { Heart, Gift, AtSign, Users, Bell, Check, ChevronRight } from 'lucide-react';
import { seedNotifications, getNotificationsByUser, getUnreadNotificationCount, currentUserId } from '@/lib/seed-data';

const notifications = getNotificationsByUser(currentUserId);

const notificationIcons: Record<string, React.ReactNode> = {
  follow: <Users className="h-5 w-5 text-accent" />,
  gift: <Gift className="h-5 w-5 text-accent" />,
  mention: <AtSign className="h-5 w-5 text-accent" />,
  invite: <Users className="h-5 w-5 text-accent" />,
  system: <Bell className="h-5 w-5 text-accent" />,
};

export default function NotificationsPage() {
  const [localNotifications, setLocalNotifications] = useState(notifications);
  const [showEmpty, setShowEmpty] = useState(false);

  const unreadCount = getUnreadNotificationCount(currentUserId);

  const handleMarkAllRead = () => {
    setLocalNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleMarkRead = (id: string) => {
    setLocalNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    if (!notification.isRead) handleMarkRead(notification.id);
    console.log('Navigate to:', notification.data);
  };

  if (showEmpty || localNotifications.length === 0) {
    return (
      <AppLayout headerTitle="Notifications" showBack>
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState
            illustration={<Bell className="h-16 w-16 text-text-muted" />}
            title="No notifications yet"
            description="When you get follows, gifts, mentions, or invites, they'll appear here."
          />
        </div>
      </AppLayout>
    );
  }

  // Group notifications by date
  const groupedNotifications = localNotifications.reduce((acc, notif) => {
    const date = new Date(notif.createdAt).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(notif);
    return acc;
  }, {} as Record<string, typeof notifications>);

  return (
    <AppLayout headerTitle="Notifications" showBack rightAction={
      unreadCount > 0 ? (
        <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
          <Check className="h-4 w-4 mr-1" aria-hidden="true" />
          Mark All Read
        </Button>
      ) : null
    }>
      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedNotifications).map(([date, notifs]) => (
          <div key={date} className="space-y-1">
            <div className="px-4 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              {date === new Date().toDateString() ? 'Today' :
               date === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' :
               new Date(date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            {notifs.map(notif => (
              <ListItem
                key={notif.id}
                leading={
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    notif.isRead ? 'bg-surface-elevated' : 'bg-accent-soft'
                  }`}>
                    {notificationIcons[notif.type]}
                  </div>
                }
                title={notif.title}
                subtitle={notif.body}
                trailing={
                  <div className="flex items-center gap-2">
                    {!notif.isRead && <span className="h-2 w-2 rounded-full bg-accent" />}
                    <span className="text-xs text-text-muted">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                }
                onClick={() => handleNotificationClick(notif)}
                className={notif.isRead ? '' : 'bg-accent-soft/30'}
              />
            ))}
          </div>
        ))}
      </div>
    </AppLayout>
  );
}