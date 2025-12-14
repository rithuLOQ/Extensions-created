// Popup script for Site Blocker
document.addEventListener('DOMContentLoaded', async () => {
  const domainInput = document.getElementById('domain-input');
  const addRuleBtn = document.getElementById('add-rule-btn');
  const rulesList = document.getElementById('rules-list');
  const breaksList = document.getElementById('breaks-list');
  const nuclearMinutes = document.getElementById('nuclear-minutes');
  const nuclearEnableBtn = document.getElementById('nuclear-enable');
  const nuclearDisableBtn = document.getElementById('nuclear-disable');
  const nuclearStatus = document.getElementById('nuclear-status');
  const themeToggle = document.getElementById('theme-toggle');

  // Load and apply theme
  async function loadTheme() {
    try {
      const result = await chrome.storage.local.get('siteBlockerTheme');
      const isDarkMode = result.siteBlockerTheme === 'dark';
      themeToggle.checked = isDarkMode;
      applyTheme(isDarkMode);
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  }

  function applyTheme(isDarkMode) {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }

  // Theme toggle handler
  themeToggle.addEventListener('change', async (e) => {
    const isDarkMode = e.target.checked;
    applyTheme(isDarkMode);
    await chrome.storage.local.set({ siteBlockerTheme: isDarkMode ? 'dark' : 'light' });
  });

  // Collapsible sections functionality
  const rulesHeader = document.getElementById('rules-header');
  const rulesContent = document.getElementById('rules-content');
  const rulesSection = rulesHeader.closest('.collapsible-section');
  const breaksHeader = document.getElementById('breaks-header');
  const breaksContent = document.getElementById('breaks-content');
  const breaksSection = breaksHeader.closest('.collapsible-section');

  // Load collapsed/expanded state
  async function loadSectionStates() {
    try {
      const result = await chrome.storage.local.get(['rulesExpanded', 'breaksExpanded']);
      if (result.rulesExpanded !== undefined) {
        if (result.rulesExpanded) {
          rulesSection.classList.add('expanded');
        } else {
          rulesSection.classList.remove('expanded');
        }
      } else {
        // Default: collapsed
        rulesSection.classList.remove('expanded');
      }
      
      if (result.breaksExpanded !== undefined) {
        if (result.breaksExpanded) {
          breaksSection.classList.add('expanded');
        } else {
          breaksSection.classList.remove('expanded');
        }
      } else {
        // Default: collapsed
        breaksSection.classList.remove('expanded');
      }
    } catch (error) {
      console.error('Error loading section states:', error);
    }
  }

  // Toggle rules section
  rulesHeader.addEventListener('click', async () => {
    const isExpanded = rulesSection.classList.contains('expanded');
    if (isExpanded) {
      rulesSection.classList.remove('expanded');
      await chrome.storage.local.set({ rulesExpanded: false });
    } else {
      rulesSection.classList.add('expanded');
      await chrome.storage.local.set({ rulesExpanded: true });
    }
  });

  // Toggle breaks section
  breaksHeader.addEventListener('click', async () => {
    const isExpanded = breaksSection.classList.contains('expanded');
    if (isExpanded) {
      breaksSection.classList.remove('expanded');
      await chrome.storage.local.set({ breaksExpanded: false });
    } else {
      breaksSection.classList.add('expanded');
      await chrome.storage.local.set({ breaksExpanded: true });
    }
  });

  // Add rule - Enter key support
  domainInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
      await addRule();
    }
  });

  // Add rule
  addRuleBtn.addEventListener('click', async () => {
    await addRule();
  });

  async function addRule() {
    const domain = domainInput.value.trim();
    if (!domain) {
      alert('Please enter a domain');
      return;
    }

    try {
      await chrome.runtime.sendMessage({
        action: 'addRule',
        domain,
        type: 'full',
        selectors: []
      });

      domainInput.value = '';
      loadRules();
    } catch (error) {
      alert('Error adding rule: ' + error.message);
    }
  }

  // Nuclear mode
  nuclearEnableBtn.addEventListener('click', async () => {
    const minutes = parseInt(nuclearMinutes.value);
    if (!minutes || minutes < 1) {
      alert('Please enter a valid number of minutes');
      return;
    }

    if (confirm(`Activate Nuclear Mode for ${minutes} minutes? This will block all distracting sites.`)) {
      await chrome.runtime.sendMessage({
        action: 'enableNuclear',
        minutes
      });
      loadNuclearStatus();
    }
  });

  nuclearDisableBtn.addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ action: 'disableNuclear' });
    loadNuclearStatus();
  });

  // Load and display rules
  async function loadRules() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getRules' });
      const rules = response.rules || [];

      if (rules.length === 0) {
        rulesList.innerHTML = '<div class="empty-state">No blocking rules added yet</div>';
        return;
      }

      rulesList.innerHTML = rules.map(rule => `
        <div class="rule-item">
          <div class="rule-info">
            <div class="rule-domain">${escapeHtml(rule.domain)}</div>
            <div class="rule-type">${rule.type === 'full' ? 'Full Block' : `Selective (${rule.selectors.length} selectors)`}</div>
          </div>
          <div class="rule-actions">
            <button class="btn btn-small btn-secondary start-break-btn" data-domain="${escapeHtml(rule.domain)}">
              Break
            </button>
            <button class="btn btn-small btn-danger remove-rule-btn" data-domain="${escapeHtml(rule.domain)}">
              Remove
            </button>
          </div>
        </div>
      `).join('');

      // Attach event listeners
      document.querySelectorAll('.remove-rule-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const domain = btn.dataset.domain;
          if (confirm(`Remove blocking rule for ${domain}?`)) {
            await chrome.runtime.sendMessage({ action: 'removeRule', domain });
            loadRules();
          }
        });
      });

      document.querySelectorAll('.start-break-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const domain = btn.dataset.domain;
          const minutes = prompt(`How many minutes break on ${domain}?`, '5');
          if (minutes) {
            await chrome.runtime.sendMessage({
              action: 'startBreak',
              domain,
              minutes: parseInt(minutes)
            });
            loadBreaks();
          }
        });
      });
    } catch (error) {
      console.error('Error loading rules:', error);
    }
  }

  // Load and display breaks
  async function loadBreaks() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getBreaks' });
      const breaks = response.breaks || [];

      if (breaks.length === 0) {
        breaksList.innerHTML = '<div class="empty-state">No active breaks</div>';
        return;
      }

      breaksList.innerHTML = breaks.map(breakItem => `
        <div class="break-item">
          <div class="break-info">
            <div class="break-domain">${escapeHtml(breakItem.domain)}</div>
            <div class="break-time">${breakItem.remaining} minutes remaining</div>
          </div>
        </div>
      `).join('');
    } catch (error) {
      console.error('Error loading breaks:', error);
    }
  }

  // Load nuclear mode status
  async function loadNuclearStatus() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getNuclearStatus' });
      const status = response.status;
      const wasActive = nuclearStatus.classList.contains('active');

      if (status && status.active) {
        // Animate status appearance
        if (!wasActive) {
          nuclearStatus.style.display = 'block';
          nuclearStatus.classList.add('active');
          nuclearStatus.style.opacity = '0';
          nuclearStatus.style.transform = 'translateY(-10px) scale(0.95)';
          
          setTimeout(() => {
            nuclearStatus.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            nuclearStatus.style.opacity = '1';
            nuclearStatus.style.transform = 'translateY(0) scale(1)';
          }, 10);
        }
        
        // Animate time update
        const newText = `Active: ${status.remainingMinutes} minutes remaining`;
        if (nuclearStatus.textContent !== newText) {
          nuclearStatus.style.transform = 'scale(0.95)';
          setTimeout(() => {
            nuclearStatus.textContent = newText;
            nuclearStatus.style.transform = 'scale(1)';
          }, 150);
        }
        
        nuclearEnableBtn.style.display = 'none';
        nuclearDisableBtn.style.display = 'inline-block';
        
        // Animate button transitions
        nuclearDisableBtn.style.opacity = '0';
        nuclearDisableBtn.style.transform = 'scale(0.8)';
        setTimeout(() => {
          nuclearDisableBtn.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
          nuclearDisableBtn.style.opacity = '1';
          nuclearDisableBtn.style.transform = 'scale(1)';
        }, 200);
      } else {
        // Animate status disappearance
        if (wasActive) {
          nuclearStatus.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
          nuclearStatus.style.opacity = '0';
          nuclearStatus.style.transform = 'translateY(-10px) scale(0.95)';
          
          setTimeout(() => {
            nuclearStatus.style.display = 'none';
            nuclearStatus.classList.remove('active');
          }, 400);
        }
        
        nuclearEnableBtn.style.display = 'inline-block';
        nuclearDisableBtn.style.display = 'none';
        
        // Animate button transitions
        nuclearEnableBtn.style.opacity = '0';
        nuclearEnableBtn.style.transform = 'scale(0.8)';
        setTimeout(() => {
          nuclearEnableBtn.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
          nuclearEnableBtn.style.opacity = '1';
          nuclearEnableBtn.style.transform = 'scale(1)';
        }, 200);
      }
    } catch (error) {
      console.error('Error loading nuclear status:', error);
    }
  }

  // Update nuclear status every minute with animation
  let nuclearStatusInterval = null;
  function startNuclearStatusUpdates() {
    if (nuclearStatusInterval) clearInterval(nuclearStatusInterval);
    
    nuclearStatusInterval = setInterval(() => {
      loadNuclearStatus();
    }, 60000); // Update every minute
  }
  
  startNuclearStatusUpdates();

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Initial load
  await loadTheme();
  await loadSectionStates();
  loadRules();
  loadBreaks();
  loadNuclearStatus();

  // Refresh breaks every minute
  setInterval(() => {
    loadBreaks();
    loadNuclearStatus();
  }, 60000);
  
  // Update nuclear status every second for smooth countdown animation
  setInterval(() => {
    if (nuclearStatus.classList.contains('active')) {
      loadNuclearStatus();
    }
  }, 1000);
});

