/** @import Editor from './editor.js'; */

import $ from '@fr0st/query';
import { Dropdown } from '@fr0st/ui';

/**
 * Renders toolbar groups and nested dropdown groups with the same button factory.
 * @param {HTMLElement} toolbar The toolbar container.
 * @param {string[][]} groups The top-level button groups.
 * @param {Editor} editor The owner for listeners and custom dropdown renderers.
 * @param {(type: string) => HTMLButtonElement} createButton Creates and registers a button.
 * @param {(dropdown: Dropdown) => void} ownDropdown Registers a dropdown for disposal.
 */
export function renderToolbarGroups(toolbar, groups, editor, createButton, ownDropdown) {
    const { classes, plugins } = editor.constructor;
    const document = toolbar.ownerDocument;
    const toggles = new WeakMap();

    // Dropdown handles Escape during document capture, before it reaches the toolbar.
    editor.listen(document, 'keydown.ui.editor', (event) => {
        if (event.code !== 'Escape' || !$.containsNode(toolbar, document.activeElement)) {
            return;
        }

        const [menu] = $.closest(document.activeElement, (node) => toggles.has(node), toolbar);
        if (menu) {
            $.focus(toggles.get(menu));
        }
    }, { capture: true });

    const renderGroups = (parent, groups, nested = false) => {
        for (const items of groups) {
            const group = $.create('div', {
                class: classes.btnGroup,
                attributes: nested ? { role: 'group' } : {},
            });

            for (const type of items) {
                const button = createButton(type);
                const data = plugins[type];
                if (!('dropdown' in data)) {
                    $.append(group, button);
                    continue;
                }

                const wrapper = $.create('div', {
                    class: classes.dropdownGroup,
                    attributes: { role: 'group' },
                });
                $.addClass(button, classes.dropdownToggle);
                $.setDataset(button, { uiToggle: 'dropdown' });
                $.setAttribute(button, { 'aria-haspopup': true, 'aria-expanded': false });
                $.append(wrapper, button);

                const dropdown = $.create('div', { class: classes.dropdown });
                if ($._isArray(data.dropdown)) {
                    $.addClass(dropdown, classes.dropdownButtons);
                    renderGroups(dropdown, data.dropdown, true);
                } else if ($._isFunction(data.dropdown)) {
                    data.dropdown.call(editor, dropdown);
                }

                $.append(wrapper, dropdown);
                $.append(group, wrapper);
                ownDropdown(Dropdown.init(button));
                toggles.set(dropdown, button);
            }

            $.append(parent, group);
        }
    };

    renderGroups(toolbar, groups);
}
