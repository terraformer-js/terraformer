import { arraysIntersectArrays, pointsEqual } from "@terraformer/common";
import { polygonContainsPoint } from "./polygon.js";
import { closedPolygon, coordinatesEqual, getParts } from "./util.js";

export const within = (geoJSON, comparisonGeoJSON) => {
	// if we are passed a feature, use the geometry inside instead
	if (geoJSON.type === "Feature") {
		geoJSON = geoJSON.geometry;
	}

	if (comparisonGeoJSON.type === "Feature") {
		comparisonGeoJSON = comparisonGeoJSON.geometry;
	}

	const parts = getParts(geoJSON);
	const comparisonParts = getParts(comparisonGeoJSON);

	// each part has to be inside of at least one part of the other geometry
	return (
		parts.length > 0 &&
		parts.every((part) =>
			comparisonParts.some((comparisonPart) =>
				partWithin(part, comparisonPart),
			),
		)
	);
};

/*
Internal: `within` for a Point, a LineString or a Polygon
*/
const partWithin = (geoJSON, comparisonGeoJSON) => {
	const { coordinates } = geoJSON;
	const comparison = comparisonGeoJSON.coordinates;

	if (!coordinates || !comparison) {
		return false;
	}

	if (geoJSON.type === "Point") {
		switch (comparisonGeoJSON.type) {
			// point.within(point) :: equality
			case "Point":
				return (
					coordinates.length === comparison.length &&
					pointsEqual(coordinates, comparison)
				);

			// point.within(linestring) :: equal to a vertex
			case "LineString":
				return comparison.some(
					(position) =>
						coordinates.length === position.length &&
						pointsEqual(coordinates, position),
				);

			case "Polygon":
				return polygonContainsPoint(comparison, coordinates);
		}
	}

	if (comparisonGeoJSON.type === "Polygon" && coordinates.length > 0) {
		// linestring.within(polygon)
		if (geoJSON.type === "LineString") {
			return (
				coordinates.every((position) =>
					polygonContainsPoint(comparison, position),
				) && !arraysIntersectArrays(coordinates, closedPolygon(comparison))
			);
		}

		// polygon.within(polygon)
		if (geoJSON.type === "Polygon") {
			return polygonWithinPolygon(coordinates, comparison);
		}
	}

	// default to false
	return false;
};

const polygonWithinPolygon = (coordinates, comparison) => {
	// check for equal polygons
	if (
		coordinates.length === comparison.length &&
		coordinates.every((ring, i) => coordinatesEqual(ring, comparison[i]))
	) {
		return true;
	}

	return (
		polygonContainsPoint(comparison, coordinates[0][0]) &&
		!arraysIntersectArrays(
			closedPolygon(coordinates),
			closedPolygon(comparison),
		) &&
		// a hole of the outer polygon must not be inside of the inner one
		!comparison
			.slice(1)
			.some((hole) => polygonContainsPoint(coordinates, hole[0]))
	);
};
