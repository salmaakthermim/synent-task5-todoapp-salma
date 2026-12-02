/* ==========================================================================
   TaskFlow — To-Do List Web App
   Core task state management & localStorage persistence
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'salma-todo-tasks';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /** @type {Array<{id: string, text: string, completed: boolean, createdAt: string}>} */
  let tasks = [];

  const elements = {
    form: document.getElementById('task-form'),
    input: document.getElementById('task-input'),
    feedback: document.getElementById('form-feedback'),
    taskList: document.getElementById('task-list'),
    emptyState: document.getElementById('empty-state'),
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
   * Creates an inline SVG element from a list of path/line definitions.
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
   * Builds the DOM node for a single task item.
   * @param {{id: string, text: string, completed: boolean, createdAt: string}} task
   * @returns {HTMLLIElement}
   */
  function createTaskElement(task) {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' task-item--completed' : ''}`;
    item.dataset.taskId = task.id;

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

    actions.appendChild(deleteBtn);
    item.append(main, actions);
    return item;
  }

  /**
   * Renders the current tasks array into the task list container and manages empty state.
   */
  function renderTasks() {
    if (!elements.taskList || !elements.emptyState) {
      return;
    }

    elements.taskList.replaceChildren();

    if (tasks.length === 0) {
      elements.emptyState.classList.remove('is-hidden');
      return;
    }

    elements.emptyState.classList.add('is-hidden');
    const fragment = document.createDocumentFragment();
    tasks.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });
    elements.taskList.appendChild(fragment);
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
    saveTasks();
    renderTasks();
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
   * Deletes only the selected task by ID.
   * @param {string} id
   */
  function deleteTask(id) {
    const nextTasks = tasks.filter((task) => task.id !== id);
    if (nextTasks.length === tasks.length) {
      return;
    }

    tasks = nextTasks;
    saveTasks();
    renderTasks();
  }

  /**
   * Attaches DOM event listeners and initializes the application.
   */
  function init() {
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

        if (actionBtn.dataset.action === 'toggle') {
          toggleTask(taskId);
        } else if (actionBtn.dataset.action === 'delete') {
          deleteTask(taskId);
        }
      });
    }
  }

  init();
})();
