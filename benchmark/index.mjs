// Compares the speed of this checkout with another one and prints a Markdown table.
// Without another checkout, it prints the times of this one.
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { loadBenchmarks } from "./benchmarks.mjs";

const ROUNDS = 10;
const MIN_CHANGE = 0.1;

const script = new URL("measure.mjs", import.meta.url);
const head = fileURLToPath(new URL("..", import.meta.url));
const base = process.argv[2];

const checkouts = base ? [base, head] : [head];

const measure = async (checkout, index) => {
	// Benchmarks that share a JavaScript engine influence each other.
	const worker = new Worker(script, { workerData: { checkout, index } });
	const [time] = await once(worker, "message");
	await worker.terminate();
	return time;
};

const summarize = (times) => {
	times.sort((a, b) => a - b);
	const at = (share) => times[Math.round((times.length - 1) * share)];
	return { low: at(0.1), median: at(0.5), high: at(0.9) };
};
const format = (ms) => `${ms.toPrecision(3)} ms`;

const compare = (before, after) => {
	const change = after.median / before.median - 1;
	const rounded = Math.round(change * 100) || 0; // no "-0"
	const percent = `${rounded > 0 ? "+" : ""}${rounded}%`;
	if (change <= -MIN_CHANGE && after.high < before.low) return `${percent} ✅`;
	if (change >= MIN_CHANGE && after.low > before.high) return `${percent} ⚠️`;
	return percent;
};

const suites = await Promise.all(checkouts.map(loadBenchmarks));
const rows = [];
for (const [index, { name }] of suites.at(-1).entries()) {
	// A function that is new in this checkout doesn't exist in the other one.
	const exists = suites.map((suite) => Boolean(suite[index].fn));
	const times = checkouts.map(() => []);
	for (let round = 0; round < ROUNDS; round++) {
		// Taking turns spreads a slow phase of the machine over both checkouts.
		const order = [...checkouts.keys()];
		if (round % 2) order.reverse();
		for (const i of order) {
			if (exists[i]) times[i].push(await measure(checkouts[i], index));
		}
	}

	const after = summarize(times.at(-1));
	if (!base) {
		rows.push([name, format(after.median)]);
	} else if (!exists[0]) {
		rows.push([name, "", format(after.median), "new"]);
	} else {
		const before = summarize(times[0]);
		const change = compare(before, after);
		rows.push([name, format(before.median), format(after.median), change]);
	}
}

const header = base ? ["", "before", "after", "change"] : ["", "time per call"];
const line = (cells) => `| ${cells.join(" | ")} |`;
console.log(
	[
		"### Benchmark",
		"",
		line(header),
		line(header.map((_, i) => (i ? "--:" : ":--"))),
		...rows.map(line),
		"",
		`Median time per call in ${ROUNDS} runs on Node.js ${process.versions.node}.`,
		...(base
			? [
					`✅ faster and ⚠️ slower mark changes of at least ${MIN_CHANGE * 100}% that stand out from the variation between runs. Treat the others as noise.`,
				]
			: []),
	].join("\n"),
);
