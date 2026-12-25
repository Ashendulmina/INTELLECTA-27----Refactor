const CHAPTER_IDS = [
  "point-switching",
  "point-batching",
  "point-defaults",
  "exercise",
  "checks"
];

const PRESETS = {
  heavy: { pings: 34, refocus: 6 },
  mixed: { pings: 18, refocus: 4 },
  batched: { pings: 5, refocus: 2 }
};

const CHECKS = [
  {
    id: "m4-q1",
    question: "1. Why do quick ten second glances at notifications hurt a study session more than the clock shows?",
    options: [
      "Phones use extra battery every time the screen lights up",
      "Each glance breaks your train of thought and costs extra minutes to re-enter the task",
      "Notifications only arrive when you are almost finished"
    ],
    correct: 1,
    explain: "The real drain is the mental reset required every time you switch away from concentrated work."
  },
  {
    id: "m4-q2",
    question: "2. What does batching your messages look like in practice?",
    options: [
      "Deleting every messaging app during the school week",
      "Silencing alerts for a 45 minute work block, then checking and replying during a planned break",
      "Keeping three chat windows open next to your notes so you never miss a line"
    ],
    correct: 1,
    explain: "Batching protects focused blocks while still giving you regular windows to catch up on messages."
  },
  {
    id: "m4-q3",
    question: "3. Which small adjustment cuts down accidental phone pickups without relying on constant self-control?",
    options: [
      "Turning off non-urgent lock screen banners and putting your phone out of arm's reach while studying",
      "Setting louder notification sounds so you notice them faster",
      "Checking feeds every five minutes so nothing piles up"
    ],
    correct: 0,
    explain: "Removing visual triggers and adding a tiny bit of physical distance stops automatic habit loops."
  }
];

const STORAGE_KEY = "refactor_module_4_v1";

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

function updateFocusMath() {
  const pingsInput = document.getElementById("pingsRange");
  const refocusInput = document.getElementById("refocusRange");
  const pingsVal = document.getElementById("pingsVal");
  const refocusVal = document.getElementById("refocusVal");
  const result = document.getElementById("focusResult");

  if (!pingsInput || !refocusInput || !result) return;

  const pings = Number(pingsInput.value);
  const refocus = Number(refocusInput.value);

  pingsVal.textContent = `${pings} ${pings === 1 ? "check" : "checks"} a day`;
  refocusVal.textContent = `${refocus} ${refocus === 1 ? "minute" : "minutes"} each`;

  const dailyMinutes = pings * refocus;
  const weeklyMinutes = dailyMinutes * 7;
  const weeklyHours = (weeklyMinutes / 60).toFixed(1);

  const batchedWeeklyMinutes = 5 * 2 * 7;
  const savedMinutes = Math.max(0, weeklyMinutes - batchedWeeklyMinutes);
  const savedHours = (savedMinutes / 60).toFixed(1);

  const isPositive = pings <= 6 && refocus <= 3;
  result.classList.toggle("is-positive", isPositive);

  let note = `That adds up to ${dailyMinutes} minutes a day, or about ${weeklyHours} hours lost to context switching every week. Dropping to five planned checks a day frees up roughly ${savedHours} hours of cleaner focus.`;

  if (isPositive) {
    note = `At ${dailyMinutes} minutes a day (${weeklyHours} hours a week), you are already keeping interruptions contained inside planned breaks rather than letting them chop up your work.`;
  }

  result.innerHTML = `
    <p class="focus-headline">Roughly ${weeklyHours} hours of fragmented focus each week</p>
    <p class="focus-note">${note}</p>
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

const pingsRange = document.getElementById("pingsRange");
const refocusRange = document.getElementById("refocusRange");

document.querySelectorAll(".sample-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;

    pingsRange.value = String(preset.pings);
    refocusRange.value = String(preset.refocus);

    document.querySelectorAll(".sample-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab === btn);
    });

    updateFocusMath();
  });
});

pingsRange.addEventListener("input", () => {
  document.querySelectorAll(".sample-tab").forEach((tab) => tab.classList.remove("is-active"));
  updateFocusMath();
});

refocusRange.addEventListener("input", () => {
  document.querySelectorAll(".sample-tab").forEach((tab) => tab.classList.remove("is-active"));
  updateFocusMath();
});

setCurrentChapter(0);
updateFocusMath();
renderChecks();
updateScoreText();