// ==========================
// GLOBAL STATE
// ==========================
let taskData = {};

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");

const columns = [todo, progress, done];

let dragElement = null;

// ==========================
// THEME TOGGLE
// ==========================
const themeToggle = document.querySelector("#theme-toggle");

if (themeToggle) {

    // load saved theme
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light");
        themeToggle.textContent = "☀️";
    } else {
        themeToggle.textContent = "🌙";
    }

    // toggle theme
    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("light");

        if (document.body.classList.contains("light")) {
            localStorage.setItem("theme", "light");
            themeToggle.textContent = "☀️";
        } else {
            localStorage.setItem("theme", "dark");
            themeToggle.textContent = "🌙";
        }
    });
}

// ==========================
// ADD TASK FUNCTION
// ==========================
function addTask(title, desc, column) {

    const div = document.createElement("div");
    div.classList.add("task");
    div.setAttribute("draggable", "true");

    div.innerHTML = `
        <h2>${title}</h2>
        <p>${desc}</p>
        <button>Delete</button>
    `;

    column.appendChild(div);

    // DRAG
    div.addEventListener("dragstart", () => {
        dragElement = div;
    });

    div.addEventListener("dragend", () => {
        dragElement = null;
    });

    // DELETE
    div.querySelector("button").addEventListener("click", () => {
        div.remove();
        updateTaskCount();
    });

    // SAVE + COUNT
    updateTaskCount();
}

// ==========================
// UPDATE COUNT + SAVE DATA
// ==========================
function updateTaskCount() {

    columns.forEach(col => {
        const tasks = col.querySelectorAll(".task");
        const count = col.querySelector(".right");

        taskData[col.id] = Array.from(tasks).map(t => ({
            title: t.querySelector("h2").textContent,
            desc: t.querySelector("p").textContent
        }));

        count.textContent = tasks.length;
    });

    localStorage.setItem("tasks", JSON.stringify(taskData));
}

// ==========================
// LOAD FROM LOCAL STORAGE
// ==========================
if (localStorage.getItem("tasks")) {
    const data = JSON.parse(localStorage.getItem("tasks"));

    for (const col in data) {
        const column = document.querySelector(`#${col}`);

        data[col].forEach(task => {
            addTask(task.title, task.desc, column);
        });
    }
}

// ==========================
// DRAG & DROP
// ==========================
function setupColumn(column) {

    column.addEventListener("dragover", (e) => {
        e.preventDefault();
        column.classList.add("hover-over");
    });

    column.addEventListener("dragleave", () => {
        column.classList.remove("hover-over");
    });

    column.addEventListener("drop", () => {
        if (dragElement) {
            column.appendChild(dragElement);
        }

        column.classList.remove("hover-over");
        updateTaskCount();
    });
}

columns.forEach(setupColumn);

// ==========================
// MODAL
// ==========================
const toggleModalButton = document.querySelector("#toggle-modal");
const modalBg = document.querySelector(".modal .bg");
const modal = document.querySelector(".modal");

toggleModalButton.addEventListener("click", () => {
    modal.classList.add("active");
});

modalBg.addEventListener("click", () => {
    modal.classList.remove("active");
});

// ==========================
// ADD TASK FROM MODAL
// ==========================
const addTaskButton = document.querySelector("#add-new-task");

addTaskButton.addEventListener("click", () => {

    const titleInput = document.querySelector("#task-title-input");
    const descInput = document.querySelector("#task-desc-input");

    const title = titleInput.value.trim();
    const desc = descInput.value.trim();

    if (!title) {
        alert("Enter task title!");
        return;
    }

    addTask(title, desc, todo);

    // clear input
    titleInput.value = "";
    descInput.value = "";

    modal.classList.remove("active");
});