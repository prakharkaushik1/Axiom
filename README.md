# Axiom · Study planner for students with practice

When practice runs late, which assignment loses time? Axiom compares three answers using the same homework, deadlines and time budgets. It runs locally in a browser and needs no API keys.

## Open it

Double-click **index.html** in the extracted folder with its assets beside it. For a portable copy, open **standalone/index.html** instead. That copy contains all styles, fonts, artwork and JavaScript. Only one version needs to be opened.

In Windows, extract the ZIP before opening it in VS Code. To publish just the app on GitHub Pages, upload the file inside standalone to the repository root as index.html. To share editable sources and tests as well, upload the extracted project contents together, keeping their folder structure. The split version at the root then serves the same app. Keep personal grades, any exported logs and real student information off public repositories.

## A 60-second tour

1. Use the fictional example in a fresh browser. Choose **Availability** to see the gross minutes, practice and remaining free time on each day. Practice is deducted once. Choose Cancel to keep the sample.
2. In **My week**, click the number beside biology to reveal the score calculation. The compact number is rounded.
3. Open **Compare** and choose **Try 40 min** for today. Priority and Shortest first leave 30 minutes of math uncovered. Deadline order leaves 30 minutes of biology uncovered. Both are due today, and math appears first in the list.
4. Choose **Run 200 trials**. The simulation uses the saved week, independent of the 40-minute preview. Select **Download results** for one row per simulated week per strategy.
5. Try **What-if lab → Try limit** to find the minimum time that preserves the original shortfall. The sample needs 70 minutes today. Switch to **Study log** to record a real session when you study.

Settings → Start empty replaces the sample, weights, availability and logs after confirmation. If a previous plan is found in this browser, Axiom makes a separate v2 copy. Settings → Load sample also replaces the current plan. Use a private window to try the sample without affecting saved work.

## How it works

- **Assignments** accepts custom subjects, work estimates in whole minutes, difficulty from 1 through 5, the assessment's share of the class grade from 0 to 100 percent, and optional current and target percentages for that assignment. Grades are snapshots and do not sync across a subject. Choose the points beside a task for an explanation.
- **Availability** uses daily minutes. Axiom assumes that every task can start now and be split into minutes. Deadlines are at the end of each day. It cannot detect overlapping events or travel. Include travel when reserving practice minutes. The seven-day window advances with the date. New days start with 60 minutes and no practice. Missed deadlines stay overdue until edited.
- **Study log** records estimated work completed and actual elapsed study minutes separately. The former reduces the task, and the latter reduces today's free time down to zero. Checking a whole assignment on the Assignments page simply marks it done. The suggested time for a 30-minute task is 30 × total time spent / planned work logged, rounded to a whole minute. It is a rough estimate, sensitive to small samples. Reopening or deleting an assignment does not delete historical sessions.
- **Compare** tests a single day without changing the saved hours. Use this strategy changes the ranking policy immediately. Save tested hours applies the time change. The simulation uses the saved plan.
- **Storage** uses localStorage when available. Different browsers, devices and file locations can have different plans. There is no cloud sync, authentication, analytics service or CSV import. Clearing storage may erase work. Use Settings → Export CSV for your current schedule and Study log → Export log for the time data.

### Scoring model

For each open task, the four factors are normalized to the interval from zero to one.

| Factor | Formula | Initial weight |
| --- | --- | --- |
| Urgency | 1 / (1 + days to deadline), counting today as 0 | 35 |
| Difficulty | (difficulty − 1) / 4 | 25 |
| Grade gap | (target − current) / 20, clipped to 0–1, or zero if either grade is missing | 25 |
| Assessment weight | percentage of course grade / 100 | 15 |

Score = 100 × sum of weighted factors / sum of weights. At least one weight must be positive. These weights and the 20-point cap are design choices. No grade prediction is made. The sample biology task scores 35 + 25 + 12.5 + 3 = 75.5. Compare → Adjust priorities changes the influence of each term.

### Allocation

1. Rank tasks by highest score, earliest deadline or shortest remaining duration. Break ties by earlier deadline, then input order.
2. Reserve each task's minutes as late as possible before its deadline. Expose unmet minutes as a shortfall.
3. Spread admitted minutes across the available days based on the most demanding cumulative deadline. Place sessions in rank order while protecting the minutes needed for earlier deadlines.
4. Use binary search for the minimum day capacity that preserves total missing minutes. Which task loses time can change even when the total stays the same.

### Reproducible experiment

The sample uses a deterministic generator with seed 73. A simulated practice overrun is a uniform whole number from zero through the selected maximum on each practice day. When none are booked it applies to every day. The same 200 capacity vectors are passed to all three strategies. Time budgets stop at zero.

With the original sample, default weights and 90-minute maximum delay, all three strategies schedule all nine tasks in 106 of the 200 trials. They average 10.2 missing minutes. Priority averages 97.9% weighted coverage, deadline order 96.5% and shortest first 97.8%. These numbers come from synthetic examples. Coverage counts the share of score-weighted minutes that fit, which inherently favors the Priority rule. Fully covered tasks are counted separately. Real students could reasonably prefer a different tradeoff. The simulation does not measure learning or grades.

## Edit, build and test

- Edit app.js for the interface, sample data, saved state, sessions and CSV exports. Edit engine.js for factors, scores, scheduling, time limits and experiments. style.css and logo.svg control appearance.
- Test the scheduling engine with `node test.js`. No package installs are required for the engine tests.
- From the extracted folder, run `py -X utf8 build.py` on Windows or `python3 build.py` on other systems to refresh standalone/index.html after editing. This uses only Python's standard library.
- Optional interface tests use Node.js and jsdom 24. Run `npm install --no-save jsdom@24` and then `node checks/interfaces.cjs` after building. Only run these checks on trusted local code. They run the bundled scripts in a simulated web page.
- Try changing one input at a time and writing down a prediction before running a trial. Use checks/field-notes.md for your own observations.
