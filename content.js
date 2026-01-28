// content.js - Main entry point for Folders for AI Studio

(async function () {
    'use strict';

    // [Folders for AI Studio] Initializing...

    // Wait for page to be fully loaded
    await waitForTable();

    // Get stored data
    const data = await window.Storage.getData();

    // Create panel (it will check visibility internally)
    window.UI.createPanel();

    // Show or hide based on saved preference
    if (data.panelVisible) {
        await window.UI.refreshUI();
        adjustPageLayout(true);
    } else {
        window.UI.hidePanel();
        adjustPageLayout(false);
    }

    // Set up MutationObserver to detect new conversations
    observeTableChanges();

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'togglePanel') {
            togglePanel();
        }
    });

    // [Folders for AI Studio] Ready!
})();

/**
 * Wait for the conversation table to appear in DOM
 */
function waitForTable() {
    return new Promise((resolve) => {
        const check = () => {
            const table = document.querySelector('table.library-table');
            if (table) {
                resolve();
            } else {
                setTimeout(check, 500);
            }
        };
        check();
    });
}

/**
 * Adjust page layout when panel is shown/hidden
 * Since panel now covers full screen, we just hide it without moving page content
 * @param {boolean} show - whether panel is shown
 */
function adjustPageLayout(show) {
    // Panel covers entire screen, so no need to adjust page layout
    // Just ensure body scrolling is disabled when panel is open
    if (show) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/**
 * Toggle panel visibility
 */
async function togglePanel() {
    const data = await window.Storage.getData();

    if (data.panelVisible) {
        window.UI.hidePanel();
        adjustPageLayout(false);
    } else {
        window.UI.showPanel();
        adjustPageLayout(true);
    }
}

/**
 * Observe table for changes (new conversations, deletions)
 */
function observeTableChanges() {
    const table = document.querySelector('table.library-table tbody');
    if (!table) return;

    const observer = new MutationObserver(() => {
        // Debounce refresh
        clearTimeout(window.asoRefreshTimeout);
        window.asoRefreshTimeout = setTimeout(() => {
            window.UI.refreshUI();
        }, 500);
    });

    observer.observe(table, {
        childList: true,
        subtree: true
    });
}
