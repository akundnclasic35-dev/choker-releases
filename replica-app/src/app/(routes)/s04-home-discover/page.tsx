'use client';

import { useEffect, useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { RoomCard, RoomCardSkeleton } from '@/components/primitives/RoomCard';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { Skeleton } from '@/components/primitives/Skeleton';
import { EmptyState } from '@/components/primitives/EmptyState';
import { Search, Filter, Mic } from 'lucide-react';
import { getLiveRoomsClient } from '@/lib/data/client/rooms';

const tabs = [
  { id: 'rooms', label: 'Rooms' },
  { id: 'nearby', label: 'Nearby' },
  { id: 'following', label: 'Following' },
];

const tagFilters = [
  'All',
  'Music',
  'Games',
  'Chill',
  'Art',
  'Talk',
  'Karaoke',
  'Study',
];

export default function HomeDiscoverPage() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [activeTag, setActiveTag] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [rooms, setRooms] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      const { data } = await getLiveRoomsClient();
      if (mounted) {
        setRooms(data || []);
        setIsLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  // Filter rooms based on tab, tag, and search
  const filteredRooms = rooms.filter((room: any) => {
    if (activeTag !== 'All' && !room.tags?.includes(activeTag)) return false;
    if (searchQuery && !room.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !room.host?.nickname?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsLoading(false);
  };

  return (
    <AppLayout headerTitle="Discover" showBack={false}>
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search rooms, people, tags..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-surface border border-border-input rounded-lg text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Search rooms, people, tags"
          />
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Discover tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex-shrink-0 px-4 py-2 rounded-pill text-sm font-medium transition-colors
                ${activeTab === tab.id
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface text-text-muted hover:bg-surface-elevated hover:text-text'}
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tag Filters */}
        <ChipGroup
          options={tagFilters.map(t => ({ value: t, label: t }))}
          value={activeTag}
          onSingleChange={setActiveTag}
          variant="filter"
          className="gap-2"
          aria-label="Filter by tag"
        />

        {/* Room List */}
        <section aria-label={`${activeTab} rooms`} id={`panel-${activeTab}`}>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <RoomCardSkeleton key={i} variant="default" />
              ))}
            </div>
          ) : filteredRooms.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRooms.map(room => (
                <RoomCard
                  key={room.id}
                  variant="default"
                  coverUrl={room.cover_url}
                  title={room.title}
                  hostName={room.host?.nickname ?? 'Unknown'}
                  hostAvatar={room.host?.avatar_url}
                  listenerCount={room.current_listeners ?? 0}
                  tags={room.tags ?? []}
                  isLive={room.status === 'live'}
                  isPrivate={room.privacy === 'private'}
                  isFriendsOnly={room.privacy === 'friends'}
                  onClick={() => {
                    // Navigate to room
                    console.log('Navigate to room:', room.id);
                  }}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              illustration={<Mic className="h-16 w-16 text-text-muted" />}
              title="No rooms found"
              description={searchQuery || activeTag !== 'All'
                ? 'Try adjusting your search or filters'
                : 'No live rooms at the moment. Be the first to create one!'}
              action={{
                label: activeTab === 'rooms' ? 'Create a Room' : 'Clear Filters',
                onClick: () => { setSearchQuery(''); setActiveTag('All'); }
              }}
            />
          )}
        </section>
      </div>
    </AppLayout>
  );
}