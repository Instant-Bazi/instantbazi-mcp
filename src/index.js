'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const sandbox = { console, Date, Math, Intl, JSON, Object, Array, String, Number, Boolean, RegExp, parseInt, parseFloat, isNaN, encodeURIComponent };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.self = sandbox;
vm.createContext(sandbox);

const vendorDir = path.join(__dirname, '..', 'vendor');
for (const f of ['lunar.js', 'bazi-zone-history.js', 'bazi-core.js', 'bazi-engine.js', 'bazi-pro-dossier.js', 'ziwei-core.js']) {
  const fp = path.join(vendorDir, f);
  if (fs.existsSync(fp)) {
    vm.runInContext(fs.readFileSync(fp, 'utf8'), sandbox, { filename: f });
  }
}

module.exports = {
  InstantBaziEngine: sandbox.InstantBaziEngine,
  InstantBaziProDossier: sandbox.InstantBaziProDossier,
  ZiweiCore: sandbox.ZiweiCore,
  BaziCore: sandbox.BaziCore
};
