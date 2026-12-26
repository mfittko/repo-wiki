import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRepositoryAnalysis, extractPackageMetadata } from '../src/repository-analysis.js';

test('extractPackageMetadata handles non-package files, valid package files, and invalid JSON', () => {
  assert.equal(extractPackageMetadata('src/index.ts', '{}'), null);
  assert.deepEqual(extractPackageMetadata('package.json', JSON.stringify({
    name: 'repo-wiki',
    scripts: {
      zeta: 'echo z',
      alpha: 'echo a',
      invalid: 123
    }
  })), {
    package_name: 'repo-wiki',
    package_scripts: {
      alpha: 'echo a',
      zeta: 'echo z'
    },
    package_script_sources: [
      { name: 'alpha', line: 1 },
      { name: 'zeta', line: 1 }
    ]
  });
  assert.deepEqual(extractPackageMetadata('package.json', '{ invalid json'), {
    package_name: null,
    package_scripts: {},
    package_script_sources: []
  });
});

test('buildRepositoryAnalysis resolves imports, deduplicates edges, and maps filename-affinity tests', () => {
  const cards = [
    {
      path: 'package.json',
      category: 'package',
      imports: [],
      package_name: 'repo-wiki',
      package_scripts: { test: 'node --test', build: 'tsc' }
    },
    {
      path: 'src/index.ts',
      category: 'source',
      imports: ['./utils', './utils', '../lib/feature', 'express', 'node:fs', 'fs', 'fs/promises', 'path', 'path/posix']
    },
    {
      path: 'src/utils.ts',
      category: 'source',
      imports: []
    },
    {
      path: 'lib/feature/index.ts',
      category: 'source',
      imports: []
    },
    {
      path: 'src/math.ts',
      category: 'source',
      imports: []
    },
    {
      path: 'src/math.test.ts',
      category: 'test',
      imports: []
    },
    {
      path: 'tests/helpers.spec.ts',
      category: 'test',
      imports: []
    },
    {
      path: 'src/helpers.ts',
      category: 'source',
      imports: []
    },
    {
      path: 'src/__tests__/feature.test.ts',
      category: 'test',
      imports: []
    },
    {
      path: 'src/feature.ts',
      category: 'source',
      imports: []
    },
    {
      path: 'test/index.test.ts',
      category: 'test',
      imports: ['../src/index']
    },
    {
      path: 'test/helper.test.ts',
      category: 'test',
      imports: ['../src/helpers.ts', '../test/index.test.ts']
    }
  ];

  const analysis = buildRepositoryAnalysis(cards as any);
  assert.deepEqual(analysis.package_scripts, [
    {
      path: 'package.json',
      name: 'repo-wiki',
      scripts: { build: 'tsc', test: 'node --test' },
      script_sources: []
    }
  ]);

  assert.deepEqual(analysis.dependency_graph.edges, [
    { from: 'src/index.ts', to: 'lib/feature/index.ts', specifier: '../lib/feature' },
    { from: 'src/index.ts', to: 'package:express', specifier: 'express' },
    { from: 'src/index.ts', to: 'src/utils.ts', specifier: './utils' },
    { from: 'test/helper.test.ts', to: 'src/helpers.ts', specifier: '../src/helpers.ts' },
    { from: 'test/helper.test.ts', to: 'test/index.test.ts', specifier: '../test/index.test.ts' },
    { from: 'test/index.test.ts', to: 'src/index.ts', specifier: '../src/index' }
  ]);

  assert.deepEqual(analysis.dependency_graph.nodes, [
    { id: 'file:lib/feature/index.ts', path: 'lib/feature/index.ts', type: 'file' },
    { id: 'file:src/helpers.ts', path: 'src/helpers.ts', type: 'file' },
    { id: 'file:src/index.ts', path: 'src/index.ts', type: 'file' },
    { id: 'file:src/utils.ts', path: 'src/utils.ts', type: 'file' },
    { id: 'file:test/helper.test.ts', path: 'test/helper.test.ts', type: 'file' },
    { id: 'file:test/index.test.ts', path: 'test/index.test.ts', type: 'file' },
    { id: 'package:express', package: 'express', type: 'package' }
  ]);

  assert.deepEqual(analysis.test_to_source.mappings, [
    { heuristics: ['filename_affinity'], sources: ['src/feature.ts'], test: 'src/__tests__/feature.test.ts' },
    { heuristics: ['filename_affinity'], sources: ['src/math.ts'], test: 'src/math.test.ts' },
    { heuristics: ['imports'], sources: ['src/helpers.ts'], test: 'test/helper.test.ts' },
    { heuristics: ['filename_affinity', 'imports'], sources: ['src/index.ts'], test: 'test/index.test.ts' },
    { heuristics: ['filename_affinity'], sources: ['src/helpers.ts'], test: 'tests/helpers.spec.ts' }
  ]);

  assert.deepEqual(analysis.dependency_graph.summary, {
    edges: 6,
    importers: 3,
    imported_files: 5,
    imported_packages: 1
  });
  assert.deepEqual(analysis.test_to_source.summary, {
    mapped_tests: 5,
    source_files: 4
  });
});

test('buildRepositoryAnalysis resolves package subpaths and remains deterministic across card orderings', () => {
  const cards = [
    { path: 'src/main.ts', category: 'source', imports: ['./feature', '@scope/toolkit/runtime', 'lodash/fp'] },
    { path: 'src/feature/index.ts', category: 'source', imports: [] }
  ];

  const forward = buildRepositoryAnalysis(cards as any);
  const reversed = buildRepositoryAnalysis([...cards].reverse() as any);

  assert.deepEqual(forward.dependency_graph.edges, [
    { from: 'src/main.ts', to: 'package:@scope/toolkit', specifier: '@scope/toolkit/runtime' },
    { from: 'src/main.ts', to: 'package:lodash', specifier: 'lodash/fp' },
    { from: 'src/main.ts', to: 'src/feature/index.ts', specifier: './feature' }
  ]);
  assert.deepEqual(forward.dependency_graph.summary, {
    edges: 3,
    importers: 1,
    imported_files: 1,
    imported_packages: 2
  });
  assert.deepEqual(forward.dependency_graph, reversed.dependency_graph);
});

function resolveEdges(importer: string, imports: string[], files: string[]) {
  const cards = [
    { path: importer, category: 'source', imports },
    ...files.map((file) => ({ path: file, category: 'source', imports: [] }))
  ];
  return Object.fromEntries(
    buildRepositoryAnalysis(cards).dependency_graph.edges.map((edge) => [edge.specifier, edge.to])
  );
}

for (const [specifier, target] of [
  ['./b.js', 'src/b.ts'],
  ['./b.js', 'src/b.tsx'],
  ['./b.jsx', 'src/b.tsx'],
  ['./b.mjs', 'src/b.mts'],
  ['./b.cjs', 'src/b.cts']
]) {
  test(`buildRepositoryAnalysis resolves ${specifier} to ${target}`, () => {
    assert.deepEqual(resolveEdges('src/a.ts', [specifier], [target]), { [specifier]: target });
  });
}

test('buildRepositoryAnalysis prefers the exact JavaScript file over the TypeScript file', () => {
  assert.deepEqual(resolveEdges('src/a.ts', ['./b.js'], ['src/b.ts', 'src/b.js']), { './b.js': 'src/b.js' });
});

test('buildRepositoryAnalysis resolves dotted names to files and index files', () => {
  assert.deepEqual(
    resolveEdges('src/a.ts', ['./user.service', './v1.0', './missing.service'], ['src/user.service.ts', 'src/v1.0/index.ts']),
    { './user.service': 'src/user.service.ts', './v1.0': 'src/v1.0/index.ts' }
  );
});

test('buildRepositoryAnalysis resolves Python relative imports', () => {
  assert.deepEqual(
    resolveEdges(
      'pkg/sub/a.py',
      ['.', '..', '.mod', '..top', '..lib.deep', '.missing', '.....outside', 'pkg.top'],
      ['pkg/__init__.py', 'pkg/sub/__init__.py', 'pkg/sub/mod.py', 'pkg/top.py', 'pkg/lib/deep/__init__.py', 'pkg/lib/deep.py', 'outside.py']
    ),
    {
      '.': 'pkg/sub/__init__.py',
      '..': 'pkg/__init__.py',
      '.mod': 'pkg/sub/mod.py',
      '..top': 'pkg/top.py',
      '..lib.deep': 'pkg/lib/deep/__init__.py',
      'pkg.top': 'package:pkg.top'
    }
  );
});

test('buildRepositoryAnalysis does not resolve a bare Python dot to a module beside the folder', () => {
  assert.deepEqual(resolveEdges('pkg/a.py', ['.'], ['pkg.py']), {});
});

test('buildRepositoryAnalysis keeps the complete path of each Go import as the package name', () => {
  const imports = [
    'github.com/spf13/cobra',
    'github.com/stretchr/testify/assert',
    'example.com/lib/v2',
    'gopkg.in/yaml.v3',
    'net/http',
    'os'
  ];
  const { edges, summary } = buildRepositoryAnalysis([{ path: 'main.go', category: 'source', imports }]).dependency_graph;

  assert.deepEqual(
    Object.fromEntries(edges.map((edge) => [edge.specifier, edge.to])),
    Object.fromEntries(imports.map((specifier) => [specifier, `package:${specifier}`]))
  );
  assert.equal(summary.imported_packages, imports.length);
});

for (const [importer, specifier] of [
  ['app.py', 'os'],
  ['app.rb', 'zlib'],
  ['Rakefile', 'zlib']
]) {
  test(`buildRepositoryAnalysis keeps the import ${specifier} of ${importer} as a package`, () => {
    assert.deepEqual(resolveEdges(importer, [specifier], []), { [specifier]: `package:${specifier}` });
  });
}

for (const importer of ['a.js', 'a.mjs', 'a.cjs', 'a.jsx', 'a.ts', 'a.mts', 'a.cts', 'a.tsx']) {
  test(`buildRepositoryAnalysis gives no package for the built-in Node.js module os in ${importer}`, () => {
    assert.deepEqual(resolveEdges(importer, ['os', 'express'], []), { express: 'package:express' });
  });
}

test('buildRepositoryAnalysis gives the crate name for Rust paths and no package for local or empty paths', () => {
  assert.deepEqual(
    resolveEdges(
      'src/lib.rs',
      [
        'serde::Serialize', 'serde_json::Value', '::log::info', 'url', 'std::io',
        'r#serde::Deserialize', '::r#log::warn',
        'crate', 'crate::a', '$crate::a', 'self::a', 'super::a', '::'
      ],
      []
    ),
    {
      'serde::Serialize': 'package:serde',
      'serde_json::Value': 'package:serde_json',
      '::log::info': 'package:log',
      url: 'package:url',
      'std::io': 'package:std',
      'r#serde::Deserialize': 'package:serde',
      '::r#log::warn': 'package:log'
    }
  );
});

test('buildRepositoryAnalysis keeps npm packages named like Node.js modules that need the node: prefix', () => {
  assert.deepEqual(
    resolveEdges('src/a.ts', ['test', 'sqlite', 'fs', 'node:test', 'https://example.com/a.js'], []),
    { test: 'package:test', sqlite: 'package:sqlite' }
  );
});

test('extractPackageMetadata resolves script lines only from top-level scripts object', () => {
  const content = `{
  "dependencies": {
    "test": "not-a-script"
  },
  "scripts": {
    "build": "tsc",
    "test": "node --test"
  }
}
`;

  assert.deepEqual(extractPackageMetadata('package.json', content), {
    package_name: null,
    package_scripts: {
      build: 'tsc',
      test: 'node --test'
    },
    package_script_sources: [
      { name: 'build', line: 6 },
      { name: 'test', line: 7 }
    ]
  });
});
