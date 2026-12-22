"use strict";
const $ = (id) => document.getElementById(id);
const glyphs = {
  Overview: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  Assignments: "M4 4h16v16H4zM8 9l1 1 2-2m3 1h3M8 15l1 1 2-2m3 1h3",
  "What-if lab": "M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM10 2h4l.6 2 2 1 2.4-.5 2 3.5-1.4 1.7v4.6L21 16l-2 3.5-2.4-.5-2 1-.6 2h-4l-.6-2-2-1-2.4.5L3 16l1.4-1.7V9.7L3 8l2-3.5 2.4.5 2-1z",
  cal: "M3 6q0-1 1-1h16q1 0 1 1v14H3zM3 10h18M8 3v4m8-4v4",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1",
  add: "M12 4v16M4 12h16",
  x: "M6 6l12 12M18 6 6 18",
  sliders:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  check: "M5 12l5 5L20 7",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2",
  Mathematics: "M19 5H5l8 7-8 7h14",
  Science: "M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  English: "M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14",
  History: "M3 9l9-6 9 6zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18",
  Computing: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  Other: "M3 6h7l2 2h9v12H3z",
  edit: "M4 16l12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4",
  back: "M9 5L3 11l6 6M4 11h10q6 0 6 6v2",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
};
function icon(id, size = 18) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    glyphs[id] +
    '"/></svg>'
  );
}
const colors = {
  Mathematics: "#365cc7",
  Science: "#289578",
  English: "#cb6862",
  History: "#e6a129",
  Computing: "#7e62ac",
  Other: "#6c7a87",
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (m) =>
  m >= 60
    ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "")
    : m + "m";
const date = (i) =>
  new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, 12);
const pretty = (i, opts = { month: "short", day: "numeric" }) =>
  date(i).toLocaleDateString("en-US", opts);
const weekday = (i) => pretty(i, { weekday: "short" });
const dayname = (i) => (i === 0 ? "Today" : i === 1 ? "Tomorrow" : weekday(i));
const dueText = (t) =>
  t.by < 0 ? "Overdue" : t.by < 2 ? dayname(t.by) : pretty(t.by);
function btn(a, text, i = "", css = "btn", data = "") {
  return (
    '<button type="button" class="' +
    css +
    '" data-a="' +
    a +
    '" data-val="' +
    data +
    '">' +
    (i ? icon(i) : "") +
    text +
    "</button>"
  );
}
const key = "axiom.study.2",
  pages = ["Overview", "Assignments", "What-if lab", "Compare", "Study log"],
  week = [0, 1, 2, 3, 4, 5, 6];
let base = new Date(),
  watched = 0,
  screen = 0,
  filter = "Open",
  labDay = 0,
  minutes = 0,
  canSave = true,
  toastTimer,
  undo = null;
const today = () => date(0).toDateString();
function example() {
  const jobs = [
    ["Quadratic equations", "Mathematics", 40, 0],
    ["Cell biology review", "Science", 30, 0],
    ["Literary analysis", "English", 65, 1],
    ["World history notes", "History", 65, 2],
    ["Trigonometry practice", "Mathematics", 95, 3],
    ["Genetics problem set", "Science", 85, 4],
    ["Research essay", "English", 80, 5],
    ["AP Human Geography · migration map", "History", 45, 6],
    ["Exponential functions", "Mathematics", 65, 6],
  ];
  return {
    tasks: jobs.map(([title, subject, left, by], k) => ({
      id: k + 1,
      difficulty: [2, 5, 3, 2, 4, 4, 5, 3, 3][k],
      grade: [94, 82, 86, 87, 94, 82, 86, 87, 94][k],
      goal: [96, 92, 90, 93, 96, 92, 90, 93, 96][k],
      weight: [5, 20, 15, 5, 12, 10, 25, 5, 12][k],
      title,
      subject,
      left,
      by,
      original: left,
    })),
    cap: [120, 90, 150, 105, 135, 75, 90],
    day: today(),
    method: "priority",
    weights: defaultWeights.slice(),
    practice: [60, 0, 75, 0, 60, 0, 0],
    logs: [],
    sample: true,
  };
}
let state;
try {
  state = JSON.parse(localStorage.getItem(key));
  if (!state) {
    const legacy = JSON.parse(localStorage.getItem("axiom.study.1"));
    state = legacy
      ? {
          ...example(),
          ...legacy,
          practice: week.map(() => 0),
          method: "deadline",
        }
      : example();
  }
} catch {
  state = example();
  canSave = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    canSave = true;
  } catch {
    canSave = false;
  }
}
function shift() {
  base = new Date();
  const elapsed = Math.round(
    (date(0) - new Date(state.day + " 12:00")) / 86400000,
  );
  if (elapsed > 0) {
    state.tasks.forEach((t) => (t.by -= elapsed));
    state.cap = week.map((i) => state.cap[i + elapsed] ?? 60);
    state.practice = week.map((i) => state.practice[i + elapsed] ?? 0);
    state.day = today();
    save();
    return true;
  }
}
shift();
save();
function msg(s, allow = false) {
  clearTimeout(toastTimer);
  $("toast").innerHTML =
    s + (allow ? " &nbsp;" + btn("undo", "Undo", "back", "link") : "");
  toastTimer = setTimeout(() => ($("toast").innerHTML = ""), 6000);
}
function change(fn, note) {
  undo = JSON.stringify(state);
  fn();
  save();
  render();
  msg(note, true);
}
const plan = () =>
  schedule(state.tasks, state.cap, state.method, state.weights);
const sorted = () => state.tasks.slice().sort((a, b) => a.by - b.by);
const active = () => sorted().filter((t) => t.left > 0);
function chart(p) {
  const step = Math.max(15, Math.ceil(Math.max(...p.capacity) / 60) * 15),
    max = step * 4;
  const legend = [...new Set(active().map((t) => t.subject))];
  const lines = [4, 3, 2, 1, 0]
    .map(
      (i) =>
        '<div class="gridline" style="top:calc((100% - var(--strip)) * ' +
        (1 - i / 4) +
        ')"><span>' +
        (i ? i * step + "m" : "0") +
        "</span></div>",
    )
    .join("");
  const bars = week
    .map((i) => {
      const cap = p.capacity[i],
        amounts = Object.create(null);
      p.days[i].forEach(
        (t) => (amounts[t.subject] = (amounts[t.subject] || 0) + t.size),
      );
      const details =
        pretty(i) +
        " · " +
        fmt(p.used[i]) +
        " planned of " +
        fmt(cap) +
        " available";
      return (
        '<button data-a="day" data-val="' +
        i +
        '" aria-pressed="' +
        (watched === i) +
        '" class="barbtn ' +
        (watched === i ? "selected" : "") +
        '" aria-label="' +
        details +
        '" title="' +
        details +
        '"><span class="track" style="height:calc((100% - var(--strip)) * ' +
        cap / max +
        ')">' +
        legend
          .filter((s) => amounts[s])
          .map(
            (s) =>
              '<span class="segment" style="--t:' +
              ink(s) +
              ";height:" +
              (amounts[s] / cap) * 100 +
              '%"></span>',
          )
          .join("") +
        '</span><span class="day">' +
        weekday(i) +
        " <span>" +
        date(i).getDate() +
        "</span></span></button>"
      );
    })
    .join("");
  return (
    '<section class="panel"><div class="split"><h2>Study time by day</h2>' +
    btn("explain", "How it works", "help", "mini") +
    '</div><p class="intro">' +
    fmt(p.total) +
    " planned out of " +
    fmt(p.budget) +
    ' available this week</p><div class="chart">' +
    lines +
    '<div class="bars">' +
    bars +
    '</div></div><div class="key">' +
    legend
      .map(
        (s) =>
          '<span class="inline"><i class="dot" style="--t:' +
          ink(s) +
          '"></i>' +
          esc(s) +
          "</span>",
      )
      .join("") +
    '<span class="inline"><i class="dot stripe"></i>Free time</span></div></section>'
  );
}
function health(p) {
  const d = watched;
  const minimum = minimumDay(state.tasks, state.cap, d);
  const flexible = state.cap[d] - minimum;
  const when = d === 0 ? "today" : "on " + weekday(d);
  const note = p.missing
    ? "Keep " +
      fmt(minimum) +
      " " +
      when +
      " to avoid a bigger shortfall. Check the deadlines above."
    : minimum === 0
      ? "You can take the day off. The remaining work still fits this week."
      : "Keep at least <b>" +
        fmt(minimum) +
        "</b> for schoolwork " +
        when +
        " to meet all your deadlines.";
  const sketch =
    '<svg aria-hidden="true" class="ball" viewBox="0 0 116 92" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M31 81q45 7 73-1M51 87l34 1M19 16l12 9M13 33l12 3M34 8l6 10"/><g transform="rotate(-26 68 44)"><circle cx="68" cy="44" r="32"/><path d="M36 44q34 3 64 0M68 12q-4 32 0 64M45 22q30 22 0 44M92 22q-31 22 0 44"/></g></svg>';
  return (
    '<aside class="panel health"><div class="paperline">If practice runs late…</div>' +
    sketch +
    '<div class="bigtime">' +
    fmt(flexible) +
    "</div><h2>to spare " +
    when +
    "</h2><p>" +
    note +
    "</p>" +
    btn("lab", "Try a different schedule", "", "btn") +
    "</aside>"
  );
}
function subject(t) {
  return (
    '<span class="subject" style="--t:' +
    ink(t.subject) +
    '">' +
    icon(Object.hasOwn(colors, t.subject) ? t.subject : "Other", 21) +
    "</span>"
  );
}
function tick(t, block = false) {
  const a = block ? "finish" : "done";
  const title = block
    ? "Complete session"
    : t.left
      ? "Mark assignment done"
      : "Reopen assignment";
  return (
    '<button class="tick ' +
    (!t.left ? "checked" : "") +
    '" data-a="' +
    a +
    '" data-val="' +
    t.id +
    '" aria-label="' +
    title +
    " for " +
    esc(t.title) +
    '" title="' +
    title +
    '">' +
    (!t.left ? icon("check", 15) : "") +
    "</button>"
  );
}
function job(t, kind) {
  const ses = kind === "session",
    up = kind === "due";
  return (
    '<div class="item ' +
    kind +
    '">' +
    (up || (ses && watched !== 0) ? "" : tick(t, ses)) +
    subject(t) +
    '<button class="grow" data-a="edit" data-val="' +
    t.id +
    '"><b>' +
    esc(t.title) +
    "</b><small>" +
    esc(t.subject) +
    (up
      ? " · " + fmt(t.left)
      : " · " + (t.by < 0 ? "Overdue" : "Due " + dueText(t))) +
    (!up ? " · Difficulty " + (t.difficulty ?? 3) + "/5" : "") +
    "</small></button>" +
    (!up && t.left
      ? btn(
          "score",
          Math.round(priority(t, state.weights)) + " pts",
          "",
          "rank",
          t.id,
        )
      : "") +
    (up
      ? '<span class="due ' +
        (t.by <= 0 ? "urgent" : "") +
        '">' +
        dueText(t) +
        "</span>"
      : '<span class="length">' +
        (t.left ? fmt(ses ? t.size : t.left) : "Done") +
        "</span>") +
    (kind === "assignment"
      ? '<button class="iconbtn" aria-label="Edit ' +
        esc(t.title) +
        '" data-a="edit" data-val="' +
        t.id +
        '">' +
        icon("edit") +
        "</button>"
      : "") +
    "</div>"
  );
}
function sessions(p) {
  const i = watched,
    rows = p.days[i];
  return (
    '<section id="sessions" class="panel daypanel"><div class="split"><h2>' +
    (i ? weekday(i) + ", " + pretty(i) + " sessions" : "Today’s checklist") +
    '</h2><span class="inline muted">' +
    icon("clock", 16) +
    "<small>" +
    fmt(p.used[i]) +
    ' planned</small></span></div><div class="list">' +
    (rows.map((t) => job(t, "session")).join("") ||
      '<p class="empty">No sessions scheduled for this day.</p>') +
    "</div></section>"
  );
}
function alerts(p) {
  if (!p.missing) return "";
  return (
    '<div class="alert split"><div><b>' +
    fmt(p.missing) +
    " won’t fit by the deadlines</b><p>" +
    p.gaps
      .map(
        (t) =>
          esc(t.title) +
          " · " +
          fmt(t.missing) +
          (t.by < 0 ? " overdue" : " short by " + dueText(t)),
      )
      .join("<br>") +
    "</p></div>" +
    btn("recover", "Review gaps", "sliders") +
    "</div>"
  );
}
function overview(p) {
  return (
    alerts(p) +
    toolbar() +
    '<div class="grid">' +
    chart(p) +
    health(p) +
    sessions(p) +
    '<section class="panel upcoming"><div class="split"><h2>Due soon</h2>' +
    btn("all", "View all", "", "link") +
    '</div><div class="list">' +
    (active()
      .slice(0, 4)
      .map((t) => job(t, "due"))
      .join("") || '<p class="empty">No open deadlines.</p>') +
    "</div></section></div>"
  );
}
function assignments(p) {
  const chosen = sorted().filter(
    (t) => filter === "All" || (filter === "Open" ? t.left : !t.left),
  );
  return (
    alerts(p) +
    toolbar() +
    '<section class="panel"><div class="split"><div class="filters">' +
    ["Open", "Done", "All"]
      .map((f) => btn("filter", f, "", filter === f ? "on" : "", f))
      .join("") +
    "</div><small>" +
    chosen.length +
    ' assignments</small></div><div class="list">' +
    (chosen.map((t) => job(t, "assignment")).join("") ||
      '<p class="empty">No assignments in this view.</p>') +
    "</div></section>"
  );
}
function lab() {
  return (
    '<div class="lab"><div class="grid"><section class="panel"><h2>Change your study time</h2><p>Preview a late practice, a free period or a day off. Your saved hours stay put until you apply.</p><label for="which">Day to change</label><select id="which">' +
    week
      .map(
        (i) =>
          '<option value="' +
          i +
          '" ' +
          (labDay === i ? "selected" : "") +
          ">" +
          dayname(i) +
          " · " +
          pretty(i) +
          "</option>",
      )
      .join("") +
    '</select><label for="slider">Available after change</label><div class="split"><b id="amount"></b><small>Saved: ' +
    fmt(state.cap[labDay]) +
    '</small></div><input id="slider" type="range" min="0" max="' +
    Math.min(
      1440 - state.practice[labDay],
      Math.max(300, state.cap[labDay] + 120),
    ) +
    '" step="1" value="' +
    minutes +
    '"><div class="inline">' +
    [
      ["none", "Day off"],
      ["less", "−30 min"],
      ["more", "+30 min"],
      ["reset", "Reset"],
    ]
      .map(([k, l]) => btn(k, l, "", "mini"))
      .join("") +
    '</div></section><section class="panel"><h2>Impact on your week</h2><div id="impact" aria-live="polite"></div></section></div><section class="panel"><h2>Preview by day</h2><p>Compare scheduled minutes and see where tasks move.</p><div id="preview"></div></section></div>'
  );
}
function calculate() {
  const p = plan(),
    cap = state.cap.slice();
  cap[labDay] = minutes;
  const q = schedule(state.tasks, cap, state.method, state.weights);
  $("slider").value = minutes;
  $("amount").textContent = fmt(minutes);
  const first = q.gaps[0];
  const minimum = minimumDay(state.tasks, state.cap, labDay);
  const margin = state.cap[labDay] - minimum;
  const threshold =
    '<div class="threshold"><div><small>Time you can give up</small><b>' +
    fmt(margin) +
    "</b></div><div><small>Keep at least</small><b>" +
    fmt(minimum) +
    "</b></div>" +
    btn("boundary", "Try limit", "", "mini") +
    "</div>";
  const advice = first
    ? first.by < 0
      ? "Reschedule the overdue assignment to place it in the plan."
      : q.gaps
          .map(
            (t) =>
              esc(t.title) +
              " needs " +
              fmt(t.missing) +
              " more by " +
              dueText(t).toLowerCase() +
              ".",
          )
          .join(" ")
    : "Every open assignment fits. You have " +
      fmt(q.spare) +
      " left across seven days.";
  $("impact").innerHTML =
    '<div class="numbers compare">' +
    [
      ["Scheduled", p.total, q.total],
      ["Free", p.spare, q.spare],
      ["Shortfall", p.missing, q.missing],
    ]
      .map(
        ([s, a, b]) =>
          "<div><small>" +
          s +
          "</small><span>" +
          fmt(b) +
          "</span><small>was " +
          fmt(a) +
          "</small></div>",
      )
      .join("") +
    '</div><span class="pill ' +
    (q.missing ? "bad" : "") +
    '">' +
    (q.missing === p.missing
      ? "No change in shortfall"
      : (q.missing > p.missing
          ? "Shortfall grows by "
          : "Shortfall shrinks by ") + fmt(Math.abs(q.missing - p.missing))) +
    "</span><p>" +
    advice +
    "</p>" +
    threshold +
    btn("apply", "Apply to planner", "check", "btn primary");
  $("preview").innerHTML = week
    .map(
      (i) =>
        '<div class="item"><div class="grow"><b>' +
        dayname(i) +
        " · " +
        pretty(i) +
        "</b><small>" +
        (q.days[i]
          .map((t) => esc(t.title) + " (" + fmt(t.size) + ")")
          .join(" · ") || "No sessions") +
        '</small></div><div class="length">' +
        fmt(p.used[i]) +
        " to <b>" +
        fmt(q.used[i]) +
        "</b></div></div>",
    )
    .join("");
}
function render() {
  $("nav").innerHTML = pages
    .map((p, i) =>
      btn("nav", i === 0 ? "My week" : p, "", screen === i ? "active" : "", i),
    )
    .join("");
  const p = plan();
  $("app").innerHTML =
    '<div class="heading"><div><h1>' +
    [
      "My study week",
      "Assignments",
      "What-if lab",
      "Compare strategies",
      "Study log",
    ][screen] +
    "</h1><p>" +
    icon("cal", 17) +
    pretty(0) +
    " – " +
    pretty(6, { month: "short", day: "numeric", year: "numeric" }) +
    '</p></div><div class="actions">' +
    (screen === 3
      ? btn("weights", "Adjust priorities", "sliders", "btn") +
        btn("experiment", "Run 200 trials", "What-if lab", "btn primary")
      : screen === 4
        ? btn("logexport", "Export log", "download") +
          btn("record", "Log study time", "clock", "btn primary")
        : screen === 2
          ? btn("nav", "Back to planner", "back", "btn", 0)
          : btn("availability", "Availability", "clock") +
            btn("new", "Add assignment", "add", "btn primary")) +
    "</div></div>" +
    (screen === 0
      ? overview(p)
      : screen === 1
        ? assignments(p)
        : screen === 3
          ? comparePage()
          : screen === 4
            ? logPage()
            : lab()) +
    '<footer class="split"><span class="inline">' +
    (state.sample ? "Sample plan · " : "") +
    (canSave
      ? "Stored in this browser"
      : "Storage unavailable. Export before leaving.") +
    "</span>" +
    btn("settings", "Plan settings", "settings", "link") +
    "</footer>";
  if (screen === 2) calculate();
  if (screen === 3) refreshCompare();
}
const modal = $("modal");
function dialog(title, content, action, fn, extra = "") {
  modal.classList.remove("wide");
  modal.innerHTML =
    '<form><div class="split"><h2 id="dialogtitle">' +
    title +
    "</h2>" +
    btn("close", "", "x", "iconbtn") +
    "</div>" +
    content +
    (action
      ? '<div class="row bottom">' +
        extra +
        btn("close", "Cancel") +
        '<button class="btn primary">' +
        action +
        "</button></div>"
      : "") +
    "</form>";
  modal.setAttribute("aria-labelledby", "dialogtitle");
  modal.querySelector("button").setAttribute("aria-label", "Close");
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (fn) fn(new FormData(e.target));
  };
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function taskForm(t) {
  const i = t?.by ?? watched;
  dialog(
    t ? "Edit assignment" : "Add assignment",
    '<label for="title">Assignment name</label><input id="title" name="name" required maxlength="75" pattern=".*\\S.*" autofocus placeholder="e.g. Chapter 5 questions" value="' +
      esc(t?.title || "") +
      '">' +
      '<label for="subject">Subject</label><input list="courses" name="subject" id="subject" maxlength="32" pattern=".*\\S.*" required value="' +
      esc(t?.subject || "Mathematics") +
      '"><datalist id="courses">' +
      [
        ...new Set([
          ...Object.keys(colors),
          ...state.tasks.map((x) => x.subject),
        ]),
      ]
        .map((x) => '<option value="' + esc(x) + '"></option>')
        .join("") +
      '</datalist><div class="half"><div><label for="time">Minutes remaining</label><input id="time" name="left" type="number" min="' +
      (t ? 0 : 1) +
      '" max="10080" required value="' +
      (t?.left ?? 45) +
      '"></div><div><label for="due">Due by end of</label><select name="by" id="due">' +
      (i < 0 ? '<option value="' + i + '">Overdue</option>' : "") +
      week
        .map(
          (d) =>
            '<option value="' +
            d +
            '" ' +
            (i === d ? "selected" : "") +
            ">" +
            dayname(d) +
            " · " +
            pretty(d) +
            "</option>",
        )
        .join("") +
      "</select></div></div>" +
      taskDetails(t),
    t ? "Save changes" : "Add assignment",
    (f) => {
      const left = Number(f.get("left")),
        data = {
          title: f.get("name").trim(),
          subject: f.get("subject").trim(),
          difficulty: +f.get("difficulty"),
          grade: f.get("grade") === "" ? null : +f.get("grade"),
          goal: f.get("goal") === "" ? null : +f.get("goal"),
          weight: +f.get("weight"),
          left,
          original: left || t?.original || 1,
          by: Number(f.get("by")),
        };
      modal.close();
      filter = left ? "Open" : "Done";
      change(
        () => {
          if (t) Object.assign(t, data);
          else state.tasks.push({ ...data, id: Date.now() });
        },
        t ? "Assignment updated" : "Assignment added",
      );
    },
    t ? btn("delete", "Delete", "", "danger", t.id) : "",
  );
}
function ink(subject) {
  if (Object.hasOwn(colors, subject)) return colors[subject];
  const palette = [
    "#954396",
    "#27688a",
    "#b15130",
    "#267465",
    "#9b6537",
    "#585abd",
  ];
  return palette[
    Array.from(subject).reduce((n, c) => n + c.codePointAt(0), 0) %
      palette.length
  ];
}
function toolbar() {
  const i = watched;
  return (
    '<div class="split strip"><span>' +
    (state.sample ? "<em>Sample week</em>" : "") +
    "<b>" +
    methodNames[state.method] +
    "</b> · " +
    fmt(state.cap[i]) +
    " study time " +
    (i ? "on " + weekday(i) : "today") +
    (state.practice[i]
      ? " after " + fmt(state.practice[i]) + " of practice"
      : "") +
    "</span>" +
    btn("compare", "Compare strategies →", "", "link") +
    "</div>"
  );
}
const factorLabels = [
  "Urgency",
  "Difficulty",
  "Grade gap",
  "Assessment weight",
];
function numberField(id, label, value, min, max, optional = false) {
  return (
    '<div><label for="' +
    id +
    '">' +
    label +
    '</label><input name="' +
    id +
    '" id="' +
    id +
    '" type="number" min="' +
    min +
    '" max="' +
    max +
    '" ' +
    (optional ? 'step="0.1" placeholder="Optional"' : "required") +
    ' value="' +
    (value ?? "") +
    '"></div>'
  );
}
function taskDetails(t) {
  return (
    '<div class="half">' +
    numberField("difficulty", "Difficulty (1–5)", t?.difficulty ?? 3, 1, 5) +
    numberField("weight", "Assessment weight (%)", t?.weight ?? 0, 0, 100) +
    numberField("grade", "Current grade (%)", t?.grade, 0, 100, true) +
    numberField("goal", "Target grade (%)", t?.goal, 0, 100, true) +
    '</div><p class="subtle">Type a new subject or choose one. Grades are optional snapshots for this task. Leave either blank to skip the grade gap.</p>'
  );
}
function availability() {
  dialog(
    "Study time & practice",
    '<p>Enter the minutes you have left before subtracting practice. The last column shows what’s left to study.</p><div class="budgethead"><b>Day</b><b>Total</b><b>Practice</b><b>Study</b></div>' +
      week
        .map(
          (i) =>
            '<div class="budgethead"><span>' +
            weekday(i) +
            " " +
            date(i).getDate() +
            '</span><input type="number" min="0" max="1440" required name="a' +
            i +
            '" aria-label="' +
            dayname(i) +
            ' total minutes" value="' +
            (state.cap[i] + state.practice[i]) +
            '"><input type="number" min="0" max="1440" required name="b' +
            i +
            '" aria-label="' +
            dayname(i) +
            ' practice minutes" value="' +
            state.practice[i] +
            '"><output id="net' +
            i +
            '"></output></div>',
        )
        .join("") +
      '<p class="subtle">All times are minutes. Include travel in practice if needed.</p>',
    "Update plan",
    (f) => {
      modal.close();
      change(() => {
        state.practice = week.map((i) => +f.get("b" + i));
        state.cap = week.map((i) => +f.get("a" + i) - state.practice[i]);
        minutes = state.cap[labDay];
        if (screen === 3) {
          cmpMinutes = state.cap[cmpDay];
          trial = null;
        }
      }, "Hours updated");
    },
  );
  const form = modal.querySelector("form");
  form.oninput = () =>
    week.forEach((i) => {
      const net =
        +form.elements["a" + i].value - Number(form.elements["b" + i].value);
      form.elements["b" + i].setCustomValidity(
        net < 0 ? "Practice is longer than the total time budget." : "",
      );
      $("net" + i).textContent = net < 0 ? "Too long" : net + "m";
    });
  form.oninput();
}
function scoreCard(t) {
  const f = factors(t),
    sum = state.weights.reduce((a, b) => a + b, 0);
  dialog(
    "Why this score?",
    "<p>" +
      esc(t.title) +
      "</p><h2>" +
      priority(t, state.weights).toFixed(1) +
      " / 100</h2>" +
      factorLabels
        .map(
          (x, i) =>
            '<div class="metric"><span>' +
            x +
            "</span><b>+" +
            ((100 * f[i] * state.weights[i]) / sum).toFixed(1) +
            "</b></div>",
        )
        .join("") +
      "<p>Urgency is 1 divided by the number of days including today. Difficulty runs from 1 to 5. A 20-point grade gap earns full credit for that factor. The final term is the share of your grade at stake.</p><p>A higher score gives a minute of work more weight in Priority mode. It does not predict your grade.</p>" +
      btn("weights", "Adjust priorities", "sliders", "btn primary"),
  );
}
function editWeights() {
  dialog(
    "Adjust priorities",
    "<p>Choose the relative influence of each factor. Axiom divides each value by their sum.</p>" +
      factorLabels
        .map(
          (x, i) =>
            '<label class="split" for="w' +
            i +
            '">' +
            x +
            '<b id="value' +
            i +
            '"></b></label><input id="w' +
            i +
            '" type="range" min="0" max="100" value="' +
            state.weights[i] +
            '" name="w' +
            i +
            '">',
        )
        .join("") +
      '<p>These are adjustable preferences. They are not calibrated to predict academic outcomes.</p><button class="link" type="button" id="standard">Restore 35 / 25 / 25 / 15</button>',
    "Save priorities",
    (f) => {
      modal.close();
      change(() => {
        state.weights = factorLabels.map((_, i) => +f.get("w" + i));
        trial = null;
      }, "Priorities updated");
    },
  );
  const form = modal.querySelector("form");
  form.oninput = () => {
    const w = factorLabels.map((_, i) => +$("w" + i).value),
      sum = w.reduce((a, b) => a + b, 0);
    w.forEach(
      (n, i) =>
        ($("value" + i).textContent =
          n + " · " + (sum ? Math.round((100 * n) / sum) : 0) + "%"),
    );
    $("w0").setCustomValidity(sum ? "" : "Choose at least one nonzero weight.");
  };
  $("standard").onclick = () => {
    defaultWeights.forEach((n, i) => ($("w" + i).value = n));
    form.oninput();
  };
  form.oninput();
}
let cmpDay = 0,
  cmpMinutes = 0,
  trial = null;
const strategies = Object.keys(methodNames);
const reasons = {
  priority: "Higher scores first",
  deadline: "Earlier due dates first",
  short: "Fewer minutes left first",
};
const percentage = (x) => (x == null ? "—" : x.toFixed(1) + "%");
function comparePage() {
  return (
    '<div class="panel sim"><div><h2>One week, three plans</h2><p>Change one day’s study time. See what each strategy protects when time runs out.</p></div><div class="simcontrols"><label for="cmpDay">Test day</label><select id="cmpDay">' +
    week
      .map(
        (i) =>
          '<option value="' +
          i +
          '" ' +
          (i === cmpDay ? "selected" : "") +
          ">" +
          dayname(i) +
          " · " +
          pretty(i) +
          "</option>",
      )
      .join("") +
    '</select><div class="split"><label for="cmpSlider">Study time</label><b id="cmpTime"></b></div><input id="cmpSlider" type="range" min="0" step="1"><div class="split">' +
    btn("stress", "Try 40 min", "", "mini") +
    btn("savedcap", "Reset", "", "link") +
    '</div></div></div><div id="plans" class="choices" aria-live="polite"></div><div class="split footline"><p>Coverage is the share of priority-weighted minutes scheduled by their deadlines. A task counts as covered only if all its minutes fit.</p>' +
    btn("applytest", "Save tested hours", "check", "btn") +
    '</div><section class="panel trial"><div class="split"><h2>Late practice experiment</h2><div class="inline"><label for="delay">Max delay</label><select id="delay">' +
    [30, 60, 90, 120]
      .map(
        (x) =>
          '<option value="' +
          x +
          '" ' +
          ((trial?.maxDelay ?? 90) === x ? "selected" : "") +
          ">" +
          x +
          " min</option>",
      )
      .join("") +
    '</select></div></div><div id="trials"></div></section>'
  );
}
function refreshCompare() {
  $("cmpSlider").max = Math.min(
    1440 - state.practice[cmpDay],
    Math.max(300, state.cap[cmpDay] + 120),
  );
  $("cmpSlider").value = cmpMinutes;
  $("cmpTime").textContent =
    fmt(cmpMinutes) + " · saved " + fmt(state.cap[cmpDay]);
  const cap = state.cap.slice();
  cap[cmpDay] = cmpMinutes;
  $("plans").innerHTML = strategies
    .map((m) => {
      const p = schedule(state.tasks, cap, m, state.weights),
        selected = m === state.method;
      return (
        '<section class="panel option ' +
        (selected ? "chosen" : "") +
        '"><h2>' +
        methodNames[m] +
        "</h2><small>" +
        reasons[m] +
        '</small><div class="figure">' +
        p.covered +
        " <small>of " +
        p.count +
        ' tasks covered</small></div><div class="metric">Coverage<b>' +
        percentage(p.coverage) +
        '</b></div><div class="metric">Shortfall<b>' +
        fmt(p.missing) +
        '</b></div><div class="issue">' +
        (p.gaps.length
          ? p.gaps
              .map(
                (t) =>
                  "<div>" +
                  esc(t.title) +
                  " · " +
                  fmt(t.missing) +
                  " short</div>",
              )
              .join("")
          : "<span>All deadlines fit</span>") +
        "</div><small>First on " +
        weekday(cmpDay) +
        "</small><strong>" +
        esc(p.days[cmpDay][0]?.title || "No sessions") +
        "</strong>" +
        (selected
          ? '<div class="selectedmark">✓ Current strategy</div>'
          : btn("method", "Use this strategy", "", "btn", m)) +
        "</section>"
      );
    })
    .join("");
  document.querySelector('[data-a="applytest"]').disabled =
    cmpMinutes === state.cap[cmpDay];
  document.querySelector('[data-a="stress"]').disabled =
    +$("cmpSlider").max < 40;
  $("delay").onchange = () => {
    trial = null;
    showTrials();
  };
  showTrials();
}
function showTrials() {
  const practice = state.practice.some((x) => x);
  $("trials").innerHTML =
    "<p>Using your saved week, simulate a delay of 0–" +
    $("delay").value +
    " minutes on " +
    (practice
      ? "each practice day"
      : "every day because no practice is booked") +
    ". All three methods face the same 200 simulated weeks. The slider above only affects the single-day preview.</p>" +
    (!trial
      ? btn("experiment", "Run 200 trials", "What-if lab", "btn primary")
      : '<div class="scroller"><table><thead><tr><th>Strategy</th><th>Avg. tasks covered</th><th>Avg. coverage</th><th>Avg. shortfall</th><th>All fit</th></tr></thead><tbody>' +
        trial.summary
          .map(
            (s) =>
              "<tr><td>" +
              methodNames[s.method] +
              "</td><td>" +
              s.covered.toFixed(2) +
              "</td><td>" +
              percentage(s.coverage) +
              "</td><td>" +
              s.missing.toFixed(1) +
              " min</td><td>" +
              s.clear +
              "/200</td></tr>",
          )
          .join("") +
        '</tbody></table></div><p>Same missing minutes? Each strategy uses the available time, but different tasks may lose it. Coverage favors the Priority rule by design. These simulations measure scheduling tradeoffs, not student results.</p><div class="split"><small>Seed 73 · uniform delays · 600 runs</small>' +
        btn("trialexport", "Download results", "download", "btn") +
        "</div>");
}
function runTrials() {
  if (!active().length) {
    msg("Add an open assignment first.");
    return;
  }
  trial = experiment(
    state.tasks,
    state.cap,
    state.practice,
    state.weights,
    +$("delay").value,
  );
  showTrials();
  $("trials").scrollIntoView({ block: "center" });
}
function exportTrials() {
  writeCSV(
    [
      [
        "Trial",
        "Strategy",
        ...week.map((i) => pretty(i) + " available min"),
        "Tasks covered",
        "Open tasks",
        "Shortfall min",
        "Weighted coverage percent",
        "Max delay",
        "Seed",
        ...factorLabels,
      ],
      ...trial.rows.map((row) => [
        ...row,
        trial.maxDelay,
        trial.seed,
        ...state.weights,
      ]),
    ],
    "Axiom-trials.csv",
  );
}
function logForm(t) {
  const jobs = active();
  if (!jobs.length) {
    msg("Add an open assignment first.");
    return;
  }
  const selected = t || jobs[0],
    suggest = (j) =>
      plan().days[0].find((x) => x.id === j.id)?.size || Math.min(j.left, 30);
  dialog(
    "Log study time",
    '<label for="worked">Assignment</label><select name="worked" id="worked">' +
      jobs
        .map(
          (x) =>
            '<option value="' +
            x.id +
            '" ' +
            (x === selected ? "selected" : "") +
            ">" +
            esc(x.title) +
            "</option>",
        )
        .join("") +
      '</select><div class="half">' +
      numberField(
        "estimate",
        "Planned work (min)",
        suggest(selected),
        1,
        selected.left,
      ) +
      numberField("actual", "Time spent (min)", suggest(selected), 1, 1440) +
      '</div><p>Enter how many estimated minutes of work you finished and how long it really took. This updates today’s remaining study time.</p><p id="remaining"></p>',
    "Save session",
    (f) => {
      const j = jobs.find((x) => x.id === +f.get("worked")),
        estimate = +f.get("estimate"),
        actual = +f.get("actual");
      modal.close();
      change(() => {
        state.logs.unshift({
          day: today(),
          title: j.title,
          subject: j.subject,
          estimate,
          actual,
        });
        j.left -= estimate;
        state.cap[0] = Math.max(0, state.cap[0] - actual);
        trial = null;
      }, "Session logged");
    },
  );
  function remaining() {
    const j = jobs.find((x) => x.id === +$("worked").value);
    $("remaining").textContent =
      fmt(j.left) +
      " remaining on this task. " +
      (+$("actual").value > state.cap[0]
        ? "This exceeds today’s free time. The balance will be set to zero."
        : "Today will have " +
          fmt(state.cap[0] - Number($("actual").value)) +
          " left.");
  }
  $("worked").onchange = () => {
    const j = jobs.find((x) => x.id === +$("worked").value);
    $("estimate").max = j.left;
    $("actual").value = $("estimate").value = suggest(j);
    remaining();
  };
  $("actual").oninput = remaining;
  remaining();
}
function logPage() {
  const all = state.logs;
  if (!all.length)
    return (
      '<section class="panel blank"><h2>How close are your estimates?</h2><p>Log a session after you study. If a 30-minute task took 45 minutes, enter 30 for planned work and 45 for time spent. Your subject averages will appear here.</p>' +
      btn("record", "Log your first session", "clock", "btn primary") +
      "</section>"
    );
  const total = (rows, k) => rows.reduce((a, r) => a + r[k], 0),
    est = total(all, "estimate"),
    actual = total(all, "actual"),
    subjects = [...new Set(all.map((r) => r.subject))];
  return (
    '<div class="grid"><section class="panel"><h2>Planned vs. actual</h2><p class="intro">All ' +
    all.length +
    " logged sessions · " +
    fmt(est) +
    " planned · " +
    fmt(actual) +
    " spent</p>" +
    subjects
      .map((s) => {
        const rows = all.filter((r) => r.subject === s),
          a = total(rows, "estimate"),
          b = total(rows, "actual"),
          m = Math.max(a, b);
        return (
          '<div class="logbars"><div class="split"><b>' +
          esc(s) +
          "</b><small>" +
          fmt(a) +
          " → " +
          fmt(b) +
          '</small></div><i style="width:' +
          (a / m) * 100 +
          '%"></i><i style="background:' +
          ink(s) +
          ";width:" +
          (b / m) * 100 +
          '%"></i></div>'
        );
      })
      .join("") +
    '<small>Gray shows your estimate. Color shows actual time for the same work. Each subject has its own scale.</small></section><aside class="panel health"><div class="paperline">For your next estimate</div><div class="bigtime">' +
    Math.round((30 * actual) / est) +
    'm</div><h2>for a 30-minute task</h2><p>Based on the ratio of time spent to planned work across this log. This is a rough guide, especially with few sessions.</p></aside></div><section class="panel trial"><h2>Session history</h2>' +
    all
      .map(
        (r) =>
          '<div class="item"><div class="grow"><b>' +
          esc(r.title) +
          "</b><small>" +
          esc(r.subject) +
          " · " +
          esc(r.day) +
          "</small></div><span>" +
          fmt(r.estimate) +
          " planned → " +
          fmt(r.actual) +
          " spent</span></div>",
      )
      .join("") +
    "</section>"
  );
}
function exportLogs() {
  writeCSV(
    [
      ["Day", "Assignment", "Subject", "Planned minutes", "Actual minutes"],
      ...state.logs.map((x) => [
        x.day,
        x.title,
        x.subject,
        x.estimate,
        x.actual,
      ]),
    ],
    "Axiom-sessions.csv",
  );
}

function navigate(s) {
  screen = s;
  if (s === 3) {
    cmpDay = watched;
    cmpMinutes = state.cap[cmpDay];
    trial = null;
  }
  filter = "Open";
  if (s === 2) {
    labDay = watched;
    minutes = Math.max(0, state.cap[labDay] - 30);
  }
  render();
  window.scrollTo(0, 0);
}
function settings() {
  dialog(
    "Plan settings",
    '<p>Work stays in this browser on this device. Your seven-day window moves forward each day. New days start with 60 minutes. Unfinished past deadlines appear as overdue.</p><div class="actions">' +
      btn("availability", "Edit hours", "clock") +
      btn("export", "Export CSV", "download") +
      '</div><h3>Start over</h3><p>Use your own assignments or reload a sample week. Both choices replace your plan, priorities and study log.</p><div class="actions">' +
      btn("empty", "Start empty") +
      btn("sample", "Load sample") +
      "</div>",
  );
}
function exportPlan() {
  const p = plan(),
    rows = [
      [
        "Date",
        "Assignment",
        "Subject",
        "Scheduled minutes",
        "Due",
        "Shortfall",
      ],
    ];
  p.days.forEach((blocks, i) =>
    blocks.forEach((t) =>
      rows.push([
        date(i).toDateString(),
        t.title,
        t.subject,
        t.size,
        date(t.by).toDateString(),
        0,
      ]),
    ),
  );
  p.gaps.forEach((t) =>
    rows.push([
      "Unscheduled",
      t.title,
      t.subject,
      0,
      date(t.by).toDateString(),
      t.missing,
    ]),
  );
  writeCSV(rows, "Axiom-plan.csv");
}
function writeCSV(rows, file) {
  const csv = rows
    .map((r) =>
      r
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^(?=\s*[=+@-])/, "'")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const { a, val: v } = b.dataset,
    t = state.tasks.find((t) => t.id === +v);
  switch (a) {
    case "close":
      modal.close();
      break;
    case "nav":
      navigate(+v);
      break;
    case "lab":
      modal.close();
      navigate(2);
      break;
    case "all":
      navigate(1);
      break;
    case "day":
      watched = +v;
      render();
      if (innerWidth <= 790) $("sessions").scrollIntoView({ block: "center" });
      break;
    case "filter":
      filter = v;
      render();
      break;
    case "new":
      taskForm();
      break;
    case "edit":
      taskForm(t);
      break;
    case "done":
      change(
        () => {
          t.left = t.left ? 0 : t.original;
        },
        t.left ? "Marked done" : "Reopened",
      );
      break;
    case "finish":
      return logForm(t);
    case "record":
      return logForm();
    case "logexport":
      return exportLogs();
    case "weights":
      return editWeights();
    case "score":
      return scoreCard(t);
    case "compare":
      return navigate(3);
    case "method":
      return change(() => {
        state.method = v;
      }, "Scheduling strategy updated");
    case "savedcap":
      cmpMinutes = state.cap[cmpDay];
      return refreshCompare();
    case "stress":
      cmpMinutes = 40;
      return refreshCompare();
    case "experiment":
      return runTrials();
    case "trialexport":
      if (trial) exportTrials();
      break;
    case "applytest":
      change(() => {
        state.cap[cmpDay] = cmpMinutes;
        watched = cmpDay;
        screen = 0;
        window.scrollTo(0, 0);
      }, "Time budget applied");
      return;
    case "delete":
      modal.close();
      change(
        () => (state.tasks = state.tasks.filter((job) => job !== t)),
        "Assignment removed",
      );
      break;
    case "availability":
      availability();
      break;
    case "undo":
      if (undo) {
        state = JSON.parse(undo);
        undo = null;
        save();
        navigate(0);
        msg("Undone");
      }
      break;
    case "boundary":
      minutes = minimumDay(state.tasks, state.cap, labDay);
      calculate();
      break;
    case "reset":
    case "less":
    case "more":
    case "none":
      minutes = Math.min(
        +$("slider").max,
        Math.max(
          0,
          {
            reset: state.cap[labDay],
            less: minutes - 30,
            more: minutes + 30,
            none: 0,
          }[a],
        ),
      );
      calculate();
      break;
    case "apply":
      change(() => {
        state.cap[labDay] = minutes;
        watched = labDay;
        screen = 0;
        window.scrollTo(0, 0);
      }, "Scenario applied");
      break;
    case "settings":
      settings();
      break;
    case "export":
      exportPlan();
      break;
    case "empty":
    case "sample":
      dialog(
        "Replace current plan?",
        "<p>This will clear your study log and replace your assignments, priorities and hours with " +
          (a === "empty" ? "an empty week." : "the sample week.") +
          "</p>",
        "Replace plan",
        () => {
          modal.close();
          change(() => {
            state = example();
            if (a === "empty") {
              state.tasks = [];
              state.practice = week.map(() => 0);
              state.cap = week.map(() => 60);
              state.sample = false;
            }
            screen = watched = 0;
            window.scrollTo(0, 0);
          }, "New plan loaded");
        },
      );
      break;
    case "explain": {
      const p = plan(),
        d = watched,
        limit = minimumDay(state.tasks, state.cap, d);
      dialog(
        "Why this schedule?",
        "<p>Colored bars show planned work. Stripes show remaining time. Choose any day to see its assignments.</p><h3>" +
          dayname(d) +
          " · " +
          pretty(d) +
          "</h3><p>" +
          fmt(p.used[d]) +
          " scheduled out of " +
          fmt(p.capacity[d]) +
          ". You can give up " +
          fmt(p.capacity[d] - limit) +
          " on this day without increasing the total overdue or unscheduled time.</p><h3>How it works</h3><p>Axiom checks how much work is due by each day. It spreads that work in proportion to your available minutes, prioritizing the tightest deadlines. The active strategy ranks tasks. Axiom reserves work before its deadline, balances the days and uses spare time for higher-ranked work.</p><p>Use Compare to try all three strategies. Axiom assumes all tasks can start now and can be split into individual minutes.</p>" +
          btn("lab", "Try a change", "What-if lab", "btn primary"),
      );
      break;
    }
    case "help":
      dialog(
        "How Axiom works",
        "<h3>About this prototype</h3><p>ChatGPT generated the prototype, including the scheduling code, interface, sample data, comparison tools and tests. Axiom runs on your device.</p><h3>What fits?</h3><p>Enter the minutes you have left each day. Axiom reserves enough time for early deadlines and balances other work across days in proportion to your availability. It assumes tasks can be split and started immediately.</p><h3>What should I do today?</h3><p>Choose a bar to see that day’s sessions. Check a session to record your actual study time and how much of the estimate you finished. Checking an entire assignment in Assignments clears its remaining work without using more time.</p><h3>What if practice runs late?</h3><p>The lab starts with up to 30 fewer minutes on the selected day. Try limit finds the least time you can keep that day without increasing the current shortfall. Try a day off or add time. The new schedule stays separate until you apply it. Edit overdue assignments to give them a new deadline.</p><h3>Start with your own week</h3><p>Use Settings > Start empty to replace the examples. No account is required.</p>" +
          btn("settings", "Plan settings", "settings"),
      );
      break;
    case "recover":
      dialog(
        "Deadline conflicts",
        "<p>You can add study time before a deadline or edit the assignment if its scope or due date has changed.</p>" +
          plan()
            .gaps.map(
              (t) =>
                '<div class="item"><div class="grow"><b>' +
                esc(t.title) +
                "</b><small>" +
                fmt(t.missing) +
                " short · " +
                dueText(t) +
                "</small></div>" +
                btn("edit", "Edit", "edit", "mini", t.id) +
                "</div>",
            )
            .join("") +
          btn("availability", "Edit hours", "clock"),
      );
      break;
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "cmpSlider") {
    cmpMinutes = +e.target.value;
    refreshCompare();
  }
  if (e.target.id === "slider") {
    minutes = +e.target.value;
    calculate();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "cmpDay") {
    cmpDay = +e.target.value;
    cmpMinutes = state.cap[cmpDay];
    refreshCompare();
  }
  if (e.target.id === "which") {
    labDay = +e.target.value;
    minutes = Math.max(0, state.cap[labDay] - 30);
    render();
  }
});
for (const a of ["help", "settings"])
  document.querySelector("[data-a=" + a + "]").innerHTML = icon(a, 21);
window.addEventListener("focus", () => {
  if (shift()) {
    modal.close();
    undo = null;
    watched = 0;
    navigate(0);
  }
});
render();
