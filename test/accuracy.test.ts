import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanRepository } from '../src/scanner.js';
import { createBootstrapPlan } from '../src/planner.js';
import { compileWiki } from '../src/compiler.js';

process.env.LLMWIKI_COMPILER_MODE = 'deterministic';

// The sources stay in this file: files on disk would get into the build, the npm package and the scan of this repository.
const repositories = [
  {
    name: 'TypeScript',
    files: {
      'src/server.ts': `import express from 'express';
import { addItem } from './cart.js';
import { formatPrice } from './price.mjs';

const app = express();
const sessions = new Map();

app.get('/health', (request, response) => {
  sessions.get('current');
  sessions.delete('expired');
  request.headers.get('accept');
  request.headers.delete('cookie');
  response.send(formatPrice(0));
});
app.post('/carts', addItem);
`,
      'src/cart.ts': `import { formatPrice } from './price.mjs';
export const addItem = (request, response) => response.send(formatPrice(1));
`,
      'src/price.mts': `import { currency } from './currency.js';
export const formatPrice = (value: number) => value + currency;
`,
      'src/currency.ts': `export const currency = 'EUR';
`,
      'src/server.test.ts': `import express from 'express';
import { addItem } from './cart.js';

const app = express();
app.get('/only-in-test', addItem);
`
    },
    imports: [
      'src/cart.ts -> src/price.mts',
      'src/price.mts -> src/currency.ts',
      'src/server.test.ts -> src/cart.ts',
      'src/server.ts -> src/cart.ts',
      'src/server.ts -> src/price.mts'
    ],
    tests: ['src/server.test.ts'],
    routes: ['GET /health src/server.ts', 'POST /carts src/server.ts']
  },
  {
    name: 'Python',
    files: {
      'shop/__init__.py': '',
      'shop/config.py': `CURRENCY = {"default": "EUR"}
`,
      'shop/cart/__init__.py': '',
      'shop/cart/price.py': `from ..config import CURRENCY

def format_price(value):
    return str(value) + CURRENCY.get("default")
`,
      'shop/cart/items.py': `from .price import format_price

def add_item():
    return format_price(1)
`,
      'tests/check_items.py': `from shop.cart.items import add_item

def test_add_item():
    assert add_item() == "1EUR"
`
    },
    // The tool does not resolve absolute Python imports to files, so the import in tests/check_items.py is not listed.
    imports: ['shop/cart/items.py -> shop/cart/price.py', 'shop/cart/price.py -> shop/config.py'],
    tests: ['tests/check_items.py'],
    routes: []
  },
  {
    name: 'Go',
    files: {
      'go.mod': `module example.com/shop

go 1.22
`,
      'main.go': `package main

import "example.com/shop/cart"

func main() {
	cart.AddItem()
}
`,
      'cart/cart.go': `package cart

func AddItem() int { return 1 }
`,
      'cart/cart_test.go': `package cart

import "testing"

func TestAddItem(t *testing.T) {
	if AddItem() != 1 {
		t.Fail()
	}
}
`
    },
    // The tool does not resolve Go imports to files.
    imports: [],
    tests: ['cart/cart_test.go'],
    routes: []
  }
];

function section(page: string, heading: string) {
  return page.split(`\n## ${heading}\n`)[1]?.split('\n## ')[0] ?? '';
}

function tableRows(text: string) {
  return text
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) => line.slice(2, -2).replaceAll('`', '').split(' | '));
}

for (const { name, files, ...expected } of repositories) {
  test(`wiki pages show exactly the imports, tests and routes of a ${name} repository`, async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-accuracy-'));
    try {
      const repoPath = path.join(dir, 'repo');
      for (const [file, text] of Object.entries(files)) {
        await fs.mkdir(path.dirname(path.join(repoPath, file)), { recursive: true });
        await fs.writeFile(path.join(repoPath, file), text);
      }

      const scanDir = path.join(dir, 'run');
      const planFile = path.join(dir, 'plan.json');
      const wikiDir = path.join(dir, 'wiki');
      await scanRepository({ mode: 'bootstrap', repoPath, outDir: scanDir });
      await createBootstrapPlan({ scanDir, outFile: planFile });
      await compileWiki({ scanDir, planFile, wikiDir });

      const dependencies = await fs.readFile(path.join(wikiDir, 'Dependency-Map.md'), 'utf8');
      const testing = await fs.readFile(path.join(wikiDir, 'Testing-Strategy.md'), 'utf8');
      const hasRoutes = (await fs.readdir(wikiDir)).includes('API-HTTP-Routes.md');
      const routes = hasRoutes ? await fs.readFile(path.join(wikiDir, 'API-HTTP-Routes.md'), 'utf8') : '';

      assert.deepEqual({
        imports: tableRows(section(dependencies, 'Resolved internal dependency edges'))
          .filter(([, to]) => !to.startsWith('package:'))
          .map(([from, to]) => `${from} -> ${to}`)
          .sort(),
        tests: [...section(testing, 'Detected test files').matchAll(/^- `(.+)`$/gm)].map((match) => match[1]).sort(),
        routes: tableRows(section(routes, 'Detected routes'))
          .map(([file, , , method, route]) => `${method} ${route} ${file}`)
          .sort()
      }, expected);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
}
