# YoTalk — Implementation Plan

## Context
Tái hiện trải nghiệm Yahoo Messenger dưới dạng app chat cá nhân tên **YoTalk**. Ban đầu 2 users (Kva + chị Nguyệt), mở rộng tối đa ~50 bạn bè. Self-host trên Mac Mini Intel 2014 (hoặc VPS).

---

## Tech Stack

| Layer | Choice | Lý do |
|---|---|---|
| Desktop | **Electron + React + TypeScript** | Cross-platform, ecosystem lớn, dễ implement window effects (Buzz shake) |
| Backend | **Node.js + Express + Socket.io** | Realtime, nhẹ, Mac Mini Intel 2014 chạy thoải mái với 50 users |
| Database | **SQLite** (via better-sqlite3) | Đơn giản, không cần DB server riêng, đủ cho <50 users. Migrate PostgreSQL nếu cần |
| Cache/Presence | **In-memory** (Map/Set trong Node process) | <50 users không cần Redis |
| File Storage | **Local filesystem** + serve qua Express static | Đơn giản, đủ cho personal use |
| Auth | **JWT + bcrypt** | Simple, stateless |

### Project Structure
```
yotalk/
├── server/                  # Node.js backend
│   ├── src/
│   │   ├── index.ts         # Express + Socket.io server
│   │   ├── auth/            # JWT auth, login/register
│   │   ├── chat/            # Message handlers, history
│   │   ├── presence/        # Online/offline/busy/invisible tracking
│   │   ├── contacts/        # Buddy list, groups
│   │   ├── files/           # File upload/download
│   │   └── db/              # SQLite schema, migrations
│   └── package.json
├── client/                  # Electron + React
│   ├── src/
│   │   ├── main/            # Electron main process
│   │   ├── renderer/        # React app
│   │   │   ├── components/  # UI components
│   │   │   ├── hooks/       # Custom hooks (useSocket, usePresence...)
│   │   │   ├── stores/      # Zustand state management
│   │   │   ├── assets/      # Emoticons, sounds, themes
│   │   │   └── styles/      # Tailwind + custom CSS
│   │   └── preload/         # Electron preload scripts
│   └── package.json
├── shared/                  # Shared types, constants, emoticon codes
│   └── src/
└── package.json             # Monorepo root (npm workspaces)
```

---

## Phase 1 — Core Chat MVP
**Mục tiêu**: 2 người chat được với nhau, có buddy list, presence, emoticons cơ bản.
**Thời lượng ước tính**: Foundation để build mọi thứ sau này.

### 1.1 Project Setup
- **Ai làm**: Claude
- Monorepo với npm workspaces (server + client + shared)
- TypeScript config, ESLint, Prettier
- Electron boilerplate với React + Vite
- Express + Socket.io server boilerplate
- SQLite schema ban đầu

### 1.2 Auth System
- **Ai làm**: Codex
- **Phase 1**: Seed 2 users sẵn trong DB (Kva + chị Nguyệt). Chỉ cần login → JWT token. KHÔNG cần register.
- Auto-reconnect khi token còn valid
- **Phase sau**: Thêm register flow khi mở rộng >2 users
- DB tables: `users` (pre-seeded)

### 1.3 Buddy List & Contacts
- **Ai làm**: Claude (UI layout) + Codex (CRUD API)
- **UI**: Sidebar trái, collapsible groups (Friends, Family, Work...)
- Mỗi contact: presence dot (xanh/vàng/đỏ/xám) + display name + status text
- Add/remove contact, tạo/xóa group
- DB tables: `contacts`, `contact_groups`

### 1.4 Presence System
- **Ai làm**: Claude
- States: Online, Busy, Be Right Back, Stepped Out, Invisible, Offline
- Custom status text (free text input)
- Broadcast presence change qua Socket.io rooms
- Idle detection (auto switch to Away sau X phút)
- In-memory tracking, sync to DB khi disconnect

### 1.5 1-1 Chat (Realtime)
- **Ai làm**: Claude (socket logic) + Codex (UI components)
- **UI**: Panel phải, tab cho mỗi conversation
- Chat text kiểu Yahoo classic: `[timestamp] nickname: message` — màu khác nhau cho mình/đối phương, KHÔNG bubble
- Toolbar giữa chat area và input box (emoticon picker, buzz button, file button)
- Input box đơn giản (textarea, chưa rich text)
- Typing indicator ("... đang gõ")
- Socket events: `message:send`, `message:receive`, `typing:start`, `typing:stop`
- DB tables: `messages`, `conversations`

### 1.6 Basic Emoticon System
- **Ai làm**: Claude (engine) + Gemini (tìm asset GIF gốc)
- Text code → animated GIF replacement (`:)` → smile.gif)
- Bộ cơ bản ~20 emoticons phổ biến nhất
- Emoticon picker popup (grid hiển thị tất cả)
- **Gemini task**: Thu thập bộ emoticon GIF gốc Y!M (96+ official + hidden). Tìm từ archive.org, GitHub repos, fan collections.

### 1.7 Sound System
- **Ai làm**: Gemini (tìm sounds) + Codex (implement playback)
- Sounds: new message "ding", buddy online, buddy offline
- Volume control, mute option
- **Gemini task**: Thu thập sound files gốc Y!M (.wav/.mp3) — message received, buddy sign in/out, buzz sound

---

## Phase 2 — Classic Y!M Experience
**Mục tiêu**: Buzz, full emoticons, chat history — tạo "feel" Yahoo thật sự.

### 2.1 Buzz
- **Ai làm**: Claude
- Click nút Buzz hoặc phím tắt Ctrl+G
- Phía nhận: cửa sổ Electron **rung lắc** (dùng `BrowserWindow.setPosition` animation) + buzz sound
- Hiển thị "BUZZ!!!" trong chat area (styled khác biệt)
- **Cooldown 5 giây** — disable nút trong thời gian chờ
- Socket event: `buzz:send` → `buzz:receive`

### 2.2 Full Emoticon Set
- **Ai làm**: Codex (implement mapping) + Gemini (assets)
- Mở rộng lên 96+ official emoticons + hidden emoticons
- Emoticon picker theo categories (Biểu cảm, Hành động, Cảm xúc, Hidden)
- Hidden emoticons chỉ hoạt động khi gõ code, không hiện trong picker (đúng Y!M gốc)

### 2.3 Chat History & Archive
- **Ai làm**: Codex
- Lưu tất cả messages vào SQLite
- Search chat history (full-text search)
- Scroll up để load older messages (pagination)
- Export chat history (text file)

### 2.4 Notifications
- **Ai làm**: Codex
- **Buddy Online Alert**: Desktop notification khi contact sign in
- **New message**: Notification + taskbar flash khi window không focus
- Sound cho mỗi loại event
- Notification preferences per-contact (mute specific person)

---

## Phase 3 — Rich Media & Personalization
**Mục tiêu**: File sharing, IMVironments, Skins — personalization layer.

### 3.1 File & Image Transfer
- **Ai làm**: Claude (chunked upload) + Codex (UI)
- Drag & drop file vào chat
- Image preview inline trong chat
- File size limit: 50MB (phù hợp Mac Mini storage)
- Progress bar khi upload
- Lưu files trên server filesystem, serve qua Express

### 3.2 IMVironments
- **Ai làm**: Claude
- Chat window background thay đổi theo theme
- **Heart**: Buzz → hiệu ứng Kiss (hình môi phủ chat window rồi fade out)
- **Fishtank**: Cá bơi qua lại bằng CSS animation / Lottie
- Mỗi user chọn IMVironment riêng, hiển thị ở cả 2 phía
- Extensible: dễ thêm theme mới sau

### 3.3 Avatar & Display Picture
- **Ai làm**: Codex
- Upload ảnh đại diện
- Hiển thị trong buddy list + đầu chat window
- Resize/crop khi upload

### 3.4 Skins / Themes
- **Ai làm**: Codex (UI) + Claude (theme engine)
- Light/Dark mode cơ bản
- Color scheme customization (accent color, chat text colors)
- Preset themes gợi nhớ Y!M (purple classic, blue, green)
- CSS variables system cho dễ extend

### 3.5 Audibles (nếu tìm được assets)
- **Ai làm**: Claude + Gemini
- Animated character + audio clip gửi trong chat
- Hiển thị như rich embed trong chat area
- **Gemini task**: Tìm/tái tạo audible animations (có thể dùng Lottie thay thế nếu không tìm được GIF gốc)

---

## Phase 4 — Mobile (React Native)
**Mục tiêu**: App mobile chia sẻ logic với desktop.

### 4.1 React Native Setup
- **Ai làm**: Claude
- Expo hoặc bare React Native
- Share `shared/` package types & constants
- Socket.io client connect tới cùng server

### 4.2 Core Features Port
- **Ai làm**: Codex
- Auth (login/register)
- Buddy list (native list component)
- 1-1 chat với emoticons
- Presence & notifications (push via Firebase/APNs)

### 4.3 Mobile-Specific
- **Ai làm**: Claude
- **Shake to Buzz** (accelerometer → buzz event)
- Push notifications khi app background
- Image picker + camera cho gửi ảnh
- Adaptive UI (khác desktop nhưng cùng data)

---

## Phase 5 — Group & Advanced
**Mục tiêu**: Mở rộng tính năng cho nhóm bạn bè.

### 5.1 Group Chat / Chat Rooms
- Tạo room, invite members, room name
- Admin controls (kick, mute)
- Hiển thị participant list trong chat

### 5.2 Rich Text Editor (Slack-style)
- Thay textarea bằng rich editor (TipTap hoặc Slate.js)
- **Bold**, *Italic*, ~~Strikethrough~~, `code`
- Markdown shortcuts
- Emoji picker tích hợp vào editor
- Link preview

### 5.3 Doodle (Vẽ chung real-time)
- Canvas shared giữa 2+ người
- Pen, colors, eraser
- Sync qua Socket.io (broadcast draw events)

### 5.4 Voice Call (WebRTC)
- 1-1 voice call
- WebRTC peer connection qua signaling server (Socket.io)
- Call UI: incoming call popup, mute, end call

### 5.5 Pop-out Chat Windows
- Mở conversation ra cửa sổ Electron riêng (kiểu Y!M cũ)
- Optional — user chọn tab hoặc pop-out

---

## Gemini Task List (Thu thập assets)

Giao cho Gemini chạy song song ngay từ đầu:

1. **Emoticon GIFs**: Tìm bộ 96+ emoticon animated GIF gốc Y!M. Nguồn: archive.org, GitHub repos (yahoo-emoticons), fan sites, emojipedia Yahoo section.
2. **Sound effects**: Message received ding, buddy sign in/out, buzz sound, door open/close. Nguồn: YouTube rips, sound archive sites, Reddit r/yahoo.
3. **IMVironment assets**: Heart animation, fishtank background, fish sprites. Có thể tái tạo bằng CSS/Lottie nếu không tìm gốc.
4. **Audible animations**: Tìm Flash-to-GIF conversions của các audible characters. Nếu không có, thiết kế Lottie thay thế.
5. **Y!M UI reference screenshots**: Collect HD screenshots các phiên bản Y!M 9, 10, 11 để reference khi design.

---

## Verification & Testing

### Mỗi Phase hoàn thành cần verify:
- **Phase 1**: 2 users (Kva + chị Nguyệt) login, thấy nhau trong buddy list, chat realtime, gửi emoticon, nghe sound — trên Mac Mini server
- **Phase 2**: Buzz rung cửa sổ + sound, search chat history, notification khi buddy online
- **Phase 3**: Gửi file/ảnh, đổi IMVironment (Heart → Kiss khi Buzz), đổi theme
- **Phase 4**: Mobile app connect cùng server, chat cross-platform desktop↔mobile, shake to buzz
- **Phase 5**: Group chat hoạt động, rich editor, voice call kết nối

### Dev workflow:
- Server chạy trên Mac Mini (hoặc local dev trước)
- Client dev trên máy cá nhân, build → test connect tới server
- Mỗi feature xong → commit + test manual với 2 accounts

---

## Bắt đầu Phase 1

Thứ tự triển khai Phase 1:
1. **Claude**: Project setup (monorepo, boilerplate, DB schema) — `1.1`
2. **Codex**: Auth system — `1.2` (sau khi Claude setup xong)
3. **Claude**: Presence system + Socket.io core — `1.4`
4. **Claude + Codex song song**: Buddy List UI (`1.3`) + Chat UI (`1.5`)
5. **Claude**: Emoticon engine — `1.6`
6. **Codex**: Sound playback — `1.7`
7. **Gemini**: Chạy song song từ đầu — thu thập emoticons, sounds, screenshots reference