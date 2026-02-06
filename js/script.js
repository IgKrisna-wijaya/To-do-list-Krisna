let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let taskId = JSON.parse(localStorage.getItem("taskId")) || 0;
let currentView = null;
let editingId = null;

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("taskId", JSON.stringify(taskId));
}

function render(data = null) {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  const source = data || currentView || tasks;

  if (source.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="p-6 text-center text-slate-400">No tasks found</td>
      </tr>`;
  }

  source.forEach(task => {
    if (editingId === task.id) {
      tbody.innerHTML += `
        <tr>
          <td class="p-4">
            <input id="editName" value="${task.name}"
              class="w-full bg-slate-700 rounded px-3 py-2" />
          </td>
          <td class="p-4">
            <input id="editDeadline" type="date" value="${task.deadline}"
              class="bg-slate-700 rounded px-3 py-2" />
          </td>
          <td class="p-4 text-yellow-400">Editing</td>
          <td class="p-4 flex gap-2">
            <button onclick="saveEdit(${task.id})"
              class="bg-green-600 px-3 py-1 rounded">Save</button>
            <button onclick="cancelEdit()"
              class="bg-slate-600 px-3 py-1 rounded">Cancel</button>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML += `
      <tr>
        <td class="p-4">${task.name}</td>
        <td class="p-4">${task.deadline}</td>
        <td class="p-4">
          <span class="${task.completed ? "text-green-400" : "text-yellow-400"}">
            ${task.completed ? "Completed" : "Pending"}
          </span>
        </td>
        <td class="p-4 flex gap-2">
          <button onclick="toggle(${task.id})"
            class="bg-slate-700 px-3 py-1 rounded">
            ${task.completed ? "Undo" : "Done"}
          </button>
          <button onclick="editTask(${task.id})"
            class="bg-blue-600 px-3 py-1 rounded">
            Edit
          </button>
          <button onclick="removeTask(${task.id})"
            class="bg-red-600 px-3 py-1 rounded">
            Delete
          </button>
        </td>
      </tr>`;
  });

  updateStats();
}

function addTask(e) {
  e.preventDefault();
  tasks.push({
    id: taskId++,
    name: Tugas.value,
    deadline: Deadline.value,
    completed: false
  });
  Tugas.value = "";
  Deadline.value = "";
  currentView = null;
  save();
  render();
  return false;
}

function toggle(id) {
  const t = tasks.find(x => x.id === id);
  t.completed = !t.completed;
  save();
  render(currentView);
}

function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  if (currentView) currentView = currentView.filter(t => t.id !== id);
  save();
  render(currentView);
}

function editTask(id) {
  editingId = id;
  render(currentView);
}

function saveEdit(id) {
  const t = tasks.find(x => x.id === id);
  t.name = document.getElementById("editName").value;
  t.deadline = document.getElementById("editDeadline").value;
  editingId = null;
  save();
  render(currentView);
}

function cancelEdit() {
  editingId = null;
  render(currentView);
}

function searchTask() {
  const input = document.getElementById("searchTask");
  const q = input.value.toLowerCase();

  if (!q) {
    currentView = null;
    render();
    return;
  }

  currentView = tasks.filter(t =>
    t.name.toLowerCase().includes(q)
  );

  render(currentView);
}

function sortTask() {
  const v = Sort.value;
  let r = [...tasks];

  if (v === "terlama") r.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  if (v === "tercepat") r.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
  if (v === "belum_selesai") r = r.filter(t => !t.completed);
  if (v === "selesai") r = r.filter(t => t.completed);

  currentView = v === "all" ? null : r;
  render(currentView);
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;
  progressPercent.textContent = percent + "%";
}

render();
