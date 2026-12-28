import assert from "node:assert/strict";
import test from "node:test";
import { arraysIntersectArrays } from "../index.js";

test("should exist", () => {
	assert.ok(arraysIntersectArrays);
});
