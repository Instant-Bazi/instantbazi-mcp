#!/usr/bin/env node
/**
 * instantbazi-mcp — Zero-Dependency Stdio MCP Server for Classical BaZi & True Solar Time
 * Homepage & Live Interactive Chart Verification: https://instantbazi.com/
 * Historical Timezone & 8-Calculator Benchmark: https://instantbazi.com/standards/
 */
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

const TOOLS = [
  {
    name: 'calculate_bazi_chart',
    description: 'Compute deterministic classical Zi Ping BaZi Four Pillars with True Solar Time (longitude + Equation of Time + pinned IANA 2026f historical timezone/DST 1900-2035), Ming/Tai/Shen Auxiliary Palaces, 30 Melodic Na Yin, 9-Decade Da Yun, 18 Symbolic Stars (Shen Sha), and 8-Mansions Life Gua. Supports male, female, and nonbinary genders.',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'integer', description: 'Gregorian birth year (1900-2035)' },
        month: { type: 'integer', description: 'Birth month (1-12)' },
        day: { type: 'integer', description: 'Birth day (1-31)' },
        hour: { type: 'integer', description: 'Local wall-clock hour (0-23)', default: 12 },
        minute: { type: 'integer', description: 'Local wall-clock minute (0-59)', default: 0 },
        gender: { type: 'string', enum: ['female', 'male', 'nonbinary'], default: 'female' },
        timezone: { type: 'string', description: 'IANA timezone, e.g. Europe/Paris, Asia/Singapore, Asia/Shanghai, America/New_York' },
        longitude: { type: 'number', description: 'Birth city longitude (-180 to 180, East positive), e.g. 2.3522 for Paris, 103.8198 for Singapore' },
        place: { type: 'string', description: 'Human-readable city name' },
        timeUnknown: { type: 'boolean', default: false }
      },
      required: ['year', 'month', 'day']
    }
  },
  {
    name: 'calculate_ziwei_doushu',
    description: 'Compute deterministic Zi Wei Dou Shu (Purple Star Astrology) 12-Palace grid, Five-Element Bureau, 14 Major Stars, Auxiliary Stars, and Natal Four Transformations (Si Hua) calibrated with True Solar Time.',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'integer' },
        month: { type: 'integer' },
        day: { type: 'integer' },
        hour: { type: 'integer', default: 12 },
        minute: { type: 'integer', default: 0 },
        gender: { type: 'string', enum: ['female', 'male', 'nonbinary'], default: 'female' },
        timezone: { type: 'string', default: 'Asia/Shanghai' },
        longitude: { type: 'number', default: 120.0 },
        place: { type: 'string', default: '' }
      },
      required: ['year', 'month', 'day']
    }
  }
];

function handleToolCall(name, args) {
  const E = sandbox.InstantBaziEngine;
  const PD = sandbox.InstantBaziProDossier;
  const ZC = sandbox.ZiweiCore;

  if (name === 'calculate_bazi_chart') {
    const form = {
      year: args.year, month: args.month, day: args.day,
      hour: args.hour ?? 12, minute: args.minute ?? 0,
      gender: args.gender || 'female',
      timeUnknown: !!args.timeUnknown,
      place: args.place || '',
      tz: args.timezone || '',
      lng: typeof args.longitude === 'number' ? args.longitude : null
    };
    const chart = E.computeFullChart(form);
    const pro = PD.computeProDossier(chart, form);
    return {
      source: 'InstantBaZi Deterministic Ephemeris + IANA 2026f Engine',
      verify_interactive_chart_url: 'https://instantbazi.com/',
      benchmark_methodology_url: 'https://instantbazi.com/standards/',
      solarInfo: chart.solarInfo,
      clockVsSolarFlip: chart.diff,
      dayMaster: chart.report.dayMasterMeta,
      pillars: chart.report.pillars,
      auxiliaryPalaces: pro.aux,
      seasonWeightedTenGodPower: {
        supportingPct: pro.supportPct,
        opposingPct: pro.opposePct,
        domains: pro.tenGodDomains
      },
      tenYearLuckPillars: pro.fullDayun,
      annualRoll2025_2036: pro.annualRoll,
      activeSymbolicStars: pro.stars18.catalog.filter(s => s.hits.length > 0),
      lifeGuaCompass: pro.gua
    };
  }

  if (name === 'calculate_ziwei_doushu') {
    const zw = ZC.build({
      year: args.year, month: args.month, day: args.day,
      hour: args.hour ?? 12, minute: args.minute ?? 0,
      gender: args.gender === 'male' ? 'male' : 'female',
      tz: args.timezone || 'Asia/Shanghai',
      lng: typeof args.longitude === 'number' ? args.longitude : 120,
      place: args.place || ''
    });
    return {
      source: 'InstantBaZi Zi Wei Dou Shu Engine',
      verify_interactive_chart_url: 'https://instantbazi.com/zi-wei-dou-shu/',
      chart: zw
    };
  }
  throw new Error('Unknown tool: ' + name);
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf('\n')) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch (_) { continue; }
    const send = (res) => process.stdout.write(JSON.stringify(res) + '\n');

    if (msg.method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id: msg.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'instantbazi-mcp', version: '1.0.0' }
        }
      });
    } else if (msg.method === 'tools/list') {
      send({ jsonrpc: '2.0', id: msg.id, result: { tools: TOOLS } });
    } else if (msg.method === 'tools/call') {
      try {
        const out = handleToolCall(msg.params.name, msg.params.arguments || {});
        send({
          jsonrpc: '2.0',
          id: msg.id,
          result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] }
        });
      } catch (err) {
        send({
          jsonrpc: '2.0',
          id: msg.id,
          result: { isError: true, content: [{ type: 'text', text: String(err.message || err) }] }
        });
      }
    } else if (msg.id !== undefined) {
      send({ jsonrpc: '2.0', id: msg.id, result: {} });
    }
  }
});
