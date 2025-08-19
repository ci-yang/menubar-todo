# To Do List for Mac

A lightweight native Mac application for managing daily tasks directly from the Menu Bar.

## Overview

This application provides quick access to your to-do items through the macOS Menu Bar, allowing you to view and manage daily, weekly, and monthly tasks without switching between applications.

**Technology Stack**: 
- Electron
- TypeScript
- React
- Electron Store (for data persistence)

## Features

### Core Features (MVP)
- ✅ Menu Bar icon with popover window (320x480px)
- ✅ View tasks by: Daily, Weekly, Monthly
- ✅ Mark tasks as complete/incomplete
- ✅ Add new tasks from main window
- ✅ Auto-save functionality
- ✅ Light/Dark mode support

### Planned Features
- 🔄 Task editing and deletion
- 🔔 Reminder notifications
- ⌨️ Global keyboard shortcuts
- 🏷️ Categories and tags
- ☁️ iCloud sync
- 📱 iOS companion app

## Project Structure

```
todo-list-mac/
├── CLAUDE.md                    # AI assistant instructions
├── README.md                    # This file
├── package.json                 # NPM scripts and dependencies
├── tsconfig.json               # TypeScript configuration
├── electron.config.js          # Electron builder configuration
├── /design-spec/               # UI/UX design specifications
│   ├── wireframes/            # HTML interactive wireframes
│   ├── user-flows.md          # User interaction flows
│   └── README.md              # Design documentation overview
├── /src/
│   ├── main/                  # Electron main process
│   │   ├── index.ts          # Main entry point
│   │   ├── menubar.ts        # Menu bar management
│   │   └── store.ts          # Data persistence
│   ├── renderer/              # Electron renderer process
│   │   ├── App.tsx           # Root React component
│   │   ├── index.tsx         # Renderer entry point
│   │   └── components/       # React components
│   ├── shared/                # Shared types and utilities
│   │   ├── types.ts          # TypeScript interfaces
│   │   └── constants.ts      # App constants
│   └── preload/               # Preload scripts
├── /assets/                   # Icons and images
│   ├── icons/                # App icons
│   └── images/               # UI images
├── /specs/                    # Project specifications
│   ├── user-stories/          # User stories with inline design specs
│   │   ├── phase-1/          # MVP user stories (8 files)
│   │   ├── phase-2/          # Enhanced features (29 files)
│   │   └── dependencies.md   # Story dependencies map
│   ├── user-stories-priority.md  # Consolidated stories & priorities
│   ├── priority.md           # Sprint planning & tracking
│   └── PRD.md                # Product requirements document
├── /dist/                     # Built application
└── /release/                  # Packaged releases
```

## Data Model

```typescript
interface ToDoItem {
  id: string;
  title: string;
  dueDate: Date;
  isCompleted: boolean;
  recurrence?: 'daily' | 'weekly' | 'monthly' | null;
  createdAt: Date;
  completedAt?: Date;
}

interface AppSettings {
  lastViewMode: 'daily' | 'weekly' | 'monthly';
  theme: 'light' | 'dark' | 'auto';
}
```

## Development

### Prerequisites
- Node.js 18+
- npm or yarn
- macOS (for development and testing)

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/todo-list-mac.git
cd todo-list-mac

# Install dependencies
npm install
```

### Available Scripts
```bash
# Development
npm run dev              # Start in development mode
npm run dev:main         # Start main process only
npm run dev:renderer     # Start renderer process only

# Build
npm run build            # Build for production
npm run build:main       # Build main process
npm run build:renderer   # Build renderer process

# Package
npm run package          # Package for current platform
npm run package:mac      # Package for macOS
npm run package:mas      # Package for Mac App Store
npm run package:dmg      # Create DMG installer

# Testing
npm test                 # Run all tests
npm run test:unit        # Run unit tests
npm run test:e2e         # Run E2E tests

# Linting & Formatting
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format with Prettier
```

## Architecture

### Main Process
- Manages Menu Bar tray icon
- Controls popover window lifecycle
- Handles IPC communication
- Manages data persistence

### Renderer Process
- React application for UI
- State management with Context API
- Component-based architecture
- Responsive design

### Security
- Context isolation enabled
- Node.js integration disabled in renderer
- Secure IPC communication via preload scripts
- Content Security Policy implemented

## User Stories

### Phase 1 (MVP) - 8 Core Stories
1. **US-1.1**: 顯示選單列圖示
2. **US-1.2**: 切換彈出視窗
3. **US-2.2**: 主視窗檢視每日任務
4. **US-3.3**: Popup 快速新增任務
5. **US-4.1**: 開啟主應用視窗
6. **US-5.1**: 自動儲存資料
7. **US-6.1**: 主視窗編輯任務
8. **US-6.2**: 主視窗刪除任務

### Phase 2 (Enhanced Features) - 29 Stories
Includes advanced features like:
- 檢視切換控制、週/月檢視
- 任務狀態管理、完整表單驗證
- 搜尋、篩選、排序功能
- 提醒與通知系統
- 全域鍵盤快捷鍵
- 分類與標籤系統
- iCloud 同步
- 資料匯出與統計

*Full user stories with acceptance criteria and design specifications are available in `/specs/user-stories/`*

## Design Guidelines

- Follow macOS Human Interface Guidelines
- Support system light/dark mode
- Use native macOS UI patterns
- Maintain 60fps performance
- Keep memory usage under 50MB

### Design Documentation

Design specifications are embedded directly within each user story for better context:
- Visual specs (colors, typography, spacing) are included inline
- Interactive wireframes are available in `/design-spec/wireframes/`
- User flows documented in `/design-spec/user-flows.md`
- Each user story in `/specs/user-stories/` contains its own design requirements

This approach ensures developers have all necessary design information alongside functional requirements.

## Testing

```bash
# Unit tests with Jest
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests with Playwright
npm run test:e2e
```

## Building for Production

```bash
# Build and package for macOS
npm run build
npm run package:mac

# Create DMG for distribution
npm run package:dmg
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- UI components with [React](https://reactjs.org/)
- Icons from [SF Symbols](https://developer.apple.com/sf-symbols/)