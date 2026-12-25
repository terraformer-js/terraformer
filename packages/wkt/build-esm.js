import { readFileSync, writeFileSync } from "node:fs";
import jison from "jison";

const grammar = readFileSync("./src/wkt.yy", "utf8");
let wrapper = readFileSync("./src/wkt.js", "utf8");

const Parser = jison.Parser;
const parser = new Parser(grammar);

// generate source, ready to be written to disk using a jison fork to get a es module output: https://github.com/zaach/jison/pull/326
const parserSource = parser.generate({ moduleType: "es" });

wrapper = wrapper.replace(
	'"SOURCE";',
	`
// biome-ignore-all assist/source/organizeImports: this file is generated
// biome-ignore-all format: this file is generated
// biome-ignore-all lint: this file is generated

${parserSource}
`,
);
writeFileSync("./src/index.js", wrapper, "utf8");
