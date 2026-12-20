// tests/home_modern_minimalism.test.js — TASK_067 (+ TASK_067A): Главная в стиле Modern Minimalism.
// Статические проверки по исходнику index.html (тот же приём, что остальные *_screen-тесты)
// + исполнение чистых функций dayLabelShort() / renderIncomeDistribution() в vm.
// Сам расчёт распределения (FC.distribution) — tests/finance_card_service.test.js §19–22.
// Запуск: node tests/home_modern_minimalism.test.js

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
const script = html.slice(html.indexOf('</style>'));

let passed = 0, failed = 0;
function assertTrue(cond, msg) {
  if (cond) { passed++; } else { failed++; console.error(`FAIL: ${msg}`); }
}
function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; }
  else { failed++; console.error(`FAIL: ${msg}\n  expected: ${e}\n  actual:   ${a}`); }
}
function fnSource(name) {
  const start = script.indexOf(`function ${name}(`);
  if (start < 0) return null;
  const end = script.indexOf('\n}\n', start);
  return script.slice(start, end + 2);
}
const light = html.slice(html.indexOf(':root, [data-theme="light"]{'), html.indexOf('[data-theme="dark"]{'));
const dark = html.slice(html.indexOf('[data-theme="dark"]{'), html.indexOf('*{box-sizing'));
const mm = css.slice(css.indexOf('TASK_067: Главная — Modern Minimalism'));
const home = html.slice(html.indexOf('id="scrRecords"'), html.indexOf('<!-- Screen: Analytics'));

// ============ §1 — палитра из постановки и её область действия ============
{
  const want = { '--mm-card': '#FFFFFF', '--mm-text': '#151B2B', '--mm-muted': '#8A94A6',
    '--mm-blue': '#3478F6', '--mm-income': '#16B765', '--mm-expense': '#EB5050', '--mm-line': '#E9EDF3' };
  Object.entries(want).forEach(([t, v]) =>
    assertTrue(new RegExp(`${t}:${v}[;\\s]`).test(light), `светлая тема: ${t} = ${v}`));
  Object.keys(want).forEach(t => assertTrue(new RegExp(`${t}:`).test(dark), `тёмная тема: ${t} задан`));
  assertTrue(/--mm-radius:22px/.test(light), 'радиус карточек 22px (в диапазоне 20–24px)');
  const shadow = (light.match(/--mm-shadow:([^;]+);/) || [])[1] || '';
  const alphas = [...shadow.matchAll(/rgba\([^)]*,\s*(\.\d+|0?\.\d+)\)/g)].map(m => parseFloat(m[1]));
  assertTrue(alphas.length > 0 && alphas.every(a => a <= .08), 'тень карточек очень мягкая (alpha ≤ .08)');
  // TASK_068: деликатное отделение карточек от фона
  assertEqual(shadow.trim(), '0 4px 18px rgba(25,40,70,.045)', 'светлая тема: тень карточек 0 4px 18px rgba(25,40,70,0.045)');
  assertTrue(/--mm-card-border:#E8ECF3;/.test(light) && /--mm-card-border:#[0-9A-Fa-f]{6};/.test(dark), 'граница карточек #E8ECF3 (и своя в тёмной теме)');
  assertTrue(!/--mm-bg[:-]/.test(html), 'TASK_068: собственного сплошного фона Главной (--mm-bg / --mm-bg-blur) больше нет');
  assertTrue(/--mm-tile:#F7F9FC;/.test(light), 'плитки Доходы/Расходы остаются светло-серыми');
  assertTrue(/--mm-card:#FFFFFF;/.test(light), 'карточки остаются белыми на голубом фоне');
  assertTrue(/\.nic-card\{background:var\(--mm-card\);border:1px solid var\(--mm-card-border\);border-radius:var\(--mm-radius\);box-shadow:var\(--mm-shadow\);/.test(mm),
    'финансовая карточка: граница 1px, мягкая тень, прежний радиус');
  // палитра включается только на Главной: токены переопределены на .app при активном #scrRecords
  assertTrue(/\.app:has\(#scrRecords\.active\)\{\s*--text:var\(--mm-text\); --muted:var\(--mm-muted\);/.test(mm), 'токены текста переопределены только для Главной');
  assertTrue(/--income:var\(--mm-income\);/.test(mm) && /--expense:var\(--mm-expense\);/.test(mm), 'доходы/расходы — цвета постановки на Главной');
  // глобальные значения тем не изменены (другие экраны выглядят как раньше)
  assertTrue(/--income:#22c55e;/.test(light) && /--expense:#ef4444;/.test(light), 'глобальные --income/--expense светлой темы не тронуты');
  assertTrue(/font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,sans-serif/.test(css), 'системный шрифт SF Pro / Inter');
}

// ============ §2 — TASK_068: фон Главной — общая голубая сцена, как у Аналитики/Записей/Счетов ============
{
  assertTrue(!/\.app:has\(#scrRecords\.active\) \.finance-ambient\{display:none\}/.test(mm), 'сцена .finance-ambient на Главной больше не скрыта');
  assertTrue(/\.app:has\(\.immersive\.active\) \.finance-ambient\{display:block\}/.test(css), 'сцена рисуется на всех immersive-экранах, включая Главную');
  assertTrue(/<div class="screen immersive active" id="scrRecords">/.test(html), 'Главная — immersive-экран');
  assertTrue(!/\.app:has\(#scrRecords\.active\)\{[^}]*background:/.test(mm), 'у .app на Главной нет собственного сплошного фона');
  assertTrue(!/html:has\(#scrRecords\.active\)/.test(mm) && !/body:has\(#scrRecords\.active\)/.test(mm),
    'системная область и body на Главной — общие правила TASK_066, как на остальных immersive-экранах');
  const sync = fnSource('syncStatusBarColor') || '';
  assertTrue(/getPropertyValue\('--status-bar'\)/.test(sync) && !/scrRecords/.test(sync), 'meta theme-color: --status-bar на всех экранах');
  assertTrue(/navCompact\.expand\(\);[^\n]*\n\s*syncStatusBarColor\(\);/.test(script), 'theme-color пересчитывается при смене экрана');
}

// ============ §3 — DashboardHeader и PeriodSelector ============
{
  ['avatarBtn', 'avatarDot', 'searchTop', 'anaTop'].forEach(id =>
    assertEqual((html.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `шапка: #${id} сохранён`));
  assertTrue(/\$\('#searchTop'\)\.onclick=openSearch;/.test(script) && /\$\('#anaTop'\)\.onclick=\(\)=>showScreen\('scrCharts'\);/.test(script),
    'поиск и переход в аналитику — прежние обработчики');
  assertTrue(!/\.app:has\(#scrRecords\.active\) \.topbar\{background/.test(mm), 'шапка как на остальных immersive-экранах: прозрачна над сценой, стекло при прокрутке');
  assertTrue(/\.app:has\(#scrRecords\.active\) \.hdr-search\{[^}]*background:var\(--mm-card\)/.test(mm) && /\.app:has\(#scrRecords\.active\) \.periods\{background:var\(--mm-card\)/.test(mm), 'поиск и сегмент периода остаются белыми');
  assertTrue(/\.app:has\(#scrRecords\.active\) \.hdr-search\{[^}]*background:var\(--mm-card\)/.test(mm), 'поиск — белая капсула');
  const modes = [...html.matchAll(/<button data-p="(\w+)"/g)].map(m => m[1]);
  ['day', 'week', 'year', 'custom'].forEach(p => assertTrue(modes.includes(p), `режим периода ${p} сохранён`));
  assertTrue(/<button data-p="month" class="on">Месяц<\/button>/.test(html), 'режим «Месяц» сохранён и активен по умолчанию');
  assertTrue(/\.app:has\(#scrRecords\.active\) \.periods button\.on\{color:#fff/.test(mm), 'активный режим — белый текст');
  assertTrue(/\.app:has\(#scrRecords\.active\) \.periods-indicator\{[^}]*background:var\(--mm-blue\)/.test(mm), 'активный режим — синяя подложка (тот же #periodsIndicator)');
}

// ============ §4 — NetIncomeCard: результат, доходы, расходы, распределение ============
{
  assertEqual((html.match(/id="finCard"/g) || []).length, 1, '#finCard один');
  ['fcInc', 'fcIncN', 'fcExp', 'fcExpN', 'fcDist', 'fcDistBar', 'fcDistSpent', 'fcDistLeft', 'fcDistOver',
    'fcDistShare', 'fcDistIncTxt', 'fcDistExpTxt', 'fcDistRestCol', 'fcDistRestLbl', 'fcDistRestTxt']
    .forEach(id => assertTrue(new RegExp(`id="${id}"`).test(home), `карточка: #${id} на Главной`));
  const iCard = home.indexOf('id="finCard"'), iInc = home.indexOf('id="fcInc"'), iExp = home.indexOf('id="fcExp"'), iDist = home.indexOf('id="fcDist"');
  assertTrue(iCard > -1 && iCard < iInc && iInc < iExp && iExp < iDist, 'порядок: доходы → расходы → распределение');
  // TASK_067C: по образцу пользователя карточка начинается сразу с плиток
  assertTrue(/<section class="nic-card" id="finCard" aria-label="Доходы и расходы за период">\s*<div class="nic-summary">/.test(home), 'карточка начинается с плиток Доходы/Расходы (TASK_067C)');
  const homeCode = home.replace(/<!--[\s\S]*?-->/g, '');
  assertTrue(!/Финансовый результат|Доходы − Расходы|id="fcFlow"|nic-head|nic-formula/.test(homeCode) && !/\.nic-flow|\.nic-head|\.nic-formula|\.nic-period/.test(mm),
    'заголовок «Финансовый результат», крупный итог и формула убраны (TASK_067C)');
  assertTrue(!/fcRatio|hb-ratio|hb-stats/.test(html.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')), 'шкала TASK_053 (#fcRatio) и .hb-stats убраны полностью');
  assertTrue(/\.nic-card \.nic-stat-v\.inc\{color:var\(--mm-income\)\}/.test(mm) && /\.nic-card \.nic-stat-v\.exp\{color:var\(--mm-expense\)\}/.test(mm),
    'доходы зелёные, расходы красные');
  assertTrue(/\.nic-bar-spent\{background:var\(--mm-dist-exp\)\}/.test(mm) && /\.nic-bar-left\{background:var\(--mm-dist-inc\)\}/.test(mm),
    'полоса: красное — потрачено, зелёное — осталось (TASK_067B: цвета блока)');
  assertTrue(/renderIncomeDistribution\(FC\.distribution\(totals\)\);/.test(script), 'распределение — из того же totals(), без своей агрегации');
  assertTrue(/\.nic-summary\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/.test(mm), 'доходы/расходы — две колонки, не переполняются');
}

// ============ §5 — renderIncomeDistribution() в vm (TASK_067B: три колонки) ============
{
  const src = fnSource('fmtSharePct') + '\n' + fnSource('renderIncomeDistribution');
  assertTrue(!!fnSource('renderIncomeDistribution'), 'renderIncomeDistribution найдена');
  const els = {};
  const mk = () => ({ textContent: '', className: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } });
  ['#fcDist', '#fcDistBar', '#fcDistSpent', '#fcDistLeft', '#fcDistOver', '#fcDistShare', '#fcDistIncTxt', '#fcDistExpTxt',
    '#fcDistRestCol', '#fcDistRestLbl', '#fcDistRestTxt'].forEach(k => { els[k] = mk(); });
  // пробелы разрядов/дробей из ICU (U+00A0 / U+202F) приводим к обычному — сравниваем смысл, а не вид пробела
  const sp = x => String(x).replace(/[\u00a0\u202f]/g, ' ');
  const fmt = n => '€' + n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ctx = { $: s => els[s], num: fmt };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const cols = () => [els['#fcDistIncTxt'], els['#fcDistExpTxt'], els['#fcDistRestLbl'], els['#fcDistRestTxt']].map(e => sp(e.textContent));
  const widths = () => ['#fcDistSpent', '#fcDistLeft', '#fcDistOver'].map(k => els[k].style.width);
  const all = () => cols().join(' ') + ' ' + els['#fcDistShare'].textContent + ' ' + els['#fcDistBar'].attrs['aria-label'];
  // 1. перерасход — пример постановки
  const inc = 866.68, exp = 1348.55;
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: true, sharePct: exp / inc * 100,
    spentPct: inc / exp * 100, leftPct: 0, overPct: 100 - inc / exp * 100,
    spentLabelPct: 156, leftLabelPct: 0, income: inc, spent: exp, left: 0, over: 481.87 });
  assertEqual(cols(), ['€866,68', '€1 348,55', 'Перерасход', '€481,87'], 'перерасход: Доходы · Расходы · Перерасход');
  assertEqual(els['#fcDistRestCol'].className, 'nic-col rest over', 'третья колонка — тёмно-красная (.over)');
  assertEqual([els['#fcDist'].className, sp(els['#fcDistShare'].textContent)], ['nic-dist is-over', '155,6% от доходов'],
    'процент расходов от доходов — отдельно, справа от заголовка');
  assertEqual(widths().map(w => Math.round(parseFloat(w) * 10) / 10), [64.3, 0, 35.7], 'полоса: 64,3% красный + 35,7% тёмно-красный');
  // 2. положительный результат
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: false, sharePct: 62, spentPct: 62, leftPct: 38, overPct: 0,
    spentLabelPct: 62, leftLabelPct: 38, income: 2000, spent: 1240, left: 760, over: 0 });
  assertEqual(cols(), ['€2 000,00', '€1 240,00', 'Остаток', '€760,00'], 'положительный результат: третий показатель «Остаток»');
  assertEqual([els['#fcDistRestCol'].className, els['#fcDist'].className, els['#fcDistShare'].textContent], ['nic-col rest', 'nic-dist', '62% от доходов'],
    'остаток — зелёный, без модификаторов');
  assertEqual(widths(), ['62%', '38%', '0%'], 'полоса: потрачено + осталось от доходов');
  // 3. нулевые доходы
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: false, isOver: true, sharePct: null, spentPct: 0, leftPct: 0, overPct: 100,
    spentLabelPct: null, leftLabelPct: null, income: 0, spent: 250, left: 0, over: 250 });
  assertEqual(cols(), ['€0,00', '€250,00', 'Перерасход', '€250,00'], 'нулевые доходы: расходы и весь перерасход');
  assertEqual([els['#fcDist'].className, els['#fcDistShare'].textContent], ['nic-dist is-noincome', 'доходов нет'], 'процент от нуля не считается');
  assertTrue(!/%|null|NaN|Infinity|undefined/.test(all()), 'нулевые доходы: нет процентов и null/NaN/Infinity');
  // 4. нет операций
  ctx.renderIncomeDistribution({ hasData: false, hasIncome: false, isOver: false, sharePct: null, spentPct: 0, leftPct: 0, overPct: 0,
    spentLabelPct: null, leftLabelPct: null, income: 0, spent: 0, left: 0, over: 0 });
  assertEqual(cols(), ['€0,00', '€0,00', 'Остаток', '€0,00'], 'нет операций: три нуля, третий — «Остаток»');
  assertEqual([els['#fcDist'].className, els['#fcDistShare'].textContent], ['nic-dist is-empty', 'нет операций'], 'пустое состояние');
  assertEqual(widths(), ['0%', '0%', '0%'], 'нет операций — нейтральная полоса');
  assertTrue(!/%|null|NaN|Infinity|undefined/.test(all()), 'нет операций: без процентов и NaN');
  // 5. очень большие суммы и крошечная доля
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: false, sharePct: 0.1, spentPct: 0.1, leftPct: 99.9, overPct: 0,
    spentLabelPct: 0, leftLabelPct: 100, income: 12345678.9, spent: 12345.68, left: 12333333.22, over: 0 });
  assertEqual(cols(), ['€12 345 678,90', '€12 345,68', 'Остаток', '€12 333 333,22'], 'очень большие суммы выводятся полностью');
  assertEqual(els['#fcDistShare'].textContent, '<1% от доходов', 'крошечная доля — «<1%», не «0%»');
  // CSS: цвета постановки, три колонки, без переноса
  assertTrue(/--mm-dist-inc:#19B86B; --mm-dist-exp:#EF5054; --mm-dist-over:#AD292D;/.test(light), 'цвета блока: #19B86B / #EF5054 / #AD292D');
  assertTrue(/--mm-dist-inc:#[0-9A-Fa-f]{6}; --mm-dist-exp:#[0-9A-Fa-f]{6}; --mm-dist-over:#[0-9A-Fa-f]{6};/.test(dark), 'цвета блока заданы и в тёмной теме');
  assertTrue(/\.nic-bar-over\{background:var\(--mm-dist-over\)/.test(mm), 'сегмент перерасхода — тёмно-красный');
  assertTrue(/\.nic-col\.inc \.nic-col-v\{color:var\(--mm-dist-inc\)\}/.test(mm) && /\.nic-col\.exp \.nic-col-v\{color:var\(--mm-dist-exp\)\}/.test(mm)
    && /\.nic-col\.rest \.nic-col-v\{color:var\(--mm-dist-inc\)\}/.test(mm) && /\.nic-col\.rest\.over \.nic-col-v\{color:var\(--mm-dist-over\)\}/.test(mm),
    'доходы и остаток — зелёные, расходы — красные, перерасход — тёмно-красный');
  assertTrue(/\.nic-col-v\{[^}]*font-size:17px[^}]*white-space:nowrap/.test(mm), 'сумма крупным шрифтом, без переноса');
  assertTrue(/\['#fcDistIncTxt','#fcDistExpTxt','#fcDistRestTxt'\]\.forEach\(k=>fitCardAmount\(\$\(k\),10\)\);/.test(script), 'длинные суммы колонок — адаптивный кегль');
  assertTrue(!/nic-leg|nic-dist-legend|fcDistNote|mm-expense-deep/.test(html), 'старая двухколоночная легенда удалена');
  const order = ['fcDistBar', 'fcDistIncTxt', 'fcDistExpTxt', 'fcDistRestTxt'].map(id => home.indexOf(`id="${id}"`));
  assertTrue(order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1])), 'порядок: полоса → Доходы → Расходы → Перерасход/Остаток');
}

// ============ §5a — TASK_067A: компактная карточка и крупные суммы без обрезки ============
{
  assertTrue(/\.nic-card\{[^}]*padding:16px 18px 16px/.test(mm), 'карточка: вертикальные поля 16px (было 18)');
  assertTrue(/\.nic-summary\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\);gap:10px\}/.test(mm) && /\.nic-dist\{margin-top:14px\}/.test(mm), 'плитки — первый блок карточки, распределение под ними');
  const fit = fnSource('fitCardAmount') || '';
  assertTrue(/el\.style\.fontSize='';/.test(fit) && /while\(el\.scrollWidth>el\.clientWidth&&px>minPx\)/.test(fit), 'fitCardAmount: уменьшает кегль, пока сумма не поместится');
  assertTrue(/fitCardAmount\(\$\('#fcInc'\),13\);fitCardAmount\(\$\('#fcExp'\),13\);/.test(script), 'доходы и расходы подгоняются по ширине');
  assertEqual((script.match(/function fitAmount\(/g) || []).length, 1, 'fitAmount() страницы операции не перекрыта');
}

// ============ §6 — TransactionList / TransactionGroup / TransactionItem ============
{
  const grouped = fnSource('homeGroupedTxHtml') || '';
  assertTrue(/dayLabelShort\(day\)/.test(grouped), 'группировка по датам с компактной подписью');
  assertTrue(/day-chip inc/.test(grouped) && /day-chip exp/.test(grouped), 'у даты — индикаторы доходов и расходов дня');
  assertTrue(/txBase\(t\)/.test(grouped), 'суммы дня — в базовой валюте (как totals())');
  const row = fnSource('homeTxRow') || '';
  assertTrue(/class="home-em" style="background:\$\{c\.color\}24"/.test(row), 'иконка категории в цветной подложке');
  assertTrue(/const title=t\.payee\?esc\(t\.payee\):esc\(c\.name\);/.test(row), 'название операции: получатель или категория');
  assertTrue(/home-acc/.test(row) && /tx-time/.test(row), 'строка деталей: время, категория, счёт');
  assertTrue(/<div class="home-note">\$\{esc\(t\.note\)\}<\/div>/.test(row), 'заметка — отдельной строкой с переносом');
  assertTrue(/openSheet\(r\.dataset\.id\)/.test(fnSource('renderRecent') || ''), 'тап по записи — прежний openSheet(id)');
  assertTrue(/\.home-tx \.home-note\{[^}]*white-space:normal;overflow-wrap:anywhere\}/.test(mm), 'длинные описания переносятся');
  assertTrue(/#scrRecords \.home-daycard\{border:1px solid var\(--mm-card-border\);border-radius:20px;box-shadow:var\(--mm-shadow\);background:var\(--mm-card\)\}/.test(mm), 'белые скруглённые карточки операций с тонкой границей (TASK_068)');
  // dayLabelShort в vm
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fnSource('dayLabelShort'), ctx);
  const now = new Date(2026, 11, 20, 15, 0);
  assertEqual(ctx.dayLabelShort('2026-12-20', now), 'Сегодня, 20 декабря', 'сегодня');
  assertEqual(ctx.dayLabelShort('2026-12-19', now), 'Вчера, 19 декабря', 'вчера');
  assertTrue(/^Пятница, 18 декабря$/.test(ctx.dayLabelShort('2026-12-18', now)), 'день недели с заглавной');
  assertTrue(/2025/.test(ctx.dayLabelShort('2025-12-31', now)), 'год — только если не текущий');
  assertTrue(/^Вчера, 31 декабря 2026/.test(ctx.dayLabelShort('2026-12-31', new Date(2027, 0, 1, 9))), 'вчера через границу года — с годом');
}

// ============ §7 — AddTransactionButton (TASK_067A: в прилипающем заголовке «Записи») ============
{
  assertTrue(/<div class="home-list-head rec-head"><span>Записи<\/span><button class="rec-add" id="addBtn" type="button" aria-label="Добавить операцию"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"\/><\/svg><\/button><\/div>\s*<div id="recentList"><\/div>/.test(home),
    'круглая «+» справа от заголовка «Записи», тот же #addBtn');
  assertTrue(!/fab-add/.test(html), 'плавающей кнопки поверх списка нет');
  const head = (mm.match(/#scrRecords \.home-list-head\.rec-head\{([^}]*)\}/) || [])[1] || '';
  assertTrue(/position:sticky;top:-1px;z-index:5/.test(head) && /background:transparent/.test(head), 'заголовок прилипает; в покое прозрачен над сценой');
  assertTrue(/#scrRecords \.home-list-head\.rec-head\.stuck\{background:var\(--bg-blur\)/.test(mm), 'прилипший заголовок (.stuck) — стекло, закрывает строки под собой');
  assertTrue(/rh\.classList\.toggle\('stuck',/.test(script), '.stuck ставит существующий обработчик прокрутки #scrollArea');
  const btn = (mm.match(/\.rec-add\{([^}]*)\}/) || [])[1] || '';
  assertTrue(/width:44px;height:44px;border-radius:50%/.test(btn), 'круглая 44×44 (область нажатия)');
  assertTrue(/color:#fff;background:var\(--mm-blue\)/.test(btn), 'синяя с белым значком');
  assertTrue(/#scrRecords\{padding-top:4px\}/.test(mm), 'резерв под плавающую кнопку убран');
}

// ============ §8 — BottomNavigation ============
{
  const nav = html.slice(html.indexOf('<div class="nav" role="navigation"'), html.indexOf('<!-- Add / edit page'));
  const labels = [...nav.matchAll(/<span class="lb">([^<]+)<\/span>/g)].map(m => m[1]);
  assertEqual(labels, ['Главная', 'Аналитика', 'Записи', 'Счета', 'Бюджеты'], 'разделы навигации сохранены');
  const navRule = (mm.match(/\.nav\{(--nav-p:0 !important;[^}]*)\}/) || [])[1] || '';
  assertTrue(/background:var\(--mm-card\);border:none;border-top:1px solid var\(--mm-line\);border-radius:0/.test(navRule), 'белый фон, тонкая верхняя граница');
  assertTrue(/height:calc\(var\(--navh\) \+ env\(safe-area-inset-bottom\)\)/.test(navRule) && /env\(safe-area-inset-bottom\)/.test(navRule.split('padding:')[1] || ''),
    'safe-area iPhone снизу');
  assertTrue(/\.nav button\.on,\.nav button\.preview\{color:var\(--mm-blue\)\}/.test(mm), 'активный раздел — синий');
}

// ============ §9 — адаптивность: ничего не шире экрана ============
{
  assertTrue(/\.nic-card \.nic-stat-v\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/.test(mm), 'крупная сумма не выталкивает карточку');
  assertTrue(/\.nic-dist-cols\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/.test(mm), 'распределение — три ужимаемые колонки в одну линию');
  assertTrue(/\.home-tx \.home-sub \.home-acc\{display:inline-block;max-width:100%/.test(mm), 'название счёта не шире строки');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
