Esri welcomes contributions from anyone and everyone. Please see our [guidelines for contributing](https://github.com/esri/contributing).

## Benchmarks

`npm run benchmark` prints how long the main functions take. To compare your changes with another checkout, build both with `npm run build` and pass its folder:

```bash
npm run benchmark -- ../path/to/other/checkout
```

Pull requests that change a package get this comparison as a comment.

## Publishing a release

1. Update CHANGELOG.md manually
1. `npm test` to ensure all is well
1. `npm run doc` shouldn't result in any changed files
1. `npm run release`

under the hood, this will call `lerna publish`. you'll get a chance to specify `patch | minor | major` and only the packages that have changed since last time will be published.
