const clock = document.getElementById("clock");
const date = document.getElementById("date");
const greeting = document.getElementById("greeting");

function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  clock.textContent = `${hours % 12}:${minutes}:${seconds}`;
}

function updateDate() {
  const now = new Date();
  const options = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  date.textContent = now.toLocaleDateString("en-IN", options);
}

function updateGreeting() {
  const now = new Date();
  const hours = now.getHours();

  const username = "Kumaravel";

  let message;

  if (hours >= 5 && hours < 12) {
    message = "Good morning";
  } else if (hours >= 12 && hours < 17) {
    message = "Good afternoon";
  } else if (hours >= 17 && hours < 21) {
    message = "Good evening";
  } else {
    message = "Good night";
  }

  greeting.textContent = `${message}, ${username}.`;
}

function updateDashboard() {
  updateClock();
  updateDate();
  updateGreeting();
}

updateDashboard();

setInterval(updateDashboard, 1000);

const focusForm = document.getElementById("focus-form");

const focusInput = document.getElementById("focus-input");

const focusDisplay = document.getElementById("focus-display");

const focusText = document.getElementById("focus-text");

const editBtn = document.getElementById("edit-btn");

const deleteBtn = document.getElementById("delete-btn");

const cancelBtn = document.getElementById("cancel-btn");

focusForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const goal = focusInput.value.trim();
  console.log(goal);
});

function displayGoal(goal) {
  focusText.textContent = goal;
  focusForm.hidden = true;
  focusDisplay.hidden = false;
  cancelBtn.hidden = true;
}

function showInput() {
  focusForm.hidden = false;
  focusDisplay.hidden = true;
  focusInput.focus();
}

focusForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const goal = focusInput.value.trim();

  if (goal === "") {
    alert("Please enter a valid goal.");
    return;
  }

  const goalData = {
    text: goal,
    date: getTodayDate(),
  };

  try {
    await chrome.storage.local.set({
      dailyGoal: goalData,
    });

    displayGoal(goalData.text);

    focusInput.value = "";
  } catch (error) {
    console.error("Failed to save goal:", error);
  }
});

async function loadGoal() {
  try {
    const result = await chrome.storage.local.get("dailyGoal");

    let savedGoal = result.dailyGoal;

    if (!savedGoal) {
      return;
    }

    // Convert goals saved using our previous format
    if (typeof savedGoal === "string") {
      savedGoal = {
        text: savedGoal,
        date: getTodayDate(),
      };

      await chrome.storage.local.set({
        dailyGoal: savedGoal,
      });
    }

    if (savedGoal.date === getTodayDate()) {
      displayGoal(savedGoal.text);
    } else {
      await chrome.storage.local.remove("dailyGoal");

      focusInput.value = "";

      focusText.textContent = "";

      cancelBtn.hidden = true;

      showInput();
    }
  } catch (error) {
    console.error("Failed to load goal:", error);
  }
}

loadGoal();

editBtn.addEventListener("click", function () {
  focusInput.value = focusText.textContent;

  cancelBtn.hidden = false;

  showInput();
});

cancelBtn.addEventListener("click", function () {
  focusInput.value = "";

  displayGoal(focusText.textContent);
});

deleteBtn.addEventListener("click", async function () {
  const result = confirm("Are you sure?");

  console.log(result);
  await chrome.storage.local.remove("dailyGoal");
  focusText.textContent = "";
  focusInput.value = "";
  showInput();
});

function getTodayDate() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(now.getMonth() + 1).padStart(2, "0");

  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

let currentDate = getTodayDate();

setInterval(function () {
  const today = getTodayDate();

  if (currentDate !== today) {
    currentDate = today;

    loadGoal();
  }
}, 60000);


