import assert from "node:assert/strict";
import test from "node:test";
import { geojsonToWKT, wktToGeoJSON } from "../src/index.js";

test("should exist", () => {
	assert.ok(geojsonToWKT);
});

test("should turn a GeoJSON Point into WKT", () => {
	const input = {
		type: "Point",
		coordinates: [30, 10],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POINT (30 10)");
});

test("should convert a POINT with Z", () => {
	const input = {
		type: "Point",
		coordinates: [30, 10, 10],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POINT Z (30 10 10)");
});

test("should convert a POINT with M (nonstandard)", () => {
	const input = {
		properties: { m: true },
		type: "Point",
		coordinates: [30, 10, 10],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POINT M (30 10 10)");
});

test("should convert a POINT with Z and M", () => {
	const input = {
		type: "Point",
		coordinates: [30, 10, 10, 12],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POINT ZM (30 10 10 12)");
});

test("should convert an empty POINT", () => {
	const input = {
		type: "Point",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POINT EMPTY");
});

test("should convert a POLYGON", () => {
	const input = {
		type: "Polygon",
		coordinates: [
			[
				[30, 10],
				[20, 20],
				[30, 20],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POLYGON ((30 10, 20 20, 30 20))");
});

test("should convert a POLYGON with Z", () => {
	const input = {
		type: "Polygon",
		coordinates: [
			[
				[30, 10, 1],
				[20, 20, 2],
				[30, 20, 3],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POLYGON Z ((30 10 1, 20 20 2, 30 20 3))");
});

test("should convert a POLYGON with ZM", () => {
	const input = {
		type: "Polygon",
		coordinates: [
			[
				[30, 10, 1, 3],
				[20, 20, 2, 2],
				[30, 20, 3, 1],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"POLYGON ZM ((30 10 1 3, 20 20 2 2, 30 20 3 1))",
	);
});

test("should convert a POLYGON with M (nonstandard)", () => {
	const input = {
		properties: { m: true },
		type: "Polygon",
		coordinates: [
			[
				[30, 10, 1],
				[20, 20, 2],
				[30, 20, 3],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POLYGON M ((30 10 1, 20 20 2, 30 20 3))");
});

test("should convert an EMPTY POLYGON", () => {
	const input = {
		type: "Polygon",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "POLYGON EMPTY");
});

test("should convert a MULTIPOINT", () => {
	const input = {
		type: "MultiPoint",
		coordinates: [
			[30, 10],
			[20, 20],
			[30, 20],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTIPOINT (30 10, 20 20, 30 20)");
});

test("should convert a MULTIPOINT with Z", () => {
	const input = {
		type: "MultiPoint",
		coordinates: [
			[30, 10, 1],
			[20, 20, 2],
			[30, 20, 3],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTIPOINT Z (30 10 1, 20 20 2, 30 20 3)");
});

test("should convert a MULTIPOINT with ZM", () => {
	const input = {
		type: "MultiPoint",
		coordinates: [
			[30, 10, 1, 2],
			[20, 20, 3, 4],
			[30, 20, 5, 6],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTIPOINT ZM (30 10 1 2, 20 20 3 4, 30 20 5 6)",
	);
});

test("should convert a MULTIPOINT with M (nonstandard)", () => {
	const input = {
		properties: { m: true },
		type: "MultiPoint",
		coordinates: [
			[30, 10, 1],
			[20, 20, 2],
			[30, 20, 3],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTIPOINT M (30 10 1, 20 20 2, 30 20 3)");
});

test("should convert an EMPTY MULTIPOINT", () => {
	const input = {
		type: "MultiPoint",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTIPOINT EMPTY");
});

test("should convert a LINESTRING with Z", () => {
	const input = {
		type: "LineString",
		coordinates: [
			[30, 10, 2],
			[20, 20, 1],
			[30, 20, 0],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "LINESTRING Z (30 10 2, 20 20 1, 30 20 0)");
});

test("should convert a LINESTRING with ZM", () => {
	const input = {
		type: "LineString",
		coordinates: [
			[30, 10, 1, 2],
			[20, 20, 3, 4],
			[30, 20, 5, 6],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"LINESTRING ZM (30 10 1 2, 20 20 3 4, 30 20 5 6)",
	);
});

test("should convert a LINESTRING with M (nonstandard)", () => {
	const input = {
		properties: { m: true },
		type: "LineString",
		coordinates: [
			[30, 10, 1],
			[20, 20, 2],
			[30, 20, 3],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "LINESTRING M (30 10 1, 20 20 2, 30 20 3)");
});

test("should convert an empty LINESTRING", () => {
	const input = {
		type: "LineString",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "LINESTRING EMPTY");
});

test("should convert a LINESTRING", () => {
	const input = {
		type: "LineString",
		coordinates: [
			[30, 10],
			[20, 20],
			[30, 20],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "LINESTRING (30 10, 20 20, 30 20)");
});

test("should convert a MULTILINESTRING", () => {
	const input = {
		type: "MultiLineString",
		coordinates: [
			[
				[30, 10],
				[20, 20],
				[30, 20],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTILINESTRING ((30 10, 20 20, 30 20))");
});

test("should convert a MULTILINESTRING with Z", () => {
	const input = {
		type: "MultiLineString",
		coordinates: [
			[
				[30, 10, 1],
				[20, 20, 2],
				[30, 20, 3],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTILINESTRING Z ((30 10 1, 20 20 2, 30 20 3))",
	);
});

test("should convert a MULTILINESTRING with Z and M", () => {
	const input = {
		type: "MultiLineString",
		coordinates: [
			[
				[30, 10, 1, 2],
				[20, 20, 3, 4],
				[30, 20, 5, 6],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTILINESTRING ZM ((30 10 1 2, 20 20 3 4, 30 20 5 6))",
	);
});

test("should convert a MULTILINESTRING with M (nonstandard)", () => {
	const input = {
		properties: { m: true },
		type: "MultiLineString",
		coordinates: [
			[
				[30, 10, 1],
				[20, 20, 2],
				[30, 20, 3],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTILINESTRING M ((30 10 1, 20 20 2, 30 20 3))",
	);
});

test("should convert an empty MULTILINESTRING", () => {
	const input = {
		type: "MultiLineString",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTILINESTRING EMPTY");
});

test("should convert a MULTIPOLYGON", () => {
	const input = {
		type: "MultiPolygon",
		coordinates: [
			[
				[
					[102.0, 2.0],
					[103.0, 2.0],
					[103.0, 3.0],
					[102.0, 3.0],
					[102.0, 2.0],
				],
			],
			[
				[
					[100.0, 0.0],
					[101.0, 0.0],
					[101.0, 1.0],
					[100.0, 1.0],
					[100.0, 0.0],
				],
				[
					[100.2, 0.2],
					[100.8, 0.2],
					[100.8, 0.8],
					[100.2, 0.8],
					[100.2, 0.2],
				],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTIPOLYGON (((102 2, 103 2, 103 3, 102 3, 102 2)), ((100 0, 101 0, 101 1, 100 1, 100 0), (100.2 0.2, 100.8 0.2, 100.8 0.8, 100.2 0.8, 100.2 0.2)))",
	);
});

test("should convert a MULTIPOLYGON with Z", () => {
	const input = {
		type: "MultiPolygon",
		coordinates: [
			[
				[
					[102.0, 2.0, 1],
					[103.0, 2.0, 2],
					[103.0, 3.0, 3],
					[102.0, 3.0, 4],
					[102.0, 2.0, 5],
				],
			],
			[
				[
					[100.0, 0.0],
					[101.0, 0.0],
					[101.0, 1.0],
					[100.0, 1.0],
					[100.0, 0.0],
				],
				[
					[100.2, 0.2],
					[100.8, 0.2],
					[100.8, 0.8],
					[100.2, 0.8],
					[100.2, 0.2],
				],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTIPOLYGON Z (((102 2 1, 103 2 2, 103 3 3, 102 3 4, 102 2 5)), ((100 0, 101 0, 101 1, 100 1, 100 0), (100.2 0.2, 100.8 0.2, 100.8 0.8, 100.2 0.8, 100.2 0.2)))",
	);
});

test("should convert a MULTIPOLYGON with Z and M", () => {
	const input = {
		type: "MultiPolygon",
		coordinates: [
			[
				[
					[102.0, 2.0, 1, 2],
					[103.0, 2.0, 3, 4],
					[103.0, 3.0, 5, 6],
					[102.0, 3.0, 7, 8],
					[102.0, 2.0, 9, 10],
				],
			],
			[
				[
					[100.0, 0.0],
					[101.0, 0.0],
					[101.0, 1.0],
					[100.0, 1.0],
					[100.0, 0.0],
				],
				[
					[100.2, 0.2],
					[100.8, 0.2],
					[100.8, 0.8],
					[100.2, 0.8],
					[100.2, 0.2],
				],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTIPOLYGON ZM (((102 2 1 2, 103 2 3 4, 103 3 5 6, 102 3 7 8, 102 2 9 10)), ((100 0, 101 0, 101 1, 100 1, 100 0), (100.2 0.2, 100.8 0.2, 100.8 0.8, 100.2 0.8, 100.2 0.2)))",
	);
});

test("should convert a MULTIPOLYGON with M (non standard)", () => {
	const input = {
		type: "MultiPolygon",
		properties: { m: true },
		coordinates: [
			[
				[
					[102.0, 2.0, 1],
					[103.0, 2.0, 2],
					[103.0, 3.0, 3],
					[102.0, 3.0, 4],
					[102.0, 2.0, 5],
				],
			],
			[
				[
					[100.0, 0.0],
					[101.0, 0.0],
					[101.0, 1.0],
					[100.0, 1.0],
					[100.0, 0.0],
				],
				[
					[100.2, 0.2],
					[100.8, 0.2],
					[100.8, 0.8],
					[100.2, 0.8],
					[100.2, 0.2],
				],
			],
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"MULTIPOLYGON M (((102 2 1, 103 2 2, 103 3 3, 102 3 4, 102 2 5)), ((100 0, 101 0, 101 1, 100 1, 100 0), (100.2 0.2, 100.8 0.2, 100.8 0.8, 100.2 0.8, 100.2 0.2)))",
	);
});

test("should convert an EMPTY MULTIPOLYGON", () => {
	const input = {
		type: "MultiPolygon",
		coordinates: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "MULTIPOLYGON EMPTY");
});

test("should convert a Geometry Collection", () => {
	const input = {
		type: "GeometryCollection",
		geometries: [
			{
				type: "Point",
				coordinates: [100.0, 0.0],
			},
			{
				type: "LineString",
				coordinates: [
					[101.0, 0.0],
					[102.0, 1.0],
				],
			},
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"GEOMETRYCOLLECTION(POINT (100 0), LINESTRING (101 0, 102 1))",
	);
});

test("should convert an empty GEOMETRYCOLLECTION", () => {
	const input = {
		type: "GeometryCollection",
		geometries: [],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(output, "GEOMETRYCOLLECTION EMPTY");
	assert.deepStrictEqual(wktToGeoJSON(output), input);
});

test("should convert an empty GEOMETRYCOLLECTION nested in another one", () => {
	const input = {
		type: "GeometryCollection",
		geometries: [
			{
				type: "Point",
				coordinates: [100.0, 0.0],
			},
			{
				type: "GeometryCollection",
				geometries: [],
			},
		],
	};

	const output = geojsonToWKT(input);

	assert.deepStrictEqual(
		output,
		"GEOMETRYCOLLECTION(POINT (100 0), GEOMETRYCOLLECTION EMPTY)",
	);
	assert.deepStrictEqual(wktToGeoJSON(output), input);
});

test("should fail a conversion on an unknown type", () => {
	const input = {
		type: "MultiPolygonLikeThingy",
		coordinates: [],
	};

	try {
		geojsonToWKT(input);
	} catch (err) {
		const error = err.toString();
		assert.deepStrictEqual(
			error,
			"Error: Unknown Type: MultiPolygonLikeThingy",
		);
	}
});
