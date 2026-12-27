/** @import Editor from './editor.js'; */

import $ from '@fr0st/query';

/**
 * Builds the table size picker and inserts the chosen table into the editor.
 * @param {Editor} editor The owner of the toolbar.
 * @param {HTMLElement} dropdown The dropdown.
 */
export function renderTableDropdown(editor, dropdown) {
    const { classes } = editor.constructor;
    const container = $.create('div');

    for (let i = 0; i < 10; i++) {
        const row = $.create('div', {
            class: classes.tableRow,
        });

        $.append(container, row);

        for (let j = 0; j < 10; j++) {
            const cell = $.create('div', {
                class: classes.tableCell,
            });

            $.append(row, cell);

            if (i > 4 || j > 4) {
                $.hide(cell);
            }

            const link = $.create('button', {
                class: classes.tableLink,
                attributes: {
                    'type': 'button',
                    'aria-label': editor.constructor.lang.dropdowns.tableSize
                        .replace('{rows}', String(i + 1))
                        .replace('{columns}', String(j + 1)),
                },
                dataset: {
                    uiColumn: j,
                    uiRow: i,
                },
            });

            $.append(cell, link);
        }
    }

    const info = $.create('span', {
        class: classes.tableInfo,
    });

    $.addClass(dropdown, classes.tableDropdown);
    $.append(dropdown, container);
    $.append(dropdown, info);

    editor.listen(container, 'click.ui.editor', (event) => {
        const cols = $.getDataset(event.currentTarget, 'uiColumn');
        const rows = $.getDataset(event.currentTarget, 'uiRow');

        const table = $.create('table', {
            class: classes.table,
        });

        const tbody = $.create('tbody');

        for (let i = 0; i <= rows; i++) {
            const tr = $.create('tr');

            for (let j = 0; j <= cols; j++) {
                const td = $.create('td', {
                    html: '<br>',
                });

                $.append(tr, td);
            }

            $.append(tbody, tr);
        }

        $.append(table, tbody);

        editor.insertHtml(`${$.getProperty(table, 'outerHTML')}<br>`);
    }, { delegate: 'button' });

    editor.listen(container, 'mouseover.ui.editor focusin.ui.editor', (event) => {
        const targetCol = $.getDataset(event.currentTarget, 'uiColumn');
        const targetRow = $.getDataset(event.currentTarget, 'uiRow');

        const colMin = Math.max(targetCol + 1, 4);
        const rowMin = Math.max(targetRow + 1, 4);

        const links = $.find('button', container);

        for (const element of links) {
            const col = $.getDataset(element, 'uiColumn');
            const row = $.getDataset(element, 'uiRow');

            if (col <= targetCol && row <= targetRow) {
                $.addClass(element, classes.tableHover);
            } else {
                $.removeClass(element, classes.tableHover);
            }

            const parent = $.parent(element);

            if (col <= colMin && row <= rowMin) {
                $.show(parent);
            } else {
                $.hide(parent);
            }
        }

        $.setText(info, `${targetCol + 1} x ${targetRow + 1}`);
    }, { delegate: 'button' });
}
