import { within } from "./within.js";

export const contains = (geoJSON, comparisonGeoJSON) =>
	within(comparisonGeoJSON, geoJSON);
