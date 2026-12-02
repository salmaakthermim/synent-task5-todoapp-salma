/* ==========================================================================
   TaskFlow — To-Do List Web App
   Task CRUD, Inline Editing, Filters, Counters & localStorage Persistence
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'salma-todo-tasks';
  const THEME_STORAGE_KEY = 'salma-todo-theme';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /** @type {Array<{id: string, text: string, completed: boolean, createdAt: string}>} */
  let tasks = [];

  /** @type {'all'|'active'|'completed'} */
  let currentFilter = 'all';

  /** @type {string|null} */
  let editingTaskId = null;

  const elements = {
    form: document.getElementById('task-form'),
    input: document.getElementById('task-input'),
    feedback: document.getElementById('form-feedback'),
    taskList: document.getElementById('task-list'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptySubtitle: document.getElementById('empty-subtitle'),
    countTotal: document.getElementById('count-total'),
    countActive: document.getElementById('count-active'),
    countCompleted: document.getElementById('count-completed'),
    badgeAll: document.getElementById('badge-all'),
    badgeActive: document.getElementById('badge-active'),
    badgeCompleted: document.getElementById('badge-completed'),
    progressFill: document.getElementById('progress-fill'),
    clearCompletedBtn: document.getElementById('clear-completed-btn'),
    filterButtons: Array.from(document.querySelectorAll('.filter-btn')),
    themeToggle: document.getElementById('theme-toggle'),
  };

  /**
   * Generates a unique ID compatible across HTTP, HTTPS, and local file:// contexts.
   * @returns {string}
   */
  function generateTaskId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * Validates and normalizes a stored task item so malformed saved objects never crash the UI.
   * @param {unknown} rawTask
   * @returns {{id: string, text: string, completed: boolean, createdAt: string}|null}
   */
  function sanitizeTask(rawTask) {
    if (!rawTask || typeof rawTask !== 'object') {
      return null;
    }

    const trimmedText = typeof rawTask.text === 'string' ? rawTask.text.trim() : '';
    if (!trimmedText) {
      return null;
    }

    const validId =
      typeof rawTask.id === 'string' && rawTask.id.trim()
        ? rawTask.id.trim()
        : generateTaskId();

    const parsedDate = rawTask.createdAt ? new Date(rawTask.createdAt) : null;
    const validCreatedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : new Date().toISOString();

    return {
      id: validId,
      text: trimmedText,
      completed: Boolean(rawTask.completed),
      createdAt: validCreatedAt,
    };
  }

  /**
   * Loads saved tasks safely from localStorage.
   * @returns {Array<{id: string, text: string, completed: boolean, createdAt: string}>}
   */
  function loadTasks() {
    try {
      const rawValue = window.localStorage.getItem(STORAGE_KEY);
      if (!rawValue) {
        tasks = [];
        return tasks;
      }

      const parsed = JSON.parse(rawValue);
      if (!Array.isArray(parsed)) {
        tasks = [];
        return tasks;
      }

      tasks = parsed.map(sanitizeTask).filter(Boolean);
      return tasks;
    } catch (error) {
      console.warn('Unable to read tasks from localStorage. Resetting task list.', error);
      tasks = [];
      return tasks;
    }
  }

  /**
   * Persists the current tasks array to localStorage as JSON.
   */
  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn('Unable to save tasks to localStorage.', error);
    }
  }

  /**
   * Displays or clears inline form validation feedback.
   * @param {string} message
   */
  function setFormFeedback(message) {
    if (!elements.feedback || !elements.input) {
      return;
    }

    if (message) {
      elements.feedback.textContent = message;
      elements.feedback.classList.add('is-visible');
      elements.input.classList.add('is-invalid');
      elements.input.setAttribute('aria-invalid', 'true');
    } else {
      elements.feedback.textContent = '';
      elements.feedback.classList.remove('is-visible');
      elements.input.classList.remove('is-invalid');
      elements.input.removeAttribute('aria-invalid');
    }
  }

  /**
   * Formats an ISO timestamp for compact display in task cards.
   * @param {string} isoString
   * @returns {string}
   */
  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return 'Just now';
    }

    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  /**
   * Creates an inline SVG element from a list of shape definitions.
   * @param {Array<{tag: string, attrs: Record<string, string>}>} shapes
   * @param {number} [strokeWidth=2]
   * @returns {SVGSVGElement}
   */
  function createSvgIcon(shapes, strokeWidth = 2) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    shapes.forEach(({ tag, attrs }) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([key, value]) => {
        node.setAttribute(key, value);
      });
      svg.appendChild(node);
    });

    return svg;
  }

  /**
   * Updates task counters, filter badges, progress bar, and Clear Completed button.
   */
  function updateCounters() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter((task) => task.completed).length;
    const activeCount = totalCount - completedCount;
    const completionRatio = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    if (elements.countTotal) elements.countTotal.textContent = String(totalCount);
    if (elements.countActive) elements.countActive.textContent = String(activeCount);
    if (elements.countCompleted) elements.countCompleted.textContent = String(completedCount);
    if (elements.badgeAll) elements.badgeAll.textContent = String(totalCount);
    if (elements.badgeActive) elements.badgeActive.textContent = String(activeCount);
    if (elements.badgeCompleted) elements.badgeCompleted.textContent = String(completedCount);

    if (elements.progressFill) {
      elements.progressFill.style.width = `${completionRatio}%`;
    }

    if (elements.clearCompletedBtn) {
      elements.clearCompletedBtn.disabled = completedCount === 0;
    }
  }

  /**
   * Returns the subset of tasks matching the active filter.
   * @returns {Array<{id: string, text: string, completed: boolean, createdAt: string}>}
   */
  function getFilteredTasks() {
    if (currentFilter === 'active') {
      return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === 'completed') {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  /**
   * Updates the empty-state heading and description based on the active filter.
   */
  function updateEmptyStateCopy() {
    if (!elements.emptyTitle || !elements.emptySubtitle) {
      return;
    }

    if (tasks.length === 0) {
      elements.emptyTitle.textContent = 'No tasks yet';
      elements.emptySubtitle.textContent =
        'Add your first task above to get started. Everything saves locally in your browser.';
      return;
    }

    if (currentFilter === 'active') {
      elements.emptyTitle.textContent = 'All caught up!';
      elements.emptySubtitle.textContent =
        'Every task in your list is completed. Add a new one or switch to All to review.';
      return;
    }

    if (currentFilter === 'completed') {
      elements.emptyTitle.textContent = 'No completed tasks yet';
      elements.emptySubtitle.textContent =
        'Check off a task from your list and it will appear here.';
      return;
    }
  }

  /**
   * Builds an inline edit form for the task currently being edited.
   * @param {{id: string, text: string, completed: boolean, createdAt: string}} task
   * @returns {HTMLFormElement}
   */
  function createEditForm(task) {
    const editForm = document.createElement('form');
    editForm.className = 'task-edit-form';
    editForm.noValidate = true;

    const editRow = document.createElement('div');
    editRow.className = 'task-edit-row';

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'task-edit-input';
    editInput.value = task.text;
    editInput.maxLength = 160;
    editInput.setAttribute('aria-label', `Edit task "${task.text}"`);

    const btnGroup = document.createElement('div');
    btnGroup.className = 'task-edit-buttons';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn-inline btn-save';
    saveBtn.textContent = 'Save';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-inline btn-cancel';
    cancelBtn.textContent = 'Cancel';

    const errorEl = document.createElement('p');
    errorEl.className = 'task-edit-error is-hidden';
    errorEl.setAttribute('role', 'alert');

    editForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const updated = editTask(task.id, editInput.value);
      if (!updated) {
        editInput.classList.add('is-invalid');
        errorEl.textContent = 'Task text cannot be empty.';
        errorEl.classList.remove('is-hidden');
        editInput.focus();
      }
    });

    editInput.addEventListener('input', () => {
      if (editInput.value.trim()) {
        editInput.classList.remove('is-invalid');
        errorEl.textContent = '';
        errorEl.classList.add('is-hidden');
      }
    });

    editInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelEditing();
      }
    });

    cancelBtn.addEventListener('click', () => {
      cancelEditing();
    });

    btnGroup.append(saveBtn, cancelBtn);
    editRow.append(editInput, btnGroup);
    editForm.append(editRow, errorEl);

    return editForm;
  }

  /**
   * Builds the DOM node for a single task item.
   * @param {{id: string, text: string, completed: boolean, createdAt: string}} task
   * @returns {HTMLLIElement}
   */
  function createTaskElement(task) {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' task-item--completed' : ''}`;
    item.dataset.taskId = task.id;

    if (editingTaskId === task.id) {
      item.appendChild(createEditForm(task));
      return item;
    }

    const main = document.createElement('div');
    main.className = 'task-main';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'task-toggle';
    toggleBtn.dataset.action = 'toggle';
    toggleBtn.setAttribute('aria-pressed', String(task.completed));
    toggleBtn.setAttribute(
      'aria-label',
      task.completed
        ? `Mark "${task.text}" as incomplete`
        : `Mark "${task.text}" as complete`
    );
    toggleBtn.appendChild(
      createSvgIcon([{ tag: 'path', attrs: { d: 'M5 13l4 4L19 7' } }], 2.6)
    );

    const content = document.createElement('div');
    content.className = 'task-content';

    const textEl = document.createElement('p');
    textEl.className = 'task-text';
    textEl.textContent = task.text;
    textEl.title = 'Double-click to edit task';
    textEl.addEventListener('dblclick', () => {
      startEditing(task.id);
    });

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const statusBadge = document.createElement('span');
    statusBadge.className = 'task-status-badge';
    statusBadge.textContent = task.completed ? 'Completed' : 'Active';

    const timestamp = document.createElement('time');
    timestamp.dateTime = task.createdAt;
    timestamp.textContent = `Added ${formatTimestamp(task.createdAt)}`;

    meta.append(statusBadge, timestamp);
    content.append(textEl, meta);
    main.append(toggleBtn, content);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-action btn-edit';
    editBtn.dataset.action = 'edit';
    editBtn.setAttribute('aria-label', `Edit "${task.text}"`);
    editBtn.title = 'Edit task';
    editBtn.appendChild(
      createSvgIcon([
        { tag: 'path', attrs: { d: 'M12 20h9' } },
        {
          tag: 'path',
          attrs: { d: 'M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z' },
        },
      ])
    );

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-action btn-delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
    deleteBtn.title = 'Delete task';
    deleteBtn.appendChild(
      createSvgIcon([
        { tag: 'polyline', attrs: { points: '3 6 5 6 21 6' } },
        {
          tag: 'path',
          attrs: { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' },
        },
        { tag: 'line', attrs: { x1: '10', y1: '11', x2: '10', y2: '17' } },
        { tag: 'line', attrs: { x1: '14', y1: '11', x2: '14', y2: '17' } },
      ])
    );

    actions.append(editBtn, deleteBtn);
    item.append(main, actions);
    return item;
  }

  /**
   * Renders the visible tasks and updates counters, filter states, and empty state.
   */
  function renderTasks() {
    if (!elements.taskList || !elements.emptyState) {
      return;
    }

    updateCounters();

    const visibleTasks = getFilteredTasks();
    elements.taskList.replaceChildren();

    if (visibleTasks.length === 0) {
      updateEmptyStateCopy();
      elements.emptyState.classList.remove('is-hidden');
      return;
    }

    elements.emptyState.classList.add('is-hidden');
    const fragment = document.createDocumentFragment();
    visibleTasks.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });
    elements.taskList.appendChild(fragment);

    if (editingTaskId) {
      const activeEditInput = elements.taskList.querySelector('.task-edit-input');
      if (activeEditInput) {
        activeEditInput.focus();
        const len = activeEditInput.value.length;
        activeEditInput.setSelectionRange(len, len);
      }
    }
  }

  /**
   * Validates and adds a new task to the top of the list.
   * @param {string} text
   * @returns {boolean}
   */
  function addTask(text) {
    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed) {
      setFormFeedback('Please enter a task before adding (whitespace-only input is not allowed).');
      return false;
    }

    const newTask = {
      id: generateTaskId(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    tasks.unshift(newTask);
    editingTaskId = null;
    saveTasks();

    if (currentFilter === 'completed') {
      setFilter('all');
    } else {
      renderTasks();
    }
    setFormFeedback('');
    return true;
  }

  /**
   * Toggles the completed state of a task by ID.
   * @param {string} id
   */
  function toggleTask(id) {
    const target = tasks.find((task) => task.id === id);
    if (!target) {
      return;
    }

    target.completed = !target.completed;
    saveTasks();
    renderTasks();
  }

  /**
   * Updates the text of an existing task after trimming and validating non-empty input.
   * @param {string} id
   * @param {string} newText
   * @returns {boolean}
   */
  function editTask(id, newText) {
    const trimmed = typeof newText === 'string' ? newText.trim() : '';
    if (!trimmed) {
      return false;
    }

    const target = tasks.find((task) => task.id === id);
    if (!target) {
      editingTaskId = null;
      renderTasks();
      return false;
    }

    target.text = trimmed;
    editingTaskId = null;
    saveTasks();
    renderTasks();
    return true;
  }

  /**
   * Enters inline editing mode for a specific task.
   * @param {string} id
   */
  function startEditing(id) {
    if (!tasks.some((task) => task.id === id)) {
      return;
    }
    editingTaskId = id;
    renderTasks();
  }

  /**
   * Cancels inline editing mode without saving changes.
   */
  function cancelEditing() {
    editingTaskId = null;
    renderTasks();
  }

  /**
   * Deletes only the selected task by ID.
   * @param {string} id
   */
  function deleteTask(id) {
    const nextTasks = tasks.filter((task) => task.id !== id);
    if (nextTasks.length === tasks.length) {
      return;
    }

    if (editingTaskId === id) {
      editingTaskId = null;
    }
    tasks = nextTasks;
    saveTasks();
    renderTasks();
  }

  /**
   * Removes all tasks currently marked as completed.
   */
  function clearCompletedTasks() {
    const remaining = tasks.filter((task) => !task.completed);
    if (remaining.length === tasks.length) {
      return;
    }

    if (editingTaskId && !remaining.some((task) => task.id === editingTaskId)) {
      editingTaskId = null;
    }
    tasks = remaining;
    saveTasks();
    renderTasks();
  }

  /**
   * Sets the active task status filter and updates tab states.
   * @param {'all'|'active'|'completed'} filterValue
   */
  function setFilter(filterValue) {
    if (filterValue !== 'all' && filterValue !== 'active' && filterValue !== 'completed') {
      return;
    }

    currentFilter = filterValue;
    editingTaskId = null;

    elements.filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === currentFilter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    renderTasks();
  }

  /**
   * Applies and optionally persists the selected color theme ('light' or 'dark').
   * @param {'light'|'dark'} theme
   */
  function applyTheme(theme) {
    const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
    if (resolvedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    if (elements.themeToggle) {
      elements.themeToggle.setAttribute(
        'aria-label',
        resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolvedTheme);
    } catch {
      // Ignore storage errors for optional theme preference
    }
  }

  /**
   * Initializes theme preference from localStorage.
   */
  function initTheme() {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        applyTheme(savedTheme);
      }
    } catch {
      // Fallback to default light theme
    }
  }

  /**
   * Attaches DOM event listeners and initializes the application.
   */
  function init() {
    initTheme();
    loadTasks();
    renderTasks();

    if (elements.form && elements.input) {
      elements.form.addEventListener('submit', (event) => {
        event.preventDefault();
        const added = addTask(elements.input.value);
        if (added) {
          elements.input.value = '';
        }
        elements.input.focus();
      });

      elements.input.addEventListener('input', () => {
        if (elements.input.value.trim()) {
          setFormFeedback('');
        }
      });
    }

    if (elements.taskList) {
      elements.taskList.addEventListener('click', (event) => {
        const actionBtn = event.target.closest('button[data-action]');
        if (!actionBtn) {
          return;
        }

        const taskItem = actionBtn.closest('.task-item');
        const taskId = taskItem?.dataset.taskId;
        if (!taskId) {
          return;
        }

        const action = actionBtn.dataset.action;
        if (action === 'toggle') {
          toggleTask(taskId);
        } else if (action === 'edit') {
          startEditing(taskId);
        } else if (action === 'delete') {
          deleteTask(taskId);
        }
      });
    }

    elements.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
      });
    });

    if (elements.clearCompletedBtn) {
      elements.clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    }

    if (elements.themeToggle) {
      elements.themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
      });
    }
  }

  init();
})();
