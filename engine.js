// All jobs are available now. Deadlines are end-of-day and work is divisible
// into whole minutes. No personal data, server or network access is needed.
function balanced(tasks, capacity) {
  const loads = capacity.map(() => 0),
    days = capacity.map(() => []);
  const jobs = tasks
    .filter((t) => t.left > 0)
    .slice()
    .sort((a, b) => a.by - b.by);
  const demand = capacity.map(() => 0);
  const gaps = [];
  for (const t of jobs) {
    if (t.by >= 0 && t.by < capacity.length) demand[t.by] += t.left;
  }
  // Balance workload: find the prefix whose deadlines require the largest
  // share of available minutes. Spread that demand over the prefix, then
  // repeat on the remaining days. A ratio over 1 means the prefix is full.
  let start = 0;
  while (start < capacity.length) {
    let work = 0,
      space = 0,
      peak = 0,
      end = start;
    for (let i = start; i < capacity.length; i++) {
      work += demand[i];
      space += capacity[i];
      const ratio = space ? work / space : work ? Infinity : 0;
      if (ratio > peak) {
        peak = ratio;
        end = i;
      }
    }
    let allocated = 0,
      available = 0;
    for (let i = start; i <= end; i++) {
      available += capacity[i];
      const target = Math.min(
        available,
        Math.ceil(available * Math.min(peak, 1) - 1e-9),
      );
      loads[i] = target - allocated;
      allocated = target;
    }
    start = end + 1;
  }
  // Earliest deadlines first. Unplaceable minutes stay visible. They do
  // not consume time beyond a deadline or delay the next feasible task.
  const room = loads.slice();
  for (const t of jobs) {
    if (t.by >= capacity.length) continue;
    let left = t.left;
    for (let i = 0; i <= t.by && left; i++) {
      const size = Math.min(left, room[i]);
      if (size > 0) days[i].push({ ...t, size });
      room[i] -= size;
      left -= size;
    }
    if (left) gaps.push({ ...t, missing: left });
  }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const used = days.map((d) => sum(d.map((t) => t.size)));
  const total = sum(used),
    budget = sum(capacity),
    missing = sum(gaps.map((t) => t.missing));
  return {
    days,
    used,
    capacity,
    gaps,
    missing,
    total,
    budget,
    spare: budget - total,
  };
}

// Smallest capacity on a single day that keeps the current shortfall from
// growing. A smaller budget cannot improve the best achievable schedule.
function minimumDay(tasks, capacity, index) {
  const limit = schedule(tasks, capacity).missing;
  let lo = 0,
    hi = capacity[index];
  const probe = capacity.slice();
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    probe[index] = mid;
    if (schedule(tasks, probe).missing > limit) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// Weights are choices, not estimates of grade improvement. A grade deficit
// of 20 percentage points saturates the gap term. All scores use today's date.
const defaultWeights = [35, 25, 25, 15];
const methodNames = {
  priority: "Priority",
  deadline: "Deadline order",
  short: "Shortest first",
};
function factors(t) {
  return [
    1 / (1 + Math.max(0, t.by)),
    ((t.difficulty ?? 3) - 1) / 4,
    t.grade == null || t.goal == null
      ? 0
      : Math.min(1, Math.max(0, t.goal - t.grade) / 20),
    (t.weight ?? 0) / 100,
  ];
}
function priority(t, w = defaultWeights) {
  const total = w.reduce((a, b) => a + b, 0);
  return total
    ? (100 * factors(t).reduce((a, b, i) => a + b * w[i], 0)) / total
    : 0;
}
function schedule(
  tasks,
  capacity,
  method = "deadline",
  weights = defaultWeights,
) {
  const jobs = tasks
    .filter((t) => t.left > 0 && t.by < capacity.length)
    .map((t) => ({ ...t, score: priority(t, weights) }));
  jobs.sort(
    (a, b) =>
      (method === "priority"
        ? b.score - a.score
        : method === "short"
          ? a.left - b.left
          : 0) || a.by - b.by,
  );
  // Admit minutes in rank order, provisionally placing them as late as possible.
  // This leaves room for jobs that have earlier deadlines.
  const free = capacity.slice(),
    gaps = [];
  let mass = 0,
    lost = 0;
  const todo = jobs.map((t) => {
    let left = t.left;
    for (let i = t.by; i >= 0 && left; i--) {
      const take = Math.min(left, free[i]);
      left -= take;
      free[i] -= take;
    }
    if (left) gaps.push({ ...t, missing: left });
    mass += t.left * t.score;
    lost += left * t.score;
    return { ...t, left: t.left - left };
  });
  // Compute a smooth daily load for admitted work. Then choose sessions in
  // rank order, protecting the outstanding demand of every earlier deadline.
  const core = balanced(todo, capacity);
  const pending = capacity.map(() => 0);
  for (const t of todo) if (t.by >= 0) pending[t.by] += t.left;
  const days = capacity.map((_, d) => {
    let room = core.used[d];
    const blocks = [];
    for (const t of todo) {
      if (!room) break;
      if (!t.left) continue;
      let take = Math.min(room, t.left),
        slack = room;
      for (let k = d; k < t.by; k++) {
        if (k > d) slack += core.used[k];
        slack -= pending[k];
        take = Math.min(take, slack);
      }
      if (take > 0) {
        blocks.push({ ...t, size: take });
        t.left -= take;
        pending[t.by] -= take;
        room -= take;
      }
    }
    if (room) throw Error("A reserved minute was lost");
    return blocks;
  });
  return {
    ...core,
    days,
    gaps,
    missing: gaps.reduce((a, t) => a + t.missing, 0),
    count: jobs.length,
    covered: jobs.length - gaps.length,
    coverage: mass > 0 ? 100 * (1 - lost / mass) : null,
    method,
  };
}

// Paired scenarios: replay the same capacities for each strategy.
// Deterministic seed makes exported comparisons reproducible.
function experiment(
  tasks,
  cap,
  practice,
  w,
  maxDelay = 90,
  n = 200,
  seed = 73,
) {
  let x = seed;
  const next = () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
  const hasPractice = practice.some((v) => v > 0);
  const rows = [],
    summary = Object.keys(methodNames).map((method) => ({
      method,
      covered: 0,
      missing: 0,
      coverage: 0,
      clear: 0,
    }));
  for (let i = 1; i <= n; i++) {
    const caps = cap.map((m, d) =>
      hasPractice && !practice[d]
        ? m
        : Math.max(0, m - Math.floor(next() * (maxDelay + 1))),
    );
    for (const s of summary) {
      const p = schedule(tasks, caps, s.method, w);
      rows.push([
        i,
        s.method,
        ...caps,
        p.covered,
        p.count,
        p.missing,
        p.coverage == null ? "" : p.coverage.toFixed(4),
      ]);
      s.covered += p.covered / n;
      s.missing += p.missing / n;
      s.clear += Number(!p.missing);
      if (p.coverage == null) s.coverage = null;
      else s.coverage += p.coverage / n;
    }
  }
  return { rows, summary, n, hasPractice, seed, maxDelay };
}
if (typeof module !== "undefined")
  module.exports = Object.assign(schedule, {
    priority,
    minimumDay,
    experiment,
    factors,
  });
