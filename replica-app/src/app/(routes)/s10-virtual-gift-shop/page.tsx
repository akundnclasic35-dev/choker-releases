'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { GiftItem } from '@/components/primitives/GiftItem';
import { Modal } from '@/components/primitives/Modal';
import { Chip, ChipGroup } from '@/components/primitives/Chip';
import { Heart, Diamond, Crown, Star, Zap, Trophy, Coffee, Cake, PartyPopper, Flame } from 'lucide-react';
import { seedGifts, seedCoinPackages, getGiftsByCategory, currentUser } from '@/lib/seed-data';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'fun', label: 'Fun' },
  { value: 'romance', label: 'Romance' },
  { value: 'celebration', label: 'Celebration' },
  { value: 'support', label: 'Support' },
];

const categoryIcons: Record<string, React.ReactNode> = {
  fun: <Zap className="h-5 w-5" />,
  romance: <Heart className="h-5 w-5" />,
  celebration: <Trophy className="h-5 w-5" />,
  support: <Coffee className="h-5 w-5" />,
};

export default function VirtualGiftShopPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState<typeof seedGifts[0] | null>(null);
  const [showCoinPurchase, setShowCoinPurchase] = useState(false);

  const filteredGifts = activeCategory === 'all'
    ? seedGifts.filter(g => g.isActive)
    : getGiftsByCategory(activeCategory as 'fun' | 'romance' | 'celebration' | 'support');

  const handleSendGift = (gift: typeof seedGifts[0]) => {
    if (currentUser.coinsBalance < gift.coinPrice) {
      setShowCoinPurchase(true);
      return;
    }
    setSelectedGift(gift);
    setShowPurchaseModal(true);
  };

  const confirmSendGift = () => {
    if (selectedGift) {
      console.log('Send gift:', selectedGift.name, 'for', selectedGift.coinPrice, 'coins');
      setShowPurchaseModal(false);
      setSelectedGift(null);
    }
  };

  return (
    <AppLayout headerTitle="Gift Shop" showBack>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Coin Balance */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-accent-soft flex items-center justify-center">
              <Diamond className="h-5 w-5 text-accent" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-text-muted">Your Balance</p>
              <p className="text-xl font-bold text-text">{currentUser.coinsBalance.toLocaleString()} <span className="text-text-muted">coins</span></p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowCoinPurchase(true)}>
            <span className="text-sm">Add Coins</span>
          </Button>
        </div>

        {/* Category Tabs */}
        <ChipGroup
          options={categories.map(c => ({ value: c.value, label: c.label, icon: categoryIcons[c.value] }))}
          value={activeCategory}
          onChange={(v: string) => setActiveCategory(v)}
          variant="filter"
          className="gap-2 overflow-x-auto pb-2"
          aria-label="Gift categories"
        />

        {/* Gift Grid */}
        <section aria-label={`${activeCategory === 'all' ? 'All' : activeCategory} gifts`}>
          {filteredGifts.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {filteredGifts.map(gift => (
                <GiftItem
                  key={gift.id}
                  name={gift.name}
                  price={gift.coinPrice}
                  icon={
                    <div className="h-10 w-10 rounded-full bg-accent-soft flex items-center justify-center">
                      {(() => {
                        switch (gift.category) {
                          case 'romance': return <Heart className="h-6 w-6 text-accent" />;
                          case 'celebration': return <Trophy className="h-6 w-6 text-accent" />;
                          case 'support': return <Coffee className="h-6 w-6 text-accent" />;
                          case 'fun': return <Zap className="h-6 w-6 text-accent" />;
                          default: return <Star className="h-6 w-6 text-accent" />;
                        }
                      })()}
                    </div>
                  }
                  onClick={() => handleSendGift(gift)}
                  disabled={currentUser.coinsBalance < gift.coinPrice}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-text-muted">
              <p className="text-lg font-medium">No gifts in this category</p>
              <p className="text-sm mt-1">Check back later for new additions</p>
            </div>
          )}
        </section>

        {/* Categories Legend */}
        <div className="px-2 border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-text-muted mb-3">Categories</h3>
          <div className="grid grid-cols-2 gap-3">
            {categories.slice(1).map(cat => (
              <div key={cat.value} className="flex items-center gap-2 p-3 bg-surface-elevated rounded-lg">
                <div className="h-8 w-8 rounded-full bg-accent-soft flex items-center justify-center">
                  {categoryIcons[cat.value]}
                </div>
                <span className="text-sm font-medium text-text">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Send Gift Confirmation Modal */}
      <Modal open={showPurchaseModal} onClose={() => setShowPurchaseModal(false)} title="Send Gift" size="md">
        {selectedGift && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-surface-elevated rounded-lg">
              <div className="h-16 w-16 rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0">
                {(() => {
                  switch (selectedGift.category) {
                    case 'romance': return <Heart className="h-8 w-8 text-accent" />;
                    case 'celebration': return <Trophy className="h-8 w-8 text-accent" />;
                    case 'support': return <Coffee className="h-8 w-8 text-accent" />;
                    case 'fun': return <Zap className="h-8 w-8 text-accent" />;
                    default: return <Star className="h-8 w-8 text-accent" />;
                  }
                })()}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text">{selectedGift.name}</h3>
                <p className="text-sm text-text-muted">{selectedGift.category}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Diamond className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span className="font-semibold text-text">{selectedGift.coinPrice.toLocaleString()} coins</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-surface-elevated rounded-lg">
              <span className="text-text-muted">Your balance:</span>
              <span className="font-semibold text-text">{currentUser.coinsBalance.toLocaleString()} coins</span>
            </div>
            {currentUser.coinsBalance < selectedGift.coinPrice && (
              <div className="p-3 bg-danger-soft rounded-lg text-sm text-danger">
                Insufficient coins. Purchase more to send this gift.
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowPurchaseModal(false)}>Cancel</Button>
              <Button
                variant="primary"
                className="flex-1"
                onClick={confirmSendGift}
                disabled={currentUser.coinsBalance < selectedGift.coinPrice}
              >
                Send Gift
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Coin Purchase Modal */}
      <Modal open={showCoinPurchase} onClose={() => setShowCoinPurchase(false)} title="Purchase Coins" size="lg">
        <div className="space-y-4 max-h-80 overflow-y-auto">
          <div className="flex items-center gap-3 p-4 bg-surface-elevated rounded-lg">
            <Diamond className="h-8 w-8 text-amber-500" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-text">Current Balance</h3>
              <p className="text-2xl font-bold text-text">{currentUser.coinsBalance.toLocaleString()} coins</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {seedCoinPackages.filter(p => p.isActive).map(pkg => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => {
                  console.log('Purchase:', pkg.name);
                  setShowCoinPurchase(false);
                }}
                className="p-4 bg-surface-elevated border border-border rounded-lg hover:border-accent hover:bg-accent-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent text-left"
                disabled={false}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-text">{pkg.name}</span>
                  {pkg.bonusCoins > 0 && (
                    <span className="text-xs bg-accent-soft text-accent px-2 py-0.5 rounded">+{pkg.bonusCoins} bonus</span>
                  )}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-text">{(pkg.coinAmount + pkg.bonusCoins).toLocaleString()}</span>
                  <Diamond className="h-5 w-5 text-amber-500" aria-hidden="true" />
                </div>
                <p className="text-sm text-text-muted mt-1">${pkg.priceUsd.toFixed(2)} USD</p>
              </button>
            ))}
          </div>
          <p className="text-xs text-text-muted text-center">
            Payments processed by Apple App Store / Google Play Store
          </p>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowCoinPurchase(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={() => {}}>Continue to Payment</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}