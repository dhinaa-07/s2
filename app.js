const STORAGE_KEY = "basic_todo_items";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");

let todos = loadTodos();
let editingId = null;
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    done: false,
  });

  input.value = "";
  saveAndRender();
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.matches(".delete-btn")) {
    const id = target.getAttribute("data-id");
    todos = todos.filter((todo) => todo.id !== id);
    saveAndRender();
  }

  if (target.matches(".edit-btn")) {
    const id = target.getAttribute("data-id");
    editingId = id;
    render();
  }

  if (target.matches(".cancel-btn")) {
    editingId = null;
    render();
  }

  if (target.matches(".save-btn")) {
    const id = target.getAttribute("data-id");
    const editInput = list.querySelector(`.edit-input[data-id="${id}"]`);
    if (!(editInput instanceof HTMLInputElement)) return;

    const updatedText = editInput.value.trim();
    if (!updatedText) return;

    todos = todos.map((todo) =>
      todo.id === id ? { ...todo, text: updatedText } : todo
    );
    editingId = null;
    saveAndRender();
  }
});

list.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.matches(".toggle")) return;

  const id = target.getAttribute("data-id");
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, done: target.checked } : todo
  );
  saveAndRender();
});

list.addEventListener("keydown", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.matches(".edit-input")) return;

  const id = target.getAttribute("data-id");
  if (!id) return;

  if (event.key === "Enter") {
    event.preventDefault();
    const updatedText = target.value.trim();
    if (!updatedText) return;

    todos = todos.map((todo) =>
      todo.id === id ? { ...todo, text: updatedText } : todo
    );
    editingId = null;
    saveAndRender();
  }

  if (event.key === "Escape") {
    editingId = null;
    render();
  }
});

function render() {
  list.innerHTML = "";

  todos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item${todo.done ? " completed" : ""}`;
    const isEditing = editingId === todo.id;

    if (isEditing) {
      item.innerHTML = `
        <input class="toggle" data-id="${todo.id}" type="checkbox" ${todo.done ? "checked" : ""} aria-label="Mark task complete" />
        <input class="edit-input" data-id="${todo.id}" type="text" value="${escapeHtml(todo.text)}" maxlength="120" aria-label="Edit task" />
        <button class="save-btn" data-id="${todo.id}" aria-label="Save task">Save</button>
        <button class="cancel-btn" data-id="${todo.id}" aria-label="Cancel edit">Cancel</button>
      `;
    } else {
      item.innerHTML = `
        <input class="toggle" data-id="${todo.id}" type="checkbox" ${todo.done ? "checked" : ""} aria-label="Mark task complete" />
        <label>${escapeHtml(todo.text)}</label>
        <button class="edit-btn" data-id="${todo.id}" aria-label="Edit task">Edit</button>
        <button class="delete-btn" data-id="${todo.id}" aria-label="Delete task">Delete</button>
      `;
    }

    list.appendChild(item);

    if (isEditing) {
      const editInput = item.querySelector(".edit-input");
      if (editInput instanceof HTMLInputElement) {
        editInput.focus();
        editInput.select();
      }
    }
  });

  emptyState.classList.toggle("hidden", todos.length > 0);
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
