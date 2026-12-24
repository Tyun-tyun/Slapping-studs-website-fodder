/* Run: node tools/test-live-training.js
   Checks the sheet -> sessions conversion in js/live-training.js. */
"use strict";
var fs = require("fs"), assert = require("assert"), path = require("path");
var S = { state:{}, seed:{} };
var src = fs.readFileSync(path.join(__dirname, "..", "js", "live-training.js"), "utf8");
new Function("S", "window", "document", src)(S, undefined, undefined);

var H = "Day,Start,End,Group,Weeks,Note\r\n";
function T(name, fn){ fn(); console.log("ok  " + name); }

T("the club's real week", function(){
  var r = S.trainingFromCsv(H +
    "Monday,20:30,22:30,All groups,,\r\n" +
    "Wednesday,21:30,23:00,All groups,,\r\n" +
    "Friday,21:15,22:15,All groups,\"1,3,5\",\r\n");
  assert.strictEqual(r.length, 3);
  assert.deepStrictEqual(
    [r[0].day, r[0].t1, r[0].g1, r[0].len, r[0].rule],
    ["Monday", "20:30 - 22:30", "All groups", "2 hours", ""]);
  assert.strictEqual(r[1].len, "1.5 hours");
  assert.strictEqual(r[2].len, "1 hour \u00b7 1st, 3rd & 5th Friday of the month");
  assert.strictEqual(r[2].rule, "1,3,5");
});

T("same day twice becomes two slots on one ticket", function(){
  var r = S.trainingFromCsv(H +
    "Monday,20:00,21:00,Groups 1-3,,\n" +
    "Monday,21:00,22:30,Groups 4-6,,\n");
  assert.strictEqual(r.length, 1);
  assert.deepStrictEqual([r[0].g1, r[0].t1, r[0].g2, r[0].t2],
    ["Groups 1-3", "20:00 - 21:00", "Groups 4-6", "21:00 - 22:30"]);
  assert.strictEqual(r[0].len, "2.5 hours");
});

T("days come out Monday first whatever the row order", function(){
  var r = S.trainingFromCsv(H + "friday,21:00,22:00,All,,\nmonday,20:00,21:00,All,,\n");
  assert.deepStrictEqual(r.map(function(x){ return x.day; }), ["Monday", "Friday"]);
});

T("a bad row is skipped, the rest survive", function(){
  var r = S.trainingFromCsv(H + "Monday,8pm,22:30,All,,\nTuesday,20:00,19:00,All,,\nSunday,10:00,11:00,All,,\nWednesday,21:30,23:00,All,,\n");
  assert.deepStrictEqual(r.map(function(x){ return x.day; }), ["Wednesday", "Sunday"]);
});

T("times with a dot or one-digit hour are accepted", function(){
  var r = S.trainingFromCsv(H + "Monday,8.30,10:00,All,,\n");
  assert.strictEqual(r[0].t1, "08:30 - 10:00");
});

T("weeks: spaces, junk and out-of-range numbers", function(){
  var r = S.trainingFromCsv(H + "Friday,21:00,22:00,All,\"1, 3 ,x,9\",\n");
  assert.strictEqual(r[0].rule, "1,3");
  assert.ok(/1st & 3rd Friday of the month/.test(r[0].len));
});

T("note column lands after the length", function(){
  var r = S.trainingFromCsv(H + "Monday,20:00,21:00,All,,Bring a mouthguard\n");
  assert.strictEqual(r[0].len, "1 hour \u00b7 Bring a mouthguard");
});

T("columns can be reordered and extras ignored", function(){
  var r = S.trainingFromCsv("Comment,End,Day,Start,Group\nhi,21:00,Monday,20:00,All\n");
  assert.strictEqual(r[0].t1, "20:00 - 21:00");
});

T("quoted commas and blank lines", function(){
  var r = S.trainingFromCsv(H + "\nMonday,20:00,21:00,\"Beginners, mixed\",,\n\n");
  assert.strictEqual(r[0].g1, "Beginners, mixed");
});

T("garbage, html error page and empty input give []", function(){
  assert.deepStrictEqual(S.trainingFromCsv(""), []);
  assert.deepStrictEqual(S.trainingFromCsv("<!DOCTYPE html><html>Sign in</html>"), []);
  assert.deepStrictEqual(S.trainingFromCsv("a,b\n1,2\n"), []);
});

T("duration wording", function(){
  function len(a, b){ return S.trainingFromCsv(H + "Monday," + a + "," + b + ",All,,\n")[0].len; }
  assert.strictEqual(len("20:00", "20:45"), "45 minutes");
  assert.strictEqual(len("20:00", "21:15"), "1 h 15 min");
  assert.strictEqual(len("20:00", "21:00"), "1 hour");
});

T("short line for the hockey page", function(){
  var r = S.trainingFromCsv(H + "Monday,20:30,22:30,All,,\nFriday,21:15,22:15,All,\"1,3,5\",\n");
  assert.strictEqual(S.sessionsLine(r), "Mon 20:30, Fri 21:15 (1st, 3rd & 5th Friday)");
});

console.log("all passed");
