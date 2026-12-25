const CHAPTER_IDS = [
  "point-permissions",
  "point-metadata",
  "point-defaults",
  "exercise",
  "checks"
];

const SCENARIOS = [
  {
    intro: "You just installed a simple wallpaper cropping app. Toggle each setting so the app only gets what it needs to crop a picture.",
    settings: [
      {
        name: "Selected photos only",
        hint: "Lets you pick one image at a time instead of opening your whole gallery",
        current: false,
        ideal: true
      },
      {
        name: "Precise background location",
        hint: "Tracks where your phone goes even when the editor is closed",
        current: true,
        ideal: false
      },
      {
        name: "Full contacts list",
        hint: "Reads names, numbers, and emails stored on your phone",
        current: true,
        ideal: false
      },
      {
        name: "Save edited copy to device",
        hint: "Writes the finished wallpaper back to your downloads folder",
        current: true,
        ideal: true
      }
    ],
    summary: "A wallpaper editor only needs access to the specific image you pick and permission to save the result. Location and contacts stay off."
  },
  {
    intro: "You took a photo outside your house and want to send it in a large public study chat. Adjust how you prepare the image.",
    settings: [
      {
        name: "Remove GPS coordinates before sending",
        hint: "Strips the map pin saved inside the camera file",
        current: false,
        ideal: true
      },
      {
        name: "Send original uncompressed file",
        hint: "Keeps all camera timestamps, lens details, and location records attached",
        current: true,
        ideal: false
      },
      {
        name: "Check background for street signs or badges",
        hint: "Catches visible clues in the frame itself before you hit send",
        current: false,
        ideal: true
      }
    ],
    summary: "Stripping location data, avoiding raw file dumps in public chats, and checking the background keeps your home location out of sight."
  },
  {
    intro: "You created a new account on a social app. Tune the default settings before you start posting.",
    settings: [
      {
        name: "Allow anyone to find you by phone number",
        hint: "Lets strangers match your saved number to your profile",
        current: true,
        ideal: false
      },
      {
        name: "Limit posts to approved followers",
        hint: "Keeps updates out of public search engines and random feeds",
        current: false,
        ideal: true
      },
      {
        name: "Open message requests from everyone",
        hint: "Allows unknown accounts to drop links straight into your inbox",
        current: true,
        ideal: false
      }
    ],
    summary: "Turning off phone number lookup, locking posts to approved followers, and restricting cold message requests closes the biggest default gaps."
  }
];

const CHECKS = [
  {
    id: "m3-q1",
    question: "1. A free flashlight or calculator app asks for access to your contacts and precise location. What is the sensible move?",
    options: [
      "Deny both permissions since neither has anything to do with basic math or lighting",
      "Allow everything during setup and forget about it",
      "Give it contacts access so it runs faster"
    ],
    correct: 0,
    explain: "If a permission has no clear link to what the app actually does for you, leave it off."
  },
  {
    id: "m3-q2",
    question: "2. Why can sending an original photo file in a public chat reveal more than you intended?",
    options: [
      "Original files automatically tag your friends",
      "Camera files often carry hidden EXIF metadata like GPS coordinates and timestamps",
      "Original files always include your account password"
    ],
    correct: 1,
    explain: "EXIF metadata travels inside unedited image files unless stripped by the platform or removed beforehand."
  },
  {
    id: "m3-q3",
    question: "3. What is a good habit right after signing up for a new social or gaming profile?",
    options: [
      "Leave all settings untouched so the app works properly",
      "Open privacy settings to review who can view posts, look up your number, or message you",
      "Post your phone number in your bio so friends recognize you"
    ],
    correct: 1,
    explain: "Defaults often favor public discovery, so checking privacy controls early puts you back in charge."
  }
];

const STORAGE_KEY = "refactor_module_3_v1";

let activeScenarioIndex = 0;
let scenarioStates = SCENARIOS.map((s) => s.settings.map((item) => item.current));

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

function renderScenario() {
  const scenario = SCENARIOS[activeScenarioIndex];
  const currentValues = scenarioStates[activeScenarioIndex];

  document.getElementById("scenarioIntro").textContent = scenario.intro;

  const list = document.getElementById("toggleList");
  list.innerHTML = "";

  scenario.settings.forEach((setting, idx) => {
    const isOn = currentValues[idx];
    const row = document.createElement("div");
    row.className = "toggle-row";
    row.setAttribute("role", "switch");
    row.setAttribute("aria-checked", String(isOn));
    row.tabIndex = 0;

    const textWrap = document.createElement("div");
    textWrap.className = "toggle-text";

    const nameEl = document.createElement("span");
    nameEl.className = "toggle-name";
    nameEl.textContent = setting.name;

    const hintEl = document.createElement("span");
    hintEl.className = "toggle-hint";
    hintEl.textContent = setting.hint;

    textWrap.appendChild(nameEl);
    textWrap.appendChild(hintEl);

    const pill = document.createElement("span");
    pill.className = `state-pill${isOn ? " is-on" : ""}`;
    pill.textContent = isOn ? "Allowed" : "Blocked";

    row.appendChild(textWrap);
    row.appendChild(pill);

    const flip = () => {
      scenarioStates[activeScenarioIndex][idx] = !scenarioStates[activeScenarioIndex][idx];
      renderScenario();
    };

    row.addEventListener("click", flip);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        flip();
      }
    });

    list.appendChild(row);
  });

  document.querySelectorAll(".sample-tab").forEach((tab, idx) => {
    tab.classList.toggle("is-active", idx === activeScenarioIndex);
  });

  const result = document.getElementById("auditResult");
  result.hidden = true;
  result.textContent = "";
}

function checkScenarioAudit() {
  const scenario = SCENARIOS[activeScenarioIndex];
  const currentValues = scenarioStates[activeScenarioIndex];
  const allMatched = scenario.settings.every((setting, idx) => currentValues[idx] === setting.ideal);

  const result = document.getElementById("auditResult");
  result.hidden = false;
  result.classList.toggle("is-positive", allMatched);

  if (allMatched) {
    result.innerHTML = `<strong>Clean setup.</strong> ${scenario.summary}`;
  } else {
    result.innerHTML = `<strong>A couple of toggles are still too open.</strong> ${scenario.summary}`;
  }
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

document.querySelectorAll(".sample-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeScenarioIndex = Number(tab.dataset.scenario);
    renderScenario();
  });
});

document.getElementById("auditBtn").addEventListener("click", checkScenarioAudit);

setCurrentChapter(0);
renderScenario();
renderChecks();
updateScoreText();