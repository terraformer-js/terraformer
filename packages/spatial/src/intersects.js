import { arraysIntersectArrays } from "@terraformer/common";

import { getParts, warn } from "./util.js";
import { within } from "./within.js";

const isPoint = (geoJSON) =>
	geoJSON.type === "Point" || geoJSON.type === "MultiPoint";

export const intersects = (geoJSON, comparisonGeoJSON) => {
	// if we are passed a feature, use the geometry inside instead
	if (geoJSON.type === "Feature") {
		geoJSON = geoJSON.geometry;
	}

	if (comparisonGeoJSON.type === "Feature") {
		comparisonGeoJSON = comparisonGeoJSON.geometry;
	}

	// it is enough if one part of a geometry intersects one part of the other one
	const comparisonParts = getParts(comparisonGeoJSON);
	if (
		getParts(geoJSON).some((part) =>
			comparisonParts.some(
				(comparisonPart) =>
					within(part, comparisonPart) || within(comparisonPart, part),
			),
		)
	) {
		return true;
	}

	if (!isPoint(geoJSON) && !isPoint(comparisonGeoJSON)) {
		return arraysIntersectArrays(
			geoJSON.coordinates,
			comparisonGeoJSON.coordinates,
		);
	}

	warn(
		"Type " +
			geoJSON.type +
			" to " +
			comparisonGeoJSON.type +
			" intersection is not supported by intersects",
	);
	return false;
};
