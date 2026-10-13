"use strict";
/* Interactive tasklists */
const csrf_token = document.querySelector('input[name="csrfmiddlewaretoken"]').value;
document.querySelectorAll('.task-list-item > input[type="checkbox"][data-line]').forEach(e => {
    e.addEventListener('change', _ => {
        const newState = e.checked;
        const data = new FormData();
        data.append('line', e.dataset.line ?? '');
        data.append('value', newState ? 'true' : 'false');
        fetch('taskitem/', {
            method: 'POST',
            body: data,
            headers: {
                "X-CSRFToken": csrf_token,
            }
        });
        updateTodoToolbar(e.closest('.task-list:has(.todo-toolbar)'));
    });
});
function updateTodoToolbar(el) {
    const bar = el?.querySelector('.todo-toolbar');
    if (!el || !bar) {
        return;
    }
    let [selected, total] = Array.from(el.querySelectorAll('.task-list-item > input[type="checkbox"]:first-child')).reduce(([selected, total], e) => {
        return [selected + (e.checked ? 1 : 0), total + 1];
    }, [0, 0]);
    bar.querySelector('.todo-done').textContent = selected.toString();
    bar.querySelector('.todo-total').textContent = total.toString();
}
const checklist_toolbar = document.querySelector('#todo-toolbar').content.firstElementChild;
document.querySelectorAll('.task-list:not(.task-list .task-list').forEach(e => {
    const bar = checklist_toolbar.cloneNode(true);
    bar.querySelector('button').addEventListener('click', _ => {
        const linenos = [];
        e.querySelectorAll('input[type="checkbox"]:not([disabled])').forEach(cb => {
            cb.checked = false;
            linenos.push(cb.dataset.line ?? '');
        });
        const newState = false;
        const data = new FormData();
        linenos.forEach(e => data.append('line', e));
        data.append('value', newState ? 'true' : 'false');
        fetch('taskitem/', {
            method: 'POST',
            body: data,
            headers: {
                "X-CSRFToken": csrf_token,
            }
        });
        updateTodoToolbar(e);
    });
    e.insertAdjacentElement("afterbegin", bar);
    updateTodoToolbar(e);
});
