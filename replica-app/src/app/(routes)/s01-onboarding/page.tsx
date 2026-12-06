'use client';

import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { ArrowRight, Mic, MapPin, Bell } from 'lucide-react';

const onboardingSlides = [
  {
    icon: Mic,
    title: 'Voice Party Rooms',
    description: 'Join live voice chats with people who share your interests. Music, games, or just hanging out — there\'s a room for every vibe.',
  },
  {
    icon: MapPin,
    title: 'Discover Nearby',
    description: 'Find voice rooms and people near you. Opt in to location to see what\'s happening in your area.',
  },
  {
    icon: Bell,
    title: 'Stay Connected',
    description: 'Get notifications when friends go live, receive gifts, or when someone mentions you. Never miss a moment.',
  },
];

export default function OnboardingPage() {
  return (
    <AppLayout showTabBar={false} showHeader={false}>
      <div className="flex flex-col h-screen px-4 lg:px-8">
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
          {/* Logo */}
          <div className="h-20 w-20 rounded-2xl bg-accent flex items-center justify-center mx-auto">
            <Mic className="h-10 w-10 text-on-accent" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-display font-bold text-text">Welcome to VoiceChat</h1>
            <p className="text-lg text-text-muted max-w-md">
              Your place for live voice conversations, new friends, and unforgettable moments.
            </p>
          </div>

          {/* Slides */}
          <div className="w-full max-w-md space-y-6" role="list" aria-label="Onboarding features">
            {onboardingSlides.map((slide, index) => (
              <article key={index} className="flex items-start gap-4 p-4 bg-surface rounded-xl border border-border text-left" role="listitem">
                <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-accent-soft flex items-center justify-center">
                  <slide.icon className="h-6 w-6 text-accent" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-text">{slide.title}</h3>
                  <p className="text-sm text-text-muted mt-1">{slide.description}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Get Started Button */}
          <Button
            size="lg"
            className="w-full max-w-md mt-4"
            icon={<ArrowRight className="h-5 w-5" />}
            iconPosition="end"
          >
            Get Started
          </Button>

          <p className="text-xs text-text-muted max-w-md">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}