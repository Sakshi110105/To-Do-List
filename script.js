const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const dueInput = document.getElementById("due-input");
const list = document.getElementById("task-list");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");

// All tasks are kept here and saved in the browser
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Turns a date into text like "13 Dec 2026"
function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// The small line shown under each task
function getStatus(task) {
  if (task.completedOn) return "Completed on " + formatDate(task.completedOn);
  if (!task.due) return "No due date";

  const today = new Date().setHours(0, 0, 0, 0);
  const due = new Date(task.due + "T00:00");
  const days = Math.round((due - today) / 86400000); // ms in one day

  if (days < 0) return "Overdue since " + formatDate(due);
  if (days === 0) return "Due today";
  return days + (days === 1 ? " day left" : " days left");
}

// Saves the data and redraws the list
function render() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  list.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    if (task.completedOn) li.className = "done";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(task.completedOn);
    checkbox.addEventListener("change", () => {
      task.completedOn = checkbox.checked ? new Date().toISOString() : null;
      render();
    });

    const info = document.createElement("div");
    info.className = "info";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = task.text;
    const status = document.createElement("small");
    status.textContent = getStatus(task);
    if (status.textContent.startsWith("Overdue")) status.className = "overdue";
    info.append(name, status);

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Delete";
    removeBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      render();
    });

    li.append(checkbox, info, removeBtn);
    list.appendChild(li);
  });

  const done = tasks.filter(task => task.completedOn).length;
  progressText.textContent = done + " of " + tasks.length + " tasks completed";
  progressBar.value = tasks.length ? done / tasks.length : 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // no page reload
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ text: text, due: dueInput.value, completedOn: null });
  form.reset();
  render();
});

render();