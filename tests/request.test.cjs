const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function api(fetch) {
  const exports = {};
  let expire;
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/api.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {
    exports, URL, Error, TypeError, AbortController, fetch,
    setTimeout: callback => { expire = callback; return 1; }, clearTimeout: () => {},
  });
  return { ...exports, expire: () => expire() };
}
test('timeout is explained even when native fetch rejects with a generic Error', async () => {
  const client = api((url, options) => new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('fetch failed')))));
  const result = client.request({url:'http://192.168.1.2:8000',token:'test'},'/score',{});
  client.expire();
  await assert.rejects(result, /took too long/);
});
test('native timeout message is explained and pairing errors remain distinct', async () => {
  const client = api(async () => { throw new Error('fetch failed: the request time out'); });
  await assert.rejects(client.request({url:'http://192.168.1.2:8000',token:'test'},'/ready'), /took too long/);
  const unauthorized = api(async () => ({status:401,ok:false}));
  await assert.rejects(unauthorized.request({url:'http://192.168.1.2:8000',token:'test'},'/ready'), /pairing code/);
});
