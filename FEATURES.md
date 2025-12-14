# Features Overview

## 🚫 Site Blocker

### Core Features
- **Full Site Blocking**: Block entire websites completely
- **Selective Blocking**: Block specific sections of websites using CSS selectors
  - Example: Block Facebook news feed but allow Messenger
  - Example: Block YouTube recommendations but allow video player
- **Timed Breaks**: Schedule breaks on blocked sites
  - Set break duration (e.g., 5 minutes per hour)
  - Automatic break expiration
- **Nuclear Mode**: Block all distracting sites for a set period
  - Automatically closes distracting tabs
  - Configurable duration
  - Visual notifications

### Advanced Features
- Customizable blocking rules per domain
- Break timer management
- Visual blocked page with restore option
- Persistent rule storage
- Real-time blocking enforcement

## 📑 Tab Manager

### Core Features
- **Auto-Suspend**: Automatically suspend inactive tabs
  - Configurable inactivity threshold (default: 15 minutes)
  - Memory and CPU savings
  - Seamless restoration on access
- **Session Management**: Save and restore tab sessions
  - Save all tabs in current window
  - One-click session restore
  - Session history (up to 50 sessions)
- **Memory Tracking**: Monitor memory usage
  - Active vs suspended tab count
  - Estimated memory savings
  - Visual statistics

### Advanced Features
- Tab activity tracking
- Pinned tab protection (optional)
- Badge notifications for high tab count
- Session metadata (date, tab count)
- Automatic cleanup of old sessions

## 📋 Task Clipper

### Core Features
- **Quick Task Creation**: Right-click context menu integration
  - Create tasks from any webpage
  - Include selected text automatically
  - Auto-populate page title and URL
- **Multi-Service Support**: Integrate with popular task managers
  - Todoist
  - ClickUp
  - Trello
  - Asana
  - Linear
- **Smart Content Extraction**: Automatically capture context
  - Page title
  - Selected text
  - Source URL
  - Optional due dates

### Advanced Features
- Service-specific configuration
- API key management
- Task creation with metadata
- Error handling and feedback
- Persistent service settings

## 🍅 Pomodoro Timer

### Core Features
- **Pomodoro Technique**: 25-minute focus sessions
  - Customizable work duration
  - Short breaks (5 minutes)
  - Long breaks (15 minutes) every 4 pomodoros
- **Task Integration**: Link timer to tasks
  - Set current task
  - Track focus time per task
- **Statistics Tracking**: Monitor productivity
  - Daily pomodoro count
  - Total pomodoros completed
  - Total focus time
  - Daily reset automation

### Advanced Features
- Visual circular progress indicator
- Browser badge with time remaining
- Desktop notifications
- Auto-start breaks after work sessions
- Customizable timer durations
- Pause/resume functionality
- Session state persistence

## Integration Points

### Cross-Extension Features
- **Site Blocker + Pomodoro**: Can integrate to auto-enable nuclear mode during focus sessions
- **Tab Manager + Site Blocker**: Suspended tabs don't interfere with blocking
- **Task Clipper + Pomodoro**: Create tasks and start pomodoro sessions together

## Technical Highlights

- **Manifest V3**: All extensions use latest Chrome extension standard
- **Chrome Storage API**: Persistent data storage
- **Service Workers**: Efficient background processing
- **Declarative APIs**: Performance-optimized blocking
- **Modern JavaScript**: ES6+ features
- **Responsive UI**: Beautiful, modern interfaces

## Privacy & Security

- **Local Storage**: Most data stored locally
- **Sync Storage**: Settings synced across devices (encrypted by Chrome)
- **No External Servers**: All processing happens locally
- **API Keys**: Stored securely in Chrome's encrypted storage
- **No Tracking**: Zero analytics or tracking

## Browser Compatibility

- ✅ Chrome 88+
- ✅ Edge 88+
- ⚠️ Firefox (requires modifications for Manifest V3)

