// Popup script for Task Clipper
document.addEventListener('DOMContentLoaded', async () => {
  const taskTitleInput = document.getElementById('task-title');
  const taskDescriptionInput = document.getElementById('task-description');
  const taskServiceSelect = document.getElementById('task-service');
  const taskDueDateInput = document.getElementById('task-due-date');
  const createTaskBtn = document.getElementById('create-task-btn');
  const taskResult = document.getElementById('task-result');
  const servicesList = document.getElementById('services-list');
  const themeToggle = document.getElementById('theme-toggle');

  let services = {};
  let pendingTask = null;

  // Load and apply theme
  async function loadTheme() {
    try {
      const result = await chrome.storage.local.get('taskClipperTheme');
      const isDarkMode = result.taskClipperTheme === 'dark';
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
    await chrome.storage.local.set({ taskClipperTheme: isDarkMode ? 'dark' : 'light' });
  });

  // Collapsible sections functionality
  const servicesHeader = document.getElementById('services-header');
  const servicesContent = document.getElementById('services-content');
  const servicesSection = servicesHeader.closest('.collapsible-section');

  // Load collapsed/expanded state
  async function loadSectionStates() {
    try {
      const result = await chrome.storage.local.get(['servicesExpanded']);
      if (result.servicesExpanded !== undefined) {
        if (result.servicesExpanded) {
          servicesSection.classList.add('expanded');
        } else {
          servicesSection.classList.remove('expanded');
        }
      } else {
        // Default: collapsed
        servicesSection.classList.remove('expanded');
      }
    } catch (error) {
      console.error('Error loading section states:', error);
    }
  }

  // Toggle services section
  servicesHeader.addEventListener('click', async () => {
    const isExpanded = servicesSection.classList.contains('expanded');
    if (isExpanded) {
      servicesSection.classList.remove('expanded');
      await chrome.storage.local.set({ servicesExpanded: false });
    } else {
      servicesSection.classList.add('expanded');
      await chrome.storage.local.set({ servicesExpanded: true });
    }
  });

  // Load pending task if exists
  async function loadPendingTask() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getPendingTask' });
      pendingTask = response.task;
      
      if (pendingTask) {
        taskTitleInput.value = pendingTask.title || '';
        taskDescriptionInput.value = pendingTask.description || '';
        
        // Clear pending task after loading
        await chrome.runtime.sendMessage({ action: 'clearPendingTask' });
      } else {
        // Get current tab info
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
          taskTitleInput.value = tab.title || '';
          taskDescriptionInput.value = `Source: ${tab.url}`;
        }
      }
    } catch (error) {
      console.error('Error loading pending task:', error);
    }
  }

  // Load services
  async function loadServices() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getServices' });
      services = response.services || {};
      
      renderServices();
      populateServiceSelect();
    } catch (error) {
      console.error('Error loading services:', error);
    }
  }

  function populateServiceSelect() {
    taskServiceSelect.innerHTML = '';
    
    Object.entries(services).forEach(([key, service]) => {
      if (service.enabled) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = service.name;
        taskServiceSelect.appendChild(option);
      }
    });

    if (taskServiceSelect.options.length === 0) {
      const option = document.createElement('option');
      option.textContent = 'No service configured';
      option.disabled = true;
      taskServiceSelect.appendChild(option);
    }
  }

  function renderServices() {
    servicesList.innerHTML = '';

    Object.entries(services).forEach(([key, service]) => {
      const serviceItem = document.createElement('div');
      serviceItem.className = 'service-item';
      
      const isActive = service.enabled;
      const configVisible = isActive ? 'active' : '';
      
      serviceItem.innerHTML = `
        <div class="service-header">
          <span class="service-name">${escapeHtml(service.name)}</span>
          <div class="service-toggle ${isActive ? 'active' : ''}" data-service-key="${key}"></div>
        </div>
        <div class="service-config ${configVisible}">
          ${getServiceConfigHTML(key, service)}
        </div>
      `;
      
      servicesList.appendChild(serviceItem);
    });

    // Attach toggle listeners
    document.querySelectorAll('.service-toggle').forEach(toggle => {
      toggle.addEventListener('click', async () => {
        const serviceKey = toggle.dataset.serviceKey;
        const isActive = toggle.classList.contains('active');
        
        await chrome.runtime.sendMessage({
          action: 'updateService',
          serviceKey,
          config: { enabled: !isActive }
        });
        
        await loadServices();
      });
    });

    // Attach config input listeners
    document.querySelectorAll('.service-config input').forEach(input => {
      input.addEventListener('change', async () => {
        const serviceKey = input.dataset.serviceKey;
        const field = input.dataset.field;
        const value = input.value.trim();
        
        await chrome.runtime.sendMessage({
          action: 'updateService',
          serviceKey,
          config: { [field]: value }
        });
      });
    });
  }

  function getServiceConfigHTML(key, service) {
    let html = '';
    
    switch (key) {
      case 'todoist':
        html = `
          <label>API Key</label>
          <input type="password" data-service-key="${key}" data-field="apiKey" 
                 placeholder="Enter Todoist API key" value="${service.apiKey || ''}">
          <small>Get your API key from Todoist Settings → Integrations</small>
        `;
        break;
      
      case 'clickup':
        html = `
          <label>API Key</label>
          <input type="password" data-service-key="${key}" data-field="apiKey" 
                 placeholder="Enter ClickUp API key" value="${service.apiKey || ''}">
          <label>List ID</label>
          <input type="text" data-service-key="${key}" data-field="listId" 
                 placeholder="Enter List ID" value="${service.listId || ''}">
          <small>Get API key from ClickUp Settings → Apps → API</small>
        `;
        break;
      
      case 'trello':
        html = `
          <label>API Key</label>
          <input type="text" data-service-key="${key}" data-field="apiKey" 
                 placeholder="Enter Trello API key" value="${service.apiKey || ''}">
          <label>API Token</label>
          <input type="password" data-service-key="${key}" data-field="apiToken" 
                 placeholder="Enter Trello API token" value="${service.apiToken || ''}">
          <label>List ID</label>
          <input type="text" data-service-key="${key}" data-field="listId" 
                 placeholder="Enter List ID" value="${service.listId || ''}">
          <small>Get keys from trello.com/app-key</small>
        `;
        break;
      
      case 'asana':
        html = `
          <label>API Key</label>
          <input type="password" data-service-key="${key}" data-field="apiKey" 
                 placeholder="Enter Asana API key" value="${service.apiKey || ''}">
          <label>Project ID (optional)</label>
          <input type="text" data-service-key="${key}" data-field="projectId" 
                 placeholder="Enter Project ID" value="${service.projectId || ''}">
          <small>Get API key from Asana Developer Console</small>
        `;
        break;
      
      case 'linear':
        html = `
          <label>API Key</label>
          <input type="password" data-service-key="${key}" data-field="apiKey" 
                 placeholder="Enter Linear API key" value="${service.apiKey || ''}">
          <label>Team ID</label>
          <input type="text" data-service-key="${key}" data-field="teamId" 
                 placeholder="Enter Team ID" value="${service.teamId || ''}">
          <small>Get API key from Linear Settings → API</small>
        `;
        break;
    }
    
    return html;
  }

  // Create task
  createTaskBtn.addEventListener('click', async () => {
    const title = taskTitleInput.value.trim();
    const description = taskDescriptionInput.value.trim();
    const serviceKey = taskServiceSelect.value;
    const dueDate = taskDueDateInput.value || null;

    if (!title) {
      showResult('Please enter a task title', 'error');
      return;
    }

    if (!serviceKey || serviceKey === 'No service configured') {
      showResult('Please configure a service first', 'error');
      return;
    }

    const taskData = {
      title,
      description,
      url: pendingTask?.url || '',
      dueDate
    };

    try {
      createTaskBtn.disabled = true;
      createTaskBtn.textContent = 'Creating...';

      const response = await chrome.runtime.sendMessage({
        action: 'createTask',
        serviceKey,
        taskData
      });

      if (response.error) {
        throw new Error(response.error);
      }

      showResult(`Task created successfully in ${services[serviceKey].name}!`, 'success');
      
      // Clear form
      taskTitleInput.value = '';
      taskDescriptionInput.value = '';
      taskDueDateInput.value = '';
      
      setTimeout(() => {
        window.close();
      }, 2000);
    } catch (error) {
      showResult(`Error: ${error.message}`, 'error');
    } finally {
      createTaskBtn.disabled = false;
      createTaskBtn.textContent = 'Create Task';
    }
  });

  function showResult(message, type) {
    taskResult.textContent = message;
    taskResult.className = `task-result ${type}`;
    
    if (type === 'success') {
      setTimeout(() => {
        taskResult.className = 'task-result';
      }, 3000);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Initial load
  await loadTheme();
  await loadSectionStates();
  await loadPendingTask();
  await loadServices();
});

