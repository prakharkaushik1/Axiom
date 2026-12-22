const { JSDOM, VirtualConsole } = require("jsdom"),
  assert = require("node:assert/strict");
const html = require("fs").readFileSync(
  process.argv[2] || "standalone/index.html",
  "utf8",
);
const issues = [],
  virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => {
  issues.push(e.message);
  console.log(e.message, e.detail?.stack);
});
for (const url of [
  "https://example.test/Axiom/",
  "file:///C:/Downloads/index.html",
]) {
  const dom = new JSDOM(html, {
    url,
    runScripts: "dangerously",
    virtualConsole,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
    },
  });
  const w = dom.window,
    d = w.document;
  const q = (s) => {
    let a = d.querySelector(s);
    assert(a, s);
    return a;
  };
  const hit = (a, v = "") =>
    q(
      '[data-a="' + a + '"]' + (v !== "" ? '[data-val="' + v + '"]' : ""),
    ).click();
  const field = (s, v) => {
    let elem = q(s);
    elem.value = v;
    elem.dispatchEvent(new w.Event("input", { bubbles: true }));
    elem.dispatchEvent(new w.Event("change", { bubbles: true }));
  };
  const submit = () => {
    let form = q("dialog form");
    assert(
      form.checkValidity(),
      [...form.elements]
        .filter((x) => !x.checkValidity())
        .map((x) => x.name + " " + x.validationMessage)
        .join(),
    );
    form.requestSubmit();
    assert(!q("dialog").open);
  };
  const text = (s) => q(s).textContent;
  hit("nav", 3);
  hit("stress");
  assert.match(text(".chosen"), /Quadratic equations · 30m short/);
  hit("experiment");
  assert.equal(d.querySelectorAll("tbody tr").length, 3);
  console.log(url, text("tbody"));
  hit("method", "deadline");
  assert.match(text(".chosen"), /Cell biology review · 30m short/);
  hit("method", "priority");
  hit("weights");
  field("#w1", 0);
  submit();
  hit("nav", 0);
  hit("score");
  assert.match(text("dialog"), /Difficulty/);
  hit("close");
  hit("availability");
  field('[name="b0"]', 185);
  assert(!q("dialog form").checkValidity());
  field('[name="b0"]', 90);
  submit();
  assert.match(text(".strip"), /1h 30m study/);
  hit("new");
  field("#title", "Test <h1>");
  field("#subject", "Spanish & Art");
  field("#difficulty", "5");
  field("#grade", "86.5");
  field("#goal", "95");
  field("#weight", 12);
  submit();
  hit("nav", 1);
  assert.match(text("#app"), /Test <h1>/);
  assert.equal(d.querySelectorAll("#app h1").length, 1);
  assert.match(text("#app"), /Spanish & Art/);
  hit("nav", 4);
  hit("record");
  field("#estimate", 20);
  field("#actual", 25);
  submit();
  assert.match(text("main"), /25m spent/);
  hit("nav", 0);
  assert.match(text(".strip"), /1h 5m study/);
  hit("undo");
  assert.match(text(".strip"), /1h 30m study/);
  hit("finish");
  submit();
  hit("nav", 4);
  assert.match(text("#app"), /Session history/);
  hit("settings");
  hit("empty");
  submit();
  assert.match(text(".daypanel"), /No sessions/);
  hit("new");
  field("#title", "Test");
  field("#subject", "__proto__");
  submit();
  assert.match(text("main"), /__proto__/);
  hit("settings");
  hit("sample");
  submit();
  hit("lab");
  hit("boundary");
  assert.equal(q("#slider").value, "70");
  hit("less");
  assert.match(text("main"), /Quadratic equations needs 30m more/);
  hit("apply");
  assert.match(text(".alert"), /30m/);
  assert.deepEqual(issues, []);
  dom.window.close();
}
console.log("Interaction checks passed");
