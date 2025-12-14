# Installation Guide

## Prerequisites

- Google Chrome 88+ or Microsoft Edge 88+
- Basic knowledge of browser extensions

## Step-by-Step Installation

### 1. Prepare Icons

Before loading the extensions, you need to add icon files. For each extension:

1. Navigate to the extension's `icons` folder (e.g., `site-blocker/icons/`)
2. Create or download three icon files:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

You can use any image editor or online icon generator. Simple colored squares with emojis work fine for testing.

### 2. Load Extensions in Chrome/Edge

#### For Chrome:
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the extension folder (e.g., `site-blocker`)
5. Repeat for each extension you want to install

#### For Edge:
1. Open Edge and navigate to `edge://extensions/`
2. Enable **Developer mode** (toggle in bottom-left corner)
3. Click **Load unpacked**
4. Select the extension folder
5. Repeat for each extension

### 3. Configure Extensions

#### Site Blocker
- Click the extension icon in the toolbar
- Add domains to block
- Configure selective blocking rules
- Set up nuclear mode if needed

#### Tab Manager
- Click the extension icon
- Configure auto-suspend settings
- Save your first session

#### Task Clipper
- Click the extension icon
- Configure at least one task manager service:
  - Enter API keys/credentials
  - Enable the service
- Right-click on any webpage to create tasks

#### Pomodoro Timer
- Click the extension icon
- Adjust timer durations if needed
- Start your first pomodoro session

## Troubleshooting

### Icons Not Showing
- Make sure all three icon files exist in the `icons` folder
- Check that file names are exactly `icon16.png`, `icon48.png`, `icon128.png`
- Reload the extension after adding icons

### Extension Not Loading
- Check the browser console for errors (`chrome://extensions/` → click "Errors")
- Ensure all required files are present
- Verify `manifest.json` is valid JSON

### Permissions Issues
- Some extensions require specific permissions
- Review permission requests when loading
- Check `manifest.json` for required permissions

### API Integration Issues (Task Clipper)
- Verify API keys are correct
- Check service-specific requirements:
  - **Todoist**: API key from Settings → Integrations
  - **ClickUp**: API key + List ID
  - **Trello**: API key + Token + List ID
  - **Asana**: Personal Access Token
  - **Linear**: API key + Team ID

## Development Mode

For development and testing:

1. Make changes to extension files
2. Go to `chrome://extensions/` or `edge://extensions/`
3. Click the **reload** icon (🔄) on the extension card
4. Test your changes

## Building for Production

These extensions are ready to use in development mode. For production:

1. Create proper icons (professional design)
2. Test all features thoroughly
3. Consider packaging for Chrome Web Store:
   - Use `chrome://extensions/` → "Pack extension"
   - Or use Chrome Web Store Developer Dashboard

## Notes

- Extensions use Chrome Storage API for data persistence
- Site Blocker and Tab Manager use local storage for better performance
- Task Clipper stores API keys in sync storage (encrypted by Chrome)
- All extensions are Manifest V3 compatible

