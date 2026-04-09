import React, { useState, useRef, useEffect, useCallback } from 'react';
import { replaceEmoticons, PRESENCE_DISPLAY } from '@yotalk/shared';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import { getSocket } from '../hooks/useSocket';
import { EmoticonPicker } from './EmoticonPicker';

const EMOTICON_ASSET_URL = '/assets/emoticons';

export function ChatPanel() {
  const user = useAuthStore(s => s.user);
  const {
    tabs,
    activeTab,
    messages,
    typingUsers,
    buzzingConversation,
    setActiveTab,
    closeTab,
    presences,
  } = useChatStore();

  const [input, setInput] = useState('');
  const [showEmoticons, setShowEmoticons] = useState(false);
  const [buzzCooldown, setBuzzCooldown] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeMessages = activeTab ? messages.get(activeTab) || [] : [];
  const activeTabData = tabs.find(t => t.conversationId === activeTab);
  const isBuzzing = buzzingConversation === activeTab;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  const sendMessage = useCallback(() => {
    if (!input.trim() || !activeTab) return;

    const socket = getSocket();
    if (socket) {
      socket.emit('message:send', {
        conversationId: activeTab,
        content: input.trim(),
      });
      socket.emit('typing:stop', { conversationId: activeTab });
    }
    setInput('');
    inputRef.current?.focus();
  }, [input, activeTab]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);

    if (!activeTab) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit('typing:start', { conversationId: activeTab });

    // Reset typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: activeTab });
    }, 2000);
  };

  const sendBuzz = () => {
    if (buzzCooldown || !activeTab) return;

    const socket = getSocket();
    if (socket) {
      socket.emit('buzz:send', { conversationId: activeTab });
    }

    setBuzzCooldown(true);
    setTimeout(() => setBuzzCooldown(false), 5000);
  };

  const insertEmoticon = (code: string) => {
    setInput(prev => prev + code);
    inputRef.current?.focus();
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString + 'Z');
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessageContent = (content: string) => {
    const html = replaceEmoticons(content, EMOTICON_ASSET_URL);
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  // Get typing indicator text
  const typingSet = activeTab ? typingUsers.get(activeTab) : undefined;
  const typingNames = typingSet
    ? Array.from(typingSet).filter(id => id !== user?.id)
    : [];

  if (tabs.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-yo-bg">
        <div className="text-center text-yo-text-muted">
          <h2 className="text-2xl font-bold text-yo-purple-light mb-2">YoTalk</h2>
          <p>Select a contact to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-yo-bg">
      {/* Tab bar */}
      <div className="flex border-b border-yo-surface overflow-x-auto">
        {tabs.map(tab => (
          <div
            key={tab.conversationId}
            className={`chat-tab flex items-center gap-1 ${
              tab.conversationId === activeTab ? 'active' : ''
            }`}
            onClick={() => setActiveTab(tab.conversationId)}
          >
            <span>{tab.displayName}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.conversationId);
              }}
              className="ml-1 text-yo-text-muted hover:text-red-400 text-xs"
            >
              x
            </button>
          </div>
        ))}
      </div>

      {/* Chat header */}
      {activeTabData && (
        <div className="px-4 py-2 border-b border-yo-surface flex items-center gap-2">
          <span
            className="presence-dot"
            style={{
              backgroundColor:
                PRESENCE_DISPLAY[
                  presences.get(activeTabData.contactUserId)?.status || 'offline'
                ]?.color || '#9E9E9E',
            }}
          />
          <span className="font-semibold text-sm">{activeTabData.displayName}</span>
          {presences.get(activeTabData.contactUserId)?.statusText && (
            <span className="text-xs text-yo-text-muted">
              — {presences.get(activeTabData.contactUserId)?.statusText}
            </span>
          )}
        </div>
      )}

      {/* Messages area */}
      <div className={`flex-1 overflow-y-auto px-2 py-1 ${isBuzzing ? 'buzzing' : ''}`}>
        {activeMessages.map(msg => (
          <div key={msg.id} className={msg.type === 'buzz' ? 'chat-message-buzz' : 'chat-message'}>
            {msg.type === 'buzz' ? (
              <span>BUZZ!!!</span>
            ) : msg.type === 'system' ? (
              <span className="text-yo-text-muted text-xs italic">{msg.content}</span>
            ) : (
              <>
                <span className="timestamp">{formatTime(msg.createdAt)}</span>
                <span className={msg.senderId === user?.id ? 'sender-self' : 'sender-other'}>
                  {msg.senderName}:
                </span>{' '}
                {renderMessageContent(msg.content)}
              </>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator */}
      {typingNames.length > 0 && (
        <div className="px-4 py-1 text-xs text-yo-text-muted italic">
          {activeTabData?.displayName} is typing...
        </div>
      )}

      {/* Toolbar + Input */}
      <div className="border-t border-yo-surface">
        {/* Toolbar */}
        <div className="flex items-center gap-1 px-2 py-1 border-b border-yo-surface/50">
          <div className="relative">
            <button
              onClick={() => setShowEmoticons(!showEmoticons)}
              className="px-2 py-0.5 text-xs text-yo-text-muted hover:text-yo-text hover:bg-yo-surface rounded transition-colors"
              title="Emoticons"
            >
              :)
            </button>
            {showEmoticons && (
              <EmoticonPicker
                onSelect={insertEmoticon}
                onClose={() => setShowEmoticons(false)}
              />
            )}
          </div>
          <button
            onClick={sendBuzz}
            disabled={buzzCooldown}
            className={`px-2 py-0.5 text-xs rounded transition-colors ${
              buzzCooldown
                ? 'text-yo-text-muted/50 cursor-not-allowed'
                : 'text-red-400 hover:bg-red-400/10'
            }`}
            title={buzzCooldown ? 'Buzz cooldown (5s)' : 'Send Buzz! (Ctrl+G)'}
          >
            Buzz!
          </button>
        </div>

        {/* Input */}
        <div className="flex p-2 gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={2}
            className="flex-1 bg-yo-surface text-yo-text rounded px-3 py-2 text-sm resize-none outline-none focus:ring-1 focus:ring-yo-purple"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="px-4 bg-yo-purple text-white rounded font-semibold hover:bg-yo-purple-dark transition-colors disabled:opacity-50 text-sm"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
