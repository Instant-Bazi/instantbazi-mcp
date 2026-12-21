/* InstantBaZi Professional Technical Dossier & Export Suite v1.0
 * Surpasses bazi-calculator.com (Free + Gold Premium tiers) 100% client-side in 0ms:
 *  1. Master Technical Chart Table: 4 Natal Pillars + Ming Gong (命宫) + Tai Yuan (胎元) + Shen Gong (身宫) + Live Transit + Active Da Yun
 *     with Y-M-D-H <-> H-D-M-Y toggle, Polarity, Hidden Stems (100/50/30% + 2-letter & full Ten Gods), 30 Melodic Na Yin,
 *     12 Qi Phases (DM & Self-Sitting), Void (Xun Kong), Exact Jie Qi Solar-Term Boundaries, and 18 Classical Symbolic Stars (Shen Sha).
 *  2. Season-Weighted Five Elements & 5 Ten-God Power Matrix + Supporting/Opposing % Bar + SVG Donut Charts (Natal vs. Live Transit).
 *  3. Complete Stem/Branch Interactions + 10 Heavenly Stems & 12 Earthly Branches Reference Trigger Matrix.
 *  4. Full 90-Year 10-Year Luck Pillars (Da Yun) Multi-Row Table (with Season Row, Na Yin, Qi Phase) + 12-Year Annual Liu Nian Matrix (2025-2036).
 *  5. Life Gua (Ming Gua) & Eight Mansions (Ba Zhai) 8-Sector Feng Shui Compass Table (exact degrees & directions).
 *  6. 4 Instant Exports: High-Res Retina PNG Chart Sheet, UTF-8 Excel/CSV Master Table, Clean Print/PDF Dossier, and Reddit/Forum Markdown Copy.
 */
(function (root) {
  'use strict';

  var STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];

  var TG_ABBR = {
    '日主': 'DM', '比肩': 'F', '劫财': 'RW', '食神': 'EG', '伤官': 'HO',
    '偏财': 'IW', '正财': 'DW', '七杀': '7K', '正官': 'DO', '偏印': 'IR', '正印': 'DR'
  };

  var NAYIN_EN = {
    '海中金': 'Sea Metal', '炉中火': 'Furnace Fire', '大林木': 'Great Forest Wood', '路旁土': 'Roadside Earth', '剑锋金': 'Sword-Edge Metal',
    '山头火': 'Mountain-Top Fire', '涧下水': 'Ravine Water', '城头土': 'City-Wall Earth', '白蜡金': 'White-Wax Metal', '杨柳木': 'Willow Wood',
    '泉中水': 'Spring Water', '屋上土': 'Roof-Tile Earth', '霹雳火': 'Thunderbolt Fire', '松柏木': 'Pine-Cypress Wood', '长流水': 'Long-Flowing Water',
    '沙中金': 'Sand Metal', '山下火': 'Mountain-Foot Fire', '平地木': 'Flatland Wood', '壁上土': 'Mural-Wall Earth', '金箔金': 'Gold-Foil Metal',
    '覆灯火': 'Lantern Fire', '天河水': 'Heavenly-River Water', '大驿土': 'Post-Road Earth', '钗钏金': 'Hairpin Metal', '桑柘木': 'Mulberry Wood',
    '大溪水': 'Great-Stream Water', '沙中土': 'Sand-Dune Earth', '天上火': 'Celestial Fire', '石榴木': 'Pomegranate Wood', '大海水': 'Great-Ocean Water'
  };

  var QI_PHASE_NUM = {
    '长生': '1. Birth (长生)', '沐浴': '2. Bath (沐浴)', '冠带': '3. Crown (冠带)', '临官': '4. Official (临官)',
    '帝旺': '5. Peak (帝旺)', '衰': '6. Decline (衰)', '病': '7. Sickness (病)', '死': '8. Death (死)',
    '墓': '9. Tomb (墓)', '绝': '10. Extinction (绝)', '胎': '11. Conception (胎)', '养': '12. Nurture (养)'
  };

  var BRANCH_SEASON = {
    '寅': 'spring', '卯': 'spring', '辰': 'spring',
    '巳': 'summer', '午': 'summer', '未': 'summer',
    '申': 'autumn', '酉': 'autumn', '戌': 'autumn',
    '亥': 'winter', '子': 'winter', '丑': 'winter'
  };

  var EIGHT_MANSIONS_META = [
    { key: 'sheng_qi', zh: '生气 Sheng Qi', en: 'Vitality & Wealth',   good: true,  note: 'Primary prosperity, career expansion & vitality sector' },
    { key: 'tian_yi',  zh: '天医 Tian Yi',  en: 'Heavenly Doctor',     good: true,  note: 'Health recovery, mentors & steady recuperation' },
    { key: 'yan_nian', zh: '延年 Yan Nian', en: 'Longevity & Harmony', good: true,  note: 'Marriage harmony, diplomacy & long-term alliances' },
    { key: 'fu_wei',   zh: '伏位 Fu Wei',   en: 'Stability & Study',   good: true,  note: 'Mental clarity, meditation & steady accumulation' },
    { key: 'huo_hai',  zh: '祸害 Huo Hai',  en: 'Minor Mishaps',       good: false, note: 'Petty friction, fatigue & verbal misunderstandings' },
    { key: 'wu_gui',   zh: '五鬼 Wu Gui',   en: 'Five Ghosts',         good: false, note: 'Sudden volatility, backstabbing & restless sleep' },
    { key: 'liu_sha',  zh: '六杀 Liu Sha',  en: 'Six Killings',        good: false, note: 'Relational tangles, legal/administrative distractions' },
    { key: 'jue_ming', zh: '绝命 Jue Ming', en: 'Total Loss',          good: false, note: 'Strongest depleting sector — avoid for bed/desk heading' }
  ];

  // Order of 8 sectors [ShengQi, TianYi, YanNian, FuWei, HuoHai, WuGui, LiuSha, JueMing] per Kua 1..9
  var KUA_8_SECTORS = {
    1: ['SE','E','S','N','W','NE','NW','SW'],
    2: ['NE','W','NW','SW','E','SE','S','N'],
    3: ['S','N','SE','E','SW','NW','NE','W'],
    4: ['N','S','E','SE','NW','SW','W','NE'],
    6: ['W','NE','SW','NW','SE','E','N','S'],
    7: ['NW','SW','NE','W','N','S','SE','E'],
    8: ['SW','NW','W','NE','S','N','E','SE'],
    9: ['E','SE','N','S','NE','W','SW','NW']
  };

  var COMPASS_DEG = {
    N:  '337.5°–22.5°',  NE: '22.5°–67.5°',   E:  '67.5°–112.5°', SE: '112.5°–157.5°',
    S:  '157.5°–202.5°', SW: '202.5°–247.5°', W:  '247.5°–292.5°', NW: '292.5°–337.5°'
  };

  var UI_LABELS = {
    en: {
      toggleOrder: 'Order: Y-M-D-H ⇄ H-D-M-Y',
      dlPng: '⬇ Download Chart PNG',
      dlCsv: '⬇ Download Excel / CSV Table',
      dlPdf: '⎙ Print / Save PDF Sheet',
      dlCopy: '📋 Copy Reddit / Forum Table',
      copied: '✓ Copied Table!',
      auxTitle: 'Auxiliary Palaces & Solar-Term Boundaries',
      mingLbl: 'Ming Gong (Life Palace 命宫)', taiLbl: 'Tai Yuan (Conception 胎元)', shenLbl: 'Shen Gong (Body Palace 身宫)',
      prevJieLbl: 'Prev Solar Term', nextJieLbl: 'Next Solar Term', onsetLbl: 'Da Yun Onset',
      rowPillar: 'Pillar', rowTenGod: 'Ten God (HS)', rowStem: 'Heavenly Stem', rowBranch: 'Earthly Branch',
      rowHidden: 'Hidden Stems (HHS)', rowNaYin: 'Melodic Na Yin', rowQiDm: 'DM Qi Phase (星运)',
      rowQiSelf: 'Self Qi Phase (自坐)', rowVoid: 'Void (空亡)', rowStars: 'Symbolic Stars (神煞)',
      expandAll: 'Expand All Tables', collapseTabs: 'Tabbed View',
      tab1: '1. Elements, Strength & 10-Gods',
      tab2: '2. 90-Yr Da Yun & 2025–2036 Annual',
      tab3: '3. Interactions & 10×12 Trigger Matrix',
      tab4: '4. 18 Symbolic Stars & Palaces',
      tab5: '5. Life Gua & 8-Mansions Compass',
      supBarTitle: 'Season-Weighted Day Master Support vs. Drain Formula: (HS + HHS) × Month Multiplier',
      supLbl: 'Supporting (Resource + Companion)', oppLbl: 'Opposing (Output + Wealth + Power)',
      tgMatrixTitle: 'Ten-God & Five-Element Power Comparison (Natal Chart vs. Today’s Live Transit)',
      colDomain: 'Ten-God Group', colElement: 'Element', colVisible: 'Visible', colHidden: 'Hidden', colSeasonWt: 'Season-Weighted', colNatalPct: 'Natal %', colTransitPct: 'Today Transit %',
      dayunFullTitle: 'Complete 9-Decade 10-Year Luck Pillars (Da Yun) Master Table',
      annualFullTitle: '12-Year Annual Liu Nian Tactical Roll (2025–2036)',
      colYear: 'Year', colAge: 'Age', colActiveDy: 'Active Da Yun', colPillar: 'Annual Pillar', colTriggers: 'Natal Clashes, Combos & Triggers',
      interNatalTitle: 'Detected Natal, Da Yun & Live Transit Stem-Branch Interactions',
      inter10Title: 'Reference Matrix A — How All 10 Heavenly Stems Interact With Your Chart',
      inter12Title: 'Reference Matrix B — How All 12 Earthly Branches Interact With Your Chart',
      starsTitle: 'Complete 18 Classical Symbolic Stars (Shen Sha) Audit',
      guaTitle: 'Life Gua (Ming Gua 命卦) & Eight Mansions (Ba Zhai 八宅) Feng Shui Compass',
      colMansion: 'Mansion Star', colSector: 'Compass Sector', colDegrees: 'Exact Degrees', colPolarity: 'Nature', colUsage: 'Classical Application',
      auspicious: 'Auspicious', inauspicious: 'Inauspicious'
    },
    de: {
      toggleOrder: 'Reihenfolge: J-M-T-S ⇄ S-T-M-J',
      dlPng: '⬇ Chart als PNG laden',
      dlCsv: '⬇ Excel / CSV Tabelle laden',
      dlPdf: '⎙ Drucken / Als PDF speichern',
      dlCopy: '📋 Forum-/Reddit-Tabelle kopieren',
      copied: '✓ Kopiert!',
      auxTitle: 'Zusatzpaläste & Astronomische Solarbegriffe (Jie Qi)',
      mingLbl: 'Ming Gong (Lebenspalast 命宫)', taiLbl: 'Tai Yuan (Empfängnis 胎元)', shenLbl: 'Shen Gong (Körperpalast 身宫)',
      prevJieLbl: 'Vorheriger Jie Qi', nextJieLbl: 'Nächster Jie Qi', onsetLbl: 'Da-Yun-Start',
      rowPillar: 'Säule', rowTenGod: 'Zehn Götter', rowStem: 'Himmelsstamm', rowBranch: 'Erdzweig',
      rowHidden: 'Verborgene Stämme (HHS)', rowNaYin: 'Na Yin Melodie', rowQiDm: 'DM Qi-Phase (星运)',
      rowQiSelf: ' Eigen-Phase (自坐)', rowVoid: 'Leere (空亡)', rowStars: 'Symbolische Sterne (神煞)',
      expandAll: 'Alle Tabellen ausklappen', collapseTabs: 'Tab-Ansicht',
      tab1: '1. Elemente, Stärke & 10 Götter',
      tab2: '2. 90-J. Da Yun & Jahresmatrix 2025–2036',
      tab3: '3. Interaktionen & 10×12 Matrix',
      tab4: '4. 18 Symbolische Sterne & Paläste',
      tab5: '5. Lebens-Gua & 8-Häuser-Kompass',
      supBarTitle: 'Saisonal gewichtete Tagesmeister-Bilanz: (HS + HHS) × Monatsfaktor',
      supLbl: 'Stützend (Ressource + Parallel)', oppLbl: 'Ableitend (Output + Wohlstand + Macht)',
      tgMatrixTitle: 'Zehn-Götter & Element-Vergleich (Geburtschart vs. Tages-Transit)',
      colDomain: 'Zehn-Götter-Gruppe', colElement: 'Element', colVisible: 'Sichtbar', colHidden: 'Verborgen', colSeasonWt: 'Saisonal gew.', colNatalPct: 'Geburt %', colTransitPct: 'Transit %',
      dayunFullTitle: 'Vollständige 10-Jahres-Glückssäulen (Da Yun) über 9 Jahrzehnte',
      annualFullTitle: '12-Jahres Liu-Nian Übersicht (2025–2036)',
      colYear: 'Jahr', colAge: 'Alter', colActiveDy: 'Aktives Da Yun', colPillar: 'Jahressäule', colTriggers: 'Ausgelöste Kombinationen & Konflikte',
      interNatalTitle: 'Erkannte Stamm- & Zweig-Interaktionen (Geburt, Da Yun & Transit)',
      inter10Title: 'Referenzmatrix A — Wechselwirkung aller 10 Himmelsstämme mit Ihrem Chart',
      inter12Title: 'Referenzmatrix B — Wechselwirkung aller 12 Erdzweige mit Ihrem Chart',
      starsTitle: 'Vollständige Prüfung der 18 klassischen Symbolischen Sterne (Shen Sha)',
      guaTitle: 'Lebens-Gua (Ming Gua 命卦) & Acht-Häuser-Feng-Shui-Kompass (Ba Zhai)',
      colMansion: 'Stern', colSector: 'Richtung', colDegrees: 'Gradbereich', colPolarity: 'Qualität', colUsage: 'Klassische Anwendung',
      auspicious: 'Günstig', inauspicious: 'Ungünstig'
    },
    fr: {
      toggleOrder: 'Ordre : A-M-J-H ⇄ H-J-M-A',
      dlPng: '⬇ Télécharger PNG',
      dlCsv: '⬇ Télécharger Excel / CSV',
      dlPdf: '⎙ Imprimer / Enregistrer PDF',
      dlCopy: '📋 Copier table Reddit / Forum',
      copied: '✓ Table copiée !',
      auxTitle: 'Palais Auxiliaires & Termes Solaires Astronomiques (Jie Qi)',
      mingLbl: 'Ming Gong (Palais de Vie 命宫)', taiLbl: 'Tai Yuan (Conception 胎元)', shenLbl: 'Shen Gong (Palais du Corps 身宫)',
      prevJieLbl: 'Jie Qi précédent', nextJieLbl: 'Jie Qi suivant', onsetLbl: 'Début Da Yun',
      rowPillar: 'Pilier', rowTenGod: 'Dix Dieux', rowStem: 'Tronc Céleste', rowBranch: 'Branche Terrestre',
      rowHidden: 'Troncs Cachés (HHS)', rowNaYin: 'Na Yin Mélodique', rowQiDm: 'Phase Qi MJ (星运)',
      rowQiSelf: 'Phase propre (自坐)', rowVoid: 'Vide (空亡)', rowStars: 'Étoiles Symboliques (神煞)',
      expandAll: 'Tout déployer', collapseTabs: 'Vue par onglets',
      tab1: '1. Éléments, Force & 10 Dieux',
      tab2: '2. Da Yun (90 ans) & Années 2025–2036',
      tab3: '3. Interactions & Matrice 10×12',
      tab4: '4. 18 Étoiles Shen Sha & Palais',
      tab5: '5. Ming Gua & Boussole Feng Shui',
      supBarTitle: 'Équilibre saisonnier du Maître du Jour : (HS + HHS) × Multiplicateur mensuel',
      supLbl: 'Soutien (Ressource + Parallèle)', oppLbl: 'Drainage (Production + Richesse + Pouvoir)',
      tgMatrixTitle: 'Puissance des Dix Dieux & Cinq Éléments (Thème natal vs Transit du jour)',
      colDomain: 'Groupe Dix Dieux', colElement: 'Élément', colVisible: 'Visible', colHidden: 'Caché', colSeasonWt: 'Pondéré saison', colNatalPct: 'Natal %', colTransitPct: 'Transit %',
      dayunFullTitle: 'Table complète des Piliers de Chance (Da Yun) sur 9 décennies',
      annualFullTitle: 'Matrice annuelle Liu Nian sur 12 ans (2025–2036)',
      colYear: 'Année', colAge: 'Âge', colActiveDy: 'Da Yun actif', colPillar: 'Pilier annuel', colTriggers: 'Chocs, combinaisons & déclencheurs nataux',
      interNatalTitle: 'Interactions détectées (Thème natal, Da Yun & Transit)',
      inter10Title: 'Matrice A — Interactions des 10 Troncs Célestes avec votre thème',
      inter12Title: 'Matrice B — Interactions des 12 Branches Terrestres avec votre thème',
      starsTitle: 'Audit complet des 18 Étoiles Symboliques classiques (Shen Sha)',
      guaTitle: 'Gua de Vie (Ming Gua 命卦) & Boussole des Huit Demeures (Ba Zhai)',
      colMansion: 'Étoile', colSector: 'Secteur', colDegrees: 'Degrés exacts', colPolarity: 'Nature', colUsage: 'Usage classique',
      auspicious: 'Favorable', inauspicious: 'Défavorable'
    },
    es: {
      toggleOrder: 'Orden: A-M-D-H ⇄ H-D-M-A',
      dlPng: '⬇ Descargar PNG',
      dlCsv: '⬇ Descargar tabla Excel / CSV',
      dlPdf: '⎙ Imprimir / Guardar PDF',
      dlCopy: '📋 Copiar tabla Reddit / Foro',
      copied: '✓ ¡Tabla copiada!',
      auxTitle: 'Palacios Auxiliares y Términos Solares Astronómicos (Jie Qi)',
      mingLbl: 'Ming Gong (Palacio de Vida 命宫)', taiLbl: 'Tai Yuan (Concepción 胎元)', shenLbl: 'Shen Gong (Palacio Corporal 身宫)',
      prevJieLbl: 'Jie Qi previo', nextJieLbl: 'Jie Qi siguiente', onsetLbl: 'Inicio Da Yun',
      rowPillar: 'Pilar', rowTenGod: 'Diez Dioses', rowStem: 'Tronco Celeste', rowBranch: 'Rama Terrestre',
      rowHidden: 'Troncos Ocultos (HHS)', rowNaYin: 'Na Yin Melódico', rowQiDm: 'Fase Qi MD (星运)',
      rowQiSelf: 'Fase propia (自坐)', rowVoid: 'Vacío (空亡)', rowStars: 'Estrellas Simbólicas (神煞)',
      expandAll: 'Expandir todas las tablas', collapseTabs: 'Vista por pestañas',
      tab1: '1. Elementos, Fuerza y 10 Dioses',
      tab2: '2. Da Yun (90 años) y Años 2025–2036',
      tab3: '3. Interacciones y Matriz 10×12',
      tab4: '4. 18 Estrellas Shen Sha y Palacios',
      tab5: '5. Ming Gua y Brújula 8 Mansiones',
      supBarTitle: 'Fuerza estacional del Maestro del Día: (HS + HHS) × Multiplicador mensual',
      supLbl: 'Soporte (Recurso + Paralelo)', oppLbl: 'Drenaje (Producción + Riqueza + Poder)',
      tgMatrixTitle: 'Comparativa de Diez Dioses y Cinco Elementos (Carta Natal vs. Tránsito Hoy)',
      colDomain: 'Grupo Diez Dioses', colElement: 'Elemento', colVisible: 'Visible', colHidden: 'Oculto', colSeasonWt: 'Peso estacional', colNatalPct: 'Natal %', colTransitPct: 'Tránsito %',
      dayunFullTitle: 'Tabla maestra de Pilares de Suerte (Da Yun) de 9 décadas',
      annualFullTitle: 'Matriz anual Liu Nian de 12 años (2025–2036)',
      colYear: 'Año', colAge: 'Edad', colActiveDy: 'Da Yun activo', colPillar: 'Pilar anual', colTriggers: 'Choques, combinaciones y activaciones natales',
      interNatalTitle: 'Interacciones detectadas (Carta Natal, Da Yun y Tránsito)',
      inter10Title: 'Matriz A — Interacción de los 10 Troncos Celestes con tu carta',
      inter12Title: 'Matriz B — Interacción de las 12 Ramas Terrestres con tu carta',
      starsTitle: 'Auditoría completa de las 18 Estrellas Simbólicas clásicas (Shen Sha)',
      guaTitle: 'Gua de Vida (Ming Gua 命卦) y Brújula Feng Shui de las Ocho Mansiones',
      colMansion: 'Estrella', colSector: 'Sector', colDegrees: 'Grados exactos', colPolarity: 'Naturaleza', colUsage: 'Aplicación clásica',
      auspicious: 'Favorable', inauspicious: 'Desfavorable'
    },
    zh: {
      toggleOrder: '排盘顺序：年月日时 ⇄ 时日月年（古法）',
      dlPng: '⬇ 下载高清命盘大图 (PNG)',
      dlCsv: '⬇ 导出完整命盘大表 (Excel/CSV)',
      dlPdf: '⎙ 打印 / 导出 PDF 命书页',
      dlCopy: '📋 复制论坛/Reddit 纯文本排盘表',
      copied: '✓ 已复制排盘表！',
      auxTitle: '三垣宫位（命宫/胎元/身宫）与精确交节时刻',
      mingLbl: '命宫 (Ming Gong)', taiLbl: '胎元 (Tai Yuan)', shenLbl: '身宫 (Shen Gong)',
      prevJieLbl: '上一交节', nextJieLbl: '下一交节', onsetLbl: '精确起运',
      rowPillar: '柱位', rowTenGod: '主星（十神）', rowStem: '天干', rowBranch: '地支',
      rowHidden: '藏干与副星', rowNaYin: '六十纳音', rowQiDm: '星运（日主十二长生）',
      rowQiSelf: '自坐（本柱长生）', rowVoid: '空亡', rowStars: '神煞吉凶',
      expandAll: '一键平铺展开全部专业大表', collapseTabs: '收起为分栏页签',
      tab1: '1. 月令旺相五行与十神能量图',
      tab2: '2. 九步大运全表与 2025–2036 流年矩阵',
      tab3: '3. 干支合冲刑害破与十干十二支应期表',
      tab4: '4. 十八项传统神煞与三垣详解',
      tab5: '5. 八宅命卦与罗盘吉凶方位度向表',
      supBarTitle: '月令旺相休囚死加权能量对比：(天干 + 藏干) × 月令系数',
      supLbl: '生扶党（印星 + 比劫）', oppLbl: '克泄耗党（食伤 + 财星 + 官杀）',
      tgMatrixTitle: '五类十神与五行力量对照表（原局 vs 今日实时流日盘）',
      colDomain: '十神分党', colElement: '对应五行', colVisible: '天干明字', colHidden: '地支藏干', colSeasonWt: '得令加权分', colNatalPct: '原局占比', colTransitPct: '今日流盘占比',
      dayunFullTitle: '九十年大运完整细盘大表（含季节色带、纳音、长生、冲合）',
      annualFullTitle: '2025–2036 连续十二年流年干支与原局应期大表',
      colYear: '公历年', colAge: '虚/周岁', colActiveDy: '所属大运', colPillar: '流年干支', colTriggers: '引动原局合冲刑害与太岁关系',
      interNatalTitle: '原局、当前大运及今日流盘干支作用关系总览',
      inter10Title: '应期矩阵 A — 十天干（甲至癸）遇原局引动速查表',
      inter12Title: '应期矩阵 B — 十二地支（子至亥）遇原局合冲神煞速查表',
      starsTitle: '十八项古典子平神煞逐柱核验明细',
      guaTitle: '个人八宅命卦（东四命/西四命）与罗盘八方度数吉凶表',
      colMansion: '八宅游星', colSector: '方位', colDegrees: '罗盘精确度数', colPolarity: '吉凶属性', colUsage: '传统阳宅与办公朝向应用',
      auspicious: '吉方', inauspicious: '凶方'
    },
    'zh-tw': {
      toggleOrder: '排盤順序：年月日時 ⇄ 時日月年（古法）',
      dlPng: '⬇ 下載高清命盤大圖 (PNG)',
      dlCsv: '⬇ 匯出完整命盤大表 (Excel/CSV)',
      dlPdf: '⎙ 列印 / 匯出 PDF 命書頁',
      dlCopy: '📋 複製論壇/Reddit 純文字排盤表',
      copied: '✓ 已複製排盤表！',
      auxTitle: '三垣宮位（命宮/胎元/身宮）與精確交節時刻',
      mingLbl: '命宮 (Ming Gong)', taiLbl: '胎元 (Tai Yuan)', shenLbl: '身宮 (Shen Gong)',
      prevJieLbl: '上一交節', nextJieLbl: '下一交節', onsetLbl: '精確起運',
      rowPillar: '柱位', rowTenGod: '主星（十神）', rowStem: '天干', rowBranch: '地支',
      rowHidden: '藏干與副星', rowNaYin: '六十納音', rowQiDm: '星運（日主十二長生）',
      rowQiSelf: '自坐（本柱長生）', rowVoid: '空亡', rowStars: '神煞吉凶',
      expandAll: '一鍵平鋪展開全部專業大表', collapseTabs: '收起為分欄頁籤',
      tab1: '1. 月令旺相五行與十神能量圖',
      tab2: '2. 九步大運全表與 2025–2036 流年矩陣',
      tab3: '3. 干支合沖刑害破與十干十二支應期表',
      tab4: '4. 十八項傳統神煞與三垣詳解',
      tab5: '5. 八宅命卦與羅盤吉凶方位度向表',
      supBarTitle: '月令旺相休囚死加權能量對比：(天干 + 藏干) × 月令係數',
      supLbl: '生扶黨（印星 + 比劫）', oppLbl: '剋洩耗黨（食傷 + 財星 + 官殺）',
      tgMatrixTitle: '五類十神與五行力量對照表（原局 vs 今日即時流日盤）',
      colDomain: '十神分黨', colElement: '對應五行', colVisible: '天干明字', colHidden: '地支藏干', colSeasonWt: '得令加權分', colNatalPct: '原局佔比', colTransitPct: '今日流盤佔比',
      dayunFullTitle: '九十年大運完整細盤大表（含季節色帶、納音、長生、沖合）',
      annualFullTitle: '2025–2036 連續十二年流年干支與原局應期大表',
      colYear: '國曆年', colAge: '歲數', colActiveDy: '所屬大運', colPillar: '流年干支', colTriggers: '引動原局合沖刑害與太歲關係',
      interNatalTitle: '原局、目前大運及今日流盤干支作用關係總覽',
      inter10Title: '應期矩陣 A — 十天干（甲至癸）遇原局引動速查表',
      inter12Title: '應期矩陣 B — 十二地支（子至亥）遇原局合沖神煞速查表',
      starsTitle: '十八項古典子平神煞逐柱核驗明細',
      guaTitle: '個人八宅命卦（東四命/西四命）與羅盤八方度數吉凶表',
      colMansion: '八宅遊星', colSector: '方位', colDegrees: '羅盤精確度數', colPolarity: '吉凶屬性', colUsage: '傳統陽宅與辦公朝向應用',
      auspicious: '吉方', inauspicious: '凶方'
    }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function qiPhaseOf(stemGan, branchZhi) {
    if (!root.BaziCore || !root.LunarUtil || !stemGan || !branchZhi) return '';
    try { return root.BaziCore.lifeStage(stemGan, branchZhi, root.LunarUtil); }
    catch (_) { return ''; }
  }

  function formatNaYin(nyZh, lang) {
    if (!nyZh) return '—';
    if (lang === 'zh' || lang === 'zh-tw') return nyZh;
    return NAYIN_EN[nyZh] ? (NAYIN_EN[nyZh] + ' (' + nyZh + ')') : nyZh;
  }

  function formatQiPhase(qpZh, lang) {
    if (!qpZh) return '—';
    if (lang === 'zh' || lang === 'zh-tw') return qpZh;
    return QI_PHASE_NUM[qpZh] || qpZh;
  }

  // ============ 18 Classical Symbolic Stars (Shen Sha) Engine ============
  function compute18SymbolicStars(pillars, timeUnknown) {
    var pKeys = timeUnknown ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
    var dm = pillars.day.gan;
    var yGan = pillars.year.gan;
    var yZhi = pillars.year.zhi;
    var mZhi = pillars.month.zhi;
    var dZhi = pillars.day.zhi;
    var dGZ = pillars.day.ganZhi;

    var perPillar = { year: [], month: [], day: [], hour: [] };
    var catalog = [];

    function addBranchStar(nameZh, nameEn, desc, targetChars, basisLabel) {
      if (!targetChars) return;
      var hits = [];
      pKeys.forEach(function (pk) {
        var z = pillars[pk].zhi;
        if (targetChars.indexOf(z) !== -1) {
          hits.push(pk);
          perPillar[pk].push({ zh: nameZh, en: nameEn });
        }
      });
      catalog.push({ zh: nameZh, en: nameEn, targets: targetChars, basis: basisLabel, hits: hits, desc: desc });
    }

    function addStemOrBranchStar(nameZh, nameEn, desc, targetChar, basisLabel) {
      if (!targetChar) return;
      var hits = [];
      pKeys.forEach(function (pk) {
        if (pillars[pk].gan === targetChar || pillars[pk].zhi === targetChar) {
          hits.push(pk);
          perPillar[pk].push({ zh: nameZh, en: nameEn });
        }
      });
      catalog.push({ zh: nameZh, en: nameEn, targets: targetChar, basis: basisLabel, hits: hits, desc: desc });
    }

    var dmIdx = STEMS.indexOf(dm);
    var ygIdx = STEMS.indexOf(yGan);
    // 1. Heavenly Nobleman (天乙贵人 — Day & Year Stem)
    var tianYiMap = ['丑未','子申','亥酉','亥酉','丑未','子申','丑未','寅午','卯巳','卯巳'];
    var tyTargets = (tianYiMap[dmIdx] || '') + (tianYiMap[ygIdx] || '');
    addBranchStar('天乙贵人', 'Heavenly Nobleman', 'Supreme benefactor, crisis rescue & high-status mentors', tyTargets, 'Day/Year Stem');

    // 2. Taiji Nobleman (太极贵人)
    var taiJiMap = ['子午','子午','卯酉','卯酉','辰戌丑未','辰戌丑未','寅亥','寅亥','巳申','巳申'];
    addBranchStar('太极贵人', 'Taiji Nobleman', 'Metaphysical intuition, deep research & philosophical mastery', taiJiMap[dmIdx] || '', 'Day Stem');

    // 3. Academic / Literacy Star (文昌贵人)
    var wenChangMap = ['巳','午','申','酉','申','酉','亥','子','寅','卯'];
    addBranchStar('文昌贵人', 'Academic Star (Wen Chang)', 'Writing, examination sharpness, scholarly reputation & rhetoric', wenChangMap[dmIdx] || '', 'Day Stem');

    // 4. Prosperity Lu Star (禄神)
    var luMap = ['寅','卯','巳','午','巳','午','申','酉','亥','子'];
    addBranchStar('禄神', 'Prosperity Star (Lu)', 'Self-sustaining earned income, physical vigor & material independence', luMap[dmIdx] || '', 'Day Stem');

    // 5. Yang Blade (羊刃)
    var yangRenMap = { '甲':'卯', '乙':'辰', '丙':'午', '丁':'未', '戊':'午', '己':'未', '庚':'酉', '辛':'戌', '壬':'子', '癸':'丑' };
    addBranchStar('羊刃', 'Yang Blade', 'Extreme competitive drive, surgical decisiveness & high-intensity pressure', yangRenMap[dm] || '', 'Day Stem');

    // 6. Golden Carriage (金舆)
    var jinYuMap = ['辰','巳','未','申','未','申','戌','亥','丑','寅'];
    addBranchStar('金舆', 'Golden Carriage', 'Affluent spouse tie, travel comfort & social prestige', jinYuMap[dmIdx] || '', 'Day Stem');

    // 7. Heavenly Virtue (天德贵人 — Month Branch)
    var tianDeMap = { '寅':'丁','卯':'申','辰':'壬','巳':'辛','午':'亥','未':'甲','申':'癸','酉':'寅','戌':'丙','亥':'乙','子':'巳','丑':'庚' };
    addStemOrBranchStar('天德贵人', 'Heavenly Virtue', 'Innate moral protection, diffusing legal/interpersonal disasters', tianDeMap[mZhi] || '', 'Month Branch');

    // 8. Monthly Virtue (月德贵人 — Month Branch)
    var yueDeMap = { '寅':'丙','午':'丙','戌':'丙', '申':'壬','子':'壬','辰':'壬', '亥':'甲','卯':'甲','未':'甲', '巳':'庚','酉':'庚','丑':'庚' };
    addStemOrBranchStar('月德贵人', 'Monthly Virtue', 'Grace under pressure, maternal/mentor goodwill & reputation buffer', yueDeMap[mZhi] || '', 'Month Branch');

    // San He Trio lookup helper (Year & Day Branch)
    function trioLookup(table) {
      var groups = ['申子辰','寅午戌','巳酉丑','亥卯未'];
      var out = '';
      [yZhi, dZhi].forEach(function (bz) {
        var gi = groups.findIndex(function (g) { return g.indexOf(bz) !== -1; });
        if (gi !== -1 && out.indexOf(table[gi]) === -1) out += table[gi];
      });
      return out;
    }

    // 9. Commanding General (将星)
    addBranchStar('将星', 'Commanding General', 'Executive authority, organizational command & composure', trioLookup(['子','午','酉','卯']), 'Year/Day Branch');
    // 10. Canopy / Star of Arts (华盖)
    addBranchStar('华盖', 'Canopy (Star of Arts)', 'Aesthetic mastery, solitary genius, craft & spiritual depth', trioLookup(['辰','戌','丑','未']), 'Year/Day Branch');
    // 11. Travelling Horse (驿马)
    addBranchStar('驿马', 'Travelling Horse', 'Cross-border mobility, global trade, relocation & rapid pivots', trioLookup(['寅','申','亥','巳']), 'Year/Day Branch');
    // 12. Peach Blossom (桃花)
    addBranchStar('桃花', 'Peach Blossom', 'Charisma, romantic magnetism, public audience appeal & aesthetics', trioLookup(['酉','卯','午','子']), 'Year/Day Branch');

    // 13. Red Luan (红鸾) & 14. Sky Happiness (天喜) from Year Branch
    var yzIdx = BRANCHES.indexOf(yZhi);
    var hongLuanZhi = BRANCHES[(3 - yzIdx + 12) % 12];
    var tianXiZhi = BRANCHES[(9 - yzIdx + 12) % 12];
    addBranchStar('红鸾', 'Red Luan Romance', 'Formal courtship, marriage milestone & deep relational bond', hongLuanZhi, 'Year Branch');
    addBranchStar('天喜', 'Sky Happiness', 'Celebration, childbirth, public goodwill & joyful alliances', tianXiZhi, 'Year Branch');

    // 15. Solitary Star (孤辰) & 16. Forlorn Star (寡宿) from Year Branch season
    var guGua = {
      '亥':['寅','戌'],'子':['寅','戌'],'丑':['寅','戌'],
      '寅':['巳','丑'],'卯':['巳','丑'],'辰':['巳','丑'],
      '巳':['申','辰'],'午':['申','辰'],'未':['申','辰'],
      '申':['亥','未'],'酉':['亥','未'],'戌':['亥','未']
    }[yZhi] || ['',''];
    addBranchStar('孤辰', 'Solitary Star (Gu Chen)', ' fiercely independent judgment, self-reliance & emotional autonomy', guGua[0], 'Year Branch');
    addBranchStar('寡宿', 'Forlorn Star (Gua Su)', 'Need for private sanctuary, selective intimacy & deep inner focus', guGua[1], 'Year Branch');

    // 17. Kui Gang (魁罡 — Day Pillar)
    var isKuiGang = ['庚辰','庚戌','壬辰','戊戌'].indexOf(dGZ) !== -1;
    if (isKuiGang) perPillar.day.push({ zh: '魁罡', en: 'Kui Gang Authority' });
    catalog.push({ zh: '魁罡', en: 'Kui Gang Authority', targets: '庚辰/庚戌/壬辰/戊戌', basis: 'Day Pillar', hits: isKuiGang ? ['day'] : [], desc: 'Fierce leadership willpower, intolerance for mediocrity & sharp intellect' });

    // 18. Yin-Yang Friction (阴阳差错 — Day Pillar)
    var yyErrSet = ['丙子','丁丑','戊寅','辛卯','壬辰','癸巳','丙午','丁未','戊申','辛酉','壬戌','癸亥'];
    var isYyErr = yyErrSet.indexOf(dGZ) !== -1;
    if (isYyErr) perPillar.day.push({ zh: '阴阳差错', en: 'Yin-Yang Friction' });
    catalog.push({ zh: '阴阳差错', en: 'Yin-Yang Friction', targets: dGZ, basis: 'Day Pillar', hits: isYyErr ? ['day'] : [], desc: 'Unconventional marriage dynamics or in-law friction requiring explicit boundaries' });

    return { perPillar: perPillar, catalog: catalog };
  }

  // ============ Stem & Branch Reference Trigger Matrices (10 Stems x Natal, 12 Branches x Natal) ============
  function computeStemBranchTriggerMatrices(pillars, timeUnknown) {
    var E = root.InstantBaziEngine;
    var BC = root.BaziCore;
    var dm = pillars.day.gan;
    var pKeys = timeUnknown ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
    var stemCombos = { '甲':'己 (Earth)', '己':'甲 (Earth)', '乙':'庚 (Metal)', '庚':'乙 (Metal)', '丙':'辛 (Water)', '辛':'丙 (Water)', '丁':'壬 (Wood)', '壬':'丁 (Wood)', '戊':'癸 (Fire)', '癸':'戊 (Fire)' };
    var stemClashes = { '甲':'庚', '庚':'甲', '乙':'辛', '辛':'乙', '丙':'壬', '壬':'丙', '丁':'癸', '癸':'丁' };

    var stems10 = STEMS.map(function (g) {
      var meta = E.STEM_META[g];
      var tg = E.getShiShen(dm, g);
      var triggers = [];
      pKeys.forEach(function (pk) {
        var ng = pillars[pk].gan;
        if (stemCombos[g] && stemCombos[g][0] === ng) triggers.push('Stem Combo ' + g + '-' + ng + ' [' + pk.toUpperCase() + ']');
        if (stemClashes[g] === ng) triggers.push('Stem Clash ' + g + '-' + ng + ' [' + pk.toUpperCase() + ']');
      });
      return { gan: g, py: meta.py, el: meta.el, yy: meta.yy, tenGod: tg, abbr: TG_ABBR[tg] || '', triggers: triggers };
    });

    var branches12 = BRANCHES.map(function (z) {
      var bMeta = E.BRANCH_META[z];
      var triggers = [];
      pKeys.forEach(function (pk) {
        var nz = pillars[pk].zhi;
        var rels = (BC && typeof BC.annualRelations === 'function') ? BC.annualRelations(nz, z) : [];
        rels.forEach(function (r) { triggers.push(r + ' (' + z + '-' + nz + ' ' + pk.toUpperCase() + ')'); });
      });
      return {
        zhi: z, py: bMeta.py, animal: bMeta.animal, animalKey: bMeta.key, el: bMeta.el,
        hide: bMeta.hide.map(function (hg) {
          var tg = E.getShiShen(dm, hg);
          return hg + '(' + (TG_ABBR[tg] || '') + ')';
        }).join(' '),
        qiDm: qiPhaseOf(dm, z),
        triggers: triggers
      };
    });

    return { stems10: stems10, branches12: branches12 };
  }

  // ============ Auxiliary Palaces, Live Transit, 12-Yr Annual Roll & Full Pro Dossier ============
  function computeProDossier(chartData, form) {
    var E = root.InstantBaziEngine;
    var BC = root.BaziCore;
    var Solar = root.Solar;
    var LunarUtil = root.LunarUtil;
    var r = chartData.report;
    var dm = r.dayMaster;

    // 1. Reconstruct lunar EightChar for Auxiliary Palaces & Exact Jie Qi
    var aux = { mingGong: '', mingNaYin: '', taiYuan: '', taiNaYin: '', shenGong: '', shenNaYin: '', prevJie: '', nextJie: '' };
    try {
      var sp = r.solarDateStr.split(/[- :]/).map(Number);
      var sObj = Solar.fromYmdHms(sp[0], sp[1], sp[2], sp[3] || 12, sp[4] || 0, 0);
      var lun = sObj.getLunar();
      var ec = lun.getEightChar();
      aux.mingGong = ec.getMingGong();
      aux.mingNaYin = ec.getMingGongNaYin();
      aux.taiYuan = ec.getTaiYuan();
      aux.taiNaYin = ec.getTaiYuanNaYin();
      aux.shenGong = ec.getShenGong();
      aux.shenNaYin = ec.getShenGongNaYin();
      var pj = lun.getPrevJie(), nj = lun.getNextJie();
      if (pj) aux.prevJie = pj.getName() + ' · ' + pj.getSolar().toYmdHms().slice(0, 16);
      if (nj) aux.nextJie = nj.getName() + ' · ' + nj.getSolar().toYmdHms().slice(0, 16);
    } catch (_) {}

    function enrichGZ(gz) {
      if (!gz || gz.length < 2) return null;
      var g = gz[0], z = gz[1];
      var gm = E.STEM_META[g] || {}, bm = E.BRANCH_META[z] || {};
      var hide = bm.hide || [];
      var ny = (LunarUtil && LunarUtil.NAYIN && LunarUtil.NAYIN[gz]) || '';
      return {
        ganZhi: gz, gan: g, zhi: z, ganEl: gm.el || '', zhiEl: bm.el || '',
        shiShenGan: E.getShiShen(dm, g),
        hideGan: hide,
        shiShenZhi: hide.map(function (hg) { return E.getShiShen(dm, hg); }),
        naYin: ny,
        diShiDm: qiPhaseOf(dm, z),
        diShiSelf: qiPhaseOf(g, z),
        xunKong: LunarUtil ? LunarUtil.getXunKong(gz) : ''
      };
    }

    // 2. Today's Live Transit Chart (Current UTC+8 Solar Pillars)
    var now = new Date();
    var bjNow = new Date(now.getTime() + 28800000);
    var transitPillars = null;
    try {
      var sNow = Solar.fromYmdHms(bjNow.getUTCFullYear(), bjNow.getUTCMonth() + 1, bjNow.getUTCDate(), bjNow.getUTCHours(), bjNow.getUTCMinutes(), 0);
      var ecNow = sNow.getLunar().getEightChar();
      transitPillars = {
        year:  enrichGZ(ecNow.getYear()),
        month: enrichGZ(ecNow.getMonth()),
        day:   enrichGZ(ecNow.getDay()),
        hour:  enrichGZ(ecNow.getTime())
      };
    } catch (_) {}

    // 3. Season-Weighted Elements & 5 Ten-God Domains (Natal vs Live Transit)
    var natalFiltered = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (k === 'hour' && r.timeUnknown) return;
      natalFiltered[k] = r.pillars[k];
      natalFiltered[k].diShiSelf = qiPhaseOf(r.pillars[k].gan, r.pillars[k].zhi);
    });
    var natalDist = BC.elementDistribution(natalFiltered);
    var transitDist = transitPillars ? BC.elementDistribution(transitPillars) : natalDist;

    var dmEl = E.STEM_META[dm].el;
    var elOrder = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
    var mi = elOrder.indexOf(dmEl);
    var roleDefs = [
      { key: 'companion', zh: '比劫 Companion (Parallel)', el: dmEl, support: true },
      { key: 'output',    zh: '食伤 Output (Expression)',  el: elOrder[(mi + 1) % 5], support: false },
      { key: 'wealth',    zh: '财星 Wealth (Control)',     el: elOrder[(mi + 2) % 5], support: false },
      { key: 'power',     zh: '官杀 Power (Authority)',    el: elOrder[(mi + 3) % 5], support: false },
      { key: 'resource',  zh: '印星 Resource (Support)',   el: elOrder[(mi + 4) % 5], support: true }
    ];

    var totalSeasonNatal = elOrder.reduce(function (acc, e) { return acc + (natalDist.seasonal[e] || 0); }, 0) || 1;
    var totalSeasonTrans = elOrder.reduce(function (acc, e) { return acc + (transitDist.seasonal[e] || 0); }, 0) || 1;

    var supportScore = 0;
    var tenGodDomains = roleDefs.map(function (rd) {
      var sVal = natalDist.seasonal[rd.el] || 0;
      var pctN = Math.round((sVal / totalSeasonNatal) * 1000) / 10;
      var pctT = Math.round(((transitDist.seasonal[rd.el] || 0) / totalSeasonTrans) * 1000) / 10;
      if (rd.support) supportScore += pctN;
      return {
        key: rd.key, label: rd.zh, el: rd.el, support: rd.support,
        visible: natalDist.visible[rd.el] || 0,
        hidden: Math.round((natalDist.hidden[rd.el] || 0) * 10) / 10,
        factor: natalDist.factors[rd.el] || 1,
        seasonalScore: Math.round(sVal * 100) / 100,
        natalPct: pctN,
        transitPct: pctT
      };
    });
    supportScore = Math.min(100, Math.max(0, Math.round(supportScore * 10) / 10));

    // 4. Enriched 9-Decade Da Yun Table
    var fullDayun = (r.luckCycles || []).slice(0, 9).map(function (c) {
      var eg = enrichGZ(c.ganZhi) || {};
      var hits = [];
      Object.keys(natalFiltered).forEach(function (pk) {
        var rels = BC.annualRelations(natalFiltered[pk].zhi, c.zhi);
        rels.forEach(function (rl) { hits.push(pk.toUpperCase() + ': ' + rl.split('/')[0]); });
      });
      return Object.assign({}, c, eg, {
        season: BRANCH_SEASON[c.zhi] || 'spring',
        triggers: hits
      });
    });

    // 5. 12-Year Annual Liu Nian Tactical Roll (2025-2036)
    var annualRoll = [];
    for (var yr = 2025; yr <= 2036; yr++) {
      var ygz = E.getYearGanZhi(yr);
      var egY = enrichGZ(ygz.ganZhi) || {};
      var age = yr - Number(form.year);
      var activeDy = fullDayun.find(function (d) { return yr >= d.startYear && yr <= d.endYear; });
      var ts = E.detectTaiSuiConflict(r.zodiac.key, ygz.zodiacKey);
      var hitsY = [];
      if (ts.status !== 'neutral') hitsY.push(ts.typeName.en);
      Object.keys(natalFiltered).forEach(function (pk) {
        var rels = BC.annualRelations(natalFiltered[pk].zhi, ygz.zhi);
        rels.forEach(function (rl) { hitsY.push(pk.toUpperCase() + '(' + natalFiltered[pk].zhi + '-' + ygz.zhi + ') ' + rl.split('/')[0]); });
      });
      annualRoll.push({
        year: yr,
        age: age >= 0 ? age : '—',
        daYun: activeDy ? activeDy.ganZhi : 'Pre-Luck',
        ganZhi: ygz.ganZhi,
        gan: ygz.gan,
        zhi: ygz.zhi,
        animal: ygz.zodiacEn,
        tenGodGan: egY.shiShenGan || '',
        naYin: egY.naYin || '',
        qiDm: egY.diShiDm || '',
        isCurrent: yr === now.getFullYear(),
        is2027: yr === 2027,
        triggers: hitsY
      });
    }

    // 6. Natal + Active Da Yun + Transit Interactions & 10x12 Matrices
    var natalInteractions = BC.interactions(natalFiltered);
    var matrices = computeStemBranchTriggerMatrices(r.pillars, r.timeUnknown);

    // 7. 18 Symbolic Stars
    var stars18 = compute18SymbolicStars(r.pillars, r.timeUnknown);

    // 8. Life Gua & Eight Mansions Compass
    var solarYr = r.pillars.year.ganZhi === E.getYearGanZhi(form.year).ganZhi ? Number(form.year) : Number(form.year) - 1;
    var guaGender = form.gender === 'nonbinary' ? (form.dayunPolarity === 'yang' ? 'male' : 'female') : (form.gender || 'female');
    var kua = BC.kuaNumber(solarYr, guaGender);
    var isEastGroup = [1, 3, 4, 9].indexOf(kua) !== -1;
    var sectors = (KUA_8_SECTORS[kua] || KUA_8_SECTORS[1]).map(function (dir, idx) {
      var m = EIGHT_MANSIONS_META[idx];
      return {
        starZh: m.zh, starEn: m.en, good: m.good, note: m.note,
        sector: dir, degrees: COMPASS_DEG[dir] || ''
      };
    });

    return {
      aux: aux,
      auxPillars: {
        ming: enrichGZ(aux.mingGong),
        tai:  enrichGZ(aux.taiYuan),
        shen: enrichGZ(aux.shenGong)
      },
      transitPillars: transitPillars,
      supportPct: supportScore,
      opposePct: Math.round((100 - supportScore) * 10) / 10,
      tenGodDomains: tenGodDomains,
      fullDayun: fullDayun,
      annualRoll: annualRoll,
      natalInteractions: natalInteractions,
      matrices: matrices,
      stars18: stars18,
      gua: { kua: kua, groupEn: isEastGroup ? 'East Life Group (东四命)' : 'West Life Group (西四命)', sectors: sectors }
    };
  }

  // ============ SVG Donut Generator for Ten-God Power ============
  function buildDonutSvg(domains, field, title) {
    var colors = { Wood: '#287251', Fire: '#C03D2B', Earth: '#B88328', Metal: '#5B6775', Water: '#245684' };
    var r = 42, circ = 2 * Math.PI * r, offset = 0;
    var slices = domains.map(function (d) {
      var pct = Math.max(0, d[field] || 0);
      var len = (pct / 100) * circ;
      var s = '<circle cx="56" cy="56" r="' + r + '" fill="transparent" stroke="' + (colors[d.el] || '#888') + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 56 56)"/>';
      offset += len;
      return s;
    }).join('');
    return '<div style="text-align:center">' +
      '<svg width="112" height="112" viewBox="0 0 112 112" aria-label="' + esc(title) + '"><circle cx="56" cy="56" r="' + r + '" fill="transparent" stroke="#EAE4D7" stroke-width="16"/>' + slices + '</svg>' +
      '<div style="font-size:0.76rem;font-weight:700;color:var(--ink-2);margin-top:2px">' + esc(title) + '</div>' +
    '</div>';
  }

  // ============ Master Chart Table + 4-Button Export Bar Renderer ============
  function renderMasterChartAndToolbar(chartData, pro, lang, reverseOrder, locTenGodFn, locElFn) {
    var E = root.InstantBaziEngine;
    var r = chartData.report;
    var U = UI_LABELS[lang] || UI_LABELS.en;
    var isZh = lang === 'zh' || lang === 'zh-tw';

    var cols = [
      { key: 'year',  title: isZh ? '年柱 Year'  : 'Year Pillar',  sub: String(r.solarDateStr || '').slice(0, 4) },
      { key: 'month', title: isZh ? '月柱 Month' : 'Month Pillar', sub: isZh ? '月令司令' : 'Season Cmd' },
      { key: 'day',   title: isZh ? '日柱 Day ★' : 'Day (Self) ★', sub: isZh ? '日主元神' : 'Day Master', isDay: true },
      { key: 'hour',  title: isZh ? '时柱 Hour'  : 'Hour Pillar',  sub: r.timeUnknown ? '—' : String(r.solarDateStr || '').slice(11, 16) }
    ];
    if (reverseOrder) cols.reverse();

    function cellFor(col, fn) {
      if (col.key === 'hour' && r.timeUnknown) return '<td style="text-align:center;color:var(--ink-muted)">—</td>';
      return fn(r.pillars[col.key], col.key, col.isDay);
    }

    var thCells = cols.map(function (c) {
      return '<th style="text-align:center;' + (c.isDay ? 'background:#FAF1EE;color:var(--accent)' : '') + '">' + esc(c.title) + '<div style="font-size:0.7rem;font-weight:400;opacity:0.8">' + esc(c.sub) + '</div></th>';
    }).join('');

    var rowTg = cols.map(function (c) {
      return cellFor(c, function (p, _, isDay) {
        var gm = E.STEM_META[p.gan] || {};
        var pol = (gm.yy === 'Yang' ? '+' : '−') + ' ' + locElFn(gm.el);
        return '<td style="text-align:center;' + (isDay ? 'background:#FFFDFB;' : '') + '"><span class="pillar-ten-god" style="margin:0">' + esc(locTenGodFn(p.shiShenGan)) + '</span><div style="font-size:0.7rem;color:var(--ink-muted);margin-top:2px">' + esc(pol) + '</div></td>';
      });
    }).join('');

    var rowStem = cols.map(function (c) {
      return cellFor(c, function (p, _, isDay) {
        var gm = E.STEM_META[p.gan] || {};
        return '<td style="text-align:center;' + (isDay ? 'background:#FFFDFB;' : '') + '"><div class="char-big el-' + esc(gm.el) + '" style="font-size:2rem">' + esc(p.gan) + '</div><div style="font-size:0.74rem;color:var(--ink-muted)">' + esc(gm.py + ' · ' + locElFn(gm.el)) + '</div></td>';
      });
    }).join('');

    var rowBranch = cols.map(function (c) {
      return cellFor(c, function (p, key, isDay) {
        var bm = E.BRANCH_META[p.zhi] || {};
        var zLoc = (E.ZODIAC_NAMES[bm.key] && E.ZODIAC_NAMES[bm.key][lang === 'zh-tw' ? 'zh' : lang]) || bm.animal;
        var monthBar = key === 'month' ? 'border-bottom:3px solid var(--accent);' : '';
        return '<td style="text-align:center;' + (isDay ? 'background:#FFFDFB;' : '') + monthBar + '"><div class="char-big el-' + esc(bm.el) + '" style="font-size:2rem">' + esc(p.zhi) + '</div><div style="font-size:0.74rem;color:var(--ink-muted)">' + esc(bm.py + ' · ' + zLoc) + '</div></td>';
      });
    }).join('');

    var rowHidden = cols.map(function (c) {
      return cellFor(c, function (p) {
        var wts = ['100%', '50%', '30%'];
        var items = (p.hideGan || []).map(function (hg, i) {
          var hm = E.STEM_META[hg] || {};
          var tg = (p.shiShenZhi || [])[i] || '';
          var tgTxt = isZh ? tg : (TG_ABBR[tg] || tg);
          return '<div style="font-size:0.76rem;line-height:1.55"><span class="el-' + esc(hm.el) + '"><strong>' + esc(hg) + '</strong> ' + esc(hm.py) + '</span> · <span>' + esc(tgTxt) + '</span> <small style="color:var(--ink-muted)">(' + (wts[i] || '30%') + ')</small></div>';
        }).join('');
        return '<td style="text-align:center">' + items + '</td>';
      });
    }).join('');

    var rowNaYin = cols.map(function (c) {
      return cellFor(c, function (p) {
        return '<td style="text-align:center;font-size:0.78rem">' + esc(formatNaYin(p.naYin, lang)) + '</td>';
      });
    }).join('');

    var rowQiDm = cols.map(function (c) {
      return cellFor(c, function (p) {
        return '<td style="text-align:center;font-size:0.78rem;font-weight:600">' + esc(formatQiPhase(p.diShi, lang)) + '</td>';
      });
    }).join('');

    var rowQiSelf = cols.map(function (c) {
      return cellFor(c, function (p) {
        return '<td style="text-align:center;font-size:0.76rem;color:var(--ink-muted)">' + esc(formatQiPhase(p.diShiSelf || qiPhaseOf(p.gan, p.zhi), lang)) + '</td>';
      });
    }).join('');

    var rowVoid = cols.map(function (c) {
      return cellFor(c, function (p) {
        return '<td style="text-align:center;font-size:0.78rem;font-family:serif">' + esc(p.xunKong || '—') + '</td>';
      });
    }).join('');

    var rowStars = cols.map(function (c) {
      return cellFor(c, function (_, key) {
        var list = (pro.stars18.perPillar[key] || []).map(function (st) {
          return '<span class="pro-star-chip">' + esc(isZh ? st.zh : (st.en + ' ' + st.zh)) + '</span>';
        }).join(' ');
        return '<td style="text-align:center;font-size:0.73rem;line-height:1.6">' + (list || '<span style="color:var(--ink-muted)">—</span>') + '</td>';
      });
    }).join('');

    var onsetStr = r.yunInfo && r.yunInfo.startSolar ? (r.yunInfo.startSolar.slice(0, 10) + ' (' + (isZh ? (r.yunInfo.isForward ? '顺行' : '逆行') : (r.yunInfo.isForward ? 'Forward' : 'Reverse')) + ')') : '';

    return '<div class="pro-master-wrap" id="pro-master-chart">' +
      '<div class="pro-export-bar noprint">' +
        '<button type="button" class="btn-secondary pro-btn-sm" id="btn-toggle-ymdh">' + esc(U.toggleOrder) + '</button>' +
        '<div class="pro-export-actions">' +
          '<button type="button" class="btn-secondary pro-btn-sm" id="btn-dl-png">' + esc(U.dlPng) + '</button>' +
          '<button type="button" class="btn-secondary pro-btn-sm" id="btn-dl-csv">' + esc(U.dlCsv) + '</button>' +
          '<button type="button" class="btn-secondary pro-btn-sm" id="btn-dl-pdf">' + esc(U.dlPdf) + '</button>' +
          '<button type="button" class="btn-secondary pro-btn-sm" id="btn-dl-copy">' + esc(U.dlCopy) + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="ref-table-wrap" style="margin:10px 0 12px">' +
        '<table class="data-table pro-bazi-table">' +
          '<thead><tr><th style="width:136px">' + esc(U.rowPillar) + '</th>' + thCells + '</tr></thead>' +
          '<tbody>' +
            '<tr><th>' + esc(U.rowTenGod) + '</th>' + rowTg + '</tr>' +
            '<tr><th>' + esc(U.rowStem) + '</th>' + rowStem + '</tr>' +
            '<tr><th>' + esc(U.rowBranch) + '</th>' + rowBranch + '</tr>' +
            '<tr><th>' + esc(U.rowHidden) + '</th>' + rowHidden + '</tr>' +
            '<tr><th>' + esc(U.rowNaYin) + '</th>' + rowNaYin + '</tr>' +
            '<tr><th>' + esc(U.rowQiDm) + '</th>' + rowQiDm + '</tr>' +
            '<tr><th>' + esc(U.rowQiSelf) + '</th>' + rowQiSelf + '</tr>' +
            '<tr><th>' + esc(U.rowVoid) + '</th>' + rowVoid + '</tr>' +
            '<tr><th>' + esc(U.rowStars) + '</th>' + rowStars + '</tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +

      '<div class="pro-aux-strip">' +
        '<span><strong>' + esc(U.mingLbl) + ':</strong> ' + esc(pro.aux.mingGong) + ' <small>(' + esc(formatNaYin(pro.aux.mingNaYin, lang)) + ')</small></span>' +
        '<span><strong>' + esc(U.taiLbl) + ':</strong> ' + esc(pro.aux.taiYuan) + ' <small>(' + esc(formatNaYin(pro.aux.taiNaYin, lang)) + ')</small></span>' +
        '<span><strong>' + esc(U.shenLbl) + ':</strong> ' + esc(pro.aux.shenGong) + ' <small>(' + esc(formatNaYin(pro.aux.shenNaYin, lang)) + ')</small></span>' +
        (pro.aux.prevJie ? '<span><strong>' + esc(U.prevJieLbl) + ':</strong> ' + esc(pro.aux.prevJie) + '</span>' : '') +
        (pro.aux.nextJie ? '<span><strong>' + esc(U.nextJieLbl) + ':</strong> ' + esc(pro.aux.nextJie) + '</span>' : '') +
        (onsetStr ? '<span><strong>' + esc(U.onsetLbl) + ':</strong> ' + esc(onsetStr) + '</span>' : '') +
      '</div>' +
    '</div>';
  }

  // ============ 5-Tab Deep Calculation Workbench Renderer ============
  function renderTechnicalWorkbench(chartData, pro, lang, locTenGodFn, locElFn, aiDiagnosisBoxHtml) {
    var r = chartData.report;
    var U = UI_LABELS[lang] || UI_LABELS.en;
    var isZh = lang === 'zh' || lang === 'zh-tw';

    // --- TAB 1: Season-Weighted Elements, Support/Drain Bar, SVG Donuts & AI Diagnosis ---
    var tgRows = pro.tenGodDomains.map(function (d) {
      return '<tr>' +
        '<td><strong>' + esc(d.label) + '</strong></td>' +
        '<td class="el-' + esc(d.el) + '"><strong>' + esc(locElFn(d.el)) + '</strong> (×' + d.factor + ')</td>' +
        '<td>' + d.visible + '</td>' +
        '<td>' + d.hidden + '</td>' +
        '<td><strong>' + d.seasonalScore + '</strong></td>' +
        '<td><div style="display:flex;align-items:center;gap:6px"><div class="el-track" style="width:70px"><div class="el-fill bg-' + d.el + '" style="width:' + Math.min(100, d.natalPct) + '%"></div></div><strong>' + d.natalPct + '%</strong></div></td>' +
        '<td>' + d.transitPct + '%</td>' +
      '</tr>';
    }).join('');

    var pane1 =
      aiDiagnosisBoxHtml +
      '<div class="panel" style="margin-top:14px">' +
        '<h3>' + esc(U.supBarTitle) + '</h3>' +
        '<div class="pro-split-bar">' +
          '<div class="pro-split-sup" style="width:' + Math.max(8, pro.supportPct) + '%">' + esc(U.supLbl) + ': ' + pro.supportPct + '%</div>' +
          '<div class="pro-split-opp" style="width:' + Math.max(8, pro.opposePct) + '%">' + esc(U.oppLbl) + ': ' + pro.opposePct + '%</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-around;gap:18px;margin:18px 0">' +
          buildDonutSvg(pro.tenGodDomains, 'natalPct', isZh ? '原局十神能量占比' : 'Natal Chart Power') +
          buildDonutSvg(pro.tenGodDomains, 'transitPct', isZh ? '今日实时流盘占比' : 'Today Live Transit') +
        '</div>' +
        '<h3 style="margin-top:14px">' + esc(U.tgMatrixTitle) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr>' +
          '<th>' + esc(U.colDomain) + '</th><th>' + esc(U.colElement) + '</th><th>' + esc(U.colVisible) + '</th><th>' + esc(U.colHidden) + '</th><th>' + esc(U.colSeasonWt) + '</th><th>' + esc(U.colNatalPct) + '</th><th>' + esc(U.colTransitPct) + '</th>' +
        '</tr></thead><tbody>' + tgRows + '</tbody></table></div>' +
      '</div>';

    // --- TAB 2: 9-Decade Multi-Row Da Yun Master Table + 12-Year Annual Liu Nian Matrix (2025-2036) ---
    var dyCols = pro.fullDayun;
    var dyHead = dyCols.map(function (d) {
      return '<th style="text-align:center;' + (d.isCurrent ? 'background:#FAF1EE;color:var(--accent)' : '') + '">' + d.startYear + '–' + d.endYear + '<div style="font-size:0.7rem;font-weight:400">' + esc(isZh ? (Math.round(d.startAge) + '岁') : ('Age ' + Math.round(d.startAge))) + (d.isCurrent ? ' ★' : '') + '</div></th>';
    }).join('');
    var dyGzRow = dyCols.map(function (d) {
      return '<td style="text-align:center;' + (d.isCurrent ? 'background:#FFFDFB;' : '') + '"><strong style="font-family:serif;font-size:1.25rem" class="el-' + esc(d.ganEl) + '">' + esc(d.gan) + '</strong><strong style="font-family:serif;font-size:1.25rem" class="el-' + esc(d.zhiEl) + '">' + esc(d.zhi) + '</strong><div style="font-size:0.7rem;color:var(--gold)">' + esc(isZh ? d.shiShenGan : (TG_ABBR[d.shiShenGan] || d.shiShenGan)) + '</div></td>';
    }).join('');
    var dyHideRow = dyCols.map(function (d) {
      return '<td style="text-align:center;font-size:0.72rem">' + esc((d.hideGan || []).join(' ')) + '</td>';
    }).join('');
    var dySeasonRow = dyCols.map(function (d) {
      var sc = { spring: '#EEF8F2', summer: '#FDF2F0', autumn: '#F4F5F7', winter: '#EEF4FA' }[d.season] || '#F6F4F0';
      return '<td style="text-align:center;font-size:0.7rem;text-transform:uppercase;font-weight:700;background:' + sc + '">' + esc(d.season) + '</td>';
    }).join('');
    var dyNyRow = dyCols.map(function (d) {
      return '<td style="text-align:center;font-size:0.71rem">' + esc(formatNaYin(d.naYin, lang)) + '</td>';
    }).join('');
    var dyQiRow = dyCols.map(function (d) {
      return '<td style="text-align:center;font-size:0.72rem">' + esc(formatQiPhase(d.diShiDm, lang)) + '</td>';
    }).join('');

    var annRows = pro.annualRoll.map(function (a) {
      var hi = a.is2027 ? ' class="highlight-row"' : (a.isCurrent ? ' style="background:#EEF8F2"' : '');
      return '<tr' + hi + '>' +
        '<td><strong>' + a.year + '</strong>' + (a.isCurrent ? ' (Now)' : '') + '</td>' +
        '<td>' + a.age + '</td>' +
        '<td style="font-family:serif">' + esc(a.daYun) + '</td>' +
        '<td><strong style="font-family:serif;font-size:1.05rem">' + esc(a.ganZhi) + '</strong> <small>(' + esc(a.animal) + ' · ' + esc(locTenGodFn(a.tenGodGan)) + ')</small></td>' +
        '<td style="font-size:0.78rem">' + esc(formatNaYin(a.naYin, lang)) + ' · ' + esc(formatQiPhase(a.qiDm, lang)) + '</td>' +
        '<td style="font-size:0.78rem">' + (a.triggers.length ? esc(a.triggers.join(' · ')) : '<span style="color:var(--ink-muted)">Steady</span>') + '</td>' +
      '</tr>';
    }).join('');

    var pane2 =
      '<div class="panel">' +
        '<h3>' + esc(U.dayunFullTitle) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr><th>' + esc(U.rowPillar) + '</th>' + dyHead + '</tr></thead><tbody>' +
          '<tr><th>GanZhi</th>' + dyGzRow + '</tr>' +
          '<tr><th>HHS</th>' + dyHideRow + '</tr>' +
          '<tr><th>Season</th>' + dySeasonRow + '</tr>' +
          '<tr><th>Na Yin</th>' + dyNyRow + '</tr>' +
          '<tr><th>Qi Phase</th>' + dyQiRow + '</tr>' +
        '</tbody></table></div>' +
        '<h3 style="margin-top:20px">' + esc(U.annualFullTitle) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr>' +
          '<th>' + esc(U.colYear) + '</th><th>' + esc(U.colAge) + '</th><th>' + esc(U.colActiveDy) + '</th><th>' + esc(U.colPillar) + '</th><th>Na Yin / Qi</th><th>' + esc(U.colTriggers) + '</th>' +
        '</tr></thead><tbody>' + annRows + '</tbody></table></div>' +
      '</div>';

    // --- TAB 3: Natal Interactions + 10 Heavenly Stems & 12 Earthly Branches Reference Matrices ---
    var interPills = pro.natalInteractions.length
      ? pro.natalInteractions.map(function (it) {
          var cls = /Clash|Harm|Break|Uncivil|Ungrateful|Bullying|Self-punishment/i.test(it.label) ? 'caution' : 'positive';
          return '<span class="tag-pill ' + cls + '"><strong>' + esc(it.characters) + '</strong> ' + esc(it.label) + ' [' + esc(it.pillars.join('↔').toUpperCase()) + ']</span>';
        }).join(' ')
      : '<span class="tag-pill">Clean Natal Pillars — Zero Internal Branch Clash/Harm</span>';

    var s10Rows = pro.matrices.stems10.map(function (s) {
      return '<tr><td><strong class="el-' + esc(s.el) + '" style="font-size:1.08rem">' + esc(s.gan) + ' ' + esc(s.py) + '</strong></td>' +
        '<td>' + esc(s.yy + ' ' + locElFn(s.el)) + '</td>' +
        '<td>' + esc(locTenGodFn(s.tenGod)) + ' (' + esc(s.abbr) + ')</td>' +
        '<td style="font-size:0.8rem">' + (s.triggers.length ? esc(s.triggers.join(' · ')) : '—') + '</td></tr>';
    }).join('');

    var b12Rows = pro.matrices.branches12.map(function (b) {
      return '<tr><td><strong class="el-' + esc(b.el) + '" style="font-size:1.08rem">' + esc(b.zhi) + ' ' + esc(b.py) + '</strong> (' + esc(b.animal) + ')</td>' +
        '<td style="font-size:0.78rem">' + esc(b.hide) + '</td>' +
        '<td style="font-size:0.78rem">' + esc(formatQiPhase(b.qiDm, lang)) + '</td>' +
        '<td style="font-size:0.79rem">' + (b.triggers.length ? esc(b.triggers.join(' · ')) : '—') + '</td></tr>';
    }).join('');

    var pane3 =
      '<div class="panel">' +
        '<h3>' + esc(U.interNatalTitle) + '</h3>' +
        '<div class="tag-list" style="margin-bottom:18px">' + interPills + '</div>' +
        '<h3>' + esc(U.inter10Title) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr><th>Stem</th><th>Element</th><th>Ten God</th><th>Triggered Natal Combos / Clashes</th></tr></thead><tbody>' + s10Rows + '</tbody></table></div>' +
        '<h3 style="margin-top:18px">' + esc(U.inter12Title) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr><th>Branch</th><th>Hidden Stems</th><th>DM Qi Phase</th><th>Triggered Natal Harmonies / Clashes / Punishments</th></tr></thead><tbody>' + b12Rows + '</tbody></table></div>' +
      '</div>';

    // --- TAB 4: 18 Classical Symbolic Stars (Shen Sha) Catalog ---
    var starRows = pro.stars18.catalog.map(function (st) {
      var present = st.hits.length > 0;
      return '<tr' + (present ? ' class="highlight-row"' : '') + '>' +
        '<td><strong>' + esc(st.zh + ' · ' + st.en) + '</strong></td>' +
        '<td>' + esc(st.basis) + ' → ' + esc(st.targets) + '</td>' +
        '<td>' + (present ? ('<strong>✓ ' + esc(st.hits.join(', ').toUpperCase()) + '</strong>') : '<span style="color:var(--ink-muted)">—</span>') + '</td>' +
        '<td style="font-size:0.8rem">' + esc(st.desc) + '</td>' +
      '</tr>';
    }).join('');

    var pane4 =
      '<div class="panel">' +
        '<h3>' + esc(U.starsTitle) + '</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr><th>Symbolic Star (Shen Sha)</th><th>Formula Target</th><th>Found In Your Chart</th><th>Classical Meaning</th></tr></thead><tbody>' + starRows + '</tbody></table></div>' +
      '</div>';

    // --- TAB 5: Life Gua (Ming Gua) & 8-Mansions Feng Shui Compass Table ---
    var guaRows = pro.gua.sectors.map(function (s) {
      return '<tr' + (s.good ? ' style="background:#F7FCF9"' : '') + '>' +
        '<td><strong>' + esc(s.starZh) + '</strong><div style="font-size:0.75rem;color:var(--ink-muted)">' + esc(s.starEn) + '</div></td>' +
        '<td><strong>' + esc(s.sector) + '</strong></td>' +
        '<td style="font-size:0.8rem">' + esc(s.degrees) + '</td>' +
        '<td><span class="tag-pill ' + (s.good ? 'positive' : 'caution') + '">' + esc(s.good ? U.auspicious : U.inauspicious) + '</span></td>' +
        '<td style="font-size:0.8rem">' + esc(s.note) + '</td>' +
      '</tr>';
    }).join('');

    var pane5 =
      '<div class="panel">' +
        '<h3>' + esc(U.guaTitle) + ' — Gua #' + pro.gua.kua + ' (' + esc(pro.gua.groupEn) + ')</h3>' +
        '<div class="ref-table-wrap"><table class="data-table"><thead><tr>' +
          '<th>' + esc(U.colMansion) + '</th><th>' + esc(U.colSector) + '</th><th>' + esc(U.colDegrees) + '</th><th>' + esc(U.colPolarity) + '</th><th>' + esc(U.colUsage) + '</th>' +
        '</tr></thead><tbody>' + guaRows + '</tbody></table></div>' +
      '</div>';

    var TOC_HEAD = {
      en: 'COMPLETE CLASSICAL BAZI TECHNICAL DOSSIER — TABLE OF CONTENTS (CLICK TO JUMP)',
      de: 'VOLLSTÄNDIGES KLASSISCHES BAZI-DOSSIER — INHALTSVERZEICHNIS (DIREKTSPRUNG)',
      fr: 'DOSSIER TECHNIQUE BAZI COMPLET — SOMMAIRE INTERACTIF (ACCÈS DIRECT)',
      es: 'DOSSIER TÉCNICO BAZI COMPLETO — ÍNDICE DE TABLAS (SALTO DIRECTO)',
      zh: '完整子平八字专业计算档案 · 章节速查目录（点击直达对应详表，以下 5 大详表已全部默认展开）',
      'zh-tw': '完整子平八字專業計算檔案 · 章節速查目錄（點擊直達對應詳表，以下 5 大詳表已全部預設展開）'
    };
    var BACK_TOP = { en: '↑ Back to TOC', de: '↑ Zum Inhalt', fr: '↑ Sommaire', es: '↑ Índice', zh: '↑ 返回目录', 'zh-tw': '↑ 返回目錄' };
    var stripNum = function (s) { return String(s || '').replace(/^\d+\.\s*/, ''); };
    var secs = [
      { num: '01', id: 'pro-sec-1', title: stripNum(U.tab1), body: pane1 },
      { num: '02', id: 'pro-sec-2', title: stripNum(U.tab2), body: pane2 },
      { num: '03', id: 'pro-sec-3', title: stripNum(U.tab3), body: pane3 },
      { num: '04', id: 'pro-sec-4', title: stripNum(U.tab4), body: pane4 },
      { num: '05', id: 'pro-sec-5', title: stripNum(U.tab5), body: pane5 }
    ];

    var tocLinks = secs.map(function (s) {
      return '<a class="pro-toc-card" href="#' + s.id + '">' +
        '<span class="pro-toc-num">' + s.num + '</span>' +
        '<span class="pro-toc-title">' + esc(s.title) + '</span>' +
        '<span class="pro-toc-arrow">↓</span>' +
      '</a>';
    }).join('');

    var expandedSections = secs.map(function (s) {
      return '<section class="pro-dossier-sec" id="' + s.id + '">' +
        '<div class="pro-sec-banner">' +
          '<div class="pro-sec-banner-left"><span class="pro-sec-num">' + s.num + '</span><h2 class="pro-sec-h2">' + esc(s.title) + '</h2></div>' +
          '<a class="pro-sec-top noprint" href="#pro-toc-nav">' + esc(BACK_TOP[lang] || BACK_TOP.en) + '</a>' +
        '</div>' +
        s.body +
      '</section>';
    }).join('');

    return '<div class="chart-tabs-wrap pro-all-open" id="chart-tabs-wrap">' +
      '<nav class="pro-toc-box noprint" id="pro-toc-nav" aria-label="Technical Dossier Table of Contents">' +
        '<div class="pro-toc-kicker">' + esc(TOC_HEAD[lang] || TOC_HEAD.en) + '</div>' +
        '<div class="pro-toc-grid">' + tocLinks + '</div>' +
      '</nav>' +
      expandedSections +
    '</div>';
  }

  // ============ 4 Client-Side Export Engines (PNG Sheet, Excel/CSV, PDF/Print, Markdown/Forum) ============
  function downloadCsvTable(chartData, pro, form) {
    var E = root.InstantBaziEngine;
    var r = chartData.report;
    var si = chartData.solarInfo;
    var lines = [];
    function row(arr) {
      lines.push(arr.map(function (v) {
        var s = String(v == null ? '' : v).replace(/"/g, '""');
        return '"' + s + '"';
      }).join(','));
    }

    row(['INSTANTBAZI MASTER TECHNICAL DOSSIER — CALIBRATED BY SIFU XION (https://instantbazi.com)']);
    row(['Birth Date (Civil)', si.wallClockStr, 'True Solar Time', si.trueSolarStr, 'Gender', form.gender, 'Birth City', form.place || 'Raw Clock Mode']);
    row(['Solar Offset (min)', si.totalOffsetMinutes, 'Historical DST', si.dstLikely ? ('Active ' + si.tzAbbr) : 'Standard', 'IANA DB', si.ianaVersion || '2026f']);
    row(['Ming Gong (Life Palace)', pro.aux.mingGong, 'Tai Yuan (Conception)', pro.aux.taiYuan, 'Shen Gong (Body Palace)', pro.aux.shenGong, 'Life Gua', 'Gua ' + pro.gua.kua + ' (' + pro.gua.groupEn + ')']);
    row([]);

    row(['[1] NATAL FOUR PILLARS & AUXILIARY PALACES']);
    row(['Attribute', 'Year Pillar', 'Month Pillar', 'Day Pillar (Self)', 'Hour Pillar', 'Ming Gong', 'Tai Yuan', 'Shen Gong']);
    var pList = [r.pillars.year, r.pillars.month, r.pillars.day, r.timeUnknown ? null : r.pillars.hour, pro.auxPillars.ming, pro.auxPillars.tai, pro.auxPillars.shen];
    row(['GanZhi'].concat(pList.map(function (p) { return p ? p.ganZhi : 'Unknown'; })));
    row(['Ten God (Stem)'].concat(pList.map(function (p) { return p ? (E.TEN_GOD_EN[p.shiShenGan] || p.shiShenGan) : '—'; })));
    row(['Heavenly Stem'].concat(pList.map(function (p) { return p ? (p.gan + ' (' + (E.STEM_META[p.gan] || {}).en + ')') : '—'; })));
    row(['Earthly Branch'].concat(pList.map(function (p) { return p ? (p.zhi + ' (' + (E.BRANCH_META[p.zhi] || {}).animal + ')') : '—'; })));
    row(['Hidden Stems (HHS)'].concat(pList.map(function (p) { return p ? (p.hideGan || []).join(' / ') : '—'; })));
    row(['Melodic Na Yin'].concat(pList.map(function (p) { return p ? formatNaYin(p.naYin, 'en') : '—'; })));
    row(['DM Qi Phase'].concat(pList.map(function (p) { return p ? formatQiPhase(p.diShi || p.diShiDm, 'en') : '—'; })));
    row(['Void (Xun Kong)'].concat(pList.map(function (p) { return p ? p.xunKong : '—'; })));
    row([]);

    row(['[2] SEASON-WEIGHTED FIVE ELEMENTS & TEN-GOD POWER']);
    row(['Supporting %', pro.supportPct + '%', 'Opposing %', pro.opposePct + '%']);
    row(['Ten-God Group', 'Element', 'Visible Count', 'Hidden Score', 'Month Multiplier', 'Seasonal Score', 'Natal %', 'Today Transit %']);
    pro.tenGodDomains.forEach(function (d) {
      row([d.label, d.el, d.visible, d.hidden, d.factor, d.seasonalScore, d.natalPct + '%', d.transitPct + '%']);
    });
    row([]);

    row(['[3] 90-YEAR 10-YEAR LUCK PILLARS (DA YUN)']);
    row(['Start-End Year', 'Age Range', 'GanZhi', 'Stem Ten God', 'Hidden Stems', 'Season', 'Melodic Na Yin', 'DM Qi Phase', 'Natal Triggers']);
    pro.fullDayun.forEach(function (d) {
      row([d.startYear + '-' + d.endYear, Math.round(d.startAge) + '-' + Math.round(d.endAge), d.ganZhi, E.TEN_GOD_EN[d.shiShenGan] || d.shiShenGan, (d.hideGan || []).join(' '), d.season, formatNaYin(d.naYin, 'en'), formatQiPhase(d.diShiDm, 'en'), d.triggers.join('; ')]);
    });
    row([]);

    row(['[4] 12-YEAR ANNUAL LIU NIAN MATRIX (2025-2036)']);
    row(['Year', 'Age', 'Active Da Yun', 'Annual Pillar', 'Animal', 'Annual Ten God', 'Na Yin', 'Natal Triggers']);
    pro.annualRoll.forEach(function (a) {
      row([a.year, a.age, a.daYun, a.ganZhi, a.animal, E.TEN_GOD_EN[a.tenGodGan] || a.tenGodGan, formatNaYin(a.naYin, 'en'), a.triggers.join('; ')]);
    });
    row([]);

    row(['[5] 18 CLASSICAL SYMBOLIC STARS (SHEN SHA)']);
    row(['Star', 'Basis & Target', 'Found In Pillars', 'Classical Meaning']);
    pro.stars18.catalog.forEach(function (st) {
      row([st.zh + ' ' + st.en, st.basis + ' -> ' + st.targets, st.hits.length ? st.hits.join(', ').toUpperCase() : 'None', st.desc]);
    });
    row([]);

    row(['[6] EIGHT MANSIONS FENG SHUI COMPASS — GUA ' + pro.gua.kua + ' (' + pro.gua.groupEn + ')']);
    row(['Mansion Star', 'Sector', 'Exact Degrees', 'Polarity', 'Application']);
    pro.gua.sectors.forEach(function (s) {
      row([s.starZh + ' ' + s.starEn, s.sector, s.degrees, s.good ? 'Auspicious' : 'Inauspicious', s.note]);
    });

    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'InstantBaZi-Master-Table-' + form.year + '-' + form.month + '-' + form.day + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
  }

  function downloadPngSheet(chartData, pro, form) {
    var E = root.InstantBaziEngine;
    var r = chartData.report;
    var si = chartData.solarInfo;
    var W = 1520, H = 1080;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');

    var elCol = { Wood: '#287251', Fire: '#C03D2B', Earth: '#9C7331', Metal: '#525E6B', Water: '#245684' };

    // Archival paper background & double border
    g.fillStyle = '#F9F7F2'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#181715'; g.lineWidth = 3; g.strokeRect(24, 24, W - 48, H - 48);
    g.strokeStyle = '#D6CEBC'; g.lineWidth = 1; g.strokeRect(32, 32, W - 64, H - 64);

    // Header
    g.fillStyle = '#9A7536'; g.font = 'bold 15px sans-serif';
    g.fillText('INSTANTBAZI.COM · MASTER-CALIBRATED CLASSICAL ZI PING DOSSIER (SIFU XION)', 56, 68);
    g.fillStyle = '#181715'; g.font = 'bold 32px Georgia, serif';
    g.fillText('Four Pillars of Destiny & True Solar Time Master Sheet', 56, 108);

    var metaLine = 'Civil Birth: ' + si.wallClockStr + '  |  True Solar Time: ' + si.trueSolarStr +
      (si.applied ? (' (' + (si.totalOffsetMinutes >= 0 ? '+' : '') + si.totalOffsetMinutes + 'm · IANA ' + (si.ianaVersion || '2026f') + ')') : ' (Raw Clock Mode)') +
      '  |  Gender: ' + form.gender.toUpperCase() + (form.place ? ('  |  City: ' + form.place) : '');
    g.fillStyle = '#5C574E'; g.font = '16px sans-serif';
    g.fillText(metaLine, 56, 138);

    // Four Pillars + 3 Auxiliary Palaces Grid (7 columns!)
    var cols = [
      { lbl: 'YEAR PILLAR', p: r.pillars.year },
      { lbl: 'MONTH PILLAR', p: r.pillars.month },
      { lbl: 'DAY (SELF) ★', p: r.pillars.day, hi: true },
      { lbl: 'HOUR PILLAR', p: r.timeUnknown ? null : r.pillars.hour },
      { lbl: 'MING GONG 命宫', p: pro.auxPillars.ming },
      { lbl: 'TAI YUAN 胎元', p: pro.auxPillars.tai },
      { lbl: 'SHEN GONG 身宫', p: pro.auxPillars.shen }
    ];
    var gx = 56, gy = 164, cw = Math.floor((W - 112) / 7), ch = 350;
    cols.forEach(function (c, i) {
      var x = gx + i * cw;
      g.fillStyle = c.hi ? '#FFF9F6' : '#FFFFFF';
      g.fillRect(x, gy, cw - 8, ch);
      g.strokeStyle = c.hi ? '#A93226' : '#DFD8C8';
      g.lineWidth = c.hi ? 2 : 1;
      g.strokeRect(x, gy, cw - 8, ch);

      var cx = x + (cw - 8) / 2;
      g.textAlign = 'center';
      g.fillStyle = c.hi ? '#A93226' : '#6C675C'; g.font = 'bold 13px sans-serif';
      g.fillText(c.lbl, cx, gy + 26);

      if (!c.p) {
        g.fillStyle = '#999'; g.font = 'bold 38px serif'; g.fillText('?', cx, gy + 140);
        g.font = '14px sans-serif'; g.fillText('Unknown Hour', cx, gy + 180);
        return;
      }
      var gm = E.STEM_META[c.p.gan] || {}, bm = E.BRANCH_META[c.p.zhi] || {};
      g.fillStyle = '#9A7536'; g.font = 'bold 13px sans-serif';
      g.fillText(TG_ABBR[c.p.shiShenGan] ? (c.p.shiShenGan + ' · ' + TG_ABBR[c.p.shiShenGan]) : c.p.shiShenGan, cx, gy + 50);

      g.fillStyle = elCol[gm.el] || '#181715'; g.font = 'bold 50px serif';
      g.fillText(c.p.gan, cx, gy + 108);
      g.fillStyle = '#6C675C'; g.font = '13px sans-serif';
      g.fillText((gm.py || '') + ' · ' + (gm.en || ''), cx, gy + 128);

      g.fillStyle = elCol[bm.el] || '#181715'; g.font = 'bold 50px serif';
      g.fillText(c.p.zhi, cx, gy + 186);
      g.fillStyle = '#6C675C'; g.font = '13px sans-serif';
      g.fillText((bm.py || '') + ' · ' + (bm.animal || ''), cx, gy + 206);

      // Hidden stems
      g.fillStyle = '#3A3832'; g.font = '13px sans-serif';
      g.fillText('HHS: ' + (c.p.hideGan || []).join(' / '), cx, gy + 238);

      // Na Yin & Qi Phase & Void
      g.fillStyle = '#5C574E'; g.font = '12px sans-serif';
      g.fillText(NAYIN_EN[c.p.naYin] || c.p.naYin || '', cx, gy + 266);
      g.fillText(QI_PHASE_NUM[c.p.diShi || c.p.diShiDm] || '', cx, gy + 290);
      g.fillText('Void 空亡: ' + (c.p.xunKong || '—'), cx, gy + 314);
    });

    // Season-Weighted Support vs Drain + 5 Ten-God Bar Strip
    g.textAlign = 'left';
    var sy = 546;
    g.fillStyle = '#181715'; g.font = 'bold 18px Georgia, serif';
    g.fillText('Season-Weighted Element & Ten-God Balance — Supporting ' + pro.supportPct + '% vs. Opposing ' + pro.opposePct + '%', 56, sy);

    var bx = 56, by = sy + 16, bw = W - 112;
    pro.tenGodDomains.forEach(function (d, idx) {
      var colW = Math.floor(bw / 5);
      var x = bx + idx * colW;
      g.fillStyle = '#FFFFFF'; g.fillRect(x, by, colW - 10, 74);
      g.strokeStyle = '#E2DACB'; g.lineWidth = 1; g.strokeRect(x, by, colW - 10, 74);
      g.fillStyle = elCol[d.el] || '#333'; g.font = 'bold 15px sans-serif';
      g.fillText(d.el + ' · ' + d.natalPct + '%', x + 14, by + 26);
      g.fillStyle = '#6C675C'; g.font = '12px sans-serif';
      g.fillText(d.label + ' (×' + d.factor + ')', x + 14, by + 46);
      g.fillStyle = elCol[d.el] || '#333';
      g.fillRect(x + 14, by + 56, Math.max(6, Math.round((colW - 38) * Math.min(1, d.natalPct / 60))), 8);
    });

    // 9-Decade 10-Year Luck Pillars (Da Yun) Table
    var dyY = 678;
    g.fillStyle = '#181715'; g.font = 'bold 18px Georgia, serif';
    g.fillText('10-Year Major Luck Pillars (Da Yun · 9 Decades)  |  Life Gua #' + pro.gua.kua + ' (' + pro.gua.groupEn + ')', 56, dyY);

    var dList = pro.fullDayun.slice(0, 9);
    var dw = Math.floor((W - 112) / Math.max(1, dList.length));
    dList.forEach(function (d, idx) {
      var x = 56 + idx * dw, y = dyY + 16;
      g.fillStyle = d.isCurrent ? '#FDF3F1' : '#FFFFFF';
      g.fillRect(x, y, dw - 8, 176);
      g.strokeStyle = d.isCurrent ? '#A93226' : '#DFD8C8';
      g.lineWidth = d.isCurrent ? 2 : 1;
      g.strokeRect(x, y, dw - 8, 176);

      var cx = x + (dw - 8) / 2;
      g.textAlign = 'center';
      g.fillStyle = '#6C675C'; g.font = 'bold 12px sans-serif';
      g.fillText('Age ' + Math.round(d.startAge) + '–' + Math.round(d.endAge), cx, y + 22);
      g.fillText(d.startYear + '–' + d.endYear, cx, y + 40);
      g.fillStyle = '#181715'; g.font = 'bold 34px serif';
      g.fillText(d.ganZhi, cx, y + 86);
      g.fillStyle = '#9A7536'; g.font = 'bold 12px sans-serif';
      g.fillText(d.shiShenGan + ' (' + (TG_ABBR[d.shiShenGan] || '') + ')', cx, y + 110);
      g.fillStyle = '#5C574E'; g.font = '11px sans-serif';
      g.fillText(NAYIN_EN[d.naYin] || d.naYin || '', cx, y + 134);
      g.fillText((QI_PHASE_NUM[d.diShiDm] || '').split(' ')[1] || '', cx, y + 154);
    });

    // Active Symbolic Stars & Footer
    g.textAlign = 'left';
    var activeStars = pro.stars18.catalog.filter(function (s) { return s.hits.length > 0; }).map(function (s) { return s.zh + ' ' + s.en + ' (' + s.hits.join('/').toUpperCase() + ')'; }).join('  ·  ');
    g.fillStyle = '#3A3832'; g.font = 'bold 14px sans-serif';
    g.fillText('Detected Symbolic Stars (神煞): ' + (activeStars || 'Clean structure').slice(0, 135), 56, 916);

    var goodDirs = pro.gua.sectors.filter(function (s) { return s.good; }).map(function (s) { return s.starZh.split(' ')[0] + ':' + s.sector; }).join('  |  ');
    g.fillStyle = '#5C574E'; g.font = '14px sans-serif';
    g.fillText('Auspicious 8-Mansions Compass Sectors: ' + goodDirs + '    |    Jie Qi: ' + (pro.aux.prevJie || '') + '  ->  ' + (pro.aux.nextJie || ''), 56, 944);

    g.fillStyle = '#9B2B20'; g.fillRect(56, 972, W - 112, 54);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 16px sans-serif';
    g.fillText('Generated Free at https://instantbazi.com  ·  True Solar Time + Historical IANA 2026f  ·  Manual Consultations by Sifu Xion', 78, 1005);

    cv.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'InstantBaZi-Chart-' + form.year + '-' + form.month + '-' + form.day + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 400);
    }, 'image/png');
  }

  function buildRedditMarkdownTable(chartData, pro, form) {
    var E = root.InstantBaziEngine;
    var r = chartData.report;
    var si = chartData.solarInfo;
    var hr = r.timeUnknown ? 'Unknown' : r.pillars.hour.ganZhi;
    var dyLine = pro.fullDayun.slice(0, 8).map(function (d) {
      return d.ganZhi + ' (' + d.startYear + ', Age ' + Math.round(d.startAge) + (d.isCurrent ? '*' : '') + ')';
    }).join(' → ');
    var stars = pro.stars18.catalog.filter(function (s) { return s.hits.length > 0; }).map(function (s) { return s.en + ' (' + s.zh + ')'; }).join(', ');

    return [
      '### BaZi Four Pillars Chart (Calibrated via InstantBaZi.com)',
      '- **Civil Birth:** ' + si.wallClockStr + ' (' + form.gender + (form.place ? ', ' + form.place : '') + ')',
      '- **True Solar Time:** ' + si.trueSolarStr + (si.applied ? (' (' + (si.totalOffsetMinutes >= 0 ? '+' : '') + si.totalOffsetMinutes + 'm · IANA 2026f)') : ' (Raw Clock)'),
      '- **Auxiliary Palaces:** Ming Gong ' + pro.aux.mingGong + ' | Tai Yuan ' + pro.aux.taiYuan + ' | Shen Gong ' + pro.aux.shenGong + ' | Life Gua #' + pro.gua.kua,
      '',
      '| Row | Year Pillar | Month Pillar | Day (Self) | Hour Pillar |',
      '| :--- | :---: | :---: | :---: | :---: |',
      '| **Ten God** | ' + (E.TEN_GOD_EN[r.pillars.year.shiShenGan] || '') + ' | ' + (E.TEN_GOD_EN[r.pillars.month.shiShenGan] || '') + ' | **Day Master** | ' + (r.timeUnknown ? '—' : (E.TEN_GOD_EN[r.pillars.hour.shiShenGan] || '')) + ' |',
      '| **GanZhi** | **' + r.pillars.year.ganZhi + '** | **' + r.pillars.month.ganZhi + '** | **' + r.pillars.day.ganZhi + '** | **' + hr + '** |',
      '| **Hidden Stems** | ' + r.pillars.year.hideGan.join('/') + ' | ' + r.pillars.month.hideGan.join('/') + ' | ' + r.pillars.day.hideGan.join('/') + ' | ' + (r.timeUnknown ? '—' : r.pillars.hour.hideGan.join('/')) + ' |',
      '| **Na Yin** | ' + formatNaYin(r.pillars.year.naYin, 'en') + ' | ' + formatNaYin(r.pillars.month.naYin, 'en') + ' | ' + formatNaYin(r.pillars.day.naYin, 'en') + ' | ' + (r.timeUnknown ? '—' : formatNaYin(r.pillars.hour.naYin, 'en')) + ' |',
      '| **DM Qi Phase** | ' + formatQiPhase(r.pillars.year.diShi, 'en') + ' | ' + formatQiPhase(r.pillars.month.diShi, 'en') + ' | ' + formatQiPhase(r.pillars.day.diShi, 'en') + ' | ' + (r.timeUnknown ? '—' : formatQiPhase(r.pillars.hour.diShi, 'en')) + ' |',
      '',
      '- **10-Year Da Yun:** ' + dyLine,
      '- **Season-Weighted Balance:** Supporting ' + pro.supportPct + '% / Opposing ' + pro.opposePct + '%',
      '- **Symbolic Stars:** ' + (stars || 'None'),
      '- **Plot & Verify Free:** https://instantbazi.com/'
    ].join('\n');
  }

  function bindProControls(chartData, pro, form, lang, locTenGodFn, locElFn) {
    var U = UI_LABELS[lang] || UI_LABELS.en;
    var revState = false;

    function attachToolbarHandlers() {
      var btnOrder = document.getElementById('btn-toggle-ymdh');
      if (btnOrder) {
        btnOrder.addEventListener('click', function () {
          revState = !revState;
          var mount = document.getElementById('pro-master-chart');
          if (mount) {
            mount.outerHTML = renderMasterChartAndToolbar(chartData, pro, lang, revState, locTenGodFn, locElFn);
            attachToolbarHandlers();
          }
        });
      }
      var btnPng = document.getElementById('btn-dl-png');
      if (btnPng) btnPng.addEventListener('click', function () { downloadPngSheet(chartData, pro, form); });

      var btnCsv = document.getElementById('btn-dl-csv');
      if (btnCsv) btnCsv.addEventListener('click', function () { downloadCsvTable(chartData, pro, form); });

      var btnPdf = document.getElementById('btn-dl-pdf');
      if (btnPdf) btnPdf.addEventListener('click', function () {
        var wrap = document.getElementById('chart-tabs-wrap');
        if (wrap) wrap.classList.add('print-expand-all');
        window.print();
      });

      var btnCopy = document.getElementById('btn-dl-copy');
      if (btnCopy) btnCopy.addEventListener('click', function () {
        var md = buildRedditMarkdownTable(chartData, pro, form);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(md).then(function () {
            var orig = btnCopy.textContent;
            btnCopy.textContent = U.copied;
            setTimeout(function () { btnCopy.textContent = orig; }, 2000);
          });
        }
      });
    }
    attachToolbarHandlers();

    // Expand All / Collapse Tabs toggle
    var expBtn = document.getElementById('btn-expand-all-tabs');
    var wrap = document.getElementById('chart-tabs-wrap');
    if (expBtn && wrap) {
      expBtn.addEventListener('click', function () {
        var isExp = expBtn.getAttribute('data-expanded') === '1';
        if (!isExp) {
          expBtn.setAttribute('data-expanded', '1');
          expBtn.textContent = U.collapseTabs;
          wrap.querySelectorAll('.chart-tab-pane').forEach(function (p) { p.classList.add('active'); });
        } else {
          expBtn.setAttribute('data-expanded', '0');
          expBtn.textContent = U.expandAll;
          var activeTab = wrap.querySelector('.chart-tab-btn.active');
          var ak = activeTab ? activeTab.getAttribute('data-chart-tab') : 't1';
          wrap.querySelectorAll('.chart-tab-pane').forEach(function (p) {
            p.classList.toggle('active', p.getAttribute('data-chart-pane') === ak);
          });
        }
      });
    }
  }

  root.InstantBaziProDossier = {
    computeProDossier: computeProDossier,
    renderMasterChartAndToolbar: renderMasterChartAndToolbar,
    renderTechnicalWorkbench: renderTechnicalWorkbench,
    bindProControls: bindProControls,
    downloadCsvTable: downloadCsvTable,
    downloadPngSheet: downloadPngSheet
  };
})(typeof window !== 'undefined' ? window : globalThis);
