import assert from "node:assert/strict";
import test from "node:test";
import { arcgisToGeoJSON } from "../src/index.js";

test("should exist", () => {
	assert.ok(arcgisToGeoJSON);
});

test("should parse an ArcGIS Point in a GeoJSON Point", () => {
	const input = {
		x: -66.796875,
		y: 20.0390625,
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [-66.796875, 20.0390625]);
});

test("should parse an ArcGIS Point in a GeoJSON Point and include z values", () => {
	const input = {
		x: -66.796875,
		y: 20.0390625,
		z: 1,
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [-66.796875, 20.0390625, 1]);
});

test("should parse an ArcGIS Null Island in a GeoJSON Point", () => {
	const input = {
		x: 0,
		y: 0,
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [0, 0]);
});

test("should not pass along geometry when nothing valid is encountered in input", () => {
	const input = {
		geometry: {
			x: "NaN",
			y: "NaN",
		},
		attributes: {
			foo: "bar",
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.properties.foo, "bar");
	assert.deepStrictEqual(output.geometry, null);
});

test("should parse an ArcGIS Polyline in a GeoJSON LineString", () => {
	const input = {
		paths: [
			[
				[6.6796875, 47.8125],
				[-65.390625, 52.3828125],
				[-52.3828125, 42.5390625],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[6.6796875, 47.8125],
		[-65.390625, 52.3828125],
		[-52.3828125, 42.5390625],
	]);
});

test("should parse an ArcGIS Polyline in a GeoJSON LineString and include z values", () => {
	const input = {
		paths: [
			[
				[6.6796875, 47.8125, 1],
				[-65.390625, 52.3828125, 1],
				[-52.3828125, 42.5390625, 1],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[6.6796875, 47.8125, 1],
		[-65.390625, 52.3828125, 1],
		[-52.3828125, 42.5390625, 1],
	]);
});

test("should drop m values when parsing an ArcGIS Polyline with hasM", () => {
	const input = {
		hasM: true,
		paths: [
			[
				[97.1, 32.8, 5],
				[98.6, 31, 6],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[97.1, 32.8],
		[98.6, 31],
	]);
});

test("should keep z values and drop m values when parsing an ArcGIS Polyline with hasZ and hasM", () => {
	const input = {
		hasZ: true,
		hasM: true,
		paths: [
			[
				[97.1, 32.8, 100, 5],
				[98.6, 31, 110, 6],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[97.1, 32.8, 100],
		[98.6, 31, 110],
	]);
});

test("should drop m values when parsing an ArcGIS Multipoint with hasM", () => {
	const input = {
		hasM: true,
		points: [
			[10, 42, 9],
			[11, 43, 10],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[10, 42],
		[11, 43],
	]);
});

test("should drop m values when parsing an ArcGIS Polygon with hasM", () => {
	const input = {
		hasM: true,
		rings: [
			[
				[0, 0, 1],
				[0, 10, 2],
				[10, 10, 3],
				[10, 0, 4],
				[0, 0, 1],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[0, 0],
			[10, 0],
			[10, 10],
			[0, 10],
			[0, 0],
		],
	]);
});

test("should drop m values of features when an ArcGIS feature set has hasM", () => {
	const input = {
		geometryType: "esriGeometryPolyline",
		hasM: true,
		spatialReference: {
			wkid: 4326,
		},
		features: [
			{
				attributes: {
					OBJECTID: 1,
				},
				geometry: {
					paths: [
						[
							[1, 2, 7],
							[3, 4, 8],
						],
					],
					spatialReference: {
						wkid: 4326,
					},
				},
			},
		],
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.features[0].geometry.coordinates, [
		[1, 2],
		[3, 4],
	]);
});

test("should keep z values and drop m values of features when an ArcGIS feature set has hasZ and hasM", () => {
	const input = {
		geometryType: "esriGeometryPolyline",
		hasZ: true,
		hasM: true,
		spatialReference: {
			wkid: 4326,
		},
		features: [
			{
				attributes: {
					OBJECTID: 1,
				},
				geometry: {
					paths: [
						[
							[1, 2, 3, 4],
							[5, 6, 7, 8],
						],
					],
					spatialReference: {
						wkid: 4326,
					},
				},
			},
		],
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.features[0].geometry.coordinates, [
		[1, 2, 3],
		[5, 6, 7],
	]);
});

test("should parse an ArcGIS Polygon in a GeoJSON Polygon", () => {
	const input = {
		rings: [
			[
				[41.8359375, 71.015625],
				[56.953125, 33.75],
				[21.796875, 36.5625],
				[41.8359375, 71.015625],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[41.8359375, 71.015625],
			[21.796875, 36.5625],
			[56.953125, 33.75],
			[41.8359375, 71.015625],
		],
	]);

	assert.strictEqual(output.type, "Polygon");
});

test("should parse an ArcGIS Polygon in a GeoJSON Polygon and include z values", () => {
	const input = {
		rings: [
			[
				[41.8359375, 71.015625, 1],
				[56.953125, 33.75, 1],
				[21.796875, 36.5625, 1],
				[41.8359375, 71.015625, 1],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[41.8359375, 71.015625, 1],
			[21.796875, 36.5625, 1],
			[56.953125, 33.75, 1],
			[41.8359375, 71.015625, 1],
		],
	]);

	assert.strictEqual(output.type, "Polygon");
});

test("should close rings when parsing an ArcGIS Polygon in a GeoJSON Polygon", () => {
	const input = {
		rings: [
			[
				[41.8359375, 71.015625],
				[56.953125, 33.75],
				[21.796875, 36.5625],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[41.8359375, 71.015625],
			[21.796875, 36.5625],
			[56.953125, 33.75],
			[41.8359375, 71.015625],
		],
	]);

	assert.strictEqual(output.type, "Polygon");
});

test("should parse an ArcGIS Multipoint in a GeoJSON MultiPoint", () => {
	const input = {
		points: [
			[41.8359375, 71.015625],
			[56.953125, 33.75],
			[21.796875, 36.5625],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[41.8359375, 71.015625],
		[56.953125, 33.75],
		[21.796875, 36.5625],
	]);
});

test("should parse an ArcGIS Polyline in a GeoJSON MultiLineString", () => {
	const input = {
		paths: [
			[
				[41.8359375, 71.015625],
				[56.953125, 33.75],
			],
			[
				[21.796875, 36.5625],
				[41.8359375, 71.015625],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[41.8359375, 71.015625],
			[56.953125, 33.75],
		],
		[
			[21.796875, 36.5625],
			[41.8359375, 71.015625],
		],
	]);
});

test("should parse an ArcGIS Polygon in a GeoJSON MultiPolygon", () => {
	const input = {
		rings: [
			[
				[-122.63, 45.52],
				[-122.57, 45.53],
				[-122.52, 45.5],
				[-122.49, 45.48],
				[-122.64, 45.49],
				[-122.63, 45.52],
				[-122.63, 45.52],
			],
			[
				[-83, 35],
				[-74, 35],
				[-74, 41],
				[-83, 41],
				[-83, 35],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	const expected = [
		[
			[
				[-122.63, 45.52],
				[-122.63, 45.52],
				[-122.64, 45.49],
				[-122.49, 45.48],
				[-122.52, 45.5],
				[-122.57, 45.53],
				[-122.63, 45.52],
			],
		],
		[
			[
				[-83, 35],
				[-74, 35],
				[-74, 41],
				[-83, 41],
				[-83, 35],
			],
		],
	];

	assert.deepStrictEqual(output.coordinates, expected);
	assert.strictEqual(output.type, "MultiPolygon");
});

test("should strip invalid rings when converting ArcGIS Polygons to GeoJSON", () => {
	const input = {
		rings: [
			[
				[-122.63, 45.52],
				[-122.57, 45.53],
				[-122.52, 45.5],
				[-122.49, 45.48],
				[-122.64, 45.49],
				[-122.63, 45.52],
				[-122.63, 45.52],
			],
			[
				[-83, 35],
				[-74, 35],
				[-83, 35],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[-122.63, 45.52],
			[-122.63, 45.52],
			[-122.64, 45.49],
			[-122.49, 45.48],
			[-122.52, 45.5],
			[-122.57, 45.53],
			[-122.63, 45.52],
		],
	]);
	assert.strictEqual(output.type, "Polygon");
});

test("should skip empty rings when converting ArcGIS Polygons to GeoJSON", () => {
	const input = {
		rings: [
			[],
			[
				[-122.63, 45.52],
				[-122.57, 45.53],
				[-122.52, 45.5],
				[-122.49, 45.48],
				[-122.63, 45.52],
			],
		],
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output, {
		type: "Polygon",
		coordinates: [
			[
				[-122.63, 45.52],
				[-122.49, 45.48],
				[-122.52, 45.5],
				[-122.57, 45.53],
				[-122.63, 45.52],
			],
		],
	});
});

test("should properly close rings when converting an ArcGIS Polygon in a GeoJSON MultiPolygon", () => {
	const input = {
		rings: [
			[
				[-122.63, 45.52],
				[-122.57, 45.53],
				[-122.52, 45.5],
				[-122.49, 45.48],
				[-122.64, 45.49],
			],
			[
				[-83, 35],
				[-74, 35],
				[-74, 41],
				[-83, 41],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[
				[-122.63, 45.52],
				[-122.64, 45.49],
				[-122.49, 45.48],
				[-122.52, 45.5],
				[-122.57, 45.53],
				[-122.63, 45.52],
			],
		],
		[
			[
				[-83, 35],
				[-74, 35],
				[-74, 41],
				[-83, 41],
				[-83, 35],
			],
		],
	]);

	assert.strictEqual(output.type, "MultiPolygon");
});

test("should parse an ArcGIS MultiPolygon with holes to a GeoJSON MultiPolygon", () => {
	const input = {
		type: "Polygon",
		rings: [
			[
				[-100.74462180954974, 39.95017165502381],
				[-94.50439384003792, 39.91647453608879],
				[-94.41650267263967, 34.89313438177965],
				[-100.78856739324887, 34.85708140996771],
				[-100.74462180954974, 39.95017165502381],
			],
			[
				[-99.68993678392353, 39.341088433448896],
				[-99.68993678392353, 38.24507658785885],
				[-98.67919734199646, 37.86444431771113],
				[-98.06395917020868, 38.210554846669694],
				[-98.06395917020868, 39.341088433448896],
				[-99.68993678392353, 39.341088433448896],
			],
			[
				[-96.83349180978595, 37.23732027507514],
				[-97.31689323047635, 35.967330282988534],
				[-96.5698183075912, 35.57512048069255],
				[-95.42724211456674, 36.357601429255965],
				[-96.83349180978595, 37.23732027507514],
			],
			[
				[-101.4916967324349, 38.24507658785885],
				[-101.44775114873578, 36.073960493943744],
				[-103.95263145328033, 36.03843312329154],
				[-103.68895795108557, 38.03770050767439],
				[-101.4916967324349, 38.24507658785885],
			],
		],
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[
				[-100.74462180954974, 39.95017165502381],
				[-100.78856739324887, 34.85708140996771],
				[-94.41650267263967, 34.89313438177965],
				[-94.50439384003792, 39.91647453608879],
				[-100.74462180954974, 39.95017165502381],
			],
			[
				[-96.83349180978595, 37.23732027507514],
				[-95.42724211456674, 36.357601429255965],
				[-96.5698183075912, 35.57512048069255],
				[-97.31689323047635, 35.967330282988534],
				[-96.83349180978595, 37.23732027507514],
			],
			[
				[-99.68993678392353, 39.341088433448896],
				[-98.06395917020868, 39.341088433448896],
				[-98.06395917020868, 38.210554846669694],
				[-98.67919734199646, 37.86444431771113],
				[-99.68993678392353, 38.24507658785885],
				[-99.68993678392353, 39.341088433448896],
			],
		],
		[
			[
				[-101.4916967324349, 38.24507658785885],
				[-103.68895795108557, 38.03770050767439],
				[-103.95263145328033, 36.03843312329154],
				[-101.44775114873578, 36.073960493943744],
				[-101.4916967324349, 38.24507658785885],
			],
		],
	]);

	assert.strictEqual(output.type, "MultiPolygon");
});

test("should still parse holes outside the outer rings", () => {
	const input = {
		rings: [
			[
				[-122.45, 45.63],
				[-122.45, 45.68],
				[-122.39, 45.68],
				[-122.39, 45.63],
				[-122.45, 45.63],
			],
			[
				[-122.46, 45.64],
				[-122.4, 45.64],
				[-122.4, 45.66],
				[-122.46, 45.66],
				[-122.46, 45.64],
			],
		],
	};

	const output = arcgisToGeoJSON(input);

	const expected = [
		[
			[-122.45, 45.63],
			[-122.39, 45.63],
			[-122.39, 45.68],
			[-122.45, 45.68],
			[-122.45, 45.63],
		],
		[
			[-122.46, 45.64],
			[-122.46, 45.66],
			[-122.4, 45.66],
			[-122.4, 45.64],
			[-122.46, 45.64],
		],
	];

	assert.deepStrictEqual(output.coordinates, expected);
});

test("should parse an ArcGIS Feature into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			foo: "bar",
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.geometry.coordinates, [
		[
			[41.8359375, 71.015625],
			[21.796875, 36.5625],
			[56.953125, 33.75],
			[41.8359375, 71.015625],
		],
	]);

	assert.strictEqual(output.geometry.type, "Polygon");
});

test("should convert ArcGIS JSON with an array of ArcGIS Features into a GeoJSON FeatureCollection", () => {
	const input = {
		displayFieldName: "prop0",
		fieldAliases: { prop0: "prop0" },
		geometryType: "esriGeometryPolygon",
		fields: [
			{
				name: "prop0",
				type: "esriFieldTypeString",
				alias: "prop0",
				length: 20,
			},
			{
				name: "OBJECTID",
				type: "esriFieldTypeOID",
				alias: "OBJECTID",
			},
			{
				name: "FID",
				type: "esriFieldTypeDouble",
				alias: "FID",
			},
		],
		spatialReference: { wkid: 4326 },
		features: [
			{
				geometry: {
					x: 102,
					y: 0.5,
				},
				attributes: {
					prop0: "value0",
					OBJECTID: 0,
					FID: 0,
				},
			},
			{
				geometry: {
					paths: [
						[
							[102, 0],
							[103, 1],
							[104, 0],
							[105, 1],
						],
					],
				},
				attributes: {
					prop0: null,
					OBJECTID: null,
					FID: 1,
				},
			},
			{
				geometry: {
					rings: [
						[
							[100, 0],
							[100, 1],
							[101, 1],
							[101, 0],
							[100, 0],
						],
					],
				},
				attributes: {
					prop0: null,
					OBJECTID: 2,
					FID: 30.25,
				},
			},
		],
	};

	const output = arcgisToGeoJSON(input, "prop0");

	assert.deepStrictEqual(output, {
		type: "FeatureCollection",
		features: [
			{
				type: "Feature",
				geometry: {
					type: "Point",
					coordinates: [102.0, 0.5],
				},
				properties: {
					prop0: "value0",
					OBJECTID: 0,
					FID: 0,
				},
				id: "value0",
			},
			{
				type: "Feature",
				geometry: {
					type: "LineString",
					coordinates: [
						[102.0, 0.0],
						[103.0, 1.0],
						[104.0, 0.0],
						[105.0, 1.0],
					],
				},
				properties: {
					prop0: null,
					OBJECTID: null,
					FID: 1,
				},
				id: 1,
			},
			{
				type: "Feature",
				geometry: {
					type: "Polygon",
					coordinates: [
						[
							[100.0, 0.0],
							[101.0, 0.0],
							[101.0, 1.0],
							[100.0, 1.0],
							[100.0, 0.0],
						],
					],
				},
				properties: {
					prop0: null,
					OBJECTID: 2,
					FID: 30.25,
				},
				id: 2,
			},
		],
	});
});

test("should parse an ArcGIS Feature w/ OBJECTID into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			OBJECTID: 123,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.strictEqual(output.id, 123);
});

test("should parse an ArcGIS Feature w/ FID into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			FID: 123,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.strictEqual(output.id, 123);
});

test("should parse an ArcGIS Feature w/ a custom id into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			FooId: 123,
		},
	};

	const output = arcgisToGeoJSON(input, "FooId");

	assert.strictEqual(output.id, 123);
});

test("should parse an ArcGIS Feature w/ empty attributes into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.geometry.coordinates, [
		[
			[41.8359375, 71.015625],
			[21.796875, 36.5625],
			[56.953125, 33.75],
			[41.8359375, 71.015625],
		],
	]);

	assert.strictEqual(output.geometry.type, "Polygon");
});

test("should parse an ArcGIS Feature w/ no attributes into a GeoJSON Feature", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.strictEqual(output.geometry.type, "Polygon");
	assert.strictEqual(output.properties, null);
	assert.deepStrictEqual(output.geometry.coordinates, [
		[
			[41.8359375, 71.015625],
			[21.796875, 36.5625],
			[56.953125, 33.75],
			[41.8359375, 71.015625],
		],
	]);
});

test("should parse an ArcGIS Feature w/ no geometry into a GeoJSON Feature", () => {
	const input = {
		attributes: {
			foo: "bar",
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.geometry, null);
	assert.deepStrictEqual(output.properties.foo, "bar");
});

test("should not allow GeoJSON Feature with id field that is not string or number", () => {
	const input = {
		geometry: {
			x: -66.796875,
			y: 20.0390625,
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			OBJECTID: 123,
			some_field: {
				"not an number": "or a string",
			},
		},
	};

	const output = arcgisToGeoJSON(input, "some_field");

	// 'some_field' isn't a number - fallback to OBJECTID
	assert.strictEqual(output.id, 123);
});

test("should use a custom field value and not OBJECTID for an id when both are present", () => {
	const input = {
		geometry: {
			x: -66.796875,
			y: 20.0390625,
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			OBJECTID: 123,
			otherIdField: 456,
		},
	};

	const output = arcgisToGeoJSON(input, "otherIdField");

	// 'some_field' isn't a number - fallback to OBJECTID
	assert.strictEqual(output.id, 456);
});

test("should not allow GeoJSON Feature with id: undefined", () => {
	const input = {
		geometry: {
			x: -66.796875,
			y: 20.0390625,
			spatialReference: {
				wkid: 4326,
			},
		},
		// no 'OBJECTID' or 'FID' in 'attributes'
		attributes: {
			foo: "bar",
		},
	};

	const output = arcgisToGeoJSON(input);

	// output should not have an id key
	assert.strictEqual(true, !("id" in output));
});

test("should log warning when converting SRID other than 4326 without CRS attribute", () => {
	const input = {
		x: 392917.31,
		y: 298521.34,
		spatialReference: {
			wkid: 27700,
		},
	};

	// mock out console.warn so we can test logging a warning
	console.warn = (text) => {
		assert.strictEqual(
			true,
			text.indexOf("Object converted in non-standard crs") !== -1,
		);
	};
	const output = arcgisToGeoJSON(input);

	// output should not have a crs key
	assert.strictEqual(true, !("crs" in output));
	assert.deepStrictEqual(output.coordinates, [392917.31, 298521.34]);
});

test("should not modify the original ArcGIS Geometry", () => {
	const input = {
		geometry: {
			rings: [
				[
					[41.8359375, 71.015625],
					[56.953125, 33.75],
					[21.796875, 36.5625],
					[41.8359375, 71.015625],
				],
			],
			spatialReference: {
				wkid: 4326,
			},
		},
		attributes: {
			foo: "bar",
		},
	};

	const original = JSON.stringify(input);

	arcgisToGeoJSON(input);

	assert.strictEqual(original, JSON.stringify(input));
});

test("should parse an ArcGIS Extent into a Terraformer GeoJSON Polygon", () => {
	const input = {
		xmax: -35.5078125,
		ymax: 41.244772343082076,
		xmin: -13.7109375,
		ymin: 54.36775852406841,
		spatialReference: {
			wkid: 4326,
		},
	};

	const output = arcgisToGeoJSON(input);

	assert.deepStrictEqual(output.coordinates, [
		[
			[-35.5078125, 41.244772343082076],
			[-13.7109375, 41.244772343082076],
			[-13.7109375, 54.36775852406841],
			[-35.5078125, 54.36775852406841],
			[-35.5078125, 41.244772343082076],
		],
	]);
	assert.strictEqual(output.type, "Polygon");
});
