const CHAPTER_IDS = [
  "point-late",
  "point-space",
  "point-realistic",
  "exercise",
  "checks"
];

const HABITS = [
  {
    id: "charger",
    title: "Charge your phone across the room at night",
    sub: "Removes the effortless midnight scroll when you roll over",
    active: true
  },
  {
    id: "cutoff",
    title: "Set a 30 minute screen cutoff before sleep",
    sub: "Gives your eyes and mind a calm buffer after homework or videos",
    active: true
  },
  {
    id: "dnd",
    title: "Schedule Do Not Disturb for late hours",
    sub: "Silences group chats while still allowing calls from close family",
    active: false
  },
  {
    id: "swap",
    title: "Keep an offline activity next to your bed",
    sub: "A book, notebook, or quiet music so stepping off a screen feels easy",
    active: false
  }
];

const CHECKS = [
  {
    id: "m6-q1",
    question: "1. Why can scrolling feeds in bed leave you tired the next morning even if you spend eight hours in bed?",
    options: [
      "Phones turn off your alarm automatically when battery is full",
      "Continuous videos and alerts keep your brain stimulated and delay deep rest",
      "Reading text on a screen burns extra calories overnight"
    ],
    correct: 1,
    explain: "Endlessly refreshing feeds keeps your attention engaged right up to sleep, cutting into recovery."
  },
  {
    id: "m6-q2",
    question: "2. Which change makes it easiest to avoid late night phone checks without relying on willpower?",
    options: [
      "Placing the charger across the room instead of right next to your pillow",
      "Promising yourself you will only watch one more clip",
      "Turning brightness up so you get tired faster"
    ],
    correct: 0,
    explain: "Physical distance breaks the automatic reach before you even think about unlocking the screen."
  },
  {
    id: "m6-q3",
    question: "3. What makes a digital detox routine actually last past the first weekend?",
    options: [
      "Deleting every app and refusing to touch a computer for a month",
      "Building small, repeatable screen-free windows paired with an offline activity you enjoy",
      "Only taking breaks when your battery runs out"
    ],
    correct: 1,
    explain: "Realistic daily boundaries with a concrete offline replacement stick far better than all-or-nothing rules."
  }
];

const STORAGE_KEY = "refactor_module_6_v1";

let selectedHabits = new Set(HABITS.filter((h) => h.active).map((h) => h.id));

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { answers: {} };
  } catch {
    return { answers: {} };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    
  }
}

let state = loadState();

function setCurrentChapter(index) {
  const clamped = Math.max(0, Math.min(CHAPTER_IDS.length - 1, index));
  document.querySelectorAll(".chapter-link").forEach((link, idx) => {
    link.classList.toggle("is-current", idx === clamped);
  });
}

function renderHabits() {
  const list = document.getElementById("habitList");
  const countEl = document.getElementById("pickedCount");
  const summaryEl = document.getElementById("detoxSummary");
  if (!list || !countEl || !summaryEl) return;

  list.innerHTML = "";

  HABITS.forEach((habit) => {
    const isSelected = selectedHabits.has(habit.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `habit-btn${isSelected ? " is-active" : ""}`;
    btn.setAttribute("aria-pressed", String(isSelected));

    btn.innerHTML = `
      <span class="habit-copy">
        <span class="habit-title">${habit.title}</span>
        <span class="habit-sub">${habit.sub}</span>
      </span>
      <span class="habit-mark">${isSelected ? "Included" : "Add"}</span>
    `;

    btn.addEventListener("click", () => {
      if (selectedHabits.has(habit.id)) {
        selectedHabits.delete(habit.id);
      } else {
        selectedHabits.add(habit.id);
      }
      renderHabits();
    });

    list.appendChild(btn);
  });

  const count = selectedHabits.size;
  countEl.textContent = `${count} ${count === 1 ? "habit" : "habits"} selected`;

  let headline = "Solid evening buffer";
  let note = "Combining a screen cutoff with physical distance or scheduled quiet hours makes it much easier to actually stop scrolling and wake up rested.";

  if (count === 0) {
    headline = "No off-switch yet";
    note = "Without any boundary at night, feeds and group chats usually decide when you go to sleep. Try adding even one small habit above.";
  } else if (count === 1) {
    headline = "Good start with one anchor";
    note = "Starting with a single realistic habit is easier to keep. Adding an offline replacement alongside it makes the break feel natural.";
  } else if (count === 4) {
    headline = "Complete wind-down setup";
    note = "You have covered physical distance, quiet notifications, a time cutoff, and an offline swap without needing extreme all-weekend rules.";
  }

  const isPositive = count >= 2;
  summaryEl.classList.toggle("is-positive", isPositive);

  summaryEl.innerHTML = `
    <p class="detox-headline">${headline}</p>
    <p class="detox-note">${note}</p>
  `;
}

function renderChecks() {
  const list = document.getElementById("checksList");
  list.innerHTML = "";

  CHECKS.forEach((item) => {
    const picked = state.answers[item.id];
    const row = document.createElement("article");
    row.className = "check-item";

    const q = document.createElement("p");
    q.className = "check-q";
    q.textContent = item.question;
    row.appendChild(q);

    const opts = document.createElement("div");
    opts.className = "check-options";

    item.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.textContent = optText;

      if (typeof picked === "number") {
        if (idx === item.correct) {
          btn.classList.add("is-correct");
        } else if (idx === picked) {
          btn.classList.add("is-wrong");
        }
      }

      btn.addEventListener("click", () => {
        state.answers[item.id] = idx;
        saveState(state);
        renderChecks();
        updateScoreText();
      });

      opts.appendChild(btn);
    });

    row.appendChild(opts);

    if (typeof picked === "number") {
      const explain = document.createElement("p");
      explain.className = "check-explain";
      const isRight = picked === item.correct;
      explain.textContent = `${isRight ? "Right." : "Not quite."} ${item.explain}`;
      row.appendChild(explain);
    }

    list.appendChild(row);
  });
}

function updateScoreText() {
  const answeredCount = CHECKS.filter((c) => typeof state.answers[c.id] === "number").length;
  const el = document.getElementById("scoreText");
  if (el) {
    el.textContent = `${answeredCount} of ${CHECKS.length} answered`;
  }
}

document.querySelectorAll(".chapter-link").forEach((link, idx) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setCurrentChapter(idx);
    const targetEl = document.getElementById(CHAPTER_IDS[idx]);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

window.addEventListener(
  "scroll",
  () => {
    const threshold = window.scrollY + 150;
    let activeIdx = 0;
    CHAPTER_IDS.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= threshold) {
        activeIdx = idx;
      }
    });
    setCurrentChapter(activeIdx);
  },
  { passive: true }
);

setCurrentChapter(0);
renderHabits();
renderChecks();
updateScoreText();