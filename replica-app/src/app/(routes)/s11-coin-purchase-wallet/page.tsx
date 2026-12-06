'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/primitives/Button';
import { ListItem } from '@/components/primitives/ListItem';
import { Modal } from '@/components/primitives/Modal';
import { Diamond, ArrowUpRight, ArrowDownLeft, History, ChevronRight, RefreshCw } from 'lucide-react';
import { seedCoinPackages, seedNotifications, currentUser } from '@/lib/seed-data';

const mockTransactions = [
  { id: 'txn-1', type: 'purchase' as const, amount: 575, description: 'Popular Pack Purchase', date: new Date(Date.now() - 86400000).toISOString() },
  { id: 'txn-2', type: 'spend' as const, amount: -50, description: 'Sent Rose to Maya Rodriguez', date: new Date(Date.now() - 172800000).toISOString() },
  { id: 'txn-3', type: 'bonus' as const, amount: 10, description: 'Starter Pack Bonus', date: new Date(Date.now() - 259200000).toISOString() },
  { id: 'txn-4', type: 'purchase' as const, amount: 100, description: 'Starter Pack Purchase', date: new Date(Date.now() - 259200000).toISOString() },
  { id: 'txn-5', type: 'spend' as const, amount: -200, description: 'Sent Diamond to Jordan Kim', date: new Date(Date.now() - 345600000).toISOString() },
  { id: 'txn-6', type: 'refund' as const, amount: 50, description: 'Refund: Failed Gift Delivery', date: new Date(Date.now() - 432000000).toISOString() },
];

export default function CoinPurchaseWalletPage() {
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async () => {
    setIsRestoring(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsRestoring(false);
    setShowRestoreModal(false);
  };

  return (
    <AppLayout headerTitle="Wallet" showBack>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Balance Card */}
        <div className="p-6 bg-gradient-to-br from-accent-soft to-surface-elevated rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Coin Balance</p>
              <p className="text-4xl font-bold text-text">{currentUser.coinsBalance.toLocaleString()}</p>
            </div>
            <div className="h-16 w-16 rounded-full bg-bg/50 flex items-center justify-center">
              <Diamond className="h-8 w-8 text-amber-500" aria-hidden="true" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" size="sm" icon={<History className="h-4 w-4" />} iconPosition="start" onClick={() => {}}>
              History
            </Button>
            <Button variant="ghost" size="sm" icon={<RefreshCw className="h-4 w-4" />} iconPosition="start" onClick={() => setShowRestoreModal(true)}>
              Restore Purchases
            </Button>
          </div>
        </div>

        {/* Coin Packages */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text">Coin Packages</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {seedCoinPackages.filter(p => p.isActive).map(pkg => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => {
                  console.log('Purchase:', pkg.name);
                }}
                className="p-4 bg-surface-elevated border border-border rounded-lg hover:border-accent hover:bg-accent-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-text">{pkg.name}</span>
                  {pkg.bonusCoins > 0 && (
                    <span className="text-xs bg-accent-soft text-accent px-2 py-0.5 rounded">+{pkg.bonusCoins} bonus</span>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-2xl font-bold text-text">{(pkg.coinAmount + pkg.bonusCoins).toLocaleString()}</span>
                  <Diamond className="h-5 w-5 text-amber-500" aria-hidden="true" />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-text-muted">${pkg.priceUsd.toFixed(2)} USD</p>
                  <span className="text-sm font-semibold text-accent">
                    {pkg.coinAmount > 0 ? `${((pkg.coinAmount + pkg.bonusCoins) / pkg.priceUsd).toFixed(0)} coins/$` : ''}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Transaction History */}
        <section>
          <h2 className="text-lg font-semibold text-text mb-4">Transaction History</h2>
          <div className="space-y-2">
            {mockTransactions.length > 0 ? (
              mockTransactions.map(txn => (
                <ListItem
                  key={txn.id}
                  title={txn.description}
                  subtitle={new Date(txn.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  trailing={
                    <span className={`font-semibold ${txn.amount > 0 ? 'text-success' : txn.amount < 0 ? 'text-danger' : 'text-accent'}`}>
                      {txn.amount > 0 ? '+' : ''}{txn.amount.toLocaleString()}
                    </span>
                  }
                  leading={
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      txn.type === 'purchase' ? 'bg-success-soft text-success' :
                      txn.type === 'spend' ? 'bg-danger-soft text-danger' :
                      txn.type === 'bonus' ? 'bg-accent-soft text-accent' :
                      'bg-warning-soft text-warning'
                    }`}>
                      {txn.type === 'purchase' && <ArrowDownLeft className="h-4 w-4" />}
                      {txn.type === 'spend' && <ArrowUpRight className="h-4 w-4" />}
                      {txn.type === 'bonus' && <Diamond className="h-4 w-4" />}
                      {txn.type === 'refund' && <RefreshCw className="h-4 w-4" />}
                    </div>
                  }
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-text-muted">
                <History className="h-12 w-12 text-text-muted/30 mb-3" aria-hidden="true" />
                <p className="text-lg font-medium">No transactions yet</p>
                <p className="text-sm mt-1">Your purchase and spending history will appear here</p>
              </div>
            )}
          </div>
        </section>

        {/* Payment Methods Placeholder */}
        <section className="border-t border-border pt-6">
          <h2 className="text-lg font-semibold text-text mb-4">Payment Methods</h2>
          <div className="space-y-2">
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><svg className="h-5 w-5 text-text-muted" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg></div>}
              title="Apple App Store"
              subtitle="Default payment method"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
            />
            <ListItem
              leading={<div className="h-10 w-10 rounded-lg bg-surface-elevated flex items-center justify-center"><svg className="h-5 w-5 text-text-muted" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg></div>}
              title="Google Play Store"
              subtitle="Default payment method"
              trailing={<ChevronRight className="h-5 w-5 text-text-muted" />}
            />
          </div>
        </section>
      </div>

      {/* Restore Purchases Modal */}
      <Modal open={showRestoreModal} onClose={() => setShowRestoreModal(false)} title="Restore Purchases" size="sm">
        <div className="space-y-4">
          <p className="text-text">This will restore any previous coin purchases made with your Apple ID or Google account.</p>
          <p className="text-sm text-text-muted">Make sure you're signed in with the same account used for the original purchases.</p>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowRestoreModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" loading={isRestoring} onClick={handleRestore}>
              {isRestoring ? 'Restoring...' : 'Restore Purchases'}
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}