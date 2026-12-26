// 独立核对交付清单。只读取清单中声明的相对路径，拒绝路径越界。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '..');
const list = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json'), 'utf8'));
assert.ok(Array.isArray(list.files) && list.files.length > 0);
const seen = new Set();
for (const f of list.files) {
  const name = path.resolve(base, f.path);
  assert.ok(name.startsWith(base + path.sep) && !seen.has(name), 'unexpected file path');
  // 普通相对路径检查外再解析符号链接，避免清单间接引用工程目录外的文件。
  assert.ok(fs.realpathSync(name).startsWith(fs.realpathSync(base) + path.sep));
  seen.add(name);
  const content = fs.readFileSync(name);
  assert.equal(content.length, f.bytes, f.path);
  assert.equal(createHash('sha256').update(content).digest('hex'), f.sha256, f.path);
}
console.log('PASS · verified', seen.size, 'files');
