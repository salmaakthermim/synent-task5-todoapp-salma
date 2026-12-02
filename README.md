# To-Do List Web App — TaskFlow

A clean, responsive browser-based **To-Do List Web App** built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** using `localStorage` for automatic client-side data persistence.

Developed for the **Synent Technologies Web Development and Designing Internship (Intermediate Level — Task 5)**.

---

## Project Information

| Field | Details |
| :--- | :--- |
| **Candidate** | Salma Akther Mim |
| **Internship** | Web Development and Designing (Synent Technologies) |
| **Level & Task** | Intermediate Level — Task 5 |
| **Repository** | `synent-task5-todoapp-salma` |
| **Live Demo** | [https://salmaakthermim.github.io/synent-task5-todoapp-salma/](https://salmaakthermim.github.io/synent-task5-todoapp-salma/) *(enable GitHub Pages from `main` branch root if not yet active)* |

---

## Project Overview

TaskFlow helps users capture daily tasks, mark items complete or active, edit tasks inline, filter views by status, and remove tasks cleanly without needing any backend or database. Every change (add, toggle, edit, delete, clear completed) immediately updates `localStorage` under the key `salma-todo-tasks` using `JSON.stringify()` and restores automatically on page reload via `JSON.parse()`.

---

## Features

### Core Requirements
- **Add Tasks**: Input field and **Add Task** button with form submit support (`Enter` key or click).
- **Input Validation**: Rejects empty and whitespace-only submissions with clear inline feedback (`aria-live="polite"`).
- **Task Rendering**: Immediately displays each task item in the list with trimmed text, status badge, and creation timestamp (`createdAt`).
- **Complete / Incomplete Toggle**: Accessible toggle control that switches a task between active and completed states with clear visual distinction (emerald check indicator, tinted card, muted strikethrough text).
- **Delete Task**: Dedicated delete button on every task item that removes only the selected task.
- **Persistent Storage**: Automatically saves and loads `{ id, text, completed, createdAt }` task objects from `localStorage` (`salma-todo-tasks`), recovering safely even if saved JSON is malformed or empty.

### Additional Enhancements
- **Inline Task Editing**: Edit any task directly via the Edit button or by double-clicking the task text (`Enter` to save, `Escape` to cancel, blank edits rejected).
- **Status Filters**: Filter tasks by **All**, **Active**, or **Completed**, each showing live item counts.
- **Live Task Counters & Progress Bar**: Real-time Total, Active, and Completed counts paired with a visual completion progress indicator and **Clear Completed** action.
- **Context-Aware Empty States**: Tailored messages and SVG illustration when the task list or active filter view has no tasks.
- **Light & Dark Theme Toggle**: Theme switch persisted in `localStorage` (`salma-todo-theme`).
- **Responsive & Accessible UI**: Adapts cleanly across desktop and mobile viewports with keyboard navigation and `prefers-reduced-motion` support.

---

## Technologies Used

| Technology | Role |
| :--- | :--- |
| **HTML5** | Semantic page structure, accessible form controls, task list markup |
| **CSS3** | Responsive layout, CSS custom properties (light/dark themes), task state styling |
| **Vanilla JavaScript (ES6+)** | DOM manipulation, event delegation, task CRUD state management (`loadTasks`, `saveTasks`, `renderTasks`, `addTask`, `toggleTask`, `editTask`, `deleteTask`) |
| **Browser `localStorage` API** | Client-side task persistence across browser refreshes |
| **`JSON.stringify` / `JSON.parse`** | Serialization, deserialization, and defensive data sanitization |
| **Git & GitHub** | Version control with meaningful commits and public repository hosting |

---

## Folder Structure

```text
Task5-todoapp/
├── index.html
├── README.md
├── .gitignore
├── assets/
│   ├── icons/
│   │   ├── check.svg
│   │   ├── edit.svg
│   │   ├── empty-tasks.svg
│   │   ├── logo.svg
│   │   ├── moon.svg
│   │   ├── plus.svg
│   │   ├── sun.svg
│   │   └── trash.svg
│   └── screenshots/
│       ├── desktop-dark.png
│       ├── desktop-view.png
│       └── mobile-view.png
├── css/
│   └── style.css
└── js/
    └── app.js
```

---

## Local Setup & Run Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/salmaakthermim/synent-task5-todoapp-salma.git
   cd synent-task5-todoapp-salma
   ```

2. **Open the application**
   - **Option A (Direct Browser Open):** Double-click `index.html` or open it in any modern browser.
   - **Option B (VS Code Live Server):** Open the project folder in VS Code, right-click `index.html`, and choose **Open with Live Server**.
   - **Option C (Local HTTP Server):**
     ```bash
     npx serve .
     ```

---

## Screenshots

### Desktop View (Light Mode)
![Desktop Light Mode](assets/screenshots/desktop-view.png)

### Desktop View (Dark Mode)
![Desktop Dark Mode](assets/screenshots/desktop-dark.png)

### Mobile View (Responsive 390px)
![Mobile Responsive View](assets/screenshots/mobile-view.png)

---

## Verification Checklist

- [x] Empty and whitespace-only inputs are rejected with inline feedback.
- [x] Valid tasks appear immediately in the list with XSS-safe text rendering.
- [x] Multiple tasks can be added, edited inline, filtered, and deleted individually.
- [x] Complete / incomplete toggle updates task state and counters bidirectionally.
- [x] Tasks and their completion states persist across page refreshes via `localStorage` (`salma-todo-tasks`).
- [x] Responsive UI verified on both desktop (`1280x800`) and mobile (`390x844`) viewports with zero horizontal overflow.
- [x] Malformed or partially invalid `localStorage` payloads are sanitized safely without crashing the app.
