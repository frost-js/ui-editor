import $ from '@fr0st/query';

/**
 * Checks whether a node is the parent itself or one of its descendants.
 * @param {Node|null|undefined} parent The parent node.
 * @param {Node|null|undefined} node The node to check.
 * @returns {boolean} Whether the parent contains the node.
 */
export function containsNode(parent, node) {
    return Boolean(parent && node) && ($.isSame(parent, node) || $.hasDescendent(parent, node));
}

/**
 * Resolves the default editor shortcuts.
 * @param {KeyboardEvent} event The key press.
 * @returns {string|null} The action to invoke, if any.
 */
export function getShortcutAction(event) {
    if ((!event.ctrlKey && !event.metaKey) || event.altKey) {
        return null;
    }

    switch (event.key.toLowerCase()) {
        case 'b':
            return 'bold';
        case 'i':
            return 'italic';
        case 'u':
            return 'underline';
        case 'y':
            return 'redo';
        case 'z':
            return event.shiftKey ? 'redo' : 'undo';
        default:
            return null;
    }
}

/**
 * Extracts the video ID from a supported YouTube URL.
 * @param {string} url The video URL.
 * @returns {string|null} The video ID, or null for an invalid URL.
 */
export function getVideoId(url) {
    let parsed;

    try {
        parsed = new URL(url);
    } catch {
        return null;
    }

    if (parsed.protocol !== 'https:') {
        return null;
    }

    let id;

    if (parsed.hostname === 'youtu.be') {
        id = parsed.pathname.slice(1);
    } else if (['youtube.com', 'www.youtube.com'].includes(parsed.hostname) && parsed.pathname === '/watch') {
        id = parsed.searchParams.get('v');
    }

    return id && /^[\w-]+$/.test(id) ? id : null;
}

/**
 * Checks a table's own cells for column or row spans, including rowSpan="0".
 * @param {HTMLTableElement} table The table to check.
 * @returns {boolean} Whether the table contains merged cells.
 */
export function hasMergedCells(table) {
    return [...$.getProperty(table, 'rows')].some((row) =>
        [...$.getProperty(row, 'cells')].some((cell) =>
            $.getProperty(cell, 'colSpan') > 1 || $.getProperty(cell, 'rowSpan') !== 1,
        ),
    );
}
