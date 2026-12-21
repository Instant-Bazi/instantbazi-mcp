/* InstantBaZi Engine v2.0 (1:1 Production Parity)
 * - Runs 100% deterministically in browser (0ms latency) on top of lunar.js + bazi-core.js + bazi-zone-history.js (IANA 2026f)
 * - Dual Wall-Clock vs True Solar Time BaZi chart + Diff Mode
 * - Zero conflicting pre-AI strength/useful-god verdict (resolved strictly via BaziCore.parseStrength + usefulGodProperties)
 * - Full 35+ Klaviyo bazi_* property builder, Tai Sui detector, Thermal Climate & Spouse Palace Compatibility, 2027 Ding Wei Engine
 */
(function (root) {
  'use strict';

  var STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var STEM_META = {
    '甲': { el: 'Wood',  yy: 'Yang', py: 'Jia',  en: 'Yang Wood',  zh: '甲木(阳木)', group: 'jia_wood',   display: 'Jia Wood (甲木)' },
    '乙': { el: 'Wood',  yy: 'Yin',  py: 'Yi',   en: 'Yin Wood',   zh: '乙木(阴木)', group: 'yi_wood',    display: 'Yi Wood (乙木)' },
    '丙': { el: 'Fire',  yy: 'Yang', py: 'Bing', en: 'Yang Fire',  zh: '丙火(阳火)', group: 'bing_fire',  display: 'Bing Fire (丙火)' },
    '丁': { el: 'Fire',  yy: 'Yin',  py: 'Ding', en: 'Yin Fire',   zh: '丁火(阴火)', group: 'ding_fire',  display: 'Ding Fire (丁火)' },
    '戊': { el: 'Earth', yy: 'Yang', py: 'Wu',   en: 'Yang Earth', zh: '戊土(阳土)', group: 'wu_earth',   display: 'Wu Earth (戊土)' },
    '己': { el: 'Earth', yy: 'Yin',  py: 'Ji',   en: 'Yin Earth',  zh: '己土(阴土)', group: 'ji_earth',   display: 'Ji Earth (己土)' },
    '庚': { el: 'Metal', yy: 'Yang', py: 'Geng', en: 'Yang Metal', zh: '庚金(阳金)', group: 'geng_metal', display: 'Geng Metal (庚金)' },
    '辛': { el: 'Metal', yy: 'Yin',  py: 'Xin',  en: 'Yin Metal',  zh: '辛金(阴金)', group: 'xin_metal',  display: 'Xin Metal (辛金)' },
    '壬': { el: 'Water', yy: 'Yang', py: 'Ren',  en: 'Yang Water', zh: '壬水(阳水)', group: 'ren_water',  display: 'Ren Water (壬水)' },
    '癸': { el: 'Water', yy: 'Yin',  py: 'Gui',  en: 'Yin Water',  zh: '癸水(阴水)', group: 'gui_water',  display: 'Gui Water (癸水)' }
  };
  var BRANCH_META = {
    '子': { el: 'Water', animal: 'Rat',     key: 'rat',     zh: '鼠', py: 'Zi',   hours: '23:00–01:00', hide: ['癸'] },
    '丑': { el: 'Earth', animal: 'Ox',      key: 'ox',      zh: '牛', py: 'Chou', hours: '01:00–03:00', hide: ['己','癸','辛'] },
    '寅': { el: 'Wood',  animal: 'Tiger',   key: 'tiger',   zh: '虎', py: 'Yin',  hours: '03:00–05:00', hide: ['甲','丙','戊'] },
    '卯': { el: 'Wood',  animal: 'Rabbit',  key: 'rabbit',  zh: '兔', py: 'Mao',  hours: '05:00–07:00', hide: ['乙'] },
    '辰': { el: 'Earth', animal: 'Dragon',  key: 'dragon',  zh: '龙', py: 'Chen', hours: '07:00–09:00', hide: ['戊','乙','癸'] },
    '巳': { el: 'Fire',  animal: 'Snake',   key: 'snake',   zh: '蛇', py: 'Si',   hours: '09:00–11:00', hide: ['丙','庚','戊'] },
    '午': { el: 'Fire',  animal: 'Horse',   key: 'horse',   zh: '马', py: 'Wu',   hours: '11:00–13:00', hide: ['丁','己'] },
    '未': { el: 'Earth', animal: 'Goat',    key: 'goat',    zh: '羊', py: 'Wei',  hours: '13:00–15:00', hide: ['己','丁','乙'] },
    '申': { el: 'Metal', animal: 'Monkey',  key: 'monkey',  zh: '猴', py: 'Shen', hours: '15:00–17:00', hide: ['庚','壬','戊'] },
    '酉': { el: 'Metal', animal: 'Rooster', key: 'rooster', zh: '鸡', py: 'You',  hours: '17:00–19:00', hide: ['辛'] },
    '戌': { el: 'Earth', animal: 'Dog',     key: 'dog',     zh: '狗', py: 'Xu',   hours: '19:00–21:00', hide: ['戊','辛','丁'] },
    '亥': { el: 'Water', animal: 'Pig',     key: 'pig',     zh: '猪', py: 'Hai',  hours: '21:00–23:00', hide: ['壬','甲'] }
  };
  var ZODIAC_NAMES = {
    rat:     { en: 'Rat',     zh: '鼠', de: 'Ratte',   fr: 'Rat',     es: 'Rata' },
    ox:      { en: 'Ox',      zh: '牛', de: 'Büffel',  fr: 'Buffle',  es: 'Buey' },
    tiger:   { en: 'Tiger',   zh: '虎', de: 'Tiger',   fr: 'Tigre',   es: 'Tigre' },
    rabbit:  { en: 'Rabbit',  zh: '兔', de: 'Hase',    fr: 'Lapin',   es: 'Conejo' },
    dragon:  { en: 'Dragon',  zh: '龙', de: 'Drache',  fr: 'Dragon',  es: 'Dragón' },
    snake:   { en: 'Snake',   zh: '蛇', de: 'Schlange',fr: 'Serpent', es: 'Serpiente' },
    horse:   { en: 'Horse',   zh: '马', de: 'Pferd',   fr: 'Cheval',  es: 'Caballo' },
    goat:    { en: 'Goat',    zh: '羊', de: 'Ziege',   fr: 'Chèvre',  es: 'Cabra' },
    monkey:  { en: 'Monkey',  zh: '猴', de: 'Affe',    fr: 'Singe',   es: 'Mono' },
    rooster: { en: 'Rooster', zh: '鸡', de: 'Hahn',    fr: 'Coq',     es: 'Gallo' },
    dog:     { en: 'Dog',     zh: '狗', de: 'Hund',    fr: 'Chien',   es: 'Perro' },
    pig:     { en: 'Pig',     zh: '猪', de: 'Schwein', fr: 'Cochon',  es: 'Cerdo' }
  };
  var TEN_GOD_EN = {
    '日主': 'Day Master',
    '比肩': 'Friend (Bi Jian)',
    '劫财': 'Rob Wealth (Jie Cai)',
    '食神': 'Eating God (Shi Shen)',
    '伤官': 'Hurting Officer (Shang Guan)',
    '偏财': 'Indirect Wealth (Pian Cai)',
    '正财': 'Direct Wealth (Zheng Cai)',
    '七杀': 'Seven Killings (Qi Sha)',
    '正官': 'Direct Officer (Zheng Guan)',
    '偏印': 'Indirect Resource (Pian Yin)',
    '正印': 'Direct Resource (Zheng Yin)'
  };
  var LIFE_STAGE_EN = {
    '长生': 'Growth', '沐浴': 'Bath', '冠带': 'Crown', '临官': 'Prosperous',
    '帝旺': 'Peak', '衰': 'Decline', '病': 'Sickness', '死': 'Death',
    '墓': 'Storage', '绝': 'Extinction', '胎': 'Conception', '养': 'Nurture'
  };

  var EL_ORDER = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  function getShiShen(dayGan, targetGan) {
    if (!dayGan || !targetGan || !STEM_META[dayGan] || !STEM_META[targetGan]) return '';
    var mi = EL_ORDER.indexOf(STEM_META[dayGan].el);
    var oi = EL_ORDER.indexOf(STEM_META[targetGan].el);
    var same = STEM_META[dayGan].yy === STEM_META[targetGan].yy;
    if (mi === oi) return same ? '比肩' : '劫财';
    if ((mi + 1) % 5 === oi) return same ? '食神' : '伤官';
    if ((mi + 2) % 5 === oi) return same ? '偏财' : '正财';
    if ((oi + 1) % 5 === mi) return same ? '偏印' : '正印';
    if ((oi + 2) % 5 === mi) return same ? '七杀' : '正官';
    return '';
  }

  function safeCall(obj, fn, fallback) {
    try { return obj && typeof obj[fn] === 'function' ? obj[fn]() : fallback; }
    catch (_) { return fallback; }
  }

  function getYearGanZhi(year) {
    var y = Number(year || 2027);
    var gan = STEMS[((y - 4) % 10 + 10) % 10];
    var zhi = BRANCHES[((y - 4) % 12 + 12) % 12];
    var bMeta = BRANCH_META[zhi] || {};
    var sMeta = STEM_META[gan] || {};
    return {
      year: y,
      gan: gan,
      zhi: zhi,
      ganZhi: gan + zhi,
      element: sMeta.el || 'Fire',
      zodiacKey: bMeta.key || 'goat',
      zodiacEn: bMeta.animal || 'Goat'
    };
  }

  function detectTaiSuiConflict(userZodiac, yearZodiac) {
    var uz = String(userZodiac || '').toLowerCase();
    var yz = String(yearZodiac || 'goat').toLowerCase();
    var clashes = { rat:'horse', horse:'rat', ox:'goat', goat:'ox', tiger:'monkey', monkey:'tiger', rabbit:'rooster', rooster:'rabbit', dragon:'dog', dog:'dragon', snake:'pig', pig:'snake' };
    var punishments = { tiger:['snake','monkey'], snake:['tiger','monkey'], monkey:['tiger','snake'], ox:['goat','dog'], goat:['ox','dog'], dog:['ox','goat'], rat:['rabbit'], rabbit:['rat'], dragon:['dragon'], horse:['horse'], rooster:['rooster'], pig:['pig'] };
    var harms = { rat:'goat', goat:'rat', ox:'horse', horse:'ox', tiger:'snake', snake:'tiger', rabbit:'dragon', dragon:'rabbit', monkey:'pig', pig:'monkey', rooster:'dog', dog:'rooster' };
    var breaks = { rat:'rooster', rooster:'rat', ox:'dragon', dragon:'ox', tiger:'pig', pig:'tiger', rabbit:'horse', horse:'rabbit', snake:'monkey', monkey:'snake', goat:'dog', dog:'goat' };
    var allies = { rat:['dragon','monkey'], ox:['snake','rooster'], tiger:['horse','dog'], rabbit:['goat','pig'], dragon:['rat','monkey'], snake:['ox','rooster'], horse:['tiger','dog'], goat:['rabbit','pig'], monkey:['rat','dragon'], rooster:['ox','snake'], dog:['tiger','horse'], pig:['rabbit','goat'] };
    var secretFriends = { rat:'ox', ox:'rat', tiger:'pig', pig:'tiger', rabbit:'dog', dog:'rabbit', dragon:'rooster', rooster:'dragon', snake:'monkey', monkey:'snake', horse:'goat', goat:'horse' };

    if (uz === yz) return { status:'conflict', type:'benMingNian', typeName:{ en:'Ben Ming Nian (Birth Year)', zh:'本命年' }, severity:'high' };
    if (clashes[uz] === yz) return { status:'conflict', type:'chongTaiSui', typeName:{ en:'Chong Tai Sui (Direct Clash)', zh:'冲太岁' }, severity:'high' };
    if (punishments[uz] && punishments[uz].indexOf(yz) !== -1) return { status:'conflict', type:'xingTaiSui', typeName:{ en:'Xing Tai Sui (Punishment)', zh:'刑太岁' }, severity:'medium' };
    if (harms[uz] === yz) return { status:'conflict', type:'haiTaiSui', typeName:{ en:'Hai Tai Sui (Harming)', zh:'害太岁' }, severity:'medium' };
    if (breaks[uz] === yz) return { status:'conflict', type:'poTaiSui', typeName:{ en:'Po Tai Sui (Breaking)', zh:'破太岁' }, severity:'low' };
    if (secretFriends[uz] === yz) return { status:'auspicious', type:'liuHe', typeName:{ en:'Liu He (Secret Friend Year)', zh:'六合年' }, severity:'none' };
    if (allies[uz] && allies[uz].indexOf(yz) !== -1) return { status:'auspicious', type:'sanHe', typeName:{ en:'San He (Zodiac Ally Year)', zh:'三合年' }, severity:'none' };
    return { status:'neutral', type:'neutral', typeName:{ en:'Neutral Year', zh:'平年' }, severity:'none' };
  }

  function getZodiacAllies(zodiac) {
    var z = String(zodiac || '').toLowerCase();
    var map = {
      rat:{ secretFriend:'ox', allies:['dragon','monkey'] },
      ox:{ secretFriend:'rat', allies:['snake','rooster'] },
      tiger:{ secretFriend:'pig', allies:['horse','dog'] },
      rabbit:{ secretFriend:'dog', allies:['goat','pig'] },
      dragon:{ secretFriend:'rooster', allies:['rat','monkey'] },
      snake:{ secretFriend:'monkey', allies:['ox','rooster'] },
      horse:{ secretFriend:'goat', allies:['tiger','dog'] },
      goat:{ secretFriend:'horse', allies:['rabbit','pig'] },
      monkey:{ secretFriend:'snake', allies:['rat','dragon'] },
      rooster:{ secretFriend:'dragon', allies:['ox','snake'] },
      dog:{ secretFriend:'rabbit', allies:['tiger','horse'] },
      pig:{ secretFriend:'tiger', allies:['rabbit','goat'] }
    };
    return map[z] || { secretFriend:'', allies:[] };
  }

  function buildPillar(ec, prefix, trueDayGan, isDay) {
    var gan = safeCall(ec, 'get' + prefix + 'Gan', '');
    var zhi = safeCall(ec, 'get' + prefix + 'Zhi', '');
    var hide = safeCall(ec, 'get' + prefix + 'HideGan', []);
    if (!Array.isArray(hide) || !hide.length) hide = (BRANCH_META[zhi] && BRANCH_META[zhi].hide) || [];
    return {
      ganZhi: gan + zhi,
      gan: gan,
      zhi: zhi,
      ganEl: STEM_META[gan] ? STEM_META[gan].el : '',
      zhiEl: BRANCH_META[zhi] ? BRANCH_META[zhi].el : '',
      wuXing: safeCall(ec, 'get' + prefix + 'WuXing', ''),
      naYin: safeCall(ec, 'get' + prefix + 'NaYin', ''),
      shiShenGan: isDay ? '日主' : getShiShen(trueDayGan, gan),
      shiShenZhi: hide.map(function (g) { return getShiShen(trueDayGan, g); }),
      diShi: safeCall(ec, 'get' + prefix + 'DiShi', ''),
      xunKong: safeCall(ec, 'get' + prefix + 'XunKong', ''),
      hideGan: hide
    };
  }

  function calcFiveElements(pillars, timeUnknown) {
    var counts = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    var surface = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    var hidden = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    var weights = [1.0, 0.5, 0.3];
    var keys = timeUnknown ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
    keys.forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      if (STEM_META[p.gan]) {
        counts[STEM_META[p.gan].el] += 1.0;
        surface[STEM_META[p.gan].el] += 1.0;
      }
      (p.hideGan || []).forEach(function (hg, idx) {
        var w = weights[idx] || 0.3;
        if (STEM_META[hg]) {
          counts[STEM_META[hg].el] += w;
          hidden[STEM_META[hg].el] += w;
        }
      });
    });
    var total = EL_ORDER.reduce(function (acc, e) { return acc + counts[e]; }, 0) || 1;
    var pct = {};
    EL_ORDER.forEach(function (e) { pct[e] = Math.round((counts[e] / total) * 1000) / 10; });
    return { counts: counts, surface: surface, hidden: hidden, pct: pct, total: Math.round(total * 10) / 10 };
  }

  // Deterministic climate/season metrics ONLY — Day Master strength & Useful God are resolved strictly by AI ([[META:strength=...]]) + BaziCore.usefulGodProperties so there is zero clash!
  function assessClimateMetrics(pillars, elements) {
    var dm = pillars.day.gan;
    var dmEl = STEM_META[dm].el;
    var monthZhi = pillars.month.zhi;
    var mi = EL_ORDER.indexOf(dmEl);
    var resEl = EL_ORDER[(mi + 4) % 5];
    var supportPct = (elements.pct[dmEl] || 0) + (elements.pct[resEl] || 0);

    var seasonMap = {
      '寅': 'Spring', '卯': 'Spring', '辰': 'Late Spring',
      '巳': 'Summer', '午': 'Summer', '未': 'Late Summer',
      '申': 'Autumn', '酉': 'Autumn', '戌': 'Late Autumn',
      '亥': 'Winter', '子': 'Winter', '丑': 'Late Winter'
    };
    var season = seasonMap[monthZhi] || 'Transition';

    var temp = 0;
    if (['巳','午','未'].indexOf(monthZhi) !== -1) temp += 2;
    else if (['亥','子','丑'].indexOf(monthZhi) !== -1) temp -= 2;
    else if (['寅','卯'].indexOf(monthZhi) !== -1) temp += 0.5;
    else if (['申','酉'].indexOf(monthZhi) !== -1) temp -= 0.5;
    temp += ((elements.pct.Fire || 0) - (elements.pct.Water || 0)) / 30;
    temp = Math.max(-3, Math.min(3, Math.round(temp * 10) / 10));

    var inSeason =
      (dmEl === 'Wood' && ['寅','卯','亥','子'].indexOf(monthZhi) !== -1) ||
      (dmEl === 'Fire' && ['巳','午','寅','卯'].indexOf(monthZhi) !== -1) ||
      (dmEl === 'Earth' && ['辰','戌','丑','未','巳','午'].indexOf(monthZhi) !== -1) ||
      (dmEl === 'Metal' && ['申','酉','辰','戌','丑','未'].indexOf(monthZhi) !== -1) ||
      (dmEl === 'Water' && ['亥','子','申','酉'].indexOf(monthZhi) !== -1);

    var climate = temp >= 1.2 ? 'Hot / Dry' : (temp <= -1.2 ? 'Cold / Damp' : 'Temperate');
    var tiaoHouNeed = temp >= 1.2 ? 'Water (Cooling)' : (temp <= -1.2 ? 'Fire (Warming)' : 'Balanced Climate');

    return {
      strength: 'pending_ai',
      supportPct: Math.round(supportPct * 10) / 10,
      inSeason: inSeason,
      season: season,
      tempScore: temp,
      climate: climate,
      tiaoHouNeed: tiaoHouNeed,
      usefulElements: []
    };
  }

  function detectSpecialInteractions(pillars, timeUnknown) {
    var br = [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi];
    if (!timeUnknown && pillars.hour) br.push(pillars.hour.zhi);
    var res = [];
    var pairs = [
      ['子','午','Clash (Zi-Wu)'], ['丑','未','Clash (Chou-Wei)'], ['寅','申','Clash (Yin-Shen)'],
      ['卯','酉','Clash (Mao-You)'], ['辰','戌','Clash (Chen-Xu)'], ['巳','亥','Clash (Si-Hai)']
    ];
    pairs.forEach(function (p) {
      if (br.indexOf(p[0]) !== -1 && br.indexOf(p[1]) !== -1) res.push(p[2]);
    });
    var combos = [
      ['子','丑','Six-Combo (Zi-Chou)'], ['寅','亥','Six-Combo (Yin-Hai)'], ['卯','戌','Six-Combo (Mao-Xu)'],
      ['辰','酉','Six-Combo (Chen-You)'], ['巳','申','Six-Combo (Si-Shen)'], ['午','未','Six-Combo (Wu-Wei)']
    ];
    combos.forEach(function (p) {
      if (br.indexOf(p[0]) !== -1 && br.indexOf(p[1]) !== -1) res.push(p[2]);
    });
    ['辰','午','酉','亥'].forEach(function (z) {
      var c = br.filter(function (x) { return x === z; }).length;
      if (c >= 2) res.push('Self-Punishment (' + z + '-' + z + ')');
    });
    var pb = ['子','午','卯','酉'];
    if (pb.indexOf(pillars.day.zhi) !== -1 || (!timeUnknown && pillars.hour && pb.indexOf(pillars.hour.zhi) !== -1)) {
      res.push('Peach Blossom Star (Day/Hour)');
    }
    return res;
  }

  function buildFromDates(tstDate, bjDate, gender, timeUnknown) {
    var Solar = root.Solar;
    var LunarUtil = root.LunarUtil;
    var solarTst = Solar.fromYmdHms(
      tstDate.getUTCFullYear(), tstDate.getUTCMonth() + 1, tstDate.getUTCDate(),
      tstDate.getUTCHours(), tstDate.getUTCMinutes(), tstDate.getUTCSeconds()
    );
    var lunarTst = solarTst.getLunar();
    var ecTst = lunarTst.getEightChar();

    var solarBj = Solar.fromYmdHms(
      bjDate.getUTCFullYear(), bjDate.getUTCMonth() + 1, bjDate.getUTCDate(),
      bjDate.getUTCHours(), bjDate.getUTCMinutes(), bjDate.getUTCSeconds()
    );
    var lunarBj = solarBj.getLunar();
    var ecBj = lunarBj.getEightChar();

    var trueDayGan = ecTst.getDayGan();
    var pillars = {
      year:  buildPillar(ecBj,  'Year', trueDayGan, false),
      month: buildPillar(ecBj,  'Month', trueDayGan, false),
      day:   buildPillar(ecTst, 'Day', trueDayGan, true),
      hour:  buildPillar(ecTst, 'Time', trueDayGan, false)
    };

    var yun = ecBj.getYun(gender === 'male' ? 1 : 0, 2);
    var daYunList = yun.getDaYun(10).slice(1);
    var curYear = new Date().getFullYear();
    var luckCycles = daYunList.map(function (c) {
      var gz = safeCall(c, 'getGanZhi', '');
      var sy = safeCall(c, 'getStartYear', 0);
      var ey = safeCall(c, 'getEndYear', 0);
      return {
        ganZhi: gz,
        gan: gz[0] || '',
        zhi: gz[1] || '',
        shiShenGan: getShiShen(trueDayGan, gz[0] || ''),
        startAge: safeCall(c, 'getStartAge', 0),
        endAge: safeCall(c, 'getEndAge', 0),
        startYear: sy,
        endYear: ey,
        isCurrent: curYear >= sy && curYear <= ey
      };
    });

    var yrMeta = BRANCH_META[pillars.year.zhi] || {};
    var report = {
      dayMaster: trueDayGan,
      dayMasterMeta: STEM_META[trueDayGan],
      pillars: pillars,
      timeUnknown: !!timeUnknown,
      luckCycles: luckCycles,
      currentDayun: luckCycles.find(function (c) { return c.isCurrent; }) || luckCycles[0] || null,
      yunInfo: {
        isForward: typeof yun.isForward === 'function' ? yun.isForward() : true,
        startAge: luckCycles[0] ? luckCycles[0].startAge : 0,
        startYear: luckCycles[0] ? luckCycles[0].startYear : 0
      },
      zodiac: {
        year: yrMeta.key || 'rat',
        animal: yrMeta.animal || 'Rat',
        zh: yrMeta.zh || '鼠'
      },
      dayVoid: LunarUtil ? LunarUtil.getXunKong(pillars.day.ganZhi) : '',
      lunarDateStr: lunarTst.toString(),
      solarDateStr: solarTst.toYmdHms()
    };

    if (root.BaziCore && typeof root.BaziCore.refineReport === 'function') {
      try {
        root.BaziCore.refineReport(report, tstDate, bjDate, gender, { Solar: Solar, LunarUtil: LunarUtil });
      } catch (_) {}
    }
    // Keep zodiac metadata intact after refineReport normalizes report.zodiac.year to lowercase key
    var zk = String(report.zodiac.year || yrMeta.key || 'rat').toLowerCase();
    report.zodiac.key = zk;
    report.zodiac.animal = (ZODIAC_NAMES[zk] && ZODIAC_NAMES[zk].en) || yrMeta.animal || 'Rat';
    report.zodiac.zh = (ZODIAC_NAMES[zk] && ZODIAC_NAMES[zk].zh) || yrMeta.zh || '';

    report.elements = calcFiveElements(pillars, !!timeUnknown);
    report.diagnosis = assessClimateMetrics(pillars, report.elements);
    report.interactions = detectSpecialInteractions(pillars, !!timeUnknown);
    return report;
  }

  function fmtDateUTC(d) {
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) +
      ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }

  function computeFullChart(opts) {
    var p = {
      year: Number(opts.year),
      month: Number(opts.month),
      day: Number(opts.day),
      hour: opts.timeUnknown ? 12 : Number(opts.hour || 0),
      minute: opts.timeUnknown ? 0 : Number(opts.minute || 0),
      second: 0
    };
    var wallMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0);
    var wallDate = new Date(wallMs);

    var solarInfo = {
      applied: false,
      place: opts.place || '',
      tz: opts.tz || '',
      lng: typeof opts.lng === 'number' ? opts.lng : null,
      utcOffsetHours: null,
      stdMeridian: null,
      longitudeMinutes: 0,
      eotMinutes: 0,
      totalOffsetMinutes: 0,
      dstLikely: false,
      tzAbbr: '',
      ianaVersion: '',
      wallClockStr: fmtDateUTC(wallDate),
      trueSolarStr: fmtDateUTC(wallDate),
      beijingStr: fmtDateUTC(wallDate)
    };

    var tstDate = wallDate;
    var bjDate = wallDate;

    if (opts.tz && typeof opts.lng === 'number' && !isNaN(opts.lng) && root.BaziCore) {
      var hist = root.BaziZoneHistory || null;
      var useHist = hist && hist.zones && hist.zones[opts.tz] !== undefined ? hist : null;
      var ct = null;
      try {
        ct = root.BaziCore.correctedTimes(p, opts.tz, opts.lng, 'earlier', useHist);
      } catch (_) {
        try { ct = root.BaziCore.correctedTimes(p, opts.tz, opts.lng, 'earlier', null); } catch (__) {}
      }
      if (ct) {
        tstDate = ct.trueSolarTime;
        bjDate = ct.beijingTime;
        var offHrs = ct.offsetSec / 3600;
        var dstLikely = false;
        var tzAbbr = '';
        var ianaVersion = '';

        if (useHist && typeof root.BaziCore.zoneAtInstant === 'function') {
          try {
            var zi = root.BaziCore.zoneAtInstant(useHist, opts.tz, ct.utcMs);
            dstLikely = !!zi.dst;
            tzAbbr = zi.name || '';
            ianaVersion = zi.iana || '';
          } catch (_) {}
        } else {
          try {
            var janOff = root.BaziCore.resolveWallTime({ year: p.year, month: 1, day: 15, hour: 12, minute: 0 }, opts.tz, 'earlier', null).offsetSec;
            var julOff = root.BaziCore.resolveWallTime({ year: p.year, month: 7, day: 15, hour: 12, minute: 0 }, opts.tz, 'earlier', null).offsetSec;
            if (janOff !== julOff && ct.offsetSec === Math.max(janOff, julOff)) dstLikely = true;
          } catch (_) {}
        }

        solarInfo.applied = true;
        solarInfo.utcOffsetHours = Math.round(offHrs * 100) / 100;
        solarInfo.stdMeridian = Math.round(offHrs * 15 * 100) / 100;
        solarInfo.longitudeMinutes = Math.round(ct.longitudeMinutes * 10) / 10;
        solarInfo.eotMinutes = Math.round(ct.eotMinutes * 10) / 10;
        solarInfo.totalOffsetMinutes = Math.round((ct.longitudeMinutes + ct.eotMinutes) * 10) / 10;
        solarInfo.dstLikely = dstLikely;
        solarInfo.tzAbbr = tzAbbr;
        solarInfo.ianaVersion = ianaVersion;
        solarInfo.trueSolarStr = fmtDateUTC(tstDate);
        solarInfo.beijingStr = fmtDateUTC(bjDate);
      }
    }

    var calcGender = opts.gender === 'nonbinary' ? (opts.dayunPolarity === 'yang' ? 'male' : 'female') : (opts.gender || 'female');
    var solarReport = buildFromDates(tstDate, bjDate, calcGender, !!opts.timeUnknown);
    var clockReport = buildFromDates(wallDate, bjDate, calcGender, !!opts.timeUnknown);

    var diff = {
      checked: solarInfo.applied && !opts.timeUnknown,
      hourFlipped: !opts.timeUnknown && solarReport.pillars.hour.ganZhi !== clockReport.pillars.hour.ganZhi,
      dayFlipped: solarReport.pillars.day.ganZhi !== clockReport.pillars.day.ganZhi,
      monthFlipped: solarReport.pillars.month.ganZhi !== clockReport.pillars.month.ganZhi,
      anyFlipped: false,
      clockHour: clockReport.pillars.hour.ganZhi,
      solarHour: solarReport.pillars.hour.ganZhi,
      clockDay: clockReport.pillars.day.ganZhi,
      solarDay: solarReport.pillars.day.ganZhi
    };
    diff.anyFlipped = diff.checked && (diff.hourFlipped || diff.dayFlipped || diff.monthFlipped);

    var shichenTable = [];
    var shiftMin = solarInfo.totalOffsetMinutes || 0;
    BRANCHES.forEach(function (zhi, idx) {
      var solarStartMin = ((idx * 2 - 1 + 24) % 24) * 60;
      var solarEndMin = (solarStartMin + 120) % 1440;
      var clockStartMin = ((solarStartMin - Math.round(shiftMin)) % 1440 + 1440) % 1440;
      var clockEndMin = ((solarEndMin - Math.round(shiftMin)) % 1440 + 1440) % 1440;
      function hm(m) {
        var h = Math.floor(m / 60), mm = m % 60;
        return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
      }
      shichenTable.push({
        zhi: zhi,
        py: BRANCH_META[zhi].py,
        animal: BRANCH_META[zhi].animal,
        animalKey: BRANCH_META[zhi].key,
        solarRange: hm(solarStartMin) + '–' + hm(solarEndMin),
        clockRange: hm(clockStartMin) + '–' + hm(clockEndMin),
        isBirthHour: !opts.timeUnknown && solarReport.pillars.hour.zhi === zhi
      });
    });

    var forecastYr = (root.BaziCore && typeof root.BaziCore.forecastYear === 'function') ? root.BaziCore.forecastYear() : 2027;
    var fyMeta = getYearGanZhi(forecastYr);
    var taiSui = detectTaiSuiConflict(solarReport.zodiac.key, fyMeta.zodiacKey);

    return {
      report: solarReport,
      clockReport: clockReport,
      solarInfo: solarInfo,
      diff: diff,
      shichenTable: shichenTable,
      forecastYearMeta: fyMeta,
      taiSui: taiSui,
      zodiacAllies: getZodiacAllies(solarReport.zodiac.key)
    };
  }

  function buildKlaviyoBaseProps(chartData, form, langCode, toolId) {
    var r = chartData.report;
    var dmMeta = STEM_META[r.dayMaster] || { group: 'unknown', el: 'Unknown', yy: 'Unknown', display: 'Unknown' };
    var isThree = !!r.timeUnknown;
    var c = r.elements.counts;
    var elEntries = [
      ['wood', c.Wood || 0],
      ['fire', c.Fire || 0],
      ['earth', c.Earth || 0],
      ['metal', c.Metal || 0],
      ['water', c.Water || 0]
    ];
    var sortedDesc = elEntries.slice().sort(function (a, b) { return b[1] - a[1]; });
    var sortedAsc = elEntries.slice().sort(function (a, b) { return a[1] - b[1]; });
    var zk = r.zodiac.key || 'rat';
    var zInfo = ZODIAC_NAMES[zk] || { en: 'Unknown', zh: '' };
    var ts = chartData.taiSui || { status: 'neutral', type: 'neutral', severity: 'none' };

    return {
      signup_page: 'instantbazi_' + (toolId || 'bazi'),
      birth_year: form.year,
      birth_month: form.month,
      birth_day: form.day,
      birth_hour: isThree ? 'unknown' : form.hour,
      birth_minute: isThree ? 'unknown' : form.minute,
      birth_gender: form.gender,
      birth_city: form.place || '',
      birth_longitude: typeof form.lng === 'number' ? form.lng : '',
      analysis_language: langCode || 'en',
      is_three_pillar: isThree,

      pillar_year: r.pillars.year.ganZhi,
      pillar_month: r.pillars.month.ganZhi,
      pillar_day: r.pillars.day.ganZhi,
      pillar_hour: isThree ? 'unknown' : r.pillars.hour.ganZhi,
      four_pillars_full: r.pillars.year.ganZhi + ' ' + r.pillars.month.ganZhi + ' ' + r.pillars.day.ganZhi + ' ' + (isThree ? '??' : r.pillars.hour.ganZhi),

      day_master: r.dayMaster,
      day_master_group: dmMeta.group,
      day_master_element: dmMeta.el,
      day_master_polarity: dmMeta.yy,
      day_master_display: dmMeta.display,

      element_wood: (c.Wood || 0).toFixed(1),
      element_fire: (c.Fire || 0).toFixed(1),
      element_earth: (c.Earth || 0).toFixed(1),
      element_metal: (c.Metal || 0).toFixed(1),
      element_water: (c.Water || 0).toFixed(1),
      dominant_element: sortedDesc[0][0],
      weakest_element: sortedAsc[0][0],

      zodiac: zk,
      zodiac_display: zInfo.en + ' (' + zInfo.zh + ')',
      tai_sui_status: ts.status,
      tai_sui_type: ts.type,
      tai_sui_severity: ts.severity,

      year_ten_god: r.pillars.year.shiShenGan || '',
      month_ten_god: r.pillars.month.shiShenGan || '',
      hour_ten_god: isThree ? '' : (r.pillars.hour.shiShenGan || ''),

      calculated_at: new Date().toISOString()
    };
  }

  function computeCompatibility(chartA, chartB) {
    var a = chartA.report, b = chartB.report;
    var score = 62;
    var findings = [];

    var tA = a.diagnosis.tempScore, tB = b.diagnosis.tempScore;
    var combinedTemp = tA + tB;
    var thermalVerdict = '';
    if ((tA >= 0.8 && tB <= -0.5) || (tB >= 0.8 && tA <= -0.5)) {
      score += 14;
      thermalVerdict = 'Complementary Thermal Ecology (Warm + Cool balance)';
      findings.push({ type: 'positive', label: 'Climate Synergy', detail: 'Your seasonal temperatures actively regulate each other instead of amplifying extremes.' });
    } else if (Math.abs(combinedTemp) >= 2.6) {
      score -= 10;
      thermalVerdict = combinedTemp > 0 ? 'Double Heat Overload (High Friction / Burnout Risk)' : 'Double Cold / Damp (Emotional Distance Risk)';
      findings.push({ type: 'caution', label: 'Thermal Extremity', detail: combinedTemp > 0 ? 'Both charts run hot and dry — strong initial spark, but arguments escalate quickly without deliberate cooling space.' : 'Both charts run cool/inward — calm and loyal, but requires conscious warmth and direct communication.' });
    } else {
      score += 5;
      thermalVerdict = 'Moderate / Stable Climate';
      findings.push({ type: 'neutral', label: 'Thermal Balance', detail: 'Neither chart pushes the other into an extreme temperature state.' });
    }

    var dmA = a.dayMaster, dmB = b.dayMaster;
    var stemCombos = [['甲','己'],['乙','庚'],['丙','辛'],['丁','壬'],['戊','癸']];
    var hasStemCombo = stemCombos.some(function (p) { return (p[0] === dmA && p[1] === dmB) || (p[1] === dmA && p[0] === dmB); });
    if (hasStemCombo) {
      score += 12;
      findings.push({ type: 'positive', label: 'Day Master Stem Combination (' + dmA + '-' + dmB + ')', detail: 'Rare magnetic attraction between your core identities; easy natural rapport.' });
    }

    var spA = a.pillars.day.zhi, spB = b.pillars.day.zhi;
    var sixCombos = [['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']];
    var clashes = [['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']];
    var harms = [['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']];
    var triGroups = [['申','子','辰'],['寅','午','戌'],['亥','卯','未'],['巳','酉','丑']];

    var spouseRelation = 'Neutral Daily Rhythm';
    if (sixCombos.some(function (p) { return (p[0] === spA && p[1] === spB) || (p[1] === spA && p[0] === spB); })) {
      score += 14;
      spouseRelation = 'Six-Combination Spouse Palace (' + spA + '-' + spB + ' 六合)';
      findings.push({ type: 'positive', label: spouseRelation, detail: 'Strongest domestic glue in classical BaZi — day-to-day living habits lock together naturally.' });
    } else if (clashes.some(function (p) { return (p[0] === spA && p[1] === spB) || (p[1] === spA && p[0] === spB); })) {
      score -= 12;
      spouseRelation = 'Spouse Palace Clash (' + spA + '-' + spB + ' 六冲)';
      findings.push({ type: 'caution', label: spouseRelation, detail: 'Different domestic rhythms and friction around shared routines; thrives best when both keep independent domains/schedules.' });
    } else if (harms.some(function (p) { return (p[0] === spA && p[1] === spB) || (p[1] === spA && p[0] === spB); })) {
      score -= 7;
      spouseRelation = 'Spouse Palace Harm (' + spA + '-' + spB + ' 六害)';
      findings.push({ type: 'caution', label: spouseRelation, detail: 'Subtle unspoken expectations rather than loud fights; explicit boundaries prevent resentment.' });
    } else if (spA !== spB && triGroups.some(function (g) { return g.indexOf(spA) !== -1 && g.indexOf(spB) !== -1; })) {
      score += 9;
      spouseRelation = 'Three-Harmony Spouse Palace (' + spA + '-' + spB + ' 半三合)';
      findings.push({ type: 'positive', label: spouseRelation, detail: 'Shared long-term vision and smooth teamwork on major life decisions.' });
    } else if (spA === spB) {
      score += 3;
      spouseRelation = 'Mirror Spouse Palace (' + spA + '-' + spB + ')';
      findings.push({ type: 'neutral', label: spouseRelation, detail: 'High intuitive understanding of each other, though both share identical blind spots.' });
    }

    // Cross-element diversity synergy (deterministic, no pre-AI useful-god guess)
    var domA = EL_ORDER.slice().sort(function (x, y) { return (a.elements.pct[y] || 0) - (a.elements.pct[x] || 0); })[0];
    var domB = EL_ORDER.slice().sort(function (x, y) { return (b.elements.pct[y] || 0) - (b.elements.pct[x] || 0); })[0];
    if (domA !== domB) {
      score += 6;
      findings.push({ type: 'positive', label: 'Elemental Complementarity (' + domA + ' + ' + domB + ')', detail: 'Each chart leads with a distinct primary element, widening your combined problem-solving range.' });
    }

    score = Math.max(32, Math.min(96, Math.round(score)));
    var tier = score >= 82 ? 'High Structural Synergy' : (score >= 66 ? 'Balanced Growth Match' : (score >= 52 ? 'Dynamic / Requires Boundaries' : 'High Friction / Karmic Catalyst'));

    return {
      score: score,
      tier: tier,
      thermalVerdict: thermalVerdict,
      spouseRelation: spouseRelation,
      tempA: tA,
      tempB: tB,
      dmA: dmA,
      dmB: dmB,
      spA: spA,
      spB: spB,
      findings: findings
    };
  }

  function compute2027Forecast(chartData) {
    var r = chartData.report;
    var dm = r.dayMaster;
    var dingTenGod = getShiShen(dm, '丁');
    var weiTenGod = getShiShen(dm, '己');
    var pillarNames = r.timeUnknown ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
    var pillarLabels = { year: 'Year (Social / Outer)', month: 'Month (Career / Authority)', day: 'Day (Self / Spouse Palace)', hour: 'Hour (Projects / Legacy)' };

    var hits = [];
    pillarNames.forEach(function (k) {
      var z = r.pillars[k].zhi;
      var g = r.pillars[k].gan;
      if (z === '午') hits.push({ pillar: pillarLabels[k], kind: 'positive', code: 'Wu-Wei Six-Combo (午未六合)', note: 'Relief from 2026 Fire Horse pressure; allies and partnerships consolidate — read fine print before locking in long-term commitments.' });
      if (z === '丑') hits.push({ pillar: pillarLabels[k], kind: 'caution', code: 'Chou-Wei Earth Clash (丑未冲)', note: 'Storage clash shakes up stagnant structures (housing, job role, savings). Uncomfortable short-term, clears overdue dead weight.' });
      if (z === '子') hits.push({ pillar: pillarLabels[k], kind: 'caution', code: 'Zi-Wei Harm (子未害)', note: 'Friction between Water and dry Earth; guard against miscommunication and emotional over-extension.' });
      if (z === '亥' || z === '卯') hits.push({ pillar: pillarLabels[k], kind: 'positive', code: 'Wood Half-Harmony (' + z + '-未 半三合)', note: 'Constructive growth and momentum; turns ideas into tangible output.' });
      if (g === '壬') hits.push({ pillar: pillarLabels[k], kind: 'positive', code: 'Ding-Ren Stem Combo (丁壬合)', note: 'High visibility and strategic alliance year; opportunity to pivot or formalize a major deal.' });
    });

    var heatAlert = r.diagnosis.tempScore >= 1.2;
    var coldAlert = r.diagnosis.tempScore <= -1.2;
    var outlook = 'Consolidation & Strategic Pacing';
    if (coldAlert) outlook = 'Warming Tailwind (Fire-Earth Climate Relief)';
    else if (heatAlert) outlook = 'High-Heat Management (Pace Energy & Guard Cash)';

    return {
      yearGanZhi: '丁未',
      yearName: '2027 Fire Goat (Ding Wei)',
      dingTenGod: dingTenGod,
      dingTenGodEn: TEN_GOD_EN[dingTenGod] || dingTenGod,
      weiTenGod: weiTenGod,
      weiTenGodEn: TEN_GOD_EN[weiTenGod] || weiTenGod,
      outlook: outlook,
      heatAlert: heatAlert,
      hits: hits
    };
  }

  root.InstantBaziEngine = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    STEM_META: STEM_META,
    BRANCH_META: BRANCH_META,
    ZODIAC_NAMES: ZODIAC_NAMES,
    TEN_GOD_EN: TEN_GOD_EN,
    LIFE_STAGE_EN: LIFE_STAGE_EN,
    getShiShen: getShiShen,
    getYearGanZhi: getYearGanZhi,
    detectTaiSuiConflict: detectTaiSuiConflict,
    getZodiacAllies: getZodiacAllies,
    buildKlaviyoBaseProps: buildKlaviyoBaseProps,
    computeFullChart: computeFullChart,
    computeCompatibility: computeCompatibility,
    compute2027Forecast: compute2027Forecast
  };
})(typeof window !== 'undefined' ? window : globalThis);
