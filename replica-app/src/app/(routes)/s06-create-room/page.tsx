'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { Toggle } from '@/components/primitives/Toggle';
import { Slider } from '@/components/primitives/Slider';
import { Avatar } from '@/components/primitives/Avatar';
import { Mic, Camera, MapPin, Lock, Users, X, ChevronRight } from 'lucide-react';
import { createRoomClient } from '@/lib/data/client/rooms';

const categoryOptions = [
  { value: 'music', label: 'Music' },
  { value: 'games', label: 'Games' },
  { value: 'chill', label: 'Chill' },
  { value: 'talk', label: 'Talk' },
  { value: 'karaoke', label: 'Karaoke' },
  { value: 'study', label: 'Study' },
  { value: 'art', label: 'Art' },
  { value: 'other', label: 'Other' },
];

const privacyOptions = [
  { value: 'public', label: 'Public', description: 'Anyone can join' },
  { value: 'friends', label: 'Friends Only', description: 'Only people you follow' },
  { value: 'private', label: 'Private', description: 'Invite only' },
];

export default function CreateRoomPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('music');
  const [privacy, setPrivacy] = useState('public');
  const [maxListeners, setMaxListeners] = useState(50);
  const [useLocation, setUseLocation] = useState(false);
  const [isVoiceOnly, setIsVoiceOnly] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Room title is required';
    else if (title.length > 50) newErrors.title = 'Title must be 50 characters or less';
    if (description.length > 200) newErrors.description = 'Description must be 200 characters or less';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isLoading) return;
    setIsLoading(true);
    try {
      const { data, error } = await createRoomClient({
        title: title.trim(),
        tags: [category],
        privacy: privacy as 'public' | 'friends' | 'private',
        max_listeners: maxListeners,
      });
      if (error) {
        console.error('Failed to create room:', error);
        return;
      }
      // Navigate to the newly created room
      if (data?.id) {
        router.push(`/voice-room/${data.id}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout showTabBar={false} headerTitle="Create Room">
      <form onSubmit={handleSubmit} className="p-4 lg:p-8 space-y-6 max-w-xl mx-auto" noValidate>
        {/* Room Title */}
        <Input
          label="Room Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          error={errors.title}
          placeholder="What's happening in your room?"
          maxLength={50}
          autoComplete="off"
          disabled={isLoading}
          helperText={`${title.length}/50`}
        />

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-text mb-2">Description (optional)</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={200}
            rows={3}
            className={`
              w-full px-4 py-3 rounded-lg bg-surface border transition-colors
              ${errors.description ? 'border-danger focus-visible:ring-danger' : 'border-border-input focus-visible:ring-accent'}
              text-text placeholder:text-text-muted
              focus-visible:outline-none focus-visible:ring-2
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            placeholder="Tell people what to expect..."
            disabled={isLoading}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'desc-error' : 'desc-hint'}
          />
          <div className="flex justify-between mt-1">
            <span id="desc-hint" className="text-xs text-text-muted">{description.length}/200</span>
            {errors.description && <span id="desc-error" className="text-xs text-danger" role="alert">{errors.description}</span>}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-text mb-2">Category</label>
          <ChipGroup
            options={categoryOptions.map(c => ({ value: c.value, label: c.label }))}
            value={category}
            onChange={(v: string) => setCategory(v)}
            variant="filter"
            className="gap-2 flex-wrap"
            disabled={isLoading}
          />
        </div>

        {/* Privacy */}
        <div>
          <label className="block text-sm font-medium text-text mb-2">Privacy</label>
          <div className="space-y-2" role="radiogroup" aria-label="Room privacy">
            {privacyOptions.map(opt => (
              <label
                key={opt.value}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer
                  ${privacy === opt.value
                    ? 'border-accent bg-accent-soft'
                    : 'border-border hover:border-border-input hover:bg-surface-elevated'}
                `}
              >
                <input
                  type="radio"
                  name="privacy"
                  value={opt.value}
                  checked={privacy === opt.value}
                  onChange={() => setPrivacy(opt.value)}
                  disabled={isLoading}
                  className="sr-only"
                  aria-describedby={`${opt.value}-desc`}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text">{opt.label}</span>
                    {opt.value === 'public' && <span className="text-xs text-accent bg-accent-soft px-2 py-0.5 rounded">Popular</span>}
                  </div>
                  <p id={`${opt.value}-desc`} className="text-sm text-text-muted mt-0.5">{opt.description}</p>
                </div>
                <div className={`
                  h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors
                  ${privacy === opt.value ? 'border-accent bg-accent' : 'border-border'}
                `}>
                  {privacy === opt.value && <div className="h-2.5 w-2.5 rounded-full bg-on-accent" />}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Max Listeners */}
        <div>
          <label className="block text-sm font-medium text-text mb-2">
            Max Listeners: <span className="font-normal text-text-muted">({maxListeners})</span>
          </label>
          <Slider
            value={maxListeners}
            onChange={setMaxListeners}
            min={10}
            max={500}
            step={10}
            disabled={isLoading}
            aria-label="Maximum number of listeners"
          />
          <p className="text-xs text-text-muted mt-1">Higher limits may require more coins to host</p>
        </div>

        {/* Settings Toggles */}
        <div className="space-y-3 border-t border-border pt-4">
          <Toggle
            label="Voice Only"
            description="Disable video for all participants"
            checked={isVoiceOnly}
            onChange={setIsVoiceOnly}
            disabled={isLoading}
          />
          <Toggle
            label="Use My Location"
            description="Show room to people nearby"
            checked={useLocation}
            onChange={setUseLocation}
            disabled={isLoading}
          />
        </div>

        {/* Cost Preview */}
        <div className="bg-surface-elevated rounded-lg p-4 border border-border">
          <h3 className="font-semibold text-text mb-3">Estimated Cost</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Base hosting fee</span>
              <span className="text-text">Free</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Max listeners (50+)</span>
              <span className="text-text">{maxListeners > 50 ? `${Math.ceil((maxListeners - 50) / 10) * 10} coins` : 'Free'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Location discovery</span>
              <span className="text-text">{useLocation ? '50 coins/hr' : 'Free'}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-medium">
              <span className="text-text">Total / hour</span>
              <span className="text-accent">
                {maxListeners > 50 ? Math.ceil((maxListeners - 50) / 10) * 10 : 0}{useLocation ? (maxListeners > 50 ? ' + ' : '') : ''}
                {useLocation ? '50 coins' : ''}
                {(maxListeners <= 50 && !useLocation) && 'Free'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => {}}>Cancel</Button>
          <Button type="submit" size="lg" className="flex-1" loading={isLoading} icon={<ChevronRight className="h-5 w-5" />} iconPosition="end">
            Create Room
          </Button>
        </div>
      </form>
    </AppLayout>
  );
}