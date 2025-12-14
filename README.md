# Productivity Browser Extensions Suite 🚀

A comprehensive collection of browser extensions designed to boost productivity, manage distractions, and streamline workflows.

## Extensions Included

### 1. Focus & Distraction Management 📵

#### Customizable Site Blocker
- **Advanced blocking**: Block specific sections of websites (e.g., Facebook news feed but allow Messenger)
- **Timed breaks**: Allow timed breaks on blocked sites (e.g., 5 minutes of Instagram per hour)
- **Nuclear Option**: Block all distracting sites for a set period
- **Customizable rules**: Create complex blocking rules per site

#### Tab Saver & Manager (Memory Booster)
- **Auto-suspend**: Automatically suspend/hibernate inactive tabs to free up memory and CPU
- **Session management**: Convert all open tabs to a single list/session
- **One-click restore**: Restore entire sessions with a single click
- **Memory monitoring**: Track memory usage and savings

### 2. Workflow Automation & Integration 🔗

#### Universal Task Clipper
- **Quick task creation**: Right-click on any page to create tasks
- **Multi-service support**: Integrate with Todoist, ClickUp, Trello, and more
- **Auto-populate**: Automatically include page title and URL
- **Text selection**: Select text to include in task description

### 3. Time Management & Tracking ⏱️

#### Pomodoro/Focus Timer
- **Pomodoro technique**: 25-minute focus sessions with breaks
- **Customizable timers**: Set custom work/break durations
- **Task integration**: Link timer sessions to tasks
- **Statistics tracking**: Track focus time and productivity metrics
- **Notifications**: Desktop and browser notifications

## Installation

### Development Setup

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Build extensions:
   ```bash
   npm run build
   ```

4. Load extensions in Chrome/Edge:
   - Open `chrome://extensions/` or `edge://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the extension folder (e.g., `site-blocker`, `tab-manager`, etc.)

## Project Structure

```
.
├── site-blocker/          # Customizable Site Blocker extension
├── tab-manager/           # Tab Saver & Manager extension
├── task-clipper/          # Universal Task Clipper extension
├── pomodoro-timer/        # Pomodoro/Focus Timer extension
├── shared/                # Shared utilities and components
└── README.md
```

## Features Overview

### Site Blocker
- ✅ Selective blocking (specific page sections)
- ✅ Timed breaks with scheduling
- ✅ Nuclear mode for complete focus
- ✅ Visual feedback and notifications

### Tab Manager
- ✅ Automatic tab suspension
- ✅ Session save/restore
- ✅ Memory usage tracking
- ✅ Tab grouping and organization

### Task Clipper
- ✅ Right-click context menu integration
- ✅ Multiple task manager integrations
- ✅ Smart content extraction
- ✅ Quick task creation

### Pomodoro Timer
- ✅ Customizable work/break cycles
- ✅ Task tracking integration
- ✅ Productivity statistics
- ✅ Focus mode with site blocking integration

## Browser Compatibility

- Chrome 88+
- Edge 88+
- Firefox (with modifications)

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

