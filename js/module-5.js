const CHAPTER_IDS = [
  "point-escalation",
  "point-bystanders",
  "point-records",
  "exercise",
  "checks"
];

const THREADS = [
  {
    messages: [
      { speaker: "Rohan", text: "Did anyone see Nimal's presentation slide earlier? That diagram looked rough." },
      { speaker: "Tariq", text: "Haha someone should turn that slide into a meme and post it in the main thread." },
      { speaker: "Chat", text: "3 people reacted with laughing emojis" }
    ],
    responses: [
      {
        label: "Reply in chat: 'Leave Nimal alone, the slides got the point across.'",
        constructive: true,
        feedback: "Setting a clear boundary in the thread cools down the pile-on before more people join in for laughs."
      },
      {
        label: "Drop a louder joke so people laugh at your reply instead",
        constructive: false,
        feedback: "Adding another punchline feeds the thread and makes it harder for the person being mocked to brush off."
      },
      {
        label: "Say nothing in chat, and send Nimal a quick private message to check in",
        constructive: true,
        feedback: "Checking in privately gives real support without turning the public chat into a bigger stage."
      }
    ]
  },
  {
    messages: [
      { speaker: "Anon", text: "Why is Kavindi acting like she runs every project group?" },
      { speaker: "Dinesh", text: "Fr, she always has something to say." }
    ],
    responses: [
      {
        label: "Reply: 'If there is an issue with how work is split, say it directly instead of complaining behind her back.'",
        constructive: true,
        feedback: "Calling out gossip plainly stops a one-sided complaint thread from turning into public targeting."
      },
      {
        label: "Forward the thread to another chat to see who else agrees",
        constructive: false,
        feedback: "Forwarding private complaints spreads friction wider and makes repair much harder."
      },
      {
        label: "Leave the thread and mute alerts so you do not get pulled into gossip",
        constructive: true,
        feedback: "Stepping out of a gossip loop keeps you from piling on when a thread turns mean."
      }
    ]
  },
  {
    messages: [
      { speaker: "Unknown_99", text: "Keep posting in that group and we will share your old chat logs with everyone." },
      { speaker: "Unknown_99", text: "You have until tonight to decide." }
    ],
    responses: [
      {
        label: "Take screenshots of the messages and profile, block the account, and tell a trusted adult or teacher",
        constructive: true,
        feedback: "Saving clear records, blocking direct contact, and bringing in trusted backup is the safest way to handle threats."
      },
      {
        label: "Argue back in the thread to prove you are not bothered",
        constructive: false,
        feedback: "Trading threats with someone trying to pressure you rarely resolves it and can escalate things further."
      },
      {
        label: "Send whatever they ask for just to make them stop messaging tonight",
        constructive: false,
        feedback: "Giving in to pressure usually leads to more demands rather than ending the threat."
      }
    ]
  }
];

const CHECKS = [
  {
    id: "m5-q1",
    question: "1. Why do harmless-looking jokes in a group chat sometimes turn into cyberbullying quickly?",
    options: [
      "Text lacks tone and pauses, and public reactions can push others to pile on",
      "Group chats automatically delete context after ten seconds",
      "Jokes only cause trouble when nobody reads them"
    ],
    correct: 0,
    explain: "Without tone cues and with public reactions visible, a single joke can snowball fast."
  },
  {
    id: "m5-q2",
    question: "2. A classmate is getting mocked in a group thread. What is a practical way to help?",
    options: [
      "Add a mild joke so the thread changes subject",
      "Push back calmly in the thread or message the classmate directly to support them",
      "Wait a week to see if everyone forgets"
    ],
    correct: 1,
    explain: "A calm boundary in the chat or direct support to the person being targeted helps break isolation."
  },
  {
    id: "m5-q3",
    question: "3. Someone starts sending repeated insults or threats online. What should you do first?",
    options: [
      "Keep replying so you have the last word",
      "Save screenshots or records, block or report the account, and reach out to a trusted adult or support lead",
      "Post their username publicly to warn people"
    ],
    correct: 1,
    explain: "Documenting what happened, cutting off direct contact, and getting trusted backup protects you cleanly."
  }
];

const STORAGE_KEY = "refactor_module_5_v1";

let activeThreadIndex = 0;
let pickedResponseIndex = null;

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

function renderThread() {
  const thread = THREADS[activeThreadIndex];
  const box = document.getElementById("threadBox");
  box.innerHTML = "";

  thread.messages.forEach((msg) => {
    const line = document.createElement("p");
    line.className = "chat-line";
    line.innerHTML = `<strong>${msg.speaker}:</strong> ${msg.text}`;
    box.appendChild(line);
  });

  const respList = document.getElementById("responseList");
  respList.innerHTML = "";

  thread.responses.forEach((resp, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `response-btn${pickedResponseIndex === idx ? " is-picked" : ""}`;
    btn.textContent = resp.label;

    btn.addEventListener("click", () => {
      pickedResponseIndex = idx;
      renderThread();
      showThreadFeedback(resp);
    });

    respList.appendChild(btn);
  });

  document.querySelectorAll(".sample-tab").forEach((tab, idx) => {
    tab.classList.toggle("is-active", idx === activeThreadIndex);
  });

  const feedback = document.getElementById("threadFeedback");
  if (pickedResponseIndex === null) {
    feedback.hidden = true;
    feedback.innerHTML = "";
  }
}

function showThreadFeedback(resp) {
  const feedback = document.getElementById("threadFeedback");
  feedback.hidden = false;
  feedback.classList.toggle("is-positive", Boolean(resp.constructive));
  const heading = resp.constructive ? "Helpful move." : "Likely to escalate.";
  feedback.innerHTML = `<strong>${heading}</strong> ${resp.feedback}`;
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
    activeThreadIndex = Number(tab.dataset.thread);
    pickedResponseIndex = null;
    renderThread();
  });
});

setCurrentChapter(0);
renderThread();
renderChecks();
updateScoreText();