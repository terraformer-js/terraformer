import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Since Rollup runs inside each package
 * we can just pull values from the package.json we are bundling.
 */
const pkgPath = path.join(process.cwd(), 'package.json');
const { name, license, version } = JSON.parse(readFileSync(pkgPath, 'utf8'));

const banner = `/* @preserve
* ${name} - v${version} - ${license}
* Copyright (c) 2012-${new Date().getFullYear()} Environmental Systems Research Institute, Inc.
* ${new Date().toString()}
*/`;

/**
 * and dig out its name.
 */
const sanitizedName = name.replace('@terraformer/', 't-');

export default {
  input: 'src/index.js', // resolved by our plugin
  output: {
    file: `./dist/${sanitizedName}.js`,
    banner,
    format: 'esm',
    name: 'Terraformer',
    extend: true
  }
};
