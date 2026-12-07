'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { Input } from '@/components/primitives/Input';
import { Avatar } from '@/components/primitives/Avatar';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { Camera, ChevronRight } from 'lucide-react';

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not', label: 'Prefer not to say' },
];

export default function ProfileSetupPage() {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleAvatarClick = () => {
    // In real app: open image picker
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
    if (!gender) newErrors.gender = 'Please select a gender';
    if (!dob) newErrors.dob = 'Date of birth is required';
    else {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      if (age < 17) newErrors.dob = 'You must be 17 or older';
    }
    if (bio.length > 160) newErrors.bio = 'Bio must be 160 characters or less';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isLoading) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setIsLoading(false);
    // Navigate to home
  };

  return (
    <AppLayout showTabBar={false} showHeader={false}>
      <div className="flex flex-col h-screen px-4 lg:px-8">
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-8 space-y-6" noValidate>
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-text">Set up your profile</h1>
            <p className="text-text-muted">This helps others get to know you better</p>
          </div>

          {/* Avatar */}
          <div className="flex flex-col items-center space-y-3">
            <button
              type="button"
              onClick={handleAvatarClick}
              className="relative"
              aria-label="Change avatar"
              disabled={isLoading}
            >
              <Avatar
                src={avatarUrl ?? undefined}
                fallback={nickname || 'U'}
                size="xlarge"
                className="ring-4 ring-accent-soft"
              />
              <span className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-accent flex items-center justify-center text-on-accent">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
            </button>
            <p className="text-sm text-text-muted">Tap to add a photo</p>
          </div>

          {/* Nickname */}
          <Input
            label="Nickname"
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            error={errors.nickname}
            placeholder="Enter your nickname"
            maxLength={20}
            autoComplete="nickname"
            disabled={isLoading}
            helperText={`${nickname.length}/20`}
          />

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-text mb-2">Gender</label>
            <ChipGroup
              options={genderOptions.map(g => ({ value: g.value, label: g.label }))}
              value={gender}
              onSingleChange={setGender}
              variant="filter"
              className="gap-2"
              disabled={isLoading}
            />
            {errors.gender && <p className="mt-1 text-sm text-danger" role="alert">{errors.gender}</p>}
          </div>

          {/* Date of Birth */}
          <Input
            label="Date of Birth"
            type="date"
            value={dob}
            onChange={e => setDob(e.target.value)}
            error={errors.dob}
            max={new Date(Date.now() - 17 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
            disabled={isLoading}
          />

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-text mb-2">Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              maxLength={160}
              rows={4}
              className={`
                w-full px-4 py-3 rounded-lg bg-surface border transition-colors
                ${errors.bio ? 'border-danger focus-visible:ring-danger' : 'border-border-input focus-visible:ring-accent'}
                text-text placeholder:text-text-muted
                focus-visible:outline-none focus-visible:ring-2
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
              placeholder="Tell people about yourself..."
              disabled={isLoading}
              aria-invalid={!!errors.bio}
              aria-describedby={errors.bio ? 'bio-error' : 'bio-hint'}
            />
            <div className="flex justify-between mt-1">
              <span id="bio-hint" className="text-xs text-text-muted">{bio.length}/160</span>
              {errors.bio && <span id="bio-error" className="text-xs text-danger" role="alert">{errors.bio}</span>}
            </div>
          </div>

          {/* Submit */}
          <Button type="submit" size="lg" className="w-full mt-4" loading={isLoading}>
            Complete Profile
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Button>

          <p className="text-xs text-text-muted text-center">
            You can edit this later in Settings
          </p>
        </form>
      </div>
    </AppLayout>
  );
}