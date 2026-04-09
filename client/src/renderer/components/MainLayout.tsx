import React from 'react';
import { BuddyList } from './BuddyList';
import { ChatPanel } from './ChatPanel';

export function MainLayout() {
  return (
    <div className="flex h-screen">
      <BuddyList />
      <ChatPanel />
    </div>
  );
}
