// background.js - Service worker for Folders for AI Studio

// Handle extension icon click - toggle panel visibility
chrome.action.onClicked.addListener(async (tab) => {
    // Only work on AI Studio pages
    if (!tab.url.includes('aistudio.google.com')) {
        return;
    }

    // Send message to content script to toggle panel
    try {
        await chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
    } catch (error) {
        console.error('[Folders for AI Studio] Could not send message to tab:', error);
    }
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getPanelState') {
        chrome.storage.local.get(['aiStudioOrganizer'], (result) => {
            const data = result.aiStudioOrganizer || {};
            sendResponse({ panelVisible: data.panelVisible !== false });
        });
        return true; // Keep channel open for async response
    }
});
