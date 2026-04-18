const userId = localStorage.getItem("userId");
const taskList = document.getElementById("taskList");

async function loadTasks() {
  const response = await fetch(`/tasks/${userId}`);
  const tasks = await response.json();

  taskList.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");

    const span = document.createElement("span");
    span.textContent = task.title;
    if (task.completed) {
      span.classList.add("completed");
    }

    span.addEventListener("click", () => toggleTask(task.id, !task.completed));

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.style.width = "80px";
    deleteButton.onclick = () => deleteTask(task.id);

    li.appendChild(span);
    li.appendChild(deleteButton);
    taskList.appendChild(li);
  });
}

async function addTask() {
  const taskTitle = document.getElementById("taskTitle").value;

  if (!taskTitle) return;

  await fetch("/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ userId, title: taskTitle })
  });

  document.getElementById("taskTitle").value = "";
  loadTasks();
}

async function toggleTask(id, completed) {
  await fetch(`/tasks/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ completed })
  });

  loadTasks();
}

async function deleteTask(id) {
  await fetch(`/tasks/${id}`, {
    method: "DELETE"
  });

  loadTasks();
}

loadTasks();