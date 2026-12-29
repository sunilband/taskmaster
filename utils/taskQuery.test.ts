import assert from "node:assert/strict";
import { test } from "node:test";
import { parseTaskQuery, taskHref } from "./taskQuery.ts";

test("defaults to the newest tasks first", () => {
  assert.deepEqual(parseTaskQuery({}), {
    q: "", status: [], priority: [], hide: [], sort: "createdAt", descending: true, rows: 10, page: 1,
  });
});

test("drops values it does not know", () => {
  const query = parseTaskQuery({
    status: "Active,$where", priority: ["High", "Low"], hide: "task,desc", sort: "-password", rows: "9999", page: "-3",
  });
  assert.deepEqual(query.status, ["Active"]);
  assert.deepEqual(query.priority, ["High"]);
  assert.deepEqual(query.hide, ["desc"]);
  assert.equal(query.sort, "createdAt");
  assert.equal(query.rows, 10);
  assert.equal(query.page, 1);
});

test("reads sort direction", () => {
  assert.equal(parseTaskQuery({ sort: "priority" }).descending, false);
  assert.equal(parseTaskQuery({ sort: "-priority" }).descending, true);
});

test("changes one param and keeps the rest", () => {
  assert.equal(taskHref({ q: "a b", page: "2" }, { page: 3 }), "/tasks?q=a+b&page=3");
  assert.equal(taskHref({ q: "x" }, { q: "" }), "/tasks");
});
