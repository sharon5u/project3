// Written by AI. Lets plain Node tests load the app's pure TypeScript functions.
// No Expo, camera, microphone, or Python server is started by this helper.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

module.exports = function loadTypeScript(relativePath) {
  const file = path.resolve(__dirname, '../..', relativePath);
  const source = fs.readFileSync(file, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, Math, Date, Number, Error }, { filename: file });
  return exports;
};
