// ui.js - UI rendering for Folders for AI Studio

let panelElement = null;
let modalElement = null;
let activeFolders = null; // null = all, array = selected folders
let allConversations = [];

/**
 * Create and inject the main panel into the page
 */
function createPanel() {
  if (panelElement) return;

  panelElement = document.createElement('div');
  panelElement.id = 'aso-panel';
  panelElement.innerHTML = `
    <div class="aso-header">
      <div class="aso-header-top">
        <div class="aso-header-actions">
          <button class="aso-btn aso-btn-icon" id="aso-settings" title="Settings">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
            </svg>
          </button>
          <button class="aso-btn aso-btn-icon" id="aso-close" title="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="aso-header-folders">
        <div class="aso-folders" id="aso-folders"></div>
      </div>
    </div>
    <div class="aso-conversations" id="aso-conversations"></div>
  `;

  document.body.insertBefore(panelElement, document.body.firstChild);

  // Event listeners
  document.getElementById('aso-close').addEventListener('click', hidePanel);
  document.getElementById('aso-settings').addEventListener('click', showSettingsModal);
}

/**
 * Render folder tabs with multi-select support
 * @param {string[]} folders - user folders (not including Others)
 * @param {string[]|null} activeList - active folders, null = all active
 */
function renderFolderTabs(folders, activeList) {
  const container = document.getElementById('aso-folders');
  if (!container) return;

  activeFolders = activeList;

  // Sort folders alphabetically, then add Pozostałe at the end
  const sortedFolders = [...folders].sort((a, b) => a.localeCompare(b));
  const allFolderNames = [...sortedFolders, 'Others'];

  // Determine which folders are active
  const isActive = (folder) => {
    if (activeFolders === null) return true; // all active
    return activeFolders.includes(folder);
  };

  container.innerHTML = allFolderNames.map(folder => `
    <button class="aso-folder-tab ${isActive(folder) ? 'active' : ''}" 
            data-folder="${folder}">
      ${folder}
    </button>
  `).join('') + `
    <button class="aso-folder-tab aso-folder-add" id="aso-add-folder" title="New Folder">
      +
    </button>
  `;

  // Attach click handlers for toggle
  container.querySelectorAll('.aso-folder-tab:not(.aso-folder-add)').forEach(tab => {
    tab.addEventListener('click', async () => {
      const folder = tab.dataset.folder;
      await window.Storage.toggleFolder(folder, allFolderNames);
      await refreshUI();
    });
  });

  // Attach click handler for add folder button
  document.getElementById('aso-add-folder').addEventListener('click', handleNewFolder);
}

/**
 * Render conversation list with multi-select filtering
 * @param {Array} conversations 
 * @param {Object} assignments 
 * @param {string[]} folders 
 */
function renderConversationList(conversations, assignments, folders) {
  const container = document.getElementById('aso-conversations');
  if (!container) return;

  allConversations = conversations;

  // Get all folder names for filtering
  const sortedFolders = [...folders].sort((a, b) => a.localeCompare(b));
  const allFolderNames = [...sortedFolders, 'Others'];

  // Filter by active folders (multi-select)
  const filtered = conversations.filter(conv => {
    let assigned = assignments[conv.id];
    if (!assigned || assigned === 'Pozostałe') assigned = 'Others';

    if (activeFolders === null) return true; // show all
    return activeFolders.includes(assigned);
  });

  if (filtered.length === 0) {
    container.innerHTML = '<div class="aso-empty">No conversations in this folder</div>';
    return;
  }

  container.innerHTML = filtered.map(conv => {
    let assigned = assignments[conv.id];
    if (!assigned || assigned === 'Pozostałe') assigned = 'Others';
    return `
      <div class="aso-conversation" data-id="${conv.id}">
        <div class="aso-conv-info">
          <a href="${conv.href}" target="_blank" class="aso-conv-title">${conv.title}</a>
          <span class="aso-conv-date">${conv.updated}</span>
        </div>
        <div class="aso-conv-actions">
          <select class="aso-folder-select" data-id="${conv.id}">
            ${[...folders].sort((a, b) => a.localeCompare(b)).map(f => `<option value="${f}" ${f === assigned ? 'selected' : ''}>${f}</option>`).join('')}
            <option value="Others" ${assigned === 'Others' ? 'selected' : ''}>Others</option>
          </select>
        </div>
      </div>
    `;
  }).join('');

  // Attach change handlers for folder selects
  container.querySelectorAll('.aso-folder-select').forEach(select => {
    select.addEventListener('change', async (e) => {
      const promptId = e.target.dataset.id;
      const folderId = e.target.value;
      await window.Storage.assignToFolder(promptId, folderId);
      await refreshUI();
    });
  });
}

/**
 * Filter and re-render based on current folder
 */
async function filterAndRenderConversations() {
  const data = await window.Storage.getData();
  const conversations = window.Parser.parseConversations();

  // Sort conversations
  if (data.sortBy === 'alpha') {
    conversations.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    conversations.sort((a, b) => b.timestamp - a.timestamp);
  }

  renderConversationList(conversations, data.assignments, data.folders);
}

/**
 * Show settings modal
 */
async function showSettingsModal() {
  const data = await window.Storage.getData();

  // Remove existing modal
  if (modalElement) {
    modalElement.remove();
  }

  modalElement = document.createElement('div');
  modalElement.id = 'aso-modal-overlay';
  modalElement.innerHTML = `
    <div class="aso-modal">
      <div class="aso-modal-header">
        <span>Settings</span>
        <button class="aso-btn aso-btn-icon" id="aso-modal-close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
      <div class="aso-modal-section">
        <div class="aso-radio-group">
          <label class="aso-radio">
            <input type="radio" name="sortBy" value="date" ${data.sortBy === 'date' ? 'checked' : ''}>
            By modification date
          </label>
          <label class="aso-radio">
            <input type="radio" name="sortBy" value="alpha" ${data.sortBy === 'alpha' ? 'checked' : ''}>
            Alphabetically
          </label>
        </div>
      </div>
      <div class="aso-modal-section">
        <div class="aso-folder-list" id="aso-folder-list">
          ${[...data.folders].sort((a, b) => a.localeCompare(b)).map(folder => `
            <div class="aso-folder-item" data-folder="${folder}">
              <span class="aso-folder-name">${folder}</span>
              <button class="aso-btn aso-btn-delete" data-folder="${folder}">✕</button>
            </div>
          `).join('')}
          ${data.folders.length === 0 ? '<div class="aso-empty">No folders</div>' : ''}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalElement);

  // Close button
  document.getElementById('aso-modal-close').addEventListener('click', hideSettingsModal);

  // Click outside to close
  modalElement.addEventListener('click', (e) => {
    if (e.target === modalElement) hideSettingsModal();
  });

  // Sort radio buttons
  modalElement.querySelectorAll('input[name="sortBy"]').forEach(radio => {
    radio.addEventListener('change', async (e) => {
      await window.Storage.setSortBy(e.target.value);
      await refreshUI();
    });
  });

  // Delete folder buttons
  modalElement.querySelectorAll('.aso-btn-delete').forEach(btn => {
    btn.addEventListener('click', async () => {
      const folder = btn.dataset.folder;
      if (confirm(`Delete folder "${folder}"? Conversations will be moved to "Others".`)) {
        await window.Storage.deleteFolder(folder);
        await refreshUI();
        hideSettingsModal();
        showSettingsModal(); // Refresh modal
      }
    });
  });

  // Double-click to edit folder name
  modalElement.querySelectorAll('.aso-folder-name').forEach(nameSpan => {
    nameSpan.addEventListener('dblclick', (e) => {
      const folderItem = nameSpan.closest('.aso-folder-item');
      const oldName = folderItem.dataset.folder;

      // Create input element
      const input = document.createElement('input');
      input.type = 'text';
      input.value = oldName;
      input.className = 'aso-folder-edit-input';

      // Style the input inline
      input.style.cssText = `
        flex: 1;
        background: rgba(10, 10, 20, 0.8);
        border: 1px solid rgba(99, 102, 241, 0.6);
        border-radius: 6px;
        color: #e0e0e0;
        font-size: 14px;
        padding: 4px 8px;
        outline: none;
      `;

      // Replace span with input
      nameSpan.replaceWith(input);
      input.focus();
      input.select();

      // Handle Enter key
      input.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
          const newName = input.value.trim();
          if (newName && newName !== oldName) {
            const result = await window.Storage.renameFolder(oldName, newName);
            if (result) {
              await refreshUI();
              hideSettingsModal();
              showSettingsModal(); // Refresh modal
            } else {
              alert('A folder with this name already exists!');
              input.focus();
            }
          } else {
            // Restore original span if empty or unchanged
            hideSettingsModal();
            showSettingsModal();
          }
        } else if (e.key === 'Escape') {
          hideSettingsModal();
          showSettingsModal();
        }
      });

      // Handle blur (clicking outside)
      input.addEventListener('blur', () => {
        // Slight delay to allow Enter key to process first
        setTimeout(() => {
          if (document.body.contains(input)) {
            hideSettingsModal();
            showSettingsModal();
          }
        }, 100);
      });
    });
  });
}

/**
 * Hide settings modal
 */
function hideSettingsModal() {
  if (modalElement) {
    modalElement.remove();
    modalElement = null;
  }
}

/**
 * Handle new folder creation
 */
async function handleNewFolder() {
  const name = prompt('New folder name:');
  if (name && name.trim()) {
    await window.Storage.createFolder(name.trim());
    await refreshUI();
  }
}

/**
 * Hide the panel
 */
async function hidePanel() {
  if (panelElement) {
    panelElement.style.display = 'none';
    await window.Storage.setPanelVisible(false);
  }
}

/**
 * Show the panel
 */
async function showPanel() {
  if (panelElement) {
    panelElement.style.display = 'block';
    await window.Storage.setPanelVisible(true);
  } else {
    createPanel();
    await refreshUI();
  }
}

/**
 * Full UI refresh
 */
async function refreshUI() {
  const data = await window.Storage.getData();
  const conversations = window.Parser.parseConversations();

  // Update local state
  activeFolders = data.activeFolders;

  // Sort conversations
  if (data.sortBy === 'alpha') {
    conversations.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    conversations.sort((a, b) => b.timestamp - a.timestamp);
  }

  renderFolderTabs(data.folders, data.activeFolders);
  renderConversationList(conversations, data.assignments, data.folders);
}

// Export for use in other modules
window.UI = {
  createPanel,
  renderFolderTabs,
  renderConversationList,
  showSettingsModal,
  hidePanel,
  showPanel,
  refreshUI
};
