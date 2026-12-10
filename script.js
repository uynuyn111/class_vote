const STUDENT_COUNT = 30;
const PRESIDENT_POLL_ID = "class-president";
const teacherNamesByClass = {
  "9А": { name: "Балжирмаа", aliases: ["baljirmaa"] },
  "9Б": { name: "Оюунгэрэл", aliases: ["oyungerel"] }
};
const defaultCandidates = [
  { name: "Soko", votes: 11 },
  { name: "Bata", votes: 8 },
  { name: "Davraad Baigaarai Dorjoo", votes: 10 }
];
const defaultRosterNames = {
  "9А": [
    "Балжирмаа", "Уянга", "Мөнхзул", "Оюундарь", "Ариунаа", "Нандин", "Сувд", "Анхбаяр", "Бат-Эрдэнэ", "Төгөлдөр",
    "Энхжин", "Мишээл", "Хулан", "Наран", "Амар", "Дөлгөөн", "Марал", "Сүндэр", "Тэлмүүн", "Намуун",
    "Энхсаран", "Ивээл", "Хүслэн", "Мөнх-Оргил", "Бадам", "Гэгээн", "Эрдэнэ", "Ану", "Солонго", "Цэлмэг"
  ],
  "9Б": [
    "Оюу", "Номин", "Анужин", "Саруул", "Мишээл", "Энхжин", "Тэмүүлэн", "Билгүүн", "Төгөлдөр", "Мөнхжин",
    "Хулан", "Ариунзаяа", "Наран", "Амар", "Дөлгөөн", "Марал", "Сүндэр", "Баярмаа", "Тэлмүүн", "Намуун",
    "Энхсаран", "Ивээл", "Хүслэн", "Мөнх-Оргил", "Бадам", "Гэгээн", "Эрдэнэ", "Ану", "Солонго", "Цэлмэг"
  ]
};

let activeClass = sessionStorage.getItem("classVoteClass") || "9Б";
let roster = [];
let polls = [];
let activePoll = null;
let candidates = [];
let voteRecords = [];
let voteHistory = [];
let selectedCandidates = new Set();
let votingMode = "multiple";
let loggedInName = sessionStorage.getItem("classVoteStudent");
let loggedInRole = sessionStorage.getItem("classVoteRole");
let loggedInStudentId = sessionStorage.getItem("classVoteStudentId");
let loggedInRosterName = sessionStorage.getItem("classVoteRosterName") || "";

const pollHome = document.getElementById("pollHome");
const pollView = document.getElementById("pollView");
const pollCards = document.getElementById("pollCards");
const pollListButton = document.getElementById("pollListButton");
const createPollPanel = document.getElementById("createPollPanel");
const createPollForm = document.getElementById("createPollForm");
const newPollTitle = document.getElementById("newPollTitle");
const newPollOptions = document.getElementById("newPollOptions");
const pollTitle = document.getElementById("pollTitle");
const pollDescription = document.getElementById("pollDescription");
const voters = document.getElementById("voters");
const resultList = document.getElementById("resultList");
const totalVotes = document.getElementById("totalVotes");
const turnoutCount = document.getElementById("turnoutCount");
const voteRule = document.getElementById("voteRule");
const currentLeader = document.getElementById("currentLeader");
const leaderVoteCount = document.getElementById("leaderVoteCount");
const toast = document.getElementById("toast");
const backButton = document.getElementById("backButton");
const teacherEditButton = document.getElementById("teacherEditButton");
const teacherHistoryButton = document.getElementById("teacherHistoryButton");
const logoutButton = document.getElementById("logoutButton");
const loginScreen = document.getElementById("loginScreen");
const mainApp = document.getElementById("mainApp");
const loginForm = document.getElementById("loginForm");
const loginRole = document.getElementById("loginRole");
const studentName = document.getElementById("studentName");
const studentNameGroup = document.getElementById("studentNameGroup");
const teacherNameGroup = document.getElementById("teacherNameGroup");
const teacherName = document.getElementById("teacherName");
const studentAccessGroup = document.getElementById("studentAccessGroup");
const studentPassword = document.getElementById("studentPassword");
const teacherClassGroup = document.getElementById("teacherClassGroup");
const teacherClass = document.getElementById("teacherClass");
const teacherNameHint = document.getElementById("teacherNameHint");
const loginError = document.getElementById("loginError");
const studentBadge = document.getElementById("studentBadge");
const electionClass = document.getElementById("electionClass");
const themeControl = document.querySelector(".theme-control");
const themeToggleButton = document.getElementById("themeToggleButton");
const themeMenu = document.getElementById("themeMenu");
const teacherPanel = document.getElementById("teacherPanel");
const teacherPanelTitle = document.getElementById("teacherPanelTitle");
const voteHistoryPanel = document.getElementById("voteHistoryPanel");
const voteHistoryList = document.getElementById("voteHistory");
const candidateBulkEditForm = document.getElementById("candidateBulkEditForm");
const candidateEditorRows = document.getElementById("candidateEditorRows");
const editPollTitle = document.getElementById("editPollTitle");
const votingModeSelect = document.getElementById("votingMode");
const voteAudit = document.getElementById("voteAudit");
const addCandidateForm = document.getElementById("addCandidateForm");
const newCandidateName = document.getElementById("newCandidateName");
const newCandidateVotes = document.getElementById("newCandidateVotes");
const newCandidateImage = document.getElementById("newCandidateImage");
const nicknameButton = document.getElementById("nicknameButton");
const nicknameDialog = document.getElementById("nicknameDialog");
const nicknameForm = document.getElementById("nicknameForm");
const nicknameInput = document.getElementById("nicknameInput");
const cancelNicknameButton = document.getElementById("cancelNicknameButton");
const rosterEditButton = document.getElementById("rosterEditButton");
const rosterPanel = document.getElementById("rosterPanel");
const rosterClassLabel = document.getElementById("rosterClassLabel");
const rosterEditorForm = document.getElementById("rosterEditorForm");
const rosterEditorRows = document.getElementById("rosterEditorRows");

function classStorageKey(kind, className = activeClass) {
  const suffix = className === "9А" ? "9A" : "9B";
  return `classVote${suffix}${kind}`;
}

function nicknameStorageKey(studentId, className = activeClass) {
  const suffix = className === "9А" ? "9A" : "9B";
  return `classVoteNickname:${suffix}:${studentId}`;
}

function preferenceStorageKey(kind) {
  if (loggedInStudentId) {
    const suffix = activeClass === "9А" ? "9A" : "9B";
    return `classVote${kind}:${suffix}:${loggedInStudentId}`;
  }
  return `classVote${kind}:${studentKey(loggedInName)}`;
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function studentKey(name) {
  return String(name || "").trim().toLowerCase();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function loadRoster(className = activeClass) {
  const key = classStorageKey("Roster", className);
  const savedRoster = localStorage.getItem(key);
  const parsed = savedRoster ? JSON.parse(savedRoster) : null;
  const defaultNames = defaultRosterNames[className] || defaultRosterNames["9Б"];
  const hasGenericNames = Array.isArray(parsed)
    && parsed.some((student) => /^Сурагч\s+\d+$/i.test(student?.name || ""));
  roster = Array.from({ length: STUDENT_COUNT }, (_, index) => {
    const savedStudent = Array.isArray(parsed) ? parsed[index] : null;
    return {
      id: typeof savedStudent?.id === "string" ? savedStudent.id : `student-${index + 1}`,
      name: typeof savedStudent?.name === "string"
        && savedStudent.name.trim()
        && !/^Сурагч\s+\d+$/i.test(savedStudent.name)
        ? savedStudent.name.trim()
        : defaultNames[index]
    };
  });
  if (!savedRoster || hasGenericNames) saveRoster(className);
}

function saveRoster(className = activeClass) {
  localStorage.setItem(classStorageKey("Roster", className), JSON.stringify(roster));
}

function renderStudentNames(className = activeClass) {
  loadRoster(className);
  studentName.innerHTML = [
    '<option value="">Өөрийн нэрийг сонгоно уу</option>',
    ...roster.map((student) =>
      `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)}</option>`
    )
  ].join("");
}

function updateLoginRoleFields() {
  const isTeacher = loginRole.value === "teacher";
  studentAccessGroup.hidden = isTeacher;
  studentPassword.disabled = isTeacher;
  studentPassword.required = !isTeacher;
  teacherClassGroup.hidden = !isTeacher;
  teacherClass.disabled = !isTeacher;
  teacherClass.required = isTeacher;
  studentNameGroup.hidden = isTeacher;
  studentName.disabled = isTeacher;
  studentName.required = !isTeacher;
  teacherNameGroup.hidden = !isTeacher;
  teacherName.disabled = !isTeacher;
  teacherName.required = isTeacher;
}

function updateLoginRoster() {
  const password = studentPassword.value.trim().toLowerCase();
  const className = password === "9a" ? "9А" : password === "9b" ? "9Б" : null;
  if (!className) {
    studentName.innerHTML = '<option value="">Эхлээд ангийн нууц үгээ оруулна уу</option>';
    return;
  }
  renderStudentNames(className);
}

function updateTeacherNameHint() {
  teacherName.placeholder = "Нэрээ оруулна уу";
  teacherNameHint.textContent = "Ангиа сонгоод нэрээ оруулна.";
}

function readLegacyCandidates(className) {
  const suffix = className === "9А" ? "9A" : "9B";
  let saved = localStorage.getItem(`classVote${suffix}Candidates`);
  if (!saved && className === "9Б") saved = localStorage.getItem("classVote9BResults");
  const parsed = saved ? JSON.parse(saved) : null;
  const list = Array.isArray(parsed) && parsed.length ? parsed : defaultCandidates;
  return list
    .filter((candidate) => candidate && typeof candidate.name === "string")
    .map((candidate, index) => ({
      id: createId(`candidate${index}`),
      name: candidate.name,
      image: candidate.image || "",
      votes: Number.isFinite(candidate.votes) ? Math.max(0, candidate.votes) : 0
    }));
}

function loadClassPolls() {
  const key = classStorageKey("Polls");
  const savedPolls = localStorage.getItem(key);
  if (savedPolls) {
    const parsed = JSON.parse(savedPolls);
    if (Array.isArray(parsed) && parsed.length) {
      polls = parsed.filter((poll) =>
        poll
        && typeof poll.id === "string"
        && typeof poll.title === "string"
        && Array.isArray(poll.candidates)
      );
      if (polls.length) return;
    }
  }

  const legacyCandidates = readLegacyCandidates(activeClass);
  const candidateVotes = {};
  const oldCandidateByName = new Map(legacyCandidates.map((candidate) => [candidate.name, candidate]));
  const savedVotes = localStorage.getItem(classStorageKey("Votes"));
  const oldVoteRecords = savedVotes ? JSON.parse(savedVotes) : [];
  const voteRecords = Array.isArray(oldVoteRecords)
    ? oldVoteRecords.flatMap((record) => {
      const candidate = oldCandidateByName.get(record?.candidateName);
      const student = roster.find((item) => studentKey(item.name) === studentKey(record?.studentName));
      return candidate && typeof record.studentName === "string"
        ? [{
          studentId: student?.id,
          rosterName: student?.name || "",
          studentName: record.studentName,
          candidateId: candidate.id,
          candidateName: candidate.name,
          votedAt: record.votedAt || new Date().toISOString()
        }]
        : [];
    })
    : [];
  const savedHistory = localStorage.getItem(classStorageKey("History"));
  const oldHistory = savedHistory ? JSON.parse(savedHistory) : [];
  const voteHistory = Array.isArray(oldHistory)
    ? oldHistory.flatMap((record) => {
      const candidate = oldCandidateByName.get(record?.candidateName);
      const student = roster.find((item) => studentKey(item.name) === studentKey(record?.studentName));
      return candidate && typeof record.studentName === "string"
        ? [{
          studentId: student?.id,
          rosterName: student?.name || "",
          studentName: record.studentName,
          action: record.action || "voted",
          candidateId: candidate.id,
          candidateName: candidate.name,
          previousCandidateName: record.previousCandidateName || "",
          timestamp: record.timestamp || record.votedAt || new Date().toISOString()
        }]
        : [];
    })
    : [];
  legacyCandidates.forEach((candidate) => {
    candidateVotes[candidate.id] = candidate.votes;
  });
  const savedSettings = localStorage.getItem(classStorageKey("Settings"));
  const settings = savedSettings ? JSON.parse(savedSettings) : {};
  polls = [{
    id: PRESIDENT_POLL_ID,
    title: "Ангийн даргын сонгууль",
    description: "Ангийн даргаа сонгоорой.",
    candidates: legacyCandidates.map(({ id, name, image }) => ({ id, name, image })),
    candidateVotes,
    voteRecords,
    voteHistory,
    votingMode: settings.votingMode === "single" ? "single" : "multiple"
  }];
  saveClassPolls();
}

function saveClassPolls() {
  localStorage.setItem(classStorageKey("Polls"), JSON.stringify(polls));
}

function saveActivePoll() {
  if (!activePoll) return;
  activePoll.candidates = candidates.map(({ id, name, image }) => ({ id, name, image }));
  activePoll.candidateVotes = Object.fromEntries(candidates.map(({ id, votes }) => [id, votes]));
  activePoll.voteRecords = voteRecords;
  activePoll.voteHistory = voteHistory;
  activePoll.votingMode = votingMode;
  saveClassPolls();
}

function belongsToLoggedInStudent(record) {
  if (record.studentId) return record.studentId === loggedInStudentId;
  const recordName = studentKey(record.studentName);
  return recordName === studentKey(loggedInName) || recordName === studentKey(loggedInRosterName);
}

function studentDisplayName(record) {
  const rosterName = record.rosterName || "";
  return rosterName && studentKey(rosterName) !== studentKey(record.studentName)
    ? `${rosterName} (${record.studentName})`
    : record.studentName;
}

function loadActivePoll(pollId) {
  activePoll = polls.find((poll) => poll.id === pollId);
  if (!activePoll) return false;
  activePoll.candidateVotes ||= {};
  activePoll.voteRecords ||= [];
  activePoll.voteHistory ||= [];
  activePoll.votingMode = activePoll.votingMode === "single" ? "single" : "multiple";
  candidates = activePoll.candidates.map((candidate, index) => ({
    id: candidate.id || createId(`candidate${index}`),
    name: candidate.name,
    image: candidate.image || "",
    votes: Math.max(0, Number(activePoll.candidateVotes[candidate.id]) || 0)
  }));
  activePoll.candidates = candidates.map(({ id, name, image }) => ({ id, name, image }));
  activePoll.candidateVotes = Object.fromEntries(candidates.map(({ id, votes }) => [id, votes]));
  voteRecords = activePoll.voteRecords
    .filter((record) => record && typeof record.studentName === "string")
    .map((record) => {
      const candidate = candidates.find((item) =>
        item.id === record.candidateId || item.name === record.candidateName
      );
      return candidate
        ? { ...record, candidateId: candidate.id, candidateName: candidate.name }
        : null;
    })
    .filter(Boolean);
  voteHistory = activePoll.voteHistory.filter((record) =>
    record
    && typeof record.studentName === "string"
    && typeof record.action === "string"
    && typeof record.timestamp === "string"
  );
  votingMode = activePoll.votingMode;
  selectedCandidates = new Set(
    loggedInRole === "student"
      ? voteRecords
        .filter(belongsToLoggedInStudent)
        .map((record) => record.candidateId)
      : []
  );
  saveActivePoll();
  return true;
}

function applyPersonalTheme() {
  const userKey = studentKey(loggedInName);
  const themeKey = preferenceStorageKey("Theme");
  let savedTheme = localStorage.getItem(themeKey);
  if (!savedTheme) {
    savedTheme = localStorage.getItem(`classVoteTheme:${userKey}`);
    if (savedTheme && loggedInStudentId) localStorage.setItem(themeKey, savedTheme);
  }
  const theme = ["violet", "mint", "rose"].includes(savedTheme) ? savedTheme : "violet";
  const backgroundKey = preferenceStorageKey("Background");
  let savedBackground = localStorage.getItem(backgroundKey);
  if (!savedBackground) {
    savedBackground = localStorage.getItem(`classVoteBackground:${userKey}`);
    if (savedBackground && loggedInStudentId) localStorage.setItem(backgroundKey, savedBackground);
  }
  const background = ["soft", "sky", "sunset", "mint"].includes(savedBackground) ? savedBackground : "soft";
  document.body.dataset.theme = theme;
  document.body.dataset.background = background;
  themeMenu.querySelectorAll("[data-theme]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.theme === theme));
  });
  themeMenu.querySelectorAll("[data-background]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.background === background));
  });
}

function closeThemeMenu() {
  themeMenu.hidden = true;
  themeToggleButton.setAttribute("aria-expanded", "false");
}

function readCandidateImage(file) {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Зургийн файл сонгоно уу."));
  }
  if (file.size > 8 * 1024 * 1024) {
    return Promise.reject(new Error("Зургийн хэмжээ 8 МБ-аас бага байх ёстой."));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Зургийг уншиж чадсангүй."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Энэ зургийг нээж чадсангүй."));
      image.onload = () => {
        const maxSize = 360;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Зургийг боловсруулах боломжгүй байна."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function showPollHome() {
  activePoll = null;
  pollHome.hidden = false;
  pollView.hidden = true;
  pollListButton.hidden = true;
  backButton.hidden = true;
  teacherEditButton.hidden = true;
  teacherHistoryButton.hidden = true;
  rosterEditButton.hidden = loggedInRole !== "teacher";
  rosterPanel.hidden = true;
  rosterEditButton.textContent = "Нэрс засах";
  nicknameButton.hidden = loggedInRole !== "student";
  createPollPanel.hidden = loggedInRole !== "teacher";
  renderPollCards();
}

function openPoll(pollId) {
  if (!loadActivePoll(pollId)) return;
  pollHome.hidden = true;
  pollView.hidden = false;
  pollListButton.hidden = false;
  backButton.hidden = loggedInRole !== "student";
  teacherEditButton.hidden = loggedInRole !== "teacher";
  teacherHistoryButton.hidden = loggedInRole !== "teacher";
  rosterEditButton.hidden = true;
  rosterPanel.hidden = true;
  teacherPanel.hidden = true;
  voteHistoryPanel.hidden = true;
  teacherEditButton.textContent = "Засах";
  teacherHistoryButton.textContent = "Түүх";
  pollTitle.textContent = activePoll.title;
  pollDescription.textContent = activePoll.description || `${activeClass} ангийн санал асуулга`;
  electionClass.textContent = `${activeClass} АНГИ`;
  teacherPanelTitle.textContent = `${activePoll.title} · Засвар`;
  votingModeSelect.value = votingMode;
  updateResults();
}

function showMainApp() {
  loginScreen.hidden = true;
  mainApp.hidden = false;
  applyPersonalTheme();
  studentBadge.textContent = loggedInRole === "teacher"
    ? `${activeClass} анги · Багш`
    : `${activeClass} анги · ${loggedInName}`;
  showPollHome();
}

function recordVoteHistory(action, candidateId) {
  const candidate = candidates.find((item) => item.id === candidateId);
  voteHistory.push({
    studentId: loggedInStudentId || undefined,
    rosterName: loggedInRosterName,
    studentName: loggedInName,
    action,
    candidateId,
    candidateName: candidate?.name || "Устгасан сонголт",
    timestamp: new Date().toISOString()
  });
}

function cancelSelection() {
  if (!selectedCandidates.size || !activePoll) return;
  selectedCandidates.forEach((candidateId) => {
    const candidate = candidates.find((item) => item.id === candidateId);
    if (candidate) candidate.votes = Math.max(0, candidate.votes - 1);
    recordVoteHistory("cancelled", candidateId);
  });
  voteRecords = voteRecords.filter((record) => !belongsToLoggedInStudent(record));
  selectedCandidates.clear();
  saveActivePoll();
  updateResults();
  showToast("Бүх сонголтыг буцаалаа.");
}

function renderCandidates() {
  const colors = ["avatar-pink", "avatar-blue", "avatar-green"];
  voters.innerHTML = candidates.map((candidate, index) => {
    const isSelected = selectedCandidates.has(candidate.id);
    const safeName = escapeHtml(candidate.name);
    const avatarContent = candidate.image
      ? `<img src="${escapeHtml(candidate.image)}" alt="${safeName}">`
      : safeName.charAt(0).toUpperCase();
    return `
      <article class="candidate ${isSelected ? "selected" : ""}" data-candidate-id="${escapeHtml(candidate.id)}">
        <div class="avatar ${colors[index % colors.length]}">${avatarContent}</div>
        <div class="candidate-info">
          <h2>${safeName}</h2>
          <div class="votes"><strong>${candidate.votes}</strong> санал</div>
        </div>
        <button class="vote-button" type="button">${isSelected ? "Сонголтыг цуцлах" : "Санал өгөх"}</button>
      </article>
    `;
  }).join("");

  voters.querySelectorAll(".candidate").forEach((card) => {
    const voteButton = card.querySelector(".vote-button");
    const candidateId = card.dataset.candidateId;
    const isSelected = selectedCandidates.has(candidateId);
    const blockedBySingleChoice = votingMode === "single" && selectedCandidates.size > 0 && !isSelected;
    voteButton.disabled = loggedInRole !== "student" || blockedBySingleChoice;
    if (blockedBySingleChoice) voteButton.title = "Нэг л сонголт хийх тохиргоотой байна.";
    voteButton.addEventListener("click", () => {
      if (loggedInRole !== "student") return;
      const candidate = candidates.find((item) => item.id === candidateId);
      if (!candidate) return;
      if (selectedCandidates.has(candidateId)) {
        candidate.votes = Math.max(0, candidate.votes - 1);
        voteRecords = voteRecords.filter((record) =>
          !(belongsToLoggedInStudent(record) && record.candidateId === candidateId)
        );
        selectedCandidates.delete(candidateId);
        recordVoteHistory("cancelled", candidateId);
        saveActivePoll();
        updateResults();
        showToast(`${candidate.name}-гийн саналыг цуцаллаа.`);
        return;
      }
      if (votingMode === "single" && selectedCandidates.size > 0) {
        showToast("Нэг л сонголт хийх тохиргоотой байна.");
        return;
      }
      candidate.votes += 1;
      selectedCandidates.add(candidateId);
      voteRecords.push({
        studentId: loggedInStudentId,
        rosterName: loggedInRosterName,
        studentName: loggedInName,
        candidateId,
        candidateName: candidate.name,
        votedAt: new Date().toISOString()
      });
      recordVoteHistory("voted", candidateId);
      saveActivePoll();
      updateResults();
      showToast(`${candidate.name}-д санал өглөө!`);
    });
  });
}

function renderPollEditor() {
  editPollTitle.value = activePoll.title;
  candidateEditorRows.innerHTML = candidates.map((candidate, index) => `
    <div class="candidate-editor-row" data-index="${index}">
      <div class="candidate-edit-fields">
        <label>Сонголтын нэр
          <input type="text" class="edit-name" value="${escapeHtml(candidate.name)}" maxlength="40" required>
        </label>
        <label>Саналын тоо (${activeClass})
          <input type="number" class="edit-votes" value="${candidate.votes}" min="0" required>
        </label>
      </div>
      <div class="image-edit-controls">
        <label>Зураг солих
          <input type="file" class="edit-image" accept="image/*">
        </label>
        <label class="clear-candidate-photo">
          <input type="checkbox" class="clear-image">
          Одоогийн зургийг арилгах
        </label>
      </div>
    </div>
  `).join("");
}

function renderVoteAudit() {
  if (!voteRecords.length) {
    voteAudit.textContent = "Энэ poll-д одоогоор санал бүртгэгдээгүй байна.";
    return;
  }
  const rows = [...voteRecords].sort((a, b) => new Date(b.votedAt) - new Date(a.votedAt));
  voteAudit.innerHTML = `
    <div class="vote-audit-table-wrap">
      <table class="vote-audit-table">
        <thead><tr><th>Сурагч</th><th>Сонгосон</th><th>Цаг</th></tr></thead>
        <tbody>
          ${rows.map((record) => {
            const date = new Date(record.votedAt);
            const time = Number.isNaN(date.getTime()) ? "Тодорхойгүй" : date.toLocaleString("mn-MN");
            const candidateName = candidates.find((item) => item.id === record.candidateId)?.name
              || record.candidateName;
            return `<tr><td>${escapeHtml(studentDisplayName(record))}</td><td>${escapeHtml(candidateName)}</td><td>${escapeHtml(time)}</td></tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderVoteHistory() {
  if (!voteHistory.length) {
    voteHistoryList.textContent = "Энэ poll-ийн түүх одоогоор хоосон байна.";
    return;
  }
  const rows = [...voteHistory].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  voteHistoryList.innerHTML = `
    <div class="vote-audit-table-wrap">
      <table class="vote-audit-table">
        <thead><tr><th>Цаг</th><th>Сурагч</th><th>Үйлдэл</th><th>Сонголт</th></tr></thead>
        <tbody>
          ${rows.map((record) => {
            const date = new Date(record.timestamp);
            const time = Number.isNaN(date.getTime()) ? "Тодорхойгүй" : date.toLocaleString("mn-MN");
            const action = {
              voted: "Санал өгсөн",
              changed: "Саналаа өөрчилсөн",
              cancelled: "Саналаа цуцалсан"
            }[record.action] || "Үйлдэл";
            return `<tr><td>${escapeHtml(time)}</td><td>${escapeHtml(studentDisplayName(record))}</td><td>${action}</td><td>${escapeHtml(record.candidateName)}</td></tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function updateResults() {
  if (!activePoll) return;
  const total = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
  const turnout = Math.min(
    new Set(voteRecords.map((record) => record.studentId || studentKey(record.studentName))).size,
    STUDENT_COUNT
  );
  totalVotes.textContent = `${total} санал`;
  turnoutCount.textContent = `${STUDENT_COUNT}-аас ${turnout}`;
  voteRule.textContent = votingMode === "single"
    ? "Нэг сурагч зөвхөн нэг сонголт хийнэ."
    : "Нэг сурагч хэд хэдэн өөр сонголт хийж болно.";
  backButton.disabled = !selectedCandidates.size || loggedInRole !== "student";

  if (!candidates.length) {
    currentLeader.textContent = "Сонголт алга";
    leaderVoteCount.textContent = "0 санал";
  } else {
    const highestVotes = Math.max(...candidates.map((candidate) => candidate.votes));
    const leaders = candidates.filter((candidate) => candidate.votes === highestVotes);
    currentLeader.textContent = highestVotes === 0
      ? "Одоогоор санал алга"
      : leaders.length > 1
        ? `Тэнцүү: ${leaders.map((candidate) => candidate.name).join(" · ")}`
        : leaders[0].name;
    leaderVoteCount.textContent = `${highestVotes} санал`;
  }

  resultList.innerHTML = candidates.map((candidate) => {
    const percentage = total === 0 ? 0 : Math.round((candidate.votes / total) * 100);
    return `
      <div class="result-row">
        <span>${escapeHtml(candidate.name)}</span>
        <div class="bar"><div class="bar-fill" style="width: ${percentage}%"></div></div>
        <strong>${percentage}%</strong>
      </div>
    `;
  }).join("");

  renderCandidates();
  if (loggedInRole === "teacher") {
    renderPollEditor();
    renderVoteAudit();
    renderVoteHistory();
  }
}

function createPollCard(poll) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "poll-card";
  button.dataset.pollId = poll.id;
  button.innerHTML = `
    <span class="poll-card-mark" aria-hidden="true">?</span>
    <span class="poll-card-title">${escapeHtml(poll.title)}</span>
    <span class="poll-card-detail">${poll.candidates.length} сонголт · ${escapeHtml(activeClass)} анги</span>
    <span class="poll-card-open">Poll руу орох →</span>
  `;
  button.addEventListener("click", () => openPoll(poll.id));
  return button;
}

function renderPollCards() {
  pollCards.replaceChildren();
  if (!polls.length) {
    const empty = document.createElement("p");
    empty.className = "empty-polls";
    empty.textContent = "Одоогоор poll алга байна.";
    pollCards.append(empty);
    return;
  }
  polls.forEach((poll) => pollCards.append(createPollCard(poll)));
}

function renderRosterEditor() {
  rosterClassLabel.textContent = activeClass;
  rosterEditorRows.innerHTML = roster.map((student, index) => `
    <label class="roster-editor-row">
      <span>${index + 1}.</span>
      <input type="text" data-student-id="${escapeHtml(student.id)}" value="${escapeHtml(student.name)}" maxlength="40" required>
    </label>
  `).join("");
}

function toggleRosterEditor() {
  rosterPanel.hidden = !rosterPanel.hidden;
  rosterEditButton.textContent = rosterPanel.hidden ? "Нэрс засах" : "Хаах";
  if (!rosterPanel.hidden) {
    loadRoster(activeClass);
    renderRosterEditor();
    rosterPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function createPoll() {
  if (loggedInRole !== "teacher") {
    showToast("Poll-ийг зөвхөн багш үүсгэнэ.");
    return;
  }
  const title = newPollTitle.value.trim();
  const names = newPollOptions.value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
  if (names.length < 2) {
    showToast("Poll-д дор хаяж хоёр сонголт оруулна уу.");
    newPollOptions.focus();
    return;
  }
  const uniqueNames = names.map((name) => name.toLowerCase());
  if (new Set(uniqueNames).size !== names.length) {
    showToast("Сонголтуудын нэр давхцах ёсгүй.");
    return;
  }
  if (polls.some((poll) => poll.title.toLowerCase() === title.toLowerCase())) {
    showToast("Ийм нэртэй poll байна.");
    newPollTitle.focus();
    return;
  }

  const poll = {
    id: createId("poll"),
    title,
    description: `${activeClass} ангийн санал асуулга`,
    candidates: names.map((name) => ({ id: createId("option"), name, image: "" })),
    candidateVotes: {},
    voteRecords: [],
    voteHistory: [],
    votingMode: "multiple"
  };
  polls.unshift(poll);
  saveClassPolls();
  createPollForm.reset();
  openPoll(poll.id);
  showToast("Шинэ poll нээгдлээ.");
}

function login(event) {
  event.preventDefault();
  loggedInRole = loginRole.value;
  if (loggedInRole === "teacher") {
    activeClass = teacherClass.value;
  } else {
    const password = studentPassword.value.trim().toLowerCase();
    if (password !== "9a" && password !== "9b") {
      loginError.textContent = "Нууц үг буруу байна.";
      studentPassword.focus();
      return;
    }
    activeClass = password === "9a" ? "9А" : "9Б";
  }
  loadRoster(activeClass);
  if (loggedInRole === "teacher") {
    const teacher = teacherNamesByClass[activeClass];
    const enteredName = teacherName.value.trim().toLocaleLowerCase();
    const allowedNames = [teacher.name, ...teacher.aliases].map((name) => name.toLocaleLowerCase());
    if (!allowedNames.includes(enteredName)) {
      loginError.textContent = "Багшийн нэр буруу байна.";
      teacherName.focus();
      return;
    }
    loggedInName = teacher.name;
    loggedInStudentId = null;
    loggedInRosterName = "";
    sessionStorage.removeItem("classVoteStudentId");
    sessionStorage.removeItem("classVoteRosterName");
  } else {
    const selectedStudent = roster.find((item) => item.id === studentName.value);
    if (!selectedStudent) {
      loginError.textContent = "Жагсаалтаас nickname-ээ сонгоно уу.";
      studentName.focus();
      return;
    }
    loggedInStudentId = selectedStudent.id;
    loggedInRosterName = selectedStudent.name;
    loggedInName = localStorage.getItem(nicknameStorageKey(selectedStudent.id)) || selectedStudent.name;
  }
  sessionStorage.setItem("classVoteStudent", loggedInName);
  sessionStorage.setItem("classVoteRole", loggedInRole);
  sessionStorage.setItem("classVoteClass", activeClass);
  if (loggedInStudentId) {
    sessionStorage.setItem("classVoteStudentId", loggedInStudentId);
    sessionStorage.setItem("classVoteRosterName", loggedInRosterName);
  }
  loadClassPolls();
  showMainApp();
  showToast(loggedInRole === "teacher" ? "Багшийн эрхээр нэвтэрлээ." : `Сайн уу, ${loggedInName}!`);
}

function showLoginScreen() {
  mainApp.hidden = true;
  loginScreen.hidden = false;
  studentPassword.value = "";
  studentName.innerHTML = '<option value="">Эхлээд ангийн нууц үгээ оруулна уу</option>';
  teacherClass.value = "9А";
  teacherName.value = "";
  updateTeacherNameHint();
  loginError.textContent = "";
  window.setTimeout(() => studentPassword.focus(), 50);
}

function logout() {
  sessionStorage.removeItem("classVoteStudent");
  sessionStorage.removeItem("classVoteRole");
  sessionStorage.removeItem("classVoteClass");
  sessionStorage.removeItem("classVoteStudentId");
  sessionStorage.removeItem("classVoteRosterName");
  loggedInName = null;
  loggedInRole = null;
  loggedInStudentId = null;
  loggedInRosterName = "";
  document.body.dataset.theme = "violet";
  document.body.dataset.background = "soft";
  closeThemeMenu();
  studentName.value = "";
  if (nicknameDialog.open) nicknameDialog.close();
  showLoginScreen();
}

function toggleTeacherEdit() {
  teacherPanel.hidden = !teacherPanel.hidden;
  teacherEditButton.textContent = teacherPanel.hidden ? "Засах" : "Хаах";
  if (!teacherPanel.hidden) {
    voteHistoryPanel.hidden = true;
    teacherHistoryButton.textContent = "Түүх";
    teacherPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function toggleVoteHistory() {
  voteHistoryPanel.hidden = !voteHistoryPanel.hidden;
  teacherHistoryButton.textContent = voteHistoryPanel.hidden ? "Түүх" : "Хаах";
  if (!voteHistoryPanel.hidden) {
    teacherPanel.hidden = true;
    teacherEditButton.textContent = "Засах";
    voteHistoryPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

loginForm.addEventListener("submit", login);
createPollForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createPoll();
});
pollListButton.addEventListener("click", showPollHome);
logoutButton.addEventListener("click", logout);
backButton.addEventListener("click", cancelSelection);
teacherEditButton.addEventListener("click", toggleTeacherEdit);
teacherHistoryButton.addEventListener("click", toggleVoteHistory);
rosterEditButton.addEventListener("click", toggleRosterEditor);
loginRole.addEventListener("change", () => {
  updateLoginRoleFields();
  if (!studentPassword.value) updateLoginRoster();
});
studentPassword.addEventListener("input", updateLoginRoster);
teacherClass.addEventListener("change", updateTeacherNameHint);

rosterEditorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (loggedInRole !== "teacher") return;
  const updatedNames = new Map(
    [...rosterEditorRows.querySelectorAll("input")].map((input) => [
      input.dataset.studentId,
      input.value.trim()
    ])
  );
  if (roster.length !== STUDENT_COUNT || roster.some((student) => !updatedNames.get(student.id))) {
    showToast("30 хүүхдийн нэрийг бүгдийг бөглөнө үү.");
    return;
  }
  roster = roster.map((student) => ({ ...student, name: updatedNames.get(student.id) }));
  saveRoster(activeClass);
  renderRosterEditor();
  showToast(`${activeClass} ангийн нэрс хадгалагдлаа.`);
});

nicknameButton.addEventListener("click", () => {
  if (loggedInRole !== "student" || !loggedInStudentId) return;
  nicknameInput.value = loggedInName;
  nicknameDialog.showModal();
  nicknameInput.focus();
  nicknameInput.select();
});
cancelNicknameButton.addEventListener("click", () => nicknameDialog.close());
nicknameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (loggedInRole !== "student" || !loggedInStudentId) return;
  const nickname = nicknameInput.value.trim();
  if (!nickname) {
    nicknameInput.focus();
    return;
  }
  localStorage.setItem(nicknameStorageKey(loggedInStudentId), nickname);
  loggedInName = nickname;
  sessionStorage.setItem("classVoteStudent", loggedInName);
  studentBadge.textContent = `${activeClass} анги · ${loggedInName}`;
  nicknameDialog.close();
  showToast("Nickname хадгалагдлаа.");
});

teacherHistoryButton.hidden = true;
updateLoginRoleFields();
updateTeacherNameHint();
themeToggleButton.addEventListener("click", () => {
  themeMenu.hidden = !themeMenu.hidden;
  themeToggleButton.setAttribute("aria-expanded", String(!themeMenu.hidden));
});

themeMenu.querySelectorAll("[data-theme]").forEach((button) => {
  button.addEventListener("click", () => {
    const theme = button.dataset.theme;
    if (!["violet", "mint", "rose"].includes(theme) || !loggedInName) return;
    localStorage.setItem(preferenceStorageKey("Theme"), theme);
    applyPersonalTheme();
    closeThemeMenu();
  });
});

themeMenu.querySelectorAll("[data-background]").forEach((button) => {
  button.addEventListener("click", () => {
    const background = button.dataset.background;
    if (!["soft", "sky", "sunset", "mint"].includes(background) || !loggedInName) return;
    localStorage.setItem(preferenceStorageKey("Background"), background);
    applyPersonalTheme();
    closeThemeMenu();
  });
});

document.addEventListener("click", (event) => {
  if (!themeControl.contains(event.target)) closeThemeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeThemeMenu();
});

votingModeSelect.addEventListener("change", () => {
  if (!activePoll || loggedInRole !== "teacher") return;
  votingMode = votingModeSelect.value === "single" ? "single" : "multiple";
  saveActivePoll();
  updateResults();
  showToast(votingMode === "single"
    ? "Нэг сурагч нэг сонголт хийнэ."
    : "Нэг сурагч олон өөр сонголт хийж болно.");
});

candidateBulkEditForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!activePoll || loggedInRole !== "teacher") return;
  const rows = [...candidateEditorRows.querySelectorAll(".candidate-editor-row")];
  const title = editPollTitle.value.trim();
  if (!title) {
    showToast("Poll-ийн гарчиг оруулна уу.");
    editPollTitle.focus();
    return;
  }
  if (polls.some((poll) => poll.id !== activePoll.id && poll.title.toLowerCase() === title.toLowerCase())) {
    showToast("Ийм нэртэй poll байна.");
    editPollTitle.focus();
    return;
  }

  try {
    const updatedCandidates = await Promise.all(rows.map(async (row) => {
      const index = Number(row.dataset.index);
      const candidate = candidates[index];
      const name = row.querySelector(".edit-name").value.trim();
      const votes = Number(row.querySelector(".edit-votes").value);
      if (!name || !Number.isFinite(votes) || votes < 0) {
        throw new Error("Сонголтын нэр болон саналын тоог зөв оруулна уу.");
      }
      let image = candidate.image || "";
      const imageFile = row.querySelector(".edit-image").files[0];
      if (imageFile) image = await readCandidateImage(imageFile);
      else if (row.querySelector(".clear-image").checked) image = "";
      return { ...candidate, name, votes, image };
    }));

    const names = updatedCandidates.map((candidate) => candidate.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      showToast("Сонголтуудын нэр давхцах ёсгүй.");
      return;
    }
    activePoll.title = title;
    activePoll.description = `${activeClass} ангийн санал асуулга`;
    pollTitle.textContent = title;
    teacherPanelTitle.textContent = `${title} · Засвар`;
    candidates = updatedCandidates;
    saveActivePoll();
    updateResults();
    showToast("Poll-ийн бүх өөрчлөлт хадгалагдлаа.");
  } catch (error) {
    showToast(error.message);
  }
});

addCandidateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!activePoll || loggedInRole !== "teacher") return;
  const name = newCandidateName.value.trim();
  if (!name) return;
  if (candidates.some((candidate) => candidate.name.toLowerCase() === name.toLowerCase())) {
    showToast("Ийм нэртэй сонголт байна.");
    return;
  }
  const imageFile = newCandidateImage.files[0];
  const addCandidate = (image = "") => {
    const candidate = {
      id: createId("option"),
      name,
      image,
      votes: Math.max(0, Number(newCandidateVotes.value) || 0)
    };
    candidates.push(candidate);
    activePoll.candidates.push({ id: candidate.id, name: candidate.name, image: candidate.image });
    newCandidateName.value = "";
    newCandidateVotes.value = "0";
    newCandidateImage.value = "";
    saveActivePoll();
    updateResults();
    showToast("Сонголт нэмэгдлээ.");
  };
  if (imageFile) {
    readCandidateImage(imageFile)
      .then(addCandidate)
      .catch((error) => showToast(error.message));
    return;
  }
  addCandidate();
});

if (loggedInName && loggedInRole && sessionStorage.getItem("classVoteClass")) {
  activeClass = sessionStorage.getItem("classVoteClass");
  loadRoster(activeClass);
  if (loggedInRole === "student") {
    const savedStudent = roster.find((student) => student.id === loggedInStudentId);
    if (savedStudent) {
      loggedInRosterName = savedStudent.name;
      loggedInName = localStorage.getItem(nicknameStorageKey(savedStudent.id))
        || loggedInName
        || savedStudent.name;
      sessionStorage.setItem("classVoteStudent", loggedInName);
      sessionStorage.setItem("classVoteRosterName", loggedInRosterName);
      loadClassPolls();
      showMainApp();
    } else {
      showLoginScreen();
    }
  } else {
    loadClassPolls();
    showMainApp();
  }
} else {
  showLoginScreen();
}
