// Measures the median time per call, in milliseconds, of one benchmark for one checkout.
import { parentPort, workerData } from "node:worker_threads";
import { loadBenchmarks } from "./benchmarks.mjs";

const WARM_UP = 60;
const DURATION = 60;
const MIN_CALLS = 5;

const benchmarks = await loadBenchmarks(workerData.checkout);
const { fn, input } = benchmarks[workerData.index];
const args = input();

const time = () => {
	// Some functions change their input, so every call gets its own copy.
	const copy = structuredClone(args);
	const start = performance.now();
	fn(...copy);
	return performance.now() - start;
};

const warmUpEnd = performance.now() + WARM_UP;
while (performance.now() < warmUpEnd) time();

const times = [];
const end = performance.now() + DURATION;
while (performance.now() < end || times.length < MIN_CALLS) times.push(time());

times.sort((a, b) => a - b);
parentPort.postMessage(times[Math.floor(times.length / 2)]);
