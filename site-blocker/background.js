// Site Blocker Background Service Worker
class SiteBlocker {
  constructor() {
    this.rules = new Map();
    this.breakTimers = new Map();
    this.nuclearMode = false;
    this.nuclearEndTime = null;
    this.init();
  }

  async init() {
    await this.loadRules();
    await this.loadNuclearMode();
    this.setupAlarms();
    this.setupNavigationListener();
  }

  async loadRules() {
    const data = await chrome.storage.sync.get(['blockRules', 'breakTimers']);
    if (data.blockRules) {
      this.rules = new Map(data.blockRules);
    }
    if (data.breakTimers) {
      this.breakTimers = new Map(data.breakTimers);
    }
  }

  async loadNuclearMode() {
    const data = await chrome.storage.local.get(['nuclearMode', 'nuclearEndTime']);
    this.nuclearMode = data.nuclearMode || false;
    this.nuclearEndTime = data.nuclearEndTime || null;
    
    if (this.nuclearMode && this.nuclearEndTime) {
      const now = Date.now();
      if (now >= this.nuclearEndTime) {
        await this.disableNuclearMode();
      }
    }
  }

  async saveRules() {
    await chrome.storage.sync.set({
      blockRules: Array.from(this.rules.entries()),
      breakTimers: Array.from(this.breakTimers.entries())
    });
  }

  setupAlarms() {
    // Check for expired breaks
    chrome.alarms.onAlarm.addListener(async (alarm) => {
      if (alarm.name.startsWith('break-end-')) {
        const domain = alarm.name.replace('break-end-', '');
        await this.endBreak(domain);
      } else if (alarm.name === 'nuclear-check') {
        await this.checkNuclearMode();
      }
    });

    // Periodic check for nuclear mode
    chrome.alarms.create('nuclear-check', { periodInMinutes: 1 });
  }

  setupNavigationListener() {
    chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
      if (details.frameId !== 0) return; // Only main frame

      const url = new URL(details.url);
      const domain = url.hostname;

      // Check nuclear mode first
      if (this.nuclearMode && await this.isDistractingSite(domain)) {
        chrome.tabs.update(details.tabId, {
          url: chrome.runtime.getURL('blocked.html') + '?mode=nuclear&url=' + encodeURIComponent(details.url)
        });
        return;
      }

      // Check specific blocking rules
      const rule = this.rules.get(domain);
      if (rule) {
        if (rule.type === 'full') {
          // Check if break is active
          const breakData = this.breakTimers.get(domain);
          if (breakData && breakData.activeUntil > Date.now()) {
            return; // Allow during break
          }
          
          chrome.tabs.update(details.tabId, {
            url: chrome.runtime.getURL('blocked.html') + '?mode=blocked&url=' + encodeURIComponent(details.url) + '&domain=' + encodeURIComponent(domain)
          });
        } else if (rule.type === 'selective') {
          // Inject content script to block specific sections
          chrome.tabs.sendMessage(details.tabId, {
            action: 'blockSelective',
            selectors: rule.selectors
          }).catch(() => {
            // Tab might not be ready, will be handled by content script
          });
        }
      }
    });
  }

  async isDistractingSite(domain) {
    const distractingSites = [
      'facebook.com', 'instagram.com', 'twitter.com', 'x.com',
      'tiktok.com', 'youtube.com', 'reddit.com', 'pinterest.com',
      'linkedin.com', 'snapchat.com', 'discord.com'
    ];
    
    return distractingSites.some(site => domain.includes(site));
  }

  async addRule(domain, type, selectors = []) {
    this.rules.set(domain, { type, selectors, createdAt: Date.now() });
    await this.saveRules();
    await this.updateDeclarativeRules();
  }

  async removeRule(domain) {
    this.rules.delete(domain);
    await this.saveRules();
    await this.updateDeclarativeRules();
  }

  async startBreak(domain, minutes) {
    const endTime = Date.now() + (minutes * 60 * 1000);
    this.breakTimers.set(domain, {
      activeUntil: endTime,
      startedAt: Date.now(),
      duration: minutes
    });
    await this.saveRules();
    
    chrome.alarms.create(`break-end-${domain}`, { when: endTime });
    
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Break Started',
      message: `You have ${minutes} minutes on ${domain}`
    });
  }

  async endBreak(domain) {
    this.breakTimers.delete(domain);
    await this.saveRules();
    
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Break Ended',
      message: `Your break on ${domain} has ended`
    });
  }

  async enableNuclearMode(minutes) {
    this.nuclearMode = true;
    this.nuclearEndTime = Date.now() + (minutes * 60 * 1000);
    
    await chrome.storage.local.set({
      nuclearMode: true,
      nuclearEndTime: this.nuclearEndTime
    });

    chrome.alarms.create('nuclear-end', { when: this.nuclearEndTime });

    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Nuclear Mode Activated',
      message: `All distracting sites blocked for ${minutes} minutes`
    });

    // Close all distracting tabs
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.url) {
        try {
          const url = new URL(tab.url);
          if (await this.isDistractingSite(url.hostname)) {
            chrome.tabs.remove(tab.id);
          }
        } catch (e) {
          // Invalid URL, skip
        }
      }
    }
  }

  async disableNuclearMode() {
    this.nuclearMode = false;
    this.nuclearEndTime = null;
    
    await chrome.storage.local.set({
      nuclearMode: false,
      nuclearEndTime: null
    });

    chrome.alarms.clear('nuclear-end');

    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Nuclear Mode Deactivated',
      message: 'You can now access all sites'
    });
  }

  async checkNuclearMode() {
    if (this.nuclearMode && this.nuclearEndTime) {
      if (Date.now() >= this.nuclearEndTime) {
        await this.disableNuclearMode();
      }
    }
  }

  async updateDeclarativeRules() {
    // This would be used for more advanced blocking if needed
    // For now, we handle blocking via navigation listener
  }

  getRules() {
    return Array.from(this.rules.entries()).map(([domain, rule]) => ({
      domain,
      ...rule
    }));
  }

  getBreakTimers() {
    return Array.from(this.breakTimers.entries()).map(([domain, timer]) => ({
      domain,
      ...timer,
      remaining: Math.max(0, Math.floor((timer.activeUntil - Date.now()) / 1000 / 60))
    }));
  }

  getNuclearStatus() {
    if (!this.nuclearMode) return null;
    
    const remaining = Math.max(0, Math.floor((this.nuclearEndTime - Date.now()) / 1000 / 60));
    return {
      active: true,
      remainingMinutes: remaining
    };
  }
}

// Initialize blocker
const blocker = new SiteBlocker();

// Message handling
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    switch (message.action) {
      case 'addRule':
        await blocker.addRule(message.domain, message.type, message.selectors);
        sendResponse({ success: true });
        break;
      
      case 'removeRule':
        await blocker.removeRule(message.domain);
        sendResponse({ success: true });
        break;
      
      case 'startBreak':
        await blocker.startBreak(message.domain, message.minutes);
        sendResponse({ success: true });
        break;
      
      case 'enableNuclear':
        await blocker.enableNuclearMode(message.minutes);
        sendResponse({ success: true });
        break;
      
      case 'disableNuclear':
        await blocker.disableNuclearMode();
        sendResponse({ success: true });
        break;
      
      case 'getRules':
        sendResponse({ rules: blocker.getRules() });
        break;
      
      case 'getBreaks':
        sendResponse({ breaks: blocker.getBreakTimers() });
        break;
      
      case 'getNuclearStatus':
        sendResponse({ status: blocker.getNuclearStatus() });
        break;
      
      default:
        sendResponse({ error: 'Unknown action' });
    }
  })();
  return true; // Keep channel open for async response
});

