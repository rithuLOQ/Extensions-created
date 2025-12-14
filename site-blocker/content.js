// Content script for selective blocking
(function() {
  'use strict';

  let blockedSelectors = [];
  let isBlocking = false;

  // Listen for blocking instructions
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'blockSelective') {
      blockSelective(message.selectors);
      sendResponse({ success: true });
    }
    return true;
  });

  function blockSelective(selectors) {
    blockedSelectors = selectors || [];
    isBlocking = true;
    
    // Block elements immediately
    applyBlocking();
    
    // Watch for dynamically added content
    const observer = new MutationObserver(() => {
      applyBlocking();
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  function applyBlocking() {
    if (!isBlocking || blockedSelectors.length === 0) return;

    blockedSelectors.forEach(selector => {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          if (el && !el.hasAttribute('data-blocked-by-extension')) {
            el.setAttribute('data-blocked-by-extension', 'true');
            
            // Create overlay
            const overlay = document.createElement('div');
            overlay.style.cssText = `
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              background: rgba(0, 0, 0, 0.9);
              color: white;
              display: flex;
              align-items: center;
              justify-content: center;
              z-index: 999999;
              font-family: Arial, sans-serif;
              font-size: 18px;
              text-align: center;
              padding: 20px;
              box-sizing: border-box;
            `;
            overlay.innerHTML = `
              <div>
                <h2>🚫 Blocked</h2>
                <p>This section has been blocked by Site Blocker</p>
                <p style="font-size: 14px; opacity: 0.8;">Stay focused!</p>
              </div>
            `;
            
            const parent = el.parentElement;
            if (parent) {
              parent.style.position = 'relative';
              el.style.position = 'relative';
              el.appendChild(overlay);
            }
          }
        });
      } catch (e) {
        console.warn('Invalid selector:', selector, e);
      }
    });
  }

  // Check if we should block on page load
  chrome.runtime.sendMessage({ action: 'getRules' }, (response) => {
    if (response && response.rules) {
      const currentDomain = window.location.hostname;
      const rule = response.rules.find(r => r.domain === currentDomain);
      
      if (rule && rule.type === 'selective' && rule.selectors) {
        blockSelective(rule.selectors);
      }
    }
  });
})();

