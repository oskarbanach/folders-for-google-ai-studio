// storage.js - Chrome storage wrapper for Folders for AI Studio

const STORAGE_KEY = 'aiStudioOrganizer';

const DEFAULT_DATA = {
    folders: [],
    assignments: {},
    sortBy: 'date',
    panelVisible: true,
    activeFolders: null  // null = all folders active, array = only specified folders
};

/**
 * Get all stored data
 * @returns {Promise<{folders: string[], assignments: Object, sortBy: string, panelVisible: boolean}>}
 */
async function getData() {
    return new Promise((resolve) => {
        chrome.storage.local.get([STORAGE_KEY], (result) => {
            const data = result[STORAGE_KEY] || DEFAULT_DATA;
            resolve({
                folders: data.folders || [],
                assignments: data.assignments || {},
                sortBy: data.sortBy || 'date',
                panelVisible: data.panelVisible !== false,
                activeFolders: data.activeFolders || null
            });
        });
    });
}

/**
 * Save all data
 * @param {Object} data 
 */
async function saveData(data) {
    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEY]: data }, resolve);
    });
}

/**
 * Create a new folder
 * @param {string} name 
 */
async function createFolder(name) {
    const data = await getData();
    if (!data.folders.includes(name)) {
        data.folders.push(name);
        await saveData(data);
    }
    return data;
}

/**
 * Delete a folder (moves its conversations to unassigned)
 * @param {string} name 
 */
async function deleteFolder(name) {
    const data = await getData();
    data.folders = data.folders.filter(f => f !== name);

    // Remove assignments for this folder
    for (const [promptId, folder] of Object.entries(data.assignments)) {
        if (folder === name) {
            delete data.assignments[promptId];
        }
    }

    await saveData(data);
    return data;
}

/**
 * Rename a folder
 * @param {string} oldName 
 * @param {string} newName 
 */
async function renameFolder(oldName, newName) {
    const data = await getData();

    // Check if newName already exists
    if (data.folders.includes(newName)) {
        return null; // Cannot rename to existing folder name
    }

    // Rename folder in list
    const index = data.folders.indexOf(oldName);
    if (index !== -1) {
        data.folders[index] = newName;
    }

    // Update assignments
    for (const [promptId, folder] of Object.entries(data.assignments)) {
        if (folder === oldName) {
            data.assignments[promptId] = newName;
        }
    }

    // Update activeFolders if needed
    if (data.activeFolders && data.activeFolders.includes(oldName)) {
        data.activeFolders = data.activeFolders.map(f => f === oldName ? newName : f);
    }

    await saveData(data);
    return data;
}

/**
 * Assign conversation to folder
 * @param {string} promptId 
 * @param {string} folderId - folder name, or null to unassign
 */
async function assignToFolder(promptId, folderId) {
    const data = await getData();

    if (folderId === null || folderId === 'Others') {
        delete data.assignments[promptId];
    } else {
        data.assignments[promptId] = folderId;
    }

    await saveData(data);
    return data;
}

/**
 * Set sort order
 * @param {'date' | 'alpha'} sortBy 
 */
async function setSortBy(sortBy) {
    const data = await getData();
    data.sortBy = sortBy;
    await saveData(data);
    return data;
}

/**
 * Set panel visibility
 * @param {boolean} visible 
 */
async function setPanelVisible(visible) {
    const data = await getData();
    data.panelVisible = visible;
    await saveData(data);
    return data;
}

/**
 * Set active folders for filtering
 * @param {string[]|null} folders - array of folder names, or null for all
 */
async function setActiveFolders(folders) {
    const data = await getData();
    data.activeFolders = folders;
    await saveData(data);
    return data;
}

/**
 * Toggle a folder's active state
 * @param {string} folderName
 * @param {string[]} allFolders - all available folder names including Others
 */
async function toggleFolder(folderName, allFolders) {
    const data = await getData();

    // If null (all active), initialize with all folders
    if (data.activeFolders === null) {
        // Clicking when all are active = deactivate this one
        data.activeFolders = allFolders.filter(f => f !== folderName);
    } else {
        // Toggle the folder
        if (data.activeFolders.includes(folderName)) {
            data.activeFolders = data.activeFolders.filter(f => f !== folderName);
        } else {
            data.activeFolders = [...data.activeFolders, folderName];
        }
    }

    await saveData(data);
    return data;
}

// Export for use in other modules
window.Storage = {
    getData,
    saveData,
    createFolder,
    deleteFolder,
    renameFolder,
    assignToFolder,
    setSortBy,
    setPanelVisible,
    setActiveFolders,
    toggleFolder
};
