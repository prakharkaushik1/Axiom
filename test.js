const schedule = require("./engine.js");
const assert = require("node:assert/strict");
let seed = 19;
const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
for (let k = 0; k < 10000; k++) {
  const caps = Array.from({ length: 7 }, () => random(17) * 5);
  const jobs = Array.from({ length: random(15) }, (_, id) => ({
    id,
    by: random(8) - 1,
    left: random(90),
  }));
  const plan = schedule(jobs, caps);
  // Independent lower bound: by each deadline the workload in excess of
  // total available time must be missing. A feasible allocation hits the bound.
  let deficit = 0,
    owed = 0;
  for (let i = -1; i < 7; i++) {
    owed +=
      jobs.filter((t) => t.by === i).reduce((s, t) => s + t.left, 0) -
      (caps[i] || 0);
    deficit = Math.max(deficit, owed);
  }
  assert.equal(plan.missing, deficit);
  assert.equal(
    plan.total + plan.missing,
    jobs.reduce((s, t) => s + t.left, 0),
  );
  plan.days.forEach((day, i) => {
    assert(day.every((t) => t.by >= i && t.size > 0));
    assert(plan.used[i] <= caps[i]);
  });
}
console.log(
  "10,000 schedules passed conservation, capacity, deadline and minimum shortfall checks",
);
for (let k = 0; k < 500; k++) {
  const caps = Array.from({ length: 7 }, () => random(101));
  const jobs = Array.from({ length: random(12) }, () => ({
    by: random(7),
    left: random(70),
  }));
  const index = random(7),
    budget = schedule.minimumDay(jobs, caps, index);
  const gap = schedule(jobs, caps).missing;
  caps[index] = budget;
  assert.equal(schedule(jobs, caps).missing, gap);
  if (budget) {
    caps[index]--;
    assert(schedule(jobs, caps).missing > gap);
  }
}
console.log("500 boundary tests passed");
const { priority, experiment } = schedule;
assert.equal(
  priority({ by: 0, difficulty: 5, grade: 65, goal: 90, weight: 100 }),
  100,
);
assert.equal(
  priority({ by: 0, difficulty: 1, grade: 99, goal: 90, weight: 0 }),
  35,
);
const demo = [
  { id: 1, by: 0, difficulty: 1, left: 40 },
  { id: 2, by: 0, left: 30, difficulty: 5 },
];
assert.equal(schedule(demo, [40], "priority").gaps[0].id, 1);
assert.equal(schedule(demo, [40], "deadline").gaps[0].id, 2);
assert.deepEqual(
  experiment(demo, [70, 90], [60, 0]),
  experiment(demo, [70, 90], [60, 0]),
);
for (let k = 0; k < 3000; k++) {
  const cap = Array.from({ length: 7 }, () => random(101)),
    jobs = Array.from({ length: 2 + random(16) }, (_, id) => ({
      id,
      by: random(8) - 1,
      left: 1 + random(120),
      difficulty: 1 + random(5),
      grade: random(101),
      goal: random(101),
      weight: random(101),
    }));
  const standard = schedule(jobs, cap);
  const ranked = schedule(jobs, cap, "priority");
  const fast = schedule(jobs, cap, "short");
  for (const p of [ranked, fast]) {
    assert.equal(p.missing, standard.missing);
    const tally = jobs.map(() => 0);
    p.days.forEach((bs, i) => {
      assert.equal(
        bs.reduce((a, t) => a + t.size, 0),
        p.used[i],
      );
      assert(p.used[i] <= cap[i]);
      for (const t of bs) {
        assert(t.by >= i && t.size > 0);
        tally[t.id] += t.size;
      }
    });
    for (const t of p.gaps) tally[t.id] += t.missing;
    assert.deepEqual(
      tally,
      jobs.map((t) => t.left),
    );
    assert(ranked.coverage + 1e-7 >= p.coverage);
  }
  assert(ranked.coverage + 1e-7 >= standard.coverage);
}
console.log("3,000 three-way comparisons and score checks passed");
