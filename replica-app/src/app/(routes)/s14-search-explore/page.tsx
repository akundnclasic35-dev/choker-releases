'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { RoomCard } from '@/components/primitives/RoomCard';
import { ListItem } from '@/components/primitives/ListItem';
import { EmptyState } from '@/components/primitives/EmptyState';
import { Skeleton } from '@/components/primitives/Skeleton';
import { Search, X, TrendingUp, Clock, User, Hash, Mic, ChevronRight } from 'lucide-react';
import { seedRooms, seedUsers, getLiveRooms, getUserById } from '@/lib/seed-data';

const tabs = [
  { id: 'rooms', label: 'Rooms', icon: Mic },
  { id: 'users', label: 'Users', icon: User },
  { id: 'tags', label: 'Tags', icon: Hash },
];

const trendingTags = [
  'Music', 'Games', 'Chill', 'Art', 'Talk', 'Karaoke', 'Study', 'Sports', 'Anime', 'Movies'
];

const recentSearches = [
  'late night chat',
  'gaming room',
  'karaoke',
  'music lovers',
];

export default function SearchExplorePage() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRecent, setShowRecent] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setShowRecent(false);
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setIsLoading(false);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setShowRecent(true);
  };

  // Filter results based on tab and query
  const filteredRooms = seedRooms.filter(room => {
    if (searchQuery && !room.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(getUserById(room.hostId)?.nickname.toLowerCase().includes(searchQuery.toLowerCase()))) return false;
    return room.status === 'live';
  });

  const filteredUsers = seedUsers.filter(user => {
    if (searchQuery && !user.nickname.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const filteredTags = trendingTags.filter(tag => {
    if (searchQuery && !tag.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <AppLayout headerTitle="Search" showBack={false}>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search rooms, people, tags..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            className="w-full pl-10 pr-12 py-3 bg-surface border border-border-input rounded-lg text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Search rooms, people, tags"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2" role="tablist" aria-label="Search results">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => { setActiveTab(tab.id); setShowRecent(!searchQuery); }}
              className={`
                flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${activeTab === tab.id
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface text-text-muted hover:bg-surface-elevated hover:text-text'}
              `}
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Trending / Recent Searches */}
        {(showRecent || searchQuery) && (
          <section className="space-y-4" aria-label={searchQuery ? 'Search results' : 'Discover'}>
            {!searchQuery && (
              <>
                {/* Trending Tags */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" aria-hidden="true" />
                      Trending Tags
                    </h3>
                  </div>
                  <ChipGroup
                    options={trendingTags.map(t => ({ value: t, label: t }))}
                    value=""
                    onChange={tag => { setSearchQuery(tag); handleSearch(); }}
                    variant="filter"
                    className="gap-2 flex-wrap"
                    aria-label="Trending tags"
                  />
                </div>

                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-text flex items-center gap-2">
                        <Clock className="h-5 w-5" aria-hidden="true" />
                        Recent Searches
                      </h3>
                      <Button variant="ghost" size="sm" onClick={() => {}}>Clear All</Button>
                    </div>
                    <div className="space-y-2">
                      {recentSearches.map((term, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => { setSearchQuery(term); handleSearch(); }}
                          className="flex items-center gap-3 p-3 bg-surface-elevated rounded-lg hover:bg-accent-soft hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent w-full text-left"
                        >
                          <Clock className="h-5 w-5 text-text-muted flex-shrink-0" aria-hidden="true" />
                          <span className="text-text flex-1 truncate">{term}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); }}
                            className="p-1 rounded-full text-text-muted hover:text-text hover:bg-surface"
                            aria-label={`Remove ${term} from recent searches`}
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Search Results */}
            {searchQuery && (
              <div id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
                {isLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} variant="list" />
                    ))}
                  </div>
                ) : activeTab === 'rooms' ? (
                  filteredRooms.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredRooms.map(room => {
                        const host = getUserById(room.hostId);
                        return (
                          <RoomCard
                            key={room.id}
                            variant="default"
                            coverUrl={room.coverUrl}
                            title={room.title}
                            hostName={host?.nickname ?? 'Unknown'}
                            hostAvatar={host?.avatarUrl}
                            listenerCount={room.currentListeners}
                            tags={room.tags}
                            isLive={room.status === 'live'}
                            isPrivate={room.privacy === 'private'}
                            isFriendsOnly={room.privacy === 'friends'}
                            onClick={() => console.log('Navigate to room:', room.id)}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      illustration={<Mic className="h-16 w-16 text-text-muted" />}
                      title="No rooms found"
                      description="Try a different search term or browse trending tags"
                    />
                  )
                ) : activeTab === 'users' ? (
                  filteredUsers.length > 0 ? (
                    <div className="space-y-2">
                      {filteredUsers.map(user => (
                        <ListItem
                          key={user.id}
                          avatar={user.avatarUrl}
                          avatarFallback={user.nickname}
                          title={user.nickname}
                          subtitle={`@{user.nickname.toLowerCase().replace(/\s+/g, '')} • ${user.followersCount.toLocaleString()} followers`}
                          trailing={
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              user.isOnline ? 'bg-success-soft text-success' : 'bg-text-muted/10 text-text-muted'
                            }`}>
                              {user.isOnline ? 'Online' : 'Offline'}
                            </span>
                          }
                          onClick={() => console.log('Navigate to user:', user.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      illustration={<User className="h-16 w-16 text-text-muted" />}
                      title="No users found"
                      description="Try a different search term"
                    />
                  )
                ) : (
                  filteredTags.length > 0 ? (
                    <div className="space-y-2">
                      {filteredTags.map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => { setSearchQuery(tag); handleSearch(); }}
                          className="w-full flex items-center gap-3 p-3 bg-surface-elevated rounded-lg hover:bg-accent-soft hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent text-left"
                        >
                          <Hash className="h-5 w-5 text-text-muted flex-shrink-0" aria-hidden="true" />
                          <span className="font-medium text-text">#{tag}</span>
                          <ChevronRight className="h-5 w-5 text-text-muted ml-auto" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      illustration={<Hash className="h-16 w-16 text-text-muted" />}
                      title="No tags found"
                      description="Try a different search term"
                    />
                  )
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </AppLayout>
  );
}