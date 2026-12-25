const CHAPTER_IDS = [  "point-domains",  "point-urgency",  "point-destinations",  "exercise",  "checks"];

const SAMPLES = [  {    from: "Security Desk <alerts@portal-billing-check.com>",    subject: "Account notice: session expires in 45 minutes",    body: "We logged an unconfirmed sign in on your account. Confirm your session now or your workspace access will pause.",    action: "Verify session",    target: "https://portal-billing-check.com/auth/session-reset",    flags: ["domain", "urgency"],
    note: "This pushes a 45 minute clock and sends you to portal-billing-check.com instead of your real service."
  },
  {
    from: "IT Helpdesk <support@ananda-it.edu.lk>",
    subject: "Shared folder access check before Friday",
    body: "Please review who has access to the term review folder this week so old shares do not stay open.",
    action: "Review folder access",
    target: "https://files-share-verify.xyz/o/oauth2",
    flags: ["mismatch"],
    note: "The tone is calm and normal, yet the link leads to an unrelated domain rather than your actual school or work portal."
  },
  {
    from: "Class Coordinator <coord@school-notice.org>",
    subject: "Room update for tomorrow morning",
    body: "Tomorrow's 9:00 AM session moved from Lab 2 to Auditorium B. Nothing needs to be submitted, and slides will be posted on the notice board.",
    action: "Open notice board",
    target: "https://school-notice.org/briefings/room-change",
    flags: [],
    note: "There is no rushed deadline, no login trap, and the link stays on the same domain, though opening the site yourself is still a safe habit."
  }
];

const CHECKS = [  {    id: "m1-q1",    question: "1. A message claims your account will be locked in an hour unless you use the link inside it. What makes the most sense?",    options: [      "Use the link right away to beat the timer, then update your password later",      "Leave the message link alone, open a fresh tab to the real service, and check your account there",      "Reply to the message asking if someone really sent it"    ],
    correct: 1,
    explain: "Opening the real site on your own keeps you out of fake login pages without letting a countdown rush you."
  },
  {
    id: "m1-q2",
    question: "2. Which web address is actually a subdomain of example.com?",
    options: [
      "https://example.com.login-security.net/signin",
      "https://login-example.com/account",
      "https://account.example.com/security"
    ],
    correct: 2,
    explain: "In account.example.com, example.com is the domain right before the slash. In the other two, the real host is login-security.net or login-example.com."
  },
  {
    id: "m1-q3",
    question: "3. A button reads 'School Sign In', but hovering or checking the address shows a different domain. Why treat it carefully?",
    options: [
      "Button text and visible labels do not prove where a link actually goes",
      "Any link without www at the front is unsafe",
      "Links in emails only misbehave on phones"
    ],
    correct: 0,
    explain: "A button can say anything you want while pointing somewhere else completely."
  }
];

const STORAGE_KEY = "refactor_module_1_v1";

let activeSampleIndex = 0;
let selectedFlags = new Set();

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

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatSender(raw) {
  const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
  if (!match) return escapeHtml(raw);
  return `${escapeHtml(match[1].trim())} <span class="mail-addr">&lt;${escapeHtml(match[2])}&gt;</span>`;
}

function renderSample() {
  const sample = SAMPLES[activeSampleIndex];
  const stage = document.getElementById("messageStage");

  stage.innerHTML = `
    <div class="mail-box">
      <div class="mail-meta">
        <p class="mail-line"><span class="mail-label">From</span> ${formatSender(sample.from)}</p>
        <p class="mail-line"><span class="mail-label">To</span> <span class="mail-addr">student@ananda.edu.lk</span></p>
        <p class="mail-line"><span class="mail-label">Subject</span> <span class="mail-subject">${escapeHtml(sample.subject)}</span></p>
      </div>
      <p class="mail-body">${escapeHtml(sample.body)}</p>
      <div class="mail-footer">
        <span class="mail-action">${escapeHtml(sample.action)}</span>
        <span class="mail-target">${escapeHtml(sample.target)}</span>
      </div>
    </div>
  `;

  document.querySelectorAll(".sample-tab").forEach((tab, idx) => {
    tab.classList.toggle("is-active", idx === activeSampleIndex);
  });

  selectedFlags = new Set();
  document.querySelectorAll(".choice-btn").forEach((btn) => {
    btn.classList.remove("is-selected");
  });

  const result = document.getElementById("readResult");
  result.hidden = true;
  result.textContent = "";
}

function checkSampleRead() {
  const sample = SAMPLES[activeSampleIndex];
  const expected = new Set(sample.flags);
  const exact =
    selectedFlags.size === expected.size &&
    [...selectedFlags].every((f) => expected.has(f));

  const result = document.getElementById("readResult");
  result.hidden = false;
  result.classList.toggle("is-positive", exact);

  if (exact) {
    result.innerHTML = `<strong>Good read.</strong> ${sample.note}`;
    return;
  }

  const flagNames = {
    domain: "Tricky domain",
    urgency: "Rushed deadline",
    mismatch: "Mismatched link or sender"
  };

  const expectedSummary =
    sample.flags.length > 0
      ? sample.flags.map((f) => flagNames[f]).join(" and ")
      : "None of those flags on this one";

  result.innerHTML = `<strong>What stood out here: ${expectedSummary}.</strong> ${sample.note}`;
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
    activeSampleIndex = Number(tab.dataset.sample);
    renderSample();
  });
});

document.querySelectorAll(".choice-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const flag = btn.dataset.flag;
    if (selectedFlags.has(flag)) {
      selectedFlags.delete(flag);
      btn.classList.remove("is-selected");
    } else {
      selectedFlags.add(flag);
      btn.classList.add("is-selected");
    }
  });
});

document.getElementById("checkReadBtn").addEventListener("click", checkSampleRead);

setCurrentChapter(0);
renderSample();
renderChecks();
updateScoreText();