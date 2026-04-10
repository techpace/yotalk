import React, { useState, useRef, useEffect, useCallback } from 'react';
import { replaceEmoticons, PRESENCE_DISPLAY } from '@yotalk/shared';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import { getSocket } from '../hooks/useSocket';
import { EmoticonPicker } from './EmoticonPicker';
import { useIMVStore, IMVIRONMENTS } from '../stores/imvStore';

const EMOTICON_ASSET_URL = '/assets/emoticons';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

export function ChatPanel() {
  const user = useAuthStore(s => s.user);
  const token = useAuthStore(s => s.token);
  const {
    tabs,
    activeTab,
    messages,
    typingUsers,
    buzzingConversation,
    setActiveTab,
    closeTab,
    presences,
    fetchOlderMessages,
    searchQuery,
    searchResults,
    setSearchQuery,
    searchMessages,
  } = useChatStore();

  const [input, setInput] = useState('');
  const [showEmoticons, setShowEmoticons] = useState(false);
  const [buzzCooldown, setBuzzCooldown] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showKiss, setShowKiss] = useState(false);
  const imv = useIMVStore(s => s.getIMV)();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeMessages = activeTab ? messages.get(activeTab) || [] : [];
  const activeTabData = tabs.find(t => t.conversationId === activeTab);
  const isBuzzing = buzzingConversation === activeTab;

  // Trigger IMV buzz effect (kiss/hearts)
  useEffect(() => {
    if (isBuzzing && imv.buzzEffect === 'kiss') {
      setShowKiss(true);
      setTimeout(() => setShowKiss(false), 1500);
    }
  }, [isBuzzing]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  // Reset hasMore when switching tabs
  useEffect(() => {
    setHasMore(true);
  }, [activeTab]);

  // Load older messages when scrolling to top
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el || !activeTab || !token || loadingMore || !hasMore) return;

    if (el.scrollTop < 50) {
      setLoadingMore(true);
      const prevHeight = el.scrollHeight;
      fetchOlderMessages(token, activeTab).then((more) => {
        setHasMore(more);
        // Preserve scroll position
        requestAnimationFrame(() => {
          el.scrollTop = el.scrollHeight - prevHeight;
        });
        setLoadingMore(false);
      });
    }
  }, [activeTab, token, loadingMore, hasMore, fetchOlderMessages]);

  // Search with debounce
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      if (token) searchMessages(token, q);
    }, 300);
  };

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

  const exportChatHistory = () => {
    if (!activeTabData || activeMessages.length === 0) return;
    const lines = activeMessages.map(msg => {
      if (msg.type === 'buzz') return `[${formatTime(msg.createdAt)}] *** BUZZ!!! ***`;
      if (msg.type === 'system') return `[${formatTime(msg.createdAt)}] * ${msg.content}`;
      return `[${formatTime(msg.createdAt)}] ${msg.senderName}: ${msg.content}`;
    });
    const text = `Chat with ${activeTabData.displayName}\nExported ${new Date().toLocaleString()}\n${'='.repeat(40)}\n\n${lines.join('\n')}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yotalk-${activeTabData.displayName}-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const uploadFile = async (file: File) => {
    if (!activeTab || !token || uploading) return;
    if (file.size > 50 * 1024 * 1024) {
      alert('File too large (max 50MB)');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100));
      };

      const result = await new Promise<any>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
          else reject(new Error('Upload failed'));
        };
        xhr.onerror = () => reject(new Error('Upload failed'));
        xhr.open('POST', `${API_URL}/api/files/upload`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });

      // Send file message via socket
      const socket = getSocket();
      if (socket) {
        const content = result.isImage
          ? `[image:${result.url}|${result.originalName}]`
          : `[file:${result.url}|${result.originalName}|${result.size}]`;
        socket.emit('message:send', {
          conversationId: activeTab,
          content,
          type: 'file',
        });
      }
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const renderFileContent = (content: string) => {
    // Image: [image:/uploads/xxx.jpg|originalname.jpg]
    const imgMatch = content.match(/^\[image:(.+?)\|(.+?)]$/);
    if (imgMatch) {
      return (
        <a href={`${API_URL}${imgMatch[1]}`} target="_blank" rel="noopener">
          <img
            src={`${API_URL}${imgMatch[1]}`}
            alt={imgMatch[2]}
            className="max-w-[300px] max-h-[200px] rounded mt-1 cursor-pointer hover:opacity-90"
            loading="lazy"
          />
        </a>
      );
    }
    // File: [file:/uploads/xxx.pdf|originalname.pdf|12345]
    const fileMatch = content.match(/^\[file:(.+?)\|(.+?)\|(\d+)]$/);
    if (fileMatch) {
      const sizeKB = Math.round(parseInt(fileMatch[3]) / 1024);
      return (
        <a
          href={`${API_URL}${fileMatch[1]}`}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1 px-2 py-1 bg-yo-surface rounded text-xs hover:bg-yo-bg-light mt-1"
        >
          📎 {fileMatch[2]} ({sizeKB}KB)
        </a>
      );
    }
    return null;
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
    <div
      className={`flex-1 flex flex-col bg-yo-bg ${isDragOver ? 'ring-2 ring-yo-purple ring-inset' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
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
          <div className="ml-auto flex items-center gap-1">
            <select
              value={useIMVStore.getState().currentIMV}
              onChange={e => useIMVStore.getState().setIMV(e.target.value)}
              className="text-[10px] bg-yo-surface text-yo-text rounded px-1 py-0.5 outline-none cursor-pointer"
              title="IMVironment"
            >
              {IMVIRONMENTS.map(i => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="text-xs text-yo-text-muted hover:text-yo-text px-2 py-0.5 rounded hover:bg-yo-surface transition-colors"
              title="Search chat history"
            >
              🔍
            </button>
            <button
              onClick={exportChatHistory}
              className="text-xs text-yo-text-muted hover:text-yo-text px-2 py-0.5 rounded hover:bg-yo-surface transition-colors"
              title="Export chat history"
            >
              💾
            </button>
          </div>
        </div>
      )}

      {/* Search bar */}
      {showSearch && (
        <div className="px-4 py-2 border-b border-yo-surface bg-yo-bg-light">
          <input
            type="text"
            value={searchQuery}
            onChange={e => handleSearchChange(e.target.value)}
            placeholder="Search messages..."
            className="w-full text-xs bg-yo-surface px-2 py-1 rounded text-yo-text outline-none focus:ring-1 focus:ring-yo-purple"
            autoFocus
          />
          {searchResults.length > 0 && (
            <div className="mt-1 max-h-40 overflow-y-auto">
              {searchResults.map(msg => (
                <div key={msg.id} className="text-xs py-1 px-1 hover:bg-yo-surface rounded cursor-pointer">
                  <span className="text-yo-text-muted">{formatTime(msg.createdAt)}</span>{' '}
                  <span className="text-yo-accent">{msg.senderName}:</span>{' '}
                  <span>{msg.content}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto px-2 py-1 relative ${isBuzzing ? 'buzzing' : ''}`}
        style={{ background: imv.background !== 'transparent' ? imv.background : undefined }}
      >
        {/* IMV overlays */}
        {imv.overlay === 'fishtank' && (
          <div className="imv-fishtank">
            <span className="fish">🐠</span>
            <span className="fish">🐟</span>
            <span className="fish">🐡</span>
          </div>
        )}
        {imv.overlay === 'stars' && (
          <div className="imv-stars">
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={i}
                className="star"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        )}
        {/* Kiss effect on buzz */}
        {showKiss && <div className="imv-kiss">💋</div>}
        {loadingMore && (
          <div className="text-center text-xs text-yo-text-muted py-2">Loading older messages...</div>
        )}
        {activeMessages.map(msg => (
          <div key={msg.id} className={msg.type === 'buzz' ? 'chat-message-buzz' : 'chat-message'}>
            {msg.type === 'buzz' ? (
              <span>BUZZ!!!</span>
            ) : msg.type === 'system' ? (
              <span className="text-yo-text-muted text-xs italic">{msg.content}</span>
            ) : msg.type === 'file' ? (
              <>
                <span className="timestamp">{formatTime(msg.createdAt)}</span>
                <span className={msg.senderId === user?.id ? 'sender-self' : 'sender-other'}>
                  {msg.senderName}:
                </span>{' '}
                {renderFileContent(msg.content) || renderMessageContent(msg.content)}
              </>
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
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-2 py-0.5 text-xs text-yo-text-muted hover:text-yo-text hover:bg-yo-surface rounded transition-colors disabled:opacity-50"
            title="Send file"
          >
            📎
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) uploadFile(file);
              e.target.value = '';
            }}
          />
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

        {/* Upload progress */}
        {uploading && (
          <div className="px-2 py-1">
            <div className="flex items-center gap-2 text-[10px] text-yo-text-muted">
              <span>Uploading... {uploadProgress}%</span>
              <div className="flex-1 h-1 bg-yo-surface rounded overflow-hidden">
                <div className="h-full bg-yo-purple transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          </div>
        )}

        {/* Drag overlay */}
        {isDragOver && (
          <div className="px-4 py-2 text-center text-xs text-yo-purple-light bg-yo-purple/10 border-t border-yo-purple/30">
            Drop file to send
          </div>
        )}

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
