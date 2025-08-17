// ========== Task Add Logic ==========
const addTaskBtn = document.getElementById("addTaskBtn");
const taskInput = document.getElementById("taskInput");
const statusSelect = document.getElementById("statusSelect");

addTaskBtn.onclick = () => {
    const task = taskInput.value.trim();
    const status = statusSelect.value;
    if (!task) return;

    const li = document.createElement("li");
    li.textContent = task;
    document.getElementById(status).appendChild(li);
    taskInput.value = "";
};

// ========== Sidebar Toggle ==========
const hamburgerBtn = document.getElementById("hamburgerBtn");
const sidebarNav = document.getElementById("sidebarNav");

hamburgerBtn.onclick = () => {
    sidebarNav.classList.toggle("active");
};

// ========== Theme Toggle Animation ==========
const toggleButton = document.getElementById("theme-toggle");
if (toggleButton) {
    const icon = toggleButton.querySelector(".icon");

    toggleButton.addEventListener("click", () => {
        toggleButton.classList.add("animate");

        setTimeout(() => {
            document.body.classList.toggle("dark");
            icon.textContent = icon.textContent === "🌙" ? "☀️" : "🌙";
            toggleButton.classList.remove("animate");
        }, 500);
    });
}

// ========== Sidebar Navigation ==========
// ========== Sidebar Navigation ==========
document.querySelectorAll("nav ul li").forEach((item) => {
    item.addEventListener("click", () => {
        const calendarSection = document.getElementById("calendarSection");
        const tasksSection = document.querySelector(".tasks-section");
        const addTask = document.querySelector(".add-task");
        const gallery = document.querySelector(".gallery");
        const profileSection = document.getElementById("profileSection"); // ✅ NEW

        const sectionName = item.textContent;

        if (sectionName === "Calendar") {
            calendarSection.style.display = "block";
            tasksSection.style.display = "none";
            addTask.style.display = "none";
            gallery.style.display = "none";
            profileSection.style.display = "none"; // ✅ Hide profile
        } else if (sectionName === "Profile") { // ✅ NEW
            profileSection.style.display = "block";
            calendarSection.style.display = "none";
            tasksSection.style.display = "none";
            addTask.style.display = "none";
            gallery.style.display = "none";
        } else {
            calendarSection.style.display = "none";
            profileSection.style.display = "none"; // ✅ Hide profile if not selected
            tasksSection.style.display = "block";
            addTask.style.display = "block";
            gallery.style.display = "block";
        }
    });
});


// ========== Calendar ==========
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let selectedDate = null;

const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const calendarTitle = document.getElementById("calendarTitle");
const calendarGrid = document.getElementById("calendarGrid");

function generateCalendar(month, year) {
    calendarGrid.innerHTML = "";

    const firstDay = new Date(year, month).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    calendarTitle.textContent = `${months[month]} ${year}`;

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    weekdays.forEach(day => {
        const cell = document.createElement("div");
        cell.textContent = day;
        cell.classList.add("calendar-day-header");
        calendarGrid.appendChild(cell);
    });

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.classList.add("empty");
        calendarGrid.appendChild(empty);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const cell = document.createElement("div");
        cell.classList.add("calendar-day");
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        cell.setAttribute("data-date", dateStr);
        cell.textContent = i;

        const data = JSON.parse(localStorage.getItem("calendarData") || "{}");
        if (data[dateStr]) {
            markDateWithNote(dateStr);
        }

        cell.onclick = () => selectDate(i, month, year);
        calendarGrid.appendChild(cell);
    }
}

function selectDate(day, month, year) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    selectedDate = dateStr;

    document.getElementById("selectedDateLabel").textContent = `Selected: ${dateStr}`;
    document.getElementById("dateOptions").style.display = "block";

    const data = JSON.parse(localStorage.getItem("calendarData") || "{}");
    const entry = data[dateStr];

    if (entry) {
        document.getElementById("noteInput").value = entry.note || "";
        document.getElementById("scheduleInput").value = entry.schedule || "";
    } else {
        document.getElementById("noteInput").value = "";
        document.getElementById("scheduleInput").value = "";
    }

    document.getElementById("noteForm").style.display = "none";
    document.getElementById("scheduleForm").style.display = "none";
}

// ========== Forms ==========
function showNoteForm() {
    document.getElementById("noteForm").style.display = "block";
    document.getElementById("scheduleForm").style.display = "none";
}

function showScheduleForm() {
    document.getElementById("noteForm").style.display = "none";
    document.getElementById("scheduleForm").style.display = "block";
}

function closeForms() {
    if (!selectedDate) return;

    const note = document.getElementById("noteInput")?.value || "";
    const schedule = document.getElementById("scheduleInput")?.value || "";

    const existingData = JSON.parse(localStorage.getItem("calendarData") || "{}");
    existingData[selectedDate] = { note, schedule };
    localStorage.setItem("calendarData", JSON.stringify(existingData));

    markDateWithNote(selectedDate);
    showToast("Saved successfully ✅");

    document.getElementById("noteForm").style.display = "none";
    document.getElementById("scheduleForm").style.display = "none";
}

// ========== Mark Dates ==========
function markDateWithNote(dateStr) {
    const cell = document.querySelector(`[data-date="${dateStr}"]`);
    if (!cell) return;

    const data = JSON.parse(localStorage.getItem("calendarData") || "{}");
    const entry = data[dateStr];
    if (!entry) return;

    let pin = cell.querySelector(".note-pin");
    if (!pin) {
        pin = document.createElement("div");
        pin.className = "note-pin";
        cell.appendChild(pin);
    }

    pin.innerHTML = `
    ${entry.note ? "📌" : ""}
    ${entry.schedule ? "📅" : ""}
    <button onclick="editEntry('${dateStr}')">✏️</button>
    <button onclick="deleteEntry('${dateStr}')">🗑️</button>
  `;
}

// ========== Edit/Delete ==========
window.editEntry = function (dateStr) {
    selectedDate = dateStr;
    const data = JSON.parse(localStorage.getItem("calendarData") || "{}")[dateStr];
    if (!data) return;

    document.getElementById("noteInput").value = data.note || "";
    document.getElementById("scheduleInput").value = data.schedule || "";
    document.getElementById("dateOptions").style.display = "block";
    showNoteForm();
};

window.deleteEntry = function (dateStr) {
    const data = JSON.parse(localStorage.getItem("calendarData") || "{}");
    delete data[dateStr];
    localStorage.setItem("calendarData", JSON.stringify(data));

    const cell = document.querySelector(`[data-date="${dateStr}"]`);
    const pin = cell?.querySelector(".note-pin");
    if (pin) pin.remove();

    showToast("Deleted successfully ❌");
};

// ========== Toast ==========
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 100);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========== Navigation ==========
document.getElementById("prevMonth").onclick = () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    generateCalendar(currentMonth, currentYear);
};

document.getElementById("nextMonth").onclick = () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    generateCalendar(currentMonth, currentYear);
};

document.getElementById("saveNoteBtn")?.addEventListener("click", closeForms);
document.getElementById("saveScheduleBtn")?.addEventListener("click", closeForms);

// ========== Init ==========
generateCalendar(currentMonth, currentYear);

// ========== settings ==========
const loginContainer = document.getElementById("loginContainer");
const closeLogin = document.getElementById("closeLogin");
const settingsItem = [...document.querySelectorAll("nav ul li")].find(
    (li) => li.textContent === "Settings"
);

// Show login when clicking 'Settings'
settingsItem.onclick = () => {
    loginContainer.style.display = "flex";
};

// Close login box
closeLogin.onclick = () => {
    loginContainer.style.display = "none";
};

// Tab switching
document.getElementById("signInTab").onclick = () => {
    document.getElementById("signInForm").classList.add("active");
    document.getElementById("registerForm").classList.remove("active");
    document.getElementById("signInTab").classList.add("active");
    document.getElementById("registerTab").classList.remove("active");
};

document.getElementById("registerTab").onclick = () => {
    document.getElementById("signInForm").classList.remove("active");
    document.getElementById("registerForm").classList.add("active");
    document.getElementById("signInTab").classList.remove("active");
    document.getElementById("registerTab").classList.add("active");
};


