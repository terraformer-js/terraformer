import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ring = (size, [x, y] = [0, 0], radius = 1, wobble = 0) => {
	const points = [];
	for (let i = 0; i < size - 1; i++) {
		const angle = (i / (size - 1)) * 2 * Math.PI;
		const r = radius * (1 + wobble * Math.sin(i * 7));
		points.push([x + r * Math.cos(angle), y + r * Math.sin(angle)]);
	}
	return [...points, points[0]];
};
const polygon = (...args) => ({
	type: "Polygon",
	coordinates: [ring(...args)],
});
const lineString = (...args) => ({
	type: "LineString",
	coordinates: ring(...args),
});

const large = () => polygon(10_000, [8, 47], 1, 0.1);
const many = () => ({
	type: "MultiPolygon",
	coordinates: Array.from({ length: 500 }, (_, i) => [
		ring(20, [(i % 25) * 3, Math.floor(i / 25) * 3], 1, 0.1),
	]),
});

const LARGE = "polygon with 10,000 points";
const MANY = "500 polygons with 20 points";

const load = (checkout, name) =>
	import(pathToFileURL(resolve(checkout, "packages", name, "src/index.js")));

export const loadBenchmarks = async (checkout) => {
	const { geojsonToWKT, wktToGeoJSON } = await load(checkout, "wkt");
	const { arcgisToGeoJSON, geojsonToArcGIS } = await load(checkout, "arcgis");
	const spatial = await load(checkout, "spatial");

	return [
		{
			name: `\`wktToGeoJSON\`: ${LARGE}`,
			fn: wktToGeoJSON,
			input: () => [geojsonToWKT(large())],
		},
		{
			name: `\`wktToGeoJSON\`: ${MANY}`,
			fn: wktToGeoJSON,
			input: () => [geojsonToWKT(many())],
		},
		{
			name: `\`geojsonToWKT\`: ${LARGE}`,
			fn: geojsonToWKT,
			input: () => [large()],
		},
		{
			name: `\`geojsonToWKT\`: ${MANY}`,
			fn: geojsonToWKT,
			input: () => [many()],
		},
		{
			name: `\`arcgisToGeoJSON\`: ${MANY}`,
			fn: arcgisToGeoJSON,
			input: () => [geojsonToArcGIS(many())],
		},
		{
			name: `\`geojsonToArcGIS\`: ${MANY}`,
			fn: geojsonToArcGIS,
			input: () => [many()],
		},
		{
			name: `\`calculateBounds\`: ${LARGE}`,
			fn: spatial.calculateBounds,
			input: () => [large()],
		},
		{
			name: `\`toMercator\`: ${LARGE}`,
			fn: spatial.toMercator,
			input: () => [large()],
		},
		{
			name: `\`toGeographic\`: ${LARGE}`,
			fn: spatial.toGeographic,
			input: () => [spatial.toMercator(large())],
		},
		{
			name: "`toCircle`: 1,000 steps",
			fn: spatial.toCircle,
			input: () => [[8, 47], 1000, 1000],
		},
		{
			name: `\`convexHull\`: ${MANY}`,
			fn: spatial.convexHull,
			input: () => [many()],
		},
		{
			name: "`isConvex`: 10,000 points",
			fn: spatial.isConvex,
			input: () => [ring(10_000)],
		},
		{
			name: `\`contains\`: ${LARGE}, point`,
			fn: spatial.contains,
			input: () => [large(), { type: "Point", coordinates: [8, 47] }],
		},
		{
			name: "`within`: two polygons with 500 points",
			fn: spatial.within,
			input: () => [polygon(500, [0, 0], 1), polygon(500, [0, 0], 2)],
		},
		{
			name: "`intersects`: two separate lines with 500 points",
			fn: spatial.intersects,
			input: () => [lineString(500, [0, 0]), lineString(500, [5, 0])],
		},
	];
};
