
// ==================================================
// SMARTTASK - COMPLETE JAVASCRIPT
// ==================================================

// ==================================================
// LOAD SAVED TASKS
// ==================================================

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("smartTaskTasks") || "[]"
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    console.error("Could not load tasks:", error);
}

let currentFilter = "all";
let currentView = "dashboard";
let editingTaskId = null;

let calendarMonth = new Date().getMonth();
let calendarYear = new Date().getFullYear();

let taskTagsInput = null;
let taskTagFilter = null;
let calendarSection = null;

// ==================================================
// GET HTML ELEMENTS
// ==================================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskNotes = document.getElementById("task-notes");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskDueDate = document.getElementById("task-due-date");
const addTaskButton = document.getElementById("add-task-btn");

const taskSearch = document.getElementById("task-search");
const categoryFilter = document.getElementById("category-filter");
const taskSort = document.getElementById("task-sort");

const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");
const progressCount = document.getElementById("progress-count");
const progressFill = document.getElementById("progress-fill");

const todayDate = document.getElementById("today-date");
const pageHeading = document.getElementById("page-heading");

// New HTML reminder IDs, with support for the older IDs too.
const remindersSection = document.getElementById("reminders-section");

const overdueReminderCount =
    document.getElementById("overdue-count") ||
    document.getElementById("overdue-reminder-count");

const todayReminderCount =
    document.getElementById("today-count") ||
    document.getElementById("today-reminder-count");

const tomorrowReminderCount =
    document.getElementById("tomorrow-count") ||
    document.getElementById("tomorrow-reminder-count");

const overdueReminderList =
    document.getElementById("overdue-list") ||
    document.getElementById("overdue-reminder-list");

const todayReminderList =
    document.getElementById("today-list") ||
    document.getElementById("today-reminder-list");

const tomorrowReminderList =
    document.getElementById("tomorrow-list") ||
    document.getElementById("tomorrow-reminder-list");

// ==================================================
// NORMALIZE EXISTING TASKS
// ==================================================

tasks = tasks.map((task, index) => ({
    ...task,

    id: task.id ?? `task-${Date.now()}-${index}`,
    title: String(task.title ?? ""),
    notes: String(task.notes ?? ""),
    category: String(task.category ?? "Other"),
    priority: String(task.priority ?? "Medium"),
    dueDate: task.dueDate ?? task.due_date ?? "",
    completed: Boolean(task.completed),
    createdAt: task.createdAt ?? "",
    recurrence: task.recurrence ?? "none",
    nextOccurrenceCreated: Boolean(task.nextOccurrenceCreated),

    tags: Array.isArray(task.tags)
        ? task.tags.map(tag => String(tag))
        : [],

    checklist: Array.isArray(task.checklist)
        ? task.checklist.map((item, itemIndex) => ({
            id: item.id ?? `subtask-${index}-${itemIndex}`,
            text: String(item.text ?? ""),
            completed: Boolean(item.completed)
        }))
        : []
}));

// ==================================================
// SAVE TASKS
// ==================================================

function saveTasks() {
    try {
        localStorage.setItem(
            "smartTaskTasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        console.error("Could not save tasks:", error);
        alert("Your tasks could not be saved in this browser.");
    }
}

saveTasks();

// ==================================================
// DATE FUNCTIONS
// ==================================================

function getTodayString() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}

function getTomorrowString() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return [
        tomorrow.getFullYear(),
        String(tomorrow.getMonth() + 1).padStart(2, "0"),
        String(tomorrow.getDate()).padStart(2, "0")
    ].join("-");
}

function formatDueDate(dateString) {
    if (!dateString) return "";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function displayTodayDate() {
    if (!todayDate) return;

    todayDate.textContent = new Date().toLocaleDateString(
        "en-GB",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

// ==================================================
// TAGS AND LABELS
// ==================================================

function normalizeTags(value) {
    const list = Array.isArray(value)
        ? value
        : typeof value === "string"
            ? value.split(",")
            : [];

    return [...new Set(
        list
            .map(tag => String(tag).trim())
            .filter(Boolean)
            .map(tag => tag.replace(/^#/, ""))
    )];
}

function createTagControls() {
    if (!taskForm) return;

    // Create tag input if it does not exist.
    if (!document.getElementById("task-tags")) {
        const container = document.createElement("div");

        container.className = "task-tags-container";

        const label = document.createElement("label");
        label.htmlFor = "task-tags";
        label.textContent = "Task Tags";

        taskTagsInput = document.createElement("input");
        taskTagsInput.id = "task-tags";
        taskTagsInput.type = "text";
        taskTagsInput.placeholder = "Example: Work, Urgent, Project";

        const help = document.createElement("small");
        help.textContent = "Separate multiple tags with commas.";

        container.append(label, taskTagsInput, help);

        const recurrence = taskForm.querySelector(
            ".recurrence-container"
        );

        if (recurrence) {
            taskForm.insertBefore(container, recurrence);
        } else if (addTaskButton?.parentNode) {
            addTaskButton.parentNode.insertBefore(
                container,
                addTaskButton
            );
        } else {
            taskForm.appendChild(container);
        }
    } else {
        taskTagsInput = document.getElementById("task-tags");
    }

    // Create tag filter.
    if (!document.getElementById("task-tag-filter")) {
        taskTagFilter = document.createElement("select");

        taskTagFilter.id = "task-tag-filter";
        taskTagFilter.setAttribute("aria-label", "Filter by tag");

        if (categoryFilter?.parentNode) {
            categoryFilter.parentNode.insertBefore(
                taskTagFilter,
                categoryFilter.nextSibling
            );
        } else if (taskSearch?.parentNode) {
            taskSearch.parentNode.appendChild(taskTagFilter);
        }

        taskTagFilter.addEventListener("change", renderTasks);
    } else {
        taskTagFilter = document.getElementById("task-tag-filter");
    }

    updateTagFilterOptions();
}

function updateTagFilterOptions() {
    if (!taskTagFilter) return;

    const selectedTag = taskTagFilter.value || "all";

    const allTags = [...new Set(
        tasks.flatMap(task => task.tags || [])
    )].sort((a, b) => a.localeCompare(b));

    taskTagFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Tags";

    taskTagFilter.appendChild(allOption);

    allTags.forEach(tag => {
        const option = document.createElement("option");

        option.value = tag;
        option.textContent = `# ${tag}`;

        taskTagFilter.appendChild(option);
    });

    taskTagFilter.value = allTags.includes(selectedTag)
        ? selectedTag
        : "all";
}

function createTagBadges(task) {
    const container = document.createElement("div");
    container.className = "task-tags-display";

    (task.tags || []).forEach(tag => {
        const badge = document.createElement("span");

        badge.className = "tag-badge";
        badge.textContent = `#${tag}`;

        container.appendChild(badge);
    });

    return container;
}

// ==================================================
// RECURRING TASKS
// ==================================================

function getNextDueDate(dateString, recurrence) {
    if (!dateString || recurrence === "none") return "";

    const date = new Date(`${dateString}T12:00:00`);

    if (Number.isNaN(date.getTime())) return "";

    const originalDay = date.getDate();

    if (recurrence === "daily") {
        date.setDate(date.getDate() + 1);

    } else if (recurrence === "weekly") {
        date.setDate(date.getDate() + 7);

    } else if (recurrence === "monthly") {
        date.setDate(1);
        date.setMonth(date.getMonth() + 1);

        const lastDay = new Date(
            date.getFullYear(),
            date.getMonth() + 1,
            0
        ).getDate();

        date.setDate(Math.min(originalDay, lastDay));

    } else if (recurrence === "yearly") {
        const originalMonth = date.getMonth();

        date.setDate(1);
        date.setFullYear(date.getFullYear() + 1);
        date.setMonth(originalMonth);

        const lastDay = new Date(
            date.getFullYear(),
            originalMonth + 1,
            0
        ).getDate();

        date.setDate(Math.min(originalDay, lastDay));

    } else {
        return "";
    }

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function createNextRecurringTask(task) {
    if (!task || task.recurrence === "none") return;

    if (!task.dueDate) {
        alert("Please add a due date before using task recurrence.");
        return;
    }

    if (task.nextOccurrenceCreated) return;

    const nextDueDate = getNextDueDate(
        task.dueDate,
        task.recurrence
    );

    if (!nextDueDate) return;

    const nextTask = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: task.title,
        notes: task.notes,
        category: task.category,
        priority: task.priority,
        dueDate: nextDueDate,
        completed: false,
        createdAt: new Date().toISOString(),
        recurrence: task.recurrence,
        nextOccurrenceCreated: false,
        tags: [...(task.tags || [])],

        checklist: (task.checklist || []).map(item => ({
            id: `subtask-${Date.now()}-${Math.random()
                .toString(36).slice(2, 7)}`,
            text: item.text,
            completed: false
        }))
    };

    task.nextOccurrenceCreated = true;
    tasks.unshift(nextTask);

    saveTasks();
}

function createRecurrenceSelector() {
    if (!taskForm || document.getElementById("task-recurrence")) {
        return;
    }

    const container = document.createElement("div");
    container.className = "recurrence-container";

    const label = document.createElement("label");
    label.htmlFor = "task-recurrence";
    label.textContent = "Repeat Task";

    const select = document.createElement("select");
    select.id = "task-recurrence";
    select.name = "recurrence";

    [
        ["none", "Does not repeat"],
        ["daily", "Every day"],
        ["weekly", "Every week"],
        ["monthly", "Every month"],
        ["yearly", "Every year"]
    ].forEach(([value, text]) => {
        const option = document.createElement("option");

        option.value = value;
        option.textContent = text;

        select.appendChild(option);
    });

    container.append(label, select);

    if (addTaskButton?.parentNode) {
        addTaskButton.parentNode.insertBefore(
            container,
            addTaskButton
        );
    } else {
        taskForm.appendChild(container);
    }
}

// ==================================================
// DASHBOARD STATISTICS
// ==================================================

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    if (totalCount) totalCount.textContent = total;
    if (completedCount) completedCount.textContent = completed;
    if (pendingCount) pendingCount.textContent = pending;
    if (progressCount) progressCount.textContent = `${progress}%`;

    const progressLabel = document.getElementById("progress-label");

    if (progressLabel) {
        progressLabel.textContent = `${progress}% completed`;
    }

    if (progressFill) {
        progressFill.style.width = `${progress}%`;
    }
}

// ==================================================
// REMINDERS
// ==================================================

function renderReminderGroup(
    listElement,
    countElement,
    reminderTasks,
    emptyMessage
) {
    if (!listElement || !countElement) return;

    countElement.textContent = reminderTasks.length;
    listElement.replaceChildren();

    if (reminderTasks.length === 0) {
        const empty = document.createElement("p");

        empty.className = "reminder-empty";
        empty.textContent = emptyMessage;

        listElement.appendChild(empty);
        return;
    }

    reminderTasks
        .slice()
        .sort((a, b) =>
            (a.dueDate || "").localeCompare(b.dueDate || "")
        )
        .forEach(task => {
            const item = document.createElement("div");
            item.className = "reminder-item";

            const title = document.createElement("strong");
            title.textContent = task.title || "Untitled task";

            const details = document.createElement("small");
            details.textContent =
                `${formatDueDate(task.dueDate)} · ${task.priority} priority`;

            item.append(title, details);

            if (task.notes) {
                const notes = document.createElement("small");

                notes.textContent = task.notes;
                notes.style.display = "block";

                item.appendChild(notes);
            }

            listElement.appendChild(item);
        });
}

function updateTaskReminders() {
    if (!remindersSection) return;

    const today = getTodayString();
    const tomorrow = getTomorrowString();

    const pendingTasks = tasks.filter(
        task => !task.completed && task.dueDate
    );

    renderReminderGroup(
        overdueReminderList,
        overdueReminderCount,
        pendingTasks.filter(task => task.dueDate < today),
        "No overdue tasks."
    );

    renderReminderGroup(
        todayReminderList,
        todayReminderCount,
        pendingTasks.filter(task => task.dueDate === today),
        "No tasks due today."
    );

    renderReminderGroup(
        tomorrowReminderList,
        tomorrowReminderCount,
        pendingTasks.filter(task => task.dueDate === tomorrow),
        "No tasks due tomorrow."
    );
}

// ==================================================
// DUE DATE STATUS
// ==================================================

function createDueDateStatus(task) {
    if (!task.dueDate || task.completed) return null;

    const today = getTodayString();

    let message = "";

    if (task.dueDate < today) {
        message = "OVERDUE";
    } else if (task.dueDate === today) {
        message = "DUE TODAY";
    } else {
        return null;
    }

    const badge = document.createElement("span");

    badge.className = "due-date-status";
    badge.textContent = message;

    return badge;
}

// ==================================================
// CHECKLIST FUNCTIONS
// ==================================================

function addChecklistItem(taskId, text) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task || !text.trim()) return;

    if (!Array.isArray(task.checklist)) {
        task.checklist = [];
    }

    task.checklist.push({
        id: `subtask-${Date.now()}-${Math.random()
            .toString(36).slice(2, 7)}`,
        text: text.trim(),
        completed: false
    });

    saveTasks();
    renderTasks();
}

function toggleChecklistItem(taskId, itemId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    const item = (task.checklist || []).find(
        subtask => String(subtask.id) === String(itemId)
    );

    if (!item) return;

    item.completed = !item.completed;

    saveTasks();
    renderTasks();
}

function deleteChecklistItem(taskId, itemId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    task.checklist = (task.checklist || []).filter(
        item => String(item.id) !== String(itemId)
    );

    saveTasks();
    renderTasks();
}

// ==================================================
// CREATE CHECKLIST DISPLAY
// ==================================================

function createChecklistElement(task) {
    const section = document.createElement("div");
    section.className = "checklist-section";

    const checklist = task.checklist || [];

    const completed = checklist.filter(
        item => item.completed
    ).length;

    const total = checklist.length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const heading = document.createElement("div");
    heading.className = "checklist-heading";

    const title = document.createElement("span");
    title.textContent = "☑ Subtasks";

    const progress = document.createElement("span");
    progress.className = "checklist-progress";
    progress.textContent =
        `${completed}/${total} completed (${percentage}%)`;

    heading.append(title, progress);
    section.appendChild(heading);

    const progressContainer = document.createElement("div");
    progressContainer.className = "checklist-progress-container";

    const progressBar = document.createElement("div");
    progressBar.className = "checklist-progress-bar";
    progressBar.style.width = `${percentage}%`;

    progressBar.setAttribute("role", "progressbar");
    progressBar.setAttribute("aria-valuenow", percentage);
    progressBar.setAttribute("aria-valuemin", "0");
    progressBar.setAttribute("aria-valuemax", "100");

    progressContainer.appendChild(progressBar);
    section.appendChild(progressContainer);

    if (total === 0) {
        const empty = document.createElement("p");

        empty.className = "checklist-empty";
        empty.textContent = "No subtasks yet. Add one below.";

        section.appendChild(empty);
    }

    checklist.forEach(item => {
        const row = document.createElement("div");
        row.className = "checklist-item";

        if (item.completed) {
            row.classList.add("is-completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(item.completed);

        checkbox.dataset.checklistToggle = "true";
        checkbox.dataset.taskId = String(task.id);
        checkbox.dataset.itemId = String(item.id);

        const text = document.createElement("span");
        text.textContent = item.text;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "checklist-delete";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete subtask";

        deleteButton.dataset.checklistDelete = "true";
        deleteButton.dataset.taskId = String(task.id);
        deleteButton.dataset.itemId = String(item.id);

        row.append(checkbox, text, deleteButton);
        section.appendChild(row);
    });

    const form = document.createElement("form");
    form.className = "checklist-add-form";
    form.dataset.taskId = String(task.id);

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Add a subtask...";
    input.maxLength = 150;
    input.required = true;

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Add";

    form.append(input, button);
    section.appendChild(form);

    return section;
}

// ==================================================
// CREATE TASK ELEMENT
// ==================================================

function createTaskElement(task) {
    const taskItem = document.createElement("div");

    taskItem.className = "task-item";
    taskItem.dataset.taskId = String(task.id);

    if (task.completed) {
        taskItem.classList.add("completed");
    }

    const taskDetails = document.createElement("div");
    taskDetails.className = "task-details";

    const taskTitle = document.createElement("h3");
    taskTitle.className = "task-title";
    taskTitle.textContent = task.title;

    if (task.completed) {
        taskTitle.style.textDecoration = "line-through";
        taskTitle.style.opacity = "0.65";
    }

    taskDetails.appendChild(taskTitle);

    if (task.notes?.trim()) {
        const notes = document.createElement("p");

        notes.className = "task-notes-display";
        notes.textContent = task.notes;

        taskDetails.appendChild(notes);
    }

    const taskMeta = document.createElement("div");
    taskMeta.className = "task-meta";

    const categoryBadge = document.createElement("span");
    categoryBadge.className =
        "category-badge category-" +
        task.category.toLowerCase().replace(/\s+/g, "-");

    categoryBadge.textContent = task.category;

    const priorityBadge = document.createElement("span");
    priorityBadge.className =
        "priority-badge priority-" + task.priority.toLowerCase();

    priorityBadge.textContent = `${task.priority} Priority`;

    taskMeta.append(categoryBadge, priorityBadge);

    const recurrenceLabels = {
        daily: "🔁 Daily",
        weekly: "🔁 Weekly",
        monthly: "🔁 Monthly",
        yearly: "🔁 Yearly"
    };

    if (task.recurrence && task.recurrence !== "none") {
        const badge = document.createElement("span");

        badge.className = "recurrence-badge";
        badge.textContent =
            recurrenceLabels[task.recurrence] || "🔁 Repeating";

        taskMeta.appendChild(badge);
    }

    if (task.dueDate) {
        const dueDate = document.createElement("span");

        dueDate.className = "due-date";
        dueDate.textContent = `Due: ${formatDueDate(task.dueDate)}`;

        taskMeta.appendChild(dueDate);

        const statusBadge = createDueDateStatus(task);

        if (statusBadge) {
            taskMeta.appendChild(statusBadge);
        }
    }

    taskDetails.appendChild(taskMeta);

    if (task.tags?.length) {
        taskDetails.appendChild(createTagBadges(task));
    }

    taskDetails.appendChild(createChecklistElement(task));

    const taskActions = document.createElement("div");
    taskActions.className = "task-actions";

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "complete-button";
    completeButton.textContent = task.completed ? "Undo" : "Complete";
    completeButton.dataset.action = "toggle";
    completeButton.dataset.id = String(task.id);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = String(task.id);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = String(task.id);

    taskActions.append(
        completeButton,
        editButton,
        deleteButton
    );

    taskItem.append(taskDetails, taskActions);

    return taskItem;
}

// ==================================================
// FILTER AND SORT TASKS
// ==================================================

function getVisibleTasks() {
    const searchTerm = (taskSearch?.value || "")
        .trim()
        .toLowerCase();

    const selectedCategory = categoryFilter?.value || "all";
    const selectedTag = taskTagFilter?.value || "all";

    const visibleTasks = tasks.filter(task => {
        if (currentFilter === "pending" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        if (currentView === "pending" && task.completed) {
            return false;
        }

        if (currentView === "completed" && !task.completed) {
            return false;
        }

        if (
            selectedCategory !== "all" &&
            task.category.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
            return false;
        }

        if (
            selectedTag !== "all" &&
            !(task.tags || []).some(
                tag => tag.toLowerCase() === selectedTag.toLowerCase()
            )
        ) {
            return false;
        }

        return (
            task.title.toLowerCase().includes(searchTerm) ||
            (task.notes || "").toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm) ||
            task.priority.toLowerCase().includes(searchTerm) ||
            (task.tags || []).some(
                tag => tag.toLowerCase().includes(searchTerm)
            )
        );
    });

    const sortMode = taskSort?.value || "newest";

    if (sortMode === "priority") {
        const order = { High: 3, Medium: 2, Low: 1 };

        visibleTasks.sort((a, b) =>
            (order[b.priority] || 0) - (order[a.priority] || 0)
        );

    } else if (sortMode === "due-date") {
        visibleTasks.sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return a.dueDate.localeCompare(b.dueDate);
        });

    } else if (sortMode === "alphabetical") {
        visibleTasks.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

    } else {
        visibleTasks.sort((a, b) =>
            (b.createdAt || "").localeCompare(a.createdAt || "")
        );
    }

    return visibleTasks;
}

// ==================================================
// CALENDAR VIEW
// ==================================================

function ensureCalendarSection() {
    if (calendarSection) return calendarSection;

    const mainContent = document.querySelector(".main-content");

    const firstTaskSection = document.querySelector(
        ".main-content .task-section"
    );

    if (!mainContent || !firstTaskSection) return null;

    calendarSection = document.createElement("section");
    calendarSection.id = "calendar-section";
    calendarSection.className = "task-section calendar-section";
    calendarSection.style.display = "none";

    calendarSection.innerHTML = `
        <div class="section-heading calendar-heading">
            <div>
                <h2>Task Calendar</h2>
                <p>See your tasks by their due dates.</p>
            </div>

            <div class="calendar-controls">
                <button type="button" id="calendar-prev"
                    aria-label="Previous month">&#8592;</button>

                <strong id="calendar-month-label"></strong>

                <button type="button" id="calendar-next"
                    aria-label="Next month">&#8594;</button>
            </div>
        </div>

        <div class="calendar-grid" id="calendar-grid"></div>

        <p class="calendar-help">
            Tasks appear on the date they are due.
            Tasks without a due date are not shown here.
        </p>
    `;

    mainContent.insertBefore(calendarSection, firstTaskSection);

    calendarSection.querySelector("#calendar-prev")
        .addEventListener("click", () => {
            calendarMonth--;

            if (calendarMonth < 0) {
                calendarMonth = 11;
                calendarYear--;
            }

            renderCalendar();
        });

    calendarSection.querySelector("#calendar-next")
        .addEventListener("click", () => {
            calendarMonth++;

            if (calendarMonth > 11) {
                calendarMonth = 0;
                calendarYear++;
            }

            renderCalendar();
        });

    return calendarSection;
}

function renderCalendar() {
    const section = ensureCalendarSection();

    if (!section) return;

    const monthLabel = section.querySelector("#calendar-month-label");
    const grid = section.querySelector("#calendar-grid");

    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const lastDay = new Date(calendarYear, calendarMonth + 1, 0);

    monthLabel.textContent = firstDay.toLocaleDateString(
        "en-GB",
        {
            month: "long",
            year: "numeric"
        }
    );

    grid.replaceChildren();

    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        .forEach(day => {
            const heading = document.createElement("div");

            heading.className = "calendar-weekday";
            heading.textContent = day;

            grid.appendChild(heading);
        });

    const offset = (firstDay.getDay() + 6) % 7;
    const totalCells = Math.ceil(
        (offset + lastDay.getDate()) / 7
    ) * 7;

    const today = getTodayString();

    for (let cell = 0; cell < totalCells; cell++) {
        const date = new Date(
            calendarYear,
            calendarMonth,
            cell - offset + 1
        );

        const dateString = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        const dayCell = document.createElement("div");
        dayCell.className = "calendar-day";

        if (date.getMonth() !== calendarMonth) {
            dayCell.classList.add("outside-month");
        }

        if (dateString === today) {
            dayCell.classList.add("today");
        }

        const dayNumber = document.createElement("div");
        dayNumber.className = "calendar-day-number";
        dayNumber.textContent = date.getDate();

        dayCell.appendChild(dayNumber);

        tasks.filter(task => task.dueDate === dateString)
            .forEach(task => {
                const label = document.createElement("span");

                label.className = "calendar-task";

                if (task.completed) {
                    label.classList.add("is-completed");
                }

                label.textContent = task.title;
                label.title = `${task.title} · ${task.priority} priority`;

                dayCell.appendChild(label);
            });

        grid.appendChild(dayCell);
    }
}

// ==================================================
// VIEW VISIBILITY
// ==================================================

function updateViewVisibility() {
    const taskSections = document.querySelectorAll(
        ".main-content .task-section"
    );

    const calendar = ensureCalendarSection();
    const isCalendar = currentView === "calendar";

    if (remindersSection) {
        remindersSection.style.display =
            currentView === "dashboard" ? "" : "none";
    }

    taskSections.forEach(section => {
        if (section !== calendar) {
            section.style.display = isCalendar ? "none" : "";
        }
    });

    if (calendar) {
        calendar.style.display = isCalendar ? "block" : "none";
    }

    if (isCalendar) {
        renderCalendar();
    }
}

// ==================================================
// RENDER TASKS
// ==================================================

function renderTasks() {
    if (!taskList) {
        console.error('Could not find element with id="task-list".');
        return;
    }

    updateStatistics();
    updateTaskReminders();
    updateTagFilterOptions();
    updateViewVisibility();

    if (currentView === "calendar") {
        return;
    }

    const visibleTasks = getVisibleTasks();

    taskList.replaceChildren();

    visibleTasks.forEach(task => {
        taskList.appendChild(createTaskElement(task));
    });

    if (emptyState) {
        emptyState.style.display =
            visibleTasks.length === 0 ? "block" : "none";
    }
}

// ==================================================
// TASK FORM FUNCTIONS
// ==================================================

function resetTaskForm() {
    if (taskForm) {
        taskForm.reset();
    }

    const recurrenceSelect =
        document.getElementById("task-recurrence");

    if (recurrenceSelect) {
        recurrenceSelect.value = "none";
    }

    if (taskTagsInput) {
        taskTagsInput.value = "";
    }

    editingTaskId = null;

    if (addTaskButton) {
        addTaskButton.textContent = "Add Task";
    }

    const cancelButton =
        document.getElementById("cancel-edit-btn");

    if (cancelButton) {
        cancelButton.style.display = "none";
    }
}

function cancelEditingTask() {
    resetTaskForm();
}

function handleTaskSubmit(event) {
    event.preventDefault();

    const title = taskInput?.value.trim() || "";
    const notes = taskNotes?.value.trim() || "";
    const category = taskCategory?.value || "Other";
    const priority = taskPriority?.value || "Medium";
    const dueDate = taskDueDate?.value || "";

    const recurrenceSelect =
        document.getElementById("task-recurrence");

    const recurrence = recurrenceSelect
        ? recurrenceSelect.value
        : "none";

    const tags = normalizeTags(
        taskTagsInput?.value || ""
    );

    if (!title) {
        alert("Please enter a task name.");
        taskInput?.focus();
        return;
    }

    if (recurrence !== "none" && !dueDate) {
        alert("Please select a due date for a recurring task.");
        taskDueDate?.focus();
        return;
    }

    if (editingTaskId !== null) {
        const existingTask = tasks.find(
            task => String(task.id) === String(editingTaskId)
        );

        if (existingTask) {
            const recurrenceChanged =
                existingTask.recurrence !== recurrence;

            existingTask.title = title;
            existingTask.notes = notes;
            existingTask.category = category;
            existingTask.priority = priority;
            existingTask.dueDate = dueDate;
            existingTask.recurrence = recurrence;
            existingTask.tags = tags;

            if (recurrenceChanged) {
                existingTask.nextOccurrenceCreated = false;
            }
        }

    } else {
        tasks.unshift({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            title,
            notes,
            category,
            priority,
            dueDate,
            completed: false,
            createdAt: new Date().toISOString(),
            recurrence,
            nextOccurrenceCreated: false,
            tags,
            checklist: []
        });
    }

    saveTasks();
    resetTaskForm();
    renderTasks();
}

function startEditingTask(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    editingTaskId = task.id;

    taskInput.value = task.title;

    if (taskNotes) {
        taskNotes.value = task.notes || "";
    }

    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDueDate.value = task.dueDate || "";

    const recurrenceSelect =
        document.getElementById("task-recurrence");

    if (recurrenceSelect) {
        recurrenceSelect.value = task.recurrence || "none";
    }

    if (taskTagsInput) {
        taskTagsInput.value = (task.tags || []).join(", ");
    }

    if (addTaskButton) {
        addTaskButton.textContent = "Save Changes";
    }

    let cancelButton =
        document.getElementById("cancel-edit-btn");

    if (!cancelButton) {
        cancelButton = document.createElement("button");

        cancelButton.type = "button";
        cancelButton.id = "cancel-edit-btn";
        cancelButton.textContent = "Cancel";
        cancelButton.className = "cancel-edit-button";

        if (addTaskButton?.parentNode) {
            addTaskButton.parentNode.appendChild(cancelButton);
        } else {
            taskForm.appendChild(cancelButton);
        }

        cancelButton.addEventListener(
            "click",
            cancelEditingTask
        );
    }

    cancelButton.style.display = "inline-block";

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    taskInput.focus();
}

// ==================================================
// COMPLETE TASK
// ==================================================

function toggleTaskCompletion(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    const wasCompleted = task.completed;

    task.completed = !task.completed;

    if (
        !wasCompleted &&
        task.completed &&
        task.recurrence &&
        task.recurrence !== "none"
    ) {
        createNextRecurringTask(task);
    }

    saveTasks();
    renderTasks();
}

// ==================================================
// DELETE TASK
// ==================================================

function deleteTask(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
        return;
    }

    tasks = tasks.filter(
        item => String(item.id) !== String(taskId)
    );

    if (String(editingTaskId) === String(taskId)) {
        resetTaskForm();
    }

    saveTasks();
    renderTasks();
}

// ==================================================
// TASK AND CHECKLIST EVENTS
// ==================================================

if (taskList) {
    taskList.addEventListener("click", event => {
        const actionButton =
            event.target.closest("button[data-action]");

        if (actionButton) {
            const action = actionButton.dataset.action;
            const taskId = actionButton.dataset.id;

            if (action === "toggle") {
                toggleTaskCompletion(taskId);
            } else if (action === "edit") {
                startEditingTask(taskId);
            } else if (action === "delete") {
                deleteTask(taskId);
            }

            return;
        }

        const deleteButton =
            event.target.closest("[data-checklist-delete]");

        if (deleteButton) {
            deleteChecklistItem(
                deleteButton.dataset.taskId,
                deleteButton.dataset.itemId
            );
        }
    });

    taskList.addEventListener("change", event => {
        const checkbox =
            event.target.closest("[data-checklist-toggle]");

        if (!checkbox) return;

        toggleChecklistItem(
            checkbox.dataset.taskId,
            checkbox.dataset.itemId
        );
    });

    taskList.addEventListener("submit", event => {
        const form = event.target.closest(".checklist-add-form");

        if (!form) return;

        event.preventDefault();

        const input = form.querySelector("input");

        if (!input?.value.trim()) return;

        addChecklistItem(form.dataset.taskId, input.value);
    });
}

// ==================================================
// SEARCH, FILTER AND SORT EVENTS
// ==================================================

taskSearch?.addEventListener("input", renderTasks);
categoryFilter?.addEventListener("change", renderTasks);
taskSort?.addEventListener("change", renderTasks);

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = this.dataset.filter || "all";

        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        renderTasks();
    });
});

// ==================================================
// SIDEBAR NAVIGATION
// ==================================================

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        currentView = this.dataset.view || "dashboard";

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        const headings = {
            dashboard: "My Dashboard",
            all: "My Tasks",
            pending: "Pending Tasks",
            completed: "Completed Tasks",
            calendar: "Calendar"
        };

        if (pageHeading) {
            pageHeading.textContent =
                headings[currentView] || "My Dashboard";
        }

        currentFilter = "all";

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );
        });

        renderTasks();
    });
});

// ==================================================
// FORM SUBMISSION
// ==================================================

taskForm?.addEventListener("submit", handleTaskSubmit);

// ==================================================
// EXPORT BACKUP
// ==================================================

function exportTasksBackup() {
    const backup = {
        app: "SmartTask",
        version: 3,
        exportedAt: new Date().toISOString(),
        tasks
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `smarttask-backup-${getTodayString()}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// ==================================================
// IMPORT BACKUP
// ==================================================

function normalizeImportedTask(task, index) {
    return {
        ...task,

        id: task.id ?? `imported-${Date.now()}-${index}`,
        title: String(task.title ?? task.text ?? ""),
        notes: String(task.notes ?? ""),
        category: String(task.category ?? "Other"),
        priority: String(task.priority ?? "Medium"),
        dueDate: task.dueDate ?? task.due_date ?? "",
        completed: Boolean(task.completed),
        createdAt: task.createdAt ?? "",
        recurrence: task.recurrence ?? "none",
        nextOccurrenceCreated: Boolean(task.nextOccurrenceCreated),

        tags: normalizeTags(task.tags),

        checklist: Array.isArray(task.checklist)
            ? task.checklist.map((item, itemIndex) => ({
                id: item.id ?? `imported-subtask-${index}-${itemIndex}`,
                text: String(item.text ?? ""),
                completed: Boolean(item.completed)
            }))
            : []
    };
}

function importTasksBackup(file) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            const backup = JSON.parse(event.target.result);

            const importedTasks = Array.isArray(backup)
                ? backup
                : backup.tasks;

            if (!Array.isArray(importedTasks)) {
                throw new Error("Invalid backup file.");
            }

            if (!confirm(
                "Importing a backup will replace your current tasks. Continue?"
            )) {
                return;
            }

            tasks = importedTasks.map(normalizeImportedTask);

            saveTasks();
            resetTaskForm();
            renderTasks();

            alert("Your SmartTask backup was imported successfully.");

        } catch (error) {
            console.error("Import error:", error);

            alert(
                "Could not import this file. Please select a valid SmartTask JSON backup."
            );
        }
    };

    reader.readAsText(file);
}

const exportBackupButton =
    document.getElementById("export-backup-btn");

const importBackupButton =
    document.getElementById("import-backup-btn");

const importBackupFile =
    document.getElementById("import-backup-file");

exportBackupButton?.addEventListener(
    "click",
    exportTasksBackup
);

if (importBackupButton && importBackupFile) {
    importBackupButton.addEventListener("click", () => {
        importBackupFile.click();
    });
}

importBackupFile?.addEventListener("change", function() {
    const file = this.files[0];

    if (file) {
        importTasksBackup(file);
    }

    this.value = "";
});

// ==================================================
// BROWSER NOTIFICATIONS
// ==================================================

const enableNotificationsBtn =
    document.getElementById("enable-notifications-btn");

if ("Notification" in window && enableNotificationsBtn) {
    if (Notification.permission === "granted") {
        enableNotificationsBtn.textContent =
            "✅ Notifications Enabled";
    }

    enableNotificationsBtn.addEventListener("click", async () => {
        if (Notification.permission === "granted") {
            new Notification("SmartTask", {
                body: "Browser notifications are already enabled!"
            });

            return;
        }

        if (Notification.permission === "denied") {
            alert(
                "Notifications are blocked. Please allow notifications for this site in your browser settings."
            );

            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            enableNotificationsBtn.textContent =
                "✅ Notifications Enabled";

            new Notification("SmartTask", {
                body: "Notifications are now enabled!"
            });
        } else {
            alert("You did not allow browser notifications.");
        }
    });

} else if (enableNotificationsBtn) {
    enableNotificationsBtn.textContent =
        "Notifications Not Supported";

    enableNotificationsBtn.disabled = true;
}

// ==================================================
// AUTOMATIC TASK REMINDERS
// ==================================================

function checkAutomaticTaskReminders() {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayKey = getTodayString();

    tasks.forEach(task => {
        if (task.completed || !task.dueDate) return;

        const dueDate = new Date(`${task.dueDate}T00:00:00`);

        if (Number.isNaN(dueDate.getTime())) return;

        dueDate.setHours(0, 0, 0, 0);

        let reminderType = "";

        if (dueDate < today) {
            reminderType = "overdue";
        } else if (dueDate.getTime() === today.getTime()) {
            reminderType = "due-today";
        }

        if (!reminderType) return;

        const reminderKey =
            `smartTaskReminder_${task.id}_${reminderType}_${todayKey}`;

        if (localStorage.getItem(reminderKey)) return;

        const title = reminderType === "overdue"
            ? "🔴 SmartTask: Overdue Task"
            : "🟠 SmartTask: Task Due Today";

        new Notification(title, {
            body: task.title || "You have a task to complete.",
            tag: reminderKey
        });

        localStorage.setItem(reminderKey, "sent");
    });
}

// ==================================================
// DARK MODE
// ==================================================

function initializeDarkMode() {
    const darkModeButton =
        document.getElementById("dark-mode-toggle") ||
        document.getElementById("theme-toggle") ||
        document.querySelector(".dark-mode-toggle");

    if (!darkModeButton) {
        console.error("Could not find the Dark Mode button.");
        return;
    }

    const savedTheme = localStorage.getItem("smartTaskTheme");

    document.body.classList.toggle(
        "dark-mode",
        savedTheme === "dark"
    );

    function updateButton() {
        const isDark = document.body.classList.contains("dark-mode");

        darkModeButton.textContent = isDark
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";

        darkModeButton.setAttribute(
            "aria-pressed",
            String(isDark)
        );
    }

    updateButton();

    darkModeButton.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        const isDark = document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "smartTaskTheme",
            isDark ? "dark" : "light"
        );

        updateButton();
    });
}

// ==================================================
// INITIALIZE SMARTTASK
// ==================================================

createRecurrenceSelector();
createTagControls();

displayTodayDate();
initializeDarkMode();

renderTasks();

checkAutomaticTaskReminders();

setInterval(
    checkAutomaticTaskReminders,
    60 * 1000
);

console.log("SmartTask loaded successfully.");