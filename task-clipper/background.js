// Universal Task Clipper Background Service Worker
class TaskClipper {
  constructor() {
    this.services = {
      todoist: {
        name: 'Todoist',
        apiUrl: 'https://api.todoist.com/rest/v2/tasks',
        authType: 'api_key',
        enabled: false
      },
      clickup: {
        name: 'ClickUp',
        apiUrl: 'https://api.clickup.com/api/v2/list',
        authType: 'api_key',
        enabled: false
      },
      trello: {
        name: 'Trello',
        apiUrl: 'https://api.trello.com/1/cards',
        authType: 'oauth',
        enabled: false
      },
      asana: {
        name: 'Asana',
        apiUrl: 'https://app.asana.com/api/1.0/tasks',
        authType: 'oauth',
        enabled: false
      },
      linear: {
        name: 'Linear',
        apiUrl: 'https://api.linear.app/graphql',
        authType: 'api_key',
        enabled: false
      }
    };
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupContextMenu();
  }

  async loadSettings() {
    const data = await chrome.storage.sync.get('taskClipperSettings');
    if (data.taskClipperSettings) {
      const settings = data.taskClipperSettings;
      Object.keys(this.services).forEach(key => {
        if (settings[key]) {
          this.services[key] = { ...this.services[key], ...settings[key] };
        }
      });
    }
  }

  async saveSettings() {
    await chrome.storage.sync.set({ taskClipperSettings: this.services });
  }

  setupContextMenu() {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: 'clip-task',
        title: 'Create Task',
        contexts: ['page', 'selection']
      });

      chrome.contextMenus.create({
        id: 'clip-task-selection',
        title: 'Create Task from Selection',
        contexts: ['selection']
      });
    });

    chrome.contextMenus.onClicked.addListener(async (info, tab) => {
      if (info.menuItemId === 'clip-task' || info.menuItemId === 'clip-task-selection') {
        await this.createTask(tab, info.selectionText);
      }
    });
  }

  async createTask(tab, selectedText) {
    // Get active service
    const activeService = Object.values(this.services).find(s => s.enabled);
    
    if (!activeService) {
      // Open popup to configure
      chrome.action.openPopup();
      return;
    }

    const taskData = {
      title: tab.title,
      url: tab.url,
      description: selectedText || '',
      service: activeService.name.toLowerCase()
    };

    // Open popup with task data
    chrome.storage.local.set({ pendingTask: taskData }, () => {
      chrome.action.openPopup();
    });
  }

  async createTaskInService(serviceKey, taskData) {
    const service = this.services[serviceKey];
    if (!service || !service.enabled) {
      throw new Error('Service not configured');
    }

    switch (serviceKey) {
      case 'todoist':
        return await this.createTodoistTask(service, taskData);
      case 'clickup':
        return await this.createClickUpTask(service, taskData);
      case 'trello':
        return await this.createTrelloTask(service, taskData);
      case 'asana':
        return await this.createAsanaTask(service, taskData);
      case 'linear':
        return await this.createLinearTask(service, taskData);
      default:
        throw new Error('Unknown service');
    }
  }

  async createTodoistTask(service, taskData) {
    const response = await fetch(service.apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${service.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: taskData.title,
        description: `${taskData.description}\n\nSource: ${taskData.url}`,
        due_string: taskData.dueDate || null
      })
    });

    if (!response.ok) {
      throw new Error(`Todoist API error: ${response.statusText}`);
    }

    return await response.json();
  }

  async createClickUpTask(service, taskData) {
    const response = await fetch(`${service.apiUrl}/${service.listId}/task`, {
      method: 'POST',
      headers: {
        'Authorization': service.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: taskData.title,
        description: `${taskData.description}\n\nSource: ${taskData.url}`,
        due_date: taskData.dueDate ? new Date(taskData.dueDate).getTime() : null
      })
    });

    if (!response.ok) {
      throw new Error(`ClickUp API error: ${response.statusText}`);
    }

    return await response.json();
  }

  async createTrelloTask(service, taskData) {
    const response = await fetch(service.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: taskData.title,
        desc: `${taskData.description}\n\nSource: ${taskData.url}`,
        idList: service.listId,
        key: service.apiKey,
        token: service.apiToken
      })
    });

    if (!response.ok) {
      throw new Error(`Trello API error: ${response.statusText}`);
    }

    return await response.json();
  }

  async createAsanaTask(service, taskData) {
    const response = await fetch(service.apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${service.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: {
          name: taskData.title,
          notes: `${taskData.description}\n\nSource: ${taskData.url}`,
          projects: service.projectId ? [service.projectId] : []
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Asana API error: ${response.statusText}`);
    }

    return await response.json();
  }

  async createLinearTask(service, taskData) {
    const mutation = `
      mutation CreateIssue($input: IssueCreateInput!) {
        issueCreate(input: $input) {
          success
          issue {
            id
            title
            url
          }
        }
      }
    `;

    const response = await fetch(service.apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': service.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: mutation,
        variables: {
          input: {
            title: taskData.title,
            description: `${taskData.description}\n\nSource: ${taskData.url}`,
            teamId: service.teamId
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Linear API error: ${response.statusText}`);
    }

    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    return result.data.issueCreate.issue;
  }

  getServices() {
    return this.services;
  }

  async updateService(serviceKey, config) {
    this.services[serviceKey] = { ...this.services[serviceKey], ...config };
    await this.saveSettings();
  }
}

// Initialize task clipper
const taskClipper = new TaskClipper();

// Message handling
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      switch (message.action) {
        case 'getServices':
          sendResponse({ services: taskClipper.getServices() });
          break;
        
        case 'updateService':
          await taskClipper.updateService(message.serviceKey, message.config);
          sendResponse({ success: true });
          break;
        
        case 'createTask':
          const result = await taskClipper.createTaskInService(message.serviceKey, message.taskData);
          sendResponse({ success: true, result });
          break;
        
        case 'getPendingTask':
          const data = await chrome.storage.local.get('pendingTask');
          sendResponse({ task: data.pendingTask || null });
          break;
        
        case 'clearPendingTask':
          await chrome.storage.local.remove('pendingTask');
          sendResponse({ success: true });
          break;
        
        default:
          sendResponse({ error: 'Unknown action' });
      }
    } catch (error) {
      sendResponse({ error: error.message });
    }
  })();
  return true;
});

