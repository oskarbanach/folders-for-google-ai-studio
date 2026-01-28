// parser.js - DOM parsing for AI Studio conversations

/**
 * Parse relative date text from AI Studio into display format
 * @param {string} text - e.g. "30 minutes ago", "Yesterday", "1 week ago"
 * @returns {{display: string, timestamp: number}}
 */
function parseDate(text) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    let timestamp = now.getTime();
    // Keep the original text from DOM - don't generate fake times
    let display = text.trim();

    const lowerText = text.toLowerCase().trim();

    // Calculate approximate timestamp for sorting (keep original display text)
    if (lowerText.includes('minute') || lowerText.includes('hour')) {
        timestamp = now.getTime();
    } else if (lowerText === 'yesterday') {
        timestamp = yesterday.getTime();
    } else if (lowerText.includes('day') || lowerText.includes('week') ||
        lowerText.includes('month') || lowerText.includes('year')) {
        const match = lowerText.match(/(\d+)\s+(day|week|month|year)/);
        if (match) {
            const num = parseInt(match[1]);
            const unit = match[2];
            let daysAgo = num;

            if (unit === 'week') daysAgo = num * 7;
            else if (unit === 'month') daysAgo = num * 30;
            else if (unit === 'year') daysAgo = num * 365;

            timestamp = today.getTime() - daysAgo * 24 * 60 * 60 * 1000;
        }
    } else {
        timestamp = 0;
    }

    return { display, timestamp };
}

/**
 * Format date as DD.MM.YYYY
 * @param {Date} date 
 */
function formatDate(date) {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
}

/**
 * Parse conversations from the AI Studio library page DOM
 * @returns {Array<{id: string, title: string, href: string, updated: string, timestamp: number}>}
 */
function parseConversations() {
    const conversations = [];

    // Find all table rows with conversation links
    const rows = document.querySelectorAll('tr.mat-mdc-row');

    rows.forEach(row => {
        // Find the link element (verified class: name-btn)
        const linkEl = row.querySelector('a.name-btn');
        if (!linkEl) return;

        const href = linkEl.getAttribute('href');
        if (!href || !href.startsWith('/prompts/')) return;

        // Extract prompt ID from href
        const id = href.replace('/prompts/', '');
        const title = linkEl.textContent.trim();

        // Find the date element in mat-column-updated
        const dateCell = row.querySelector('td.mat-column-updated');
        const rawDate = dateCell ? dateCell.textContent.trim() : '';
        const { display: updated, timestamp } = parseDate(rawDate);

        conversations.push({
            id,
            title,
            href: `https://aistudio.google.com${href}`,
            updated,
            timestamp
        });
    });

    return conversations;
}

// Export for use in other modules
window.Parser = {
    parseConversations,
    parseDate
};
