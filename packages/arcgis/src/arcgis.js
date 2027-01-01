import {
	arrayIntersectsArray,
	coordinatesContainPoint,
} from "@terraformer/common";

import { closeRing, ringIsClockwise, shallowClone } from "./helpers.js";

const coordinatesContainCoordinates = (outer, inner) => {
	const intersects = arrayIntersectsArray(outer, inner);
	const contains = coordinatesContainPoint(outer, inner[0]);
	if (!intersects && contains) {
		return true;
	}
	return false;
};

// do any polygons in this array contain any other polygons in this array?
// used for checking for holes in arcgis rings
const convertRingsToGeoJSON = (rings) => {
	const outerRings = [];
	const holes = [];
	let x; // iterator
	let outerRing; // current outer ring being evaluated
	let hole; // current hole being evaluated

	// for each ring
	for (let r = 0; r < rings.length; r++) {
		const ring = closeRing(rings[r].slice(0));
		if (ring.length < 4) {
			continue;
		}
		// is this ring an outer ring? is it clockwise?
		if (ringIsClockwise(ring)) {
			const polygon = [ring.slice().reverse()]; // wind outer rings counterclockwise for RFC 7946 compliance
			outerRings.push(polygon); // push to outer rings
		} else {
			holes.push(ring.slice().reverse()); // wind inner rings clockwise for RFC 7946 compliance
		}
	}

	const uncontainedHoles = [];

	// while there are holes left...
	while (holes.length) {
		// pop a hole off out stack
		hole = holes.pop();

		// loop over all outer rings and see if they contain our hole.
		let contained = false;
		for (x = outerRings.length - 1; x >= 0; x--) {
			outerRing = outerRings[x][0];
			if (coordinatesContainCoordinates(outerRing, hole)) {
				// the hole is contained push it into our polygon
				outerRings[x].push(hole);
				contained = true;
				break;
			}
		}

		// ring is not contained in any outer ring
		// sometimes this happens https://github.com/Esri/esri-leaflet/issues/320
		if (!contained) {
			uncontainedHoles.push(hole);
		}
	}

	// if we couldn't match any holes using contains we can try intersects...
	while (uncontainedHoles.length) {
		// pop a hole off out stack
		hole = uncontainedHoles.pop();

		// loop over all outer rings and see if any intersect our hole.
		let intersects = false;

		for (x = outerRings.length - 1; x >= 0; x--) {
			outerRing = outerRings[x][0];
			if (arrayIntersectsArray(outerRing, hole)) {
				// the hole is contained push it into our polygon
				outerRings[x].push(hole);
				intersects = true;
				break;
			}
		}

		if (!intersects) {
			outerRings.push([hole.reverse()]);
		}
	}

	if (outerRings.length === 1) {
		return {
			type: "Polygon",
			coordinates: outerRings[0],
		};
	} else {
		return {
			type: "MultiPolygon",
			coordinates: outerRings,
		};
	}
};

const getId = (attributes, idAttribute) => {
	const keys = idAttribute
		? [idAttribute, "OBJECTID", "FID"]
		: ["OBJECTID", "FID"];
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i];
		if (
			key in attributes &&
			(typeof attributes[key] === "string" ||
				typeof attributes[key] === "number")
		) {
			return attributes[key];
		}
	}
	throw Error("No valid id attribute found");
};

// ArcGIS stores an m value after x, y and z when hasM is true. GeoJSON reads
// the third value of a position as z, so the m value has to be dropped
const withoutM = (positions, hasZ) =>
	positions.map((position) => position.slice(0, hasZ ? 3 : 2));

// the geometries of a feature set leave hasZ and hasM to the feature set
const withFeatureSetDimensions = (feature, featureSet) => {
	if (!featureSet.hasM || !feature.geometry) {
		return feature;
	}
	return {
		...feature,
		geometry: { hasZ: featureSet.hasZ, hasM: true, ...feature.geometry },
	};
};

export const arcgisToGeoJSON = (arcgis, idAttribute) => {
	let geojson = {};

	if (arcgis.features) {
		geojson.type = "FeatureCollection";
		geojson.features = [];
		for (let i = 0; i < arcgis.features.length; i++) {
			geojson.features.push(
				arcgisToGeoJSON(
					withFeatureSetDimensions(arcgis.features[i], arcgis),
					idAttribute,
				),
			);
		}
	}

	if (typeof arcgis.x === "number" && typeof arcgis.y === "number") {
		geojson.type = "Point";
		geojson.coordinates = [arcgis.x, arcgis.y];
		if (typeof arcgis.z === "number") {
			geojson.coordinates.push(arcgis.z);
		}
	}

	if (arcgis.points) {
		geojson.type = "MultiPoint";
		geojson.coordinates = arcgis.hasM
			? withoutM(arcgis.points, arcgis.hasZ)
			: arcgis.points.slice(0);
	}

	if (arcgis.paths) {
		const paths = arcgis.hasM
			? arcgis.paths.map((path) => withoutM(path, arcgis.hasZ))
			: arcgis.paths;
		if (paths.length === 1) {
			geojson.type = "LineString";
			geojson.coordinates = paths[0].slice(0);
		} else {
			geojson.type = "MultiLineString";
			geojson.coordinates = paths.slice(0);
		}
	}

	if (arcgis.rings) {
		geojson = convertRingsToGeoJSON(
			arcgis.hasM
				? arcgis.rings.map((ring) => withoutM(ring, arcgis.hasZ))
				: arcgis.rings.slice(0),
		);
	}

	if (
		typeof arcgis.xmin === "number" &&
		typeof arcgis.ymin === "number" &&
		typeof arcgis.xmax === "number" &&
		typeof arcgis.ymax === "number"
	) {
		geojson.type = "Polygon";
		geojson.coordinates = [
			[
				[arcgis.xmax, arcgis.ymax],
				[arcgis.xmin, arcgis.ymax],
				[arcgis.xmin, arcgis.ymin],
				[arcgis.xmax, arcgis.ymin],
				[arcgis.xmax, arcgis.ymax],
			],
		];
	}

	if (arcgis.geometry || arcgis.attributes) {
		geojson.type = "Feature";
		geojson.geometry = arcgis.geometry
			? arcgisToGeoJSON(arcgis.geometry)
			: null;
		geojson.properties = arcgis.attributes
			? shallowClone(arcgis.attributes)
			: null;
		if (arcgis.attributes) {
			try {
				geojson.id = getId(arcgis.attributes, idAttribute);
			} catch (_err) {
				// don't set an id
			}
		}
	}

	// if no valid geometry was encountered
	if (JSON.stringify(geojson.geometry) === JSON.stringify({})) {
		geojson.geometry = null;
	}

	if (arcgis.spatialReference?.wkid !== 4326) {
		console.warn(
			"Object converted in non-standard crs - " +
				JSON.stringify(arcgis.spatialReference),
		);
	}

	return geojson;
};
