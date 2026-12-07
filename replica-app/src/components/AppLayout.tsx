'use client';

import { ReactNode, useState } from 'react';
import { defaultTabBarItems, TabBar, TabBarItem } from './primitives/TabBar';
import { NavBar, CreateRoomButton } from './primitives/NavBar';
import { Search, Menu, Bell, Settings, User, X } from 'lucide-react';

export interface AppLayoutProps {
  children: ReactNode;
  showTabBar?: boolean;
  showHeader?: boolean;
  headerTitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: ReactNode;
}

export function AppLayout({
  children,
  showTabBar = true,
  showHeader = true,
  headerTitle,
  showBack = false,
  onBack,
  rightAction,
}: AppLayoutProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    if (sidebarOpen) setSidebarOpen(false);
  };

  const tabItems: TabBarItem[] = defaultTabBarItems.map(item => ({
    ...item,
    onClick: () => handleTabChange(item.id),
  }));

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-64
          bg-surface border-r border-border
          transform transition-transform duration-300 ease-out
          lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        aria-label="Sidebar navigation"
      >
        <div className="flex flex-col h-full p-4 space-y-4">
          {/* Logo/Title */}
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
              <svg className="h-5 w-5 text-on-accent" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
              </svg>
            </div>
            <span className="text-lg font-semibold text-text">VoiceChat</span>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1" aria-label="Main navigation">
            {tabItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-colors text-sm font-medium
                  ${activeTab === item.id
                    ? 'bg-accent-soft text-accent'
                    : 'text-text-muted hover:bg-surface-elevated hover:text-text'}
                `}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                <span className="flex items-center justify-center" style={{ width: 24, height: 24 }} aria-hidden="true">
                  {typeof item.icon === 'function' ? <item.icon className="h-5 w-5" /> : item.icon}
                </span>
                <span>{item.label}</span>
                {item.badge && item.badge > 0 && (
                  <span className="ml-auto px-2 py-0.5 bg-danger text-on-accent text-xs font-semibold rounded-full">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Bottom Section */}
          <div className="border-t border-border pt-4 space-y-2">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-surface-elevated hover:text-text transition-colors">
              <Settings className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <span>Settings</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-danger hover:bg-danger-soft transition-colors">
              <User className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64 min-h-screen">
        {/* Top Header */}
        {showHeader && (
          <NavBar
            variant="top"
            title={headerTitle}
            showBack={showBack}
            onBack={onBack}
            leftAction={
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            }
            rightAction={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label="Search"
                >
                  <Search className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent relative"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 bg-danger text-on-accent text-[10px] font-semibold rounded-full flex items-center justify-center px-1 animate-pulse-subtle">
                    3
                  </span>
                </button>
                {rightAction}
              </div>
            }
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Create room"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </NavBar>
        )}

        {/* Page Content */}
        <div className="pt-[var(--layout-header-height)] pb-[var(--layout-tab-bar-height)] px-4 lg:px-8">
          {children}
        </div>

        {/* Bottom Tab Bar */}
        {showTabBar && (
          <TabBar
            variant="fixed"
            items={tabItems}
            activeItem={activeTab}
            onChange={handleTabChange}
          />
        )}

        {/* Create Room FAB */}
        <CreateRoomButton onClick={() => handleTabChange('create')} />
      </main>
    </div>
  );
}