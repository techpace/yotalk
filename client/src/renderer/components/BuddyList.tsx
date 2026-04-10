import React, { useEffect, useState, useRef } from 'react';
import { PRESENCE_DISPLAY, PresenceStatus } from '@yotalk/shared';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import { getSocket } from '../hooks/useSocket';
import { useIdleDetection } from '../hooks/useIdleDetection';
import { useSoundStore } from '../stores/soundStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useThemeStore, THEMES } from '../stores/themeStore';

export function BuddyList() {
  const token = useAuthStore(s => s.token);
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { groups, presences, fetchGroups, openChat, getOrCreateConversation, fetchMessages } = useChatStore();
  const [collapsedGroups, setCollapsedGroups] = useState<Set<number>>(new Set());

  // Sound settings
  const soundVolume = useSoundStore(s => s.volume);
  const soundMuted = useSoundStore(s => s.muted);

  // Notification mute
  const { mutedContacts, toggleMuteContact } = useNotificationStore();

  // Theme
  const { currentThemeId, setTheme } = useThemeStore();
  const { setVolume, toggleMute } = useSoundStore();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');

  // Presence state for current user
  const [myStatus, setMyStatus] = useState<PresenceStatus>('online');
  const [statusText, setStatusText] = useState('');
  const [editingStatus, setEditingStatus] = useState(false);

  // Auto-switch to "Stepped Out" after 5 min idle
  useIdleDetection(myStatus, statusText);

  useEffect(() => {
    if (token) {
      fetchGroups(token);
    }
  }, [token]);

  const toggleGroup = (groupId: number) => {
    const next = new Set(collapsedGroups);
    if (next.has(groupId)) {
      next.delete(groupId);
    } else {
      next.add(groupId);
    }
    setCollapsedGroups(next);
  };

  const handleContactClick = async (contactUserId: number, displayName: string) => {
    if (!token) return;
    const conversationId = await getOrCreateConversation(token, contactUserId);

    openChat({ conversationId, contactUserId, displayName });

    // Join socket room
    const socket = getSocket();
    if (socket) {
      socket.emit('conversation:join', conversationId);
    }

    // Fetch messages
    await fetchMessages(token, conversationId);
  };

  const handleStatusChange = (status: PresenceStatus) => {
    setMyStatus(status);
    const socket = getSocket();
    if (socket) {
      socket.emit('presence:set', { status, statusText });
    }
  };

  const handleStatusTextSubmit = () => {
    setEditingStatus(false);
    const socket = getSocket();
    if (socket) {
      socket.emit('presence:set', { status: myStatus, statusText });
    }
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await fetch(`${API_URL}/api/files/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setAvatarUrl(data.avatarUrl);
      }
    } catch (err) {
      console.error('Avatar upload failed:', err);
    }
    e.target.value = '';
  };

  const getPresenceForUser = (userId: number) => {
    const p = presences.get(userId);
    return p?.status || 'offline';
  };

  const getStatusText = (userId: number) => {
    return presences.get(userId)?.statusText || '';
  };

  return (
    <div className="flex flex-col h-full bg-yo-bg-light w-64 border-r border-yo-surface">
      {/* My profile header */}
      <div className="p-3 border-b border-yo-surface">
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-8 h-8 rounded-full bg-yo-purple flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:opacity-80 overflow-hidden"
            onClick={() => avatarInputRef.current?.click()}
            title="Click to change avatar"
          >
            {avatarUrl ? (
              <img src={`${API_URL}${avatarUrl}`} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              user?.displayName?.charAt(0) || '?'
            )}
          </div>
          <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{user?.displayName}</div>
            {editingStatus ? (
              <input
                type="text"
                value={statusText}
                onChange={e => setStatusText(e.target.value)}
                onBlur={handleStatusTextSubmit}
                onKeyDown={e => e.key === 'Enter' && handleStatusTextSubmit()}
                placeholder="Set status..."
                className="w-full text-xs bg-yo-surface px-1 py-0.5 rounded text-yo-text-muted outline-none"
                autoFocus
              />
            ) : (
              <div
                className="text-xs text-yo-text-muted truncate cursor-pointer hover:text-yo-text"
                onClick={() => setEditingStatus(true)}
              >
                {statusText || 'Click to set status...'}
              </div>
            )}
          </div>
        </div>

        {/* Status dropdown */}
        <select
          value={myStatus}
          onChange={e => handleStatusChange(e.target.value as PresenceStatus)}
          className="w-full text-xs bg-yo-surface text-yo-text rounded px-2 py-1 outline-none cursor-pointer"
        >
          {Object.entries(PRESENCE_DISPLAY).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      {/* Contact groups */}
      <div className="flex-1 overflow-y-auto">
        {groups.map(group => (
          <div key={group.id}>
            <div
              className="group-header"
              onClick={() => toggleGroup(group.id)}
            >
              <span className="text-[10px]">
                {collapsedGroups.has(group.id) ? '▶' : '▼'}
              </span>
              <span>{group.name}</span>
              <span className="ml-auto text-[10px]">
                ({group.contacts.filter(c => {
                  const s = getPresenceForUser(c.contactUserId);
                  return s !== 'offline';
                }).length}/{group.contacts.length})
              </span>
            </div>

            {!collapsedGroups.has(group.id) && group.contacts.map(contact => {
              const status = getPresenceForUser(contact.contactUserId);
              const presenceInfo = PRESENCE_DISPLAY[status];
              const contactStatusText = getStatusText(contact.contactUserId);
              const isMuted = mutedContacts.has(contact.contactUserId);

              return (
                <div
                  key={contact.id}
                  className="contact-item"
                  onClick={() => handleContactClick(contact.contactUserId, contact.displayName)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleMuteContact(contact.contactUserId);
                  }}
                  title={isMuted ? 'Right-click to unmute notifications' : 'Right-click to mute notifications'}
                >
                  <span
                    className="presence-dot"
                    style={{ backgroundColor: presenceInfo.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">
                      {contact.displayName}
                      {isMuted && <span className="ml-1 text-[9px] text-yo-text-muted">🔇</span>}
                    </div>
                    {contactStatusText && (
                      <div className="text-[10px] text-yo-text-muted truncate">
                        {contactStatusText}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="p-2 border-t border-yo-surface">
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={toggleMute}
            className="text-[10px] text-yo-text-muted hover:text-yo-text transition-colors"
            title={soundMuted ? 'Unmute' : 'Mute'}
          >
            {soundMuted ? '🔇' : '🔊'}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={soundMuted ? 0 : soundVolume}
            onChange={e => setVolume(Number(e.target.value))}
            className="flex-1 h-1 accent-yo-purple cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1 mb-1">
          <span className="text-[10px] text-yo-text-muted">Theme:</span>
          <select
            value={currentThemeId}
            onChange={e => setTheme(e.target.value)}
            className="flex-1 text-[10px] bg-yo-surface text-yo-text rounded px-1 py-0.5 outline-none cursor-pointer"
          >
            {THEMES.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-yo-text-muted">YoTalk v0.1</span>
          <button
            onClick={logout}
            className="text-[10px] text-yo-text-muted hover:text-red-400 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
