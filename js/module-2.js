const CHAPTER_IDS = [
  "point-length",
  "point-patterns",
  "point-reuse",
  "exercise",
  "checks"
];

const PRESETS = {
  weak: "summer2025",
  tricky: "P@ssw0rd1!",
  strong: "harbor-lantern-rain-cedar"
};

const CHECKS = [
  {
    id: "m2-q1",
    question: "1. Which option generally holds up better against automated guessing?",
    options: [
      "A 7 character password with an uppercase letter, number, and symbol",
      "A 22 character passphrase made of four unrelated words",
      "Your nickname followed by your birth year"
    ],
    correct: 1,
    explain: "Length expands the search space far more than squeezing symbols into a short string."
  },
  {
    id: "m2-q2",
    question: "2. Why is changing 'password' to 'P@ssw0rd1!' only a small hurdle?",
    options: [
      "Guessing tools already test common symbol swaps and trailing numbers",
      "Symbols make passwords easier to type on a phone",
      "Websites ignore exclamation marks at the end"
    ],
    correct: 0,
    explain: "Predictable substitutions and tacked-on digits are standard entries in guessing wordlists."
  },
  {
    id: "m2-q3",
    question: "3. A forum you rarely visit suffers a data leak. What should you do if you used that password elsewhere?",
    options: [
      "Nothing unless your bank emails you first",
      "Change it on that forum and on every other account where you used it",
      "Only add a question mark to the end of the old password"
    ],
    correct: 1,
    explain: "Attackers test leaked credentials across other services right away, so every reused login needs its own unique password."
  }
];

const STORAGE_KEY = "refactor_module_2_v1";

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

function evaluateCandidate(rawValue) {
  const feedback = document.getElementById("passFeedback");
  if (!feedback) return;

  const val = rawValue || "";
  feedback.classList.remove("is-positive");

  if (val.length === 0) {
    feedback.innerHTML = `
      <p class="pass-rating">Waiting for an input</p>
      <p class="pass-detail">Pick one of the examples above or type your own passphrase to see how length and common habits affect it.</p>
    `;
    return;
  }

  const lower = val.toLowerCase();
  const hasCommonWord =
    /(password|qwerty|letmein|welcome|admin|iloveyou|abc123|123456|111111|000000)/.test(
      lower.replace(/@/g, "a").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e")
    );
  const endsWithYearOrDigits = /(19\d\d|20\d\d|\d{2,})$/.test(val);
  const wordsOrParts = val.trim().split(/[\s\-_./]+/).filter(Boolean).length;

  let verdict = "Moderate length";
  let note = `At ${val.length} characters, it has some room, though making it longer or separating distinct words will give it much more breathing room.`;
  let isPositive = false;

  if (val.length < 10 || hasCommonWord) {
    verdict = "Easy to guess quickly";
    note = hasCommonWord
      ? `At ${val.length} characters, it leans on a familiar word or sequence that automated guessing checks early, even with swaps or numbers.`
      : `At ${val.length} characters, it is short enough to run through a huge number of guesses fast. Adding real length helps far more than a quick symbol trick.`;
  } else if (val.length >= 16 && !hasCommonWord && (wordsOrParts >= 3 || !endsWithYearOrDigits)) {
    verdict = "Stronger through length";
    note = `At ${val.length} characters without an obvious dictionary word, it takes far more work to guess. Just make sure it is unique to this one account.`;
    isPositive = true;
  } else if (endsWithYearOrDigits) {
    note = `At ${val.length} characters, the length helps, but ending with numbers or a year is a common habit that guessers account for.`;
  }

  feedback.classList.toggle("is-positive", isPositive);

  feedback.innerHTML = `
    <p class="pass-rating">${verdict} (${val.length} characters)</p>
    <p class="pass-detail">${note}</p>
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

const passInput = document.getElementById("passInput");
const clearPassBtn = document.getElementById("clearPassBtn");

document.querySelectorAll(".sample-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const presetKey = btn.dataset.preset;
    const sampleVal = PRESETS[presetKey] || "";
    passInput.value = sampleVal;

    document.querySelectorAll(".sample-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab === btn);
    });

    evaluateCandidate(sampleVal);
  });
});

passInput.addEventListener("input", () => {
  document.querySelectorAll(".sample-tab").forEach((tab) => {
    tab.classList.remove("is-active");
  });
  evaluateCandidate(passInput.value);
});

clearPassBtn.addEventListener("click", () => {
  passInput.value = "";
  document.querySelectorAll(".sample-tab").forEach((tab) => {
    tab.classList.remove("is-active");
  });
  evaluateCandidate("");
  passInput.focus();
});

setCurrentChapter(0);
evaluateCandidate("");
renderChecks();
updateScoreText();