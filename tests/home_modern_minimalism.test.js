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
  const want = { '--mm-bg': '#F7F9FC', '--mm-card': '#FFFFFF', '--mm-text': '#151B2B', '--mm-muted': '#8A94A6',
    '--mm-blue': '#3478F6', '--mm-income': '#16B765', '--mm-expense': '#EB5050', '--mm-line': '#E9EDF3' };
  Object.entries(want).forEach(([t, v]) =>
    assertTrue(new RegExp(`${t}:${v}[;\\s]`).test(light), `светлая тема: ${t} = ${v}`));
  Object.keys(want).forEach(t => assertTrue(new RegExp(`${t}:`).test(dark), `тёмная тема: ${t} задан`));
  assertTrue(/--mm-radius:22px/.test(light), 'радиус карточек 22px (в диапазоне 20–24px)');
  const shadow = (light.match(/--mm-shadow:([^;]+);/) || [])[1] || '';
  const alphas = [...shadow.matchAll(/rgba\([^)]*,\s*(\.\d+|0?\.\d+)\)/g)].map(m => parseFloat(m[1]));
  assertTrue(alphas.length > 0 && alphas.every(a => a <= .08), 'тень карточек очень мягкая (alpha ≤ .08)');
  // палитра включается только на Главной: токены переопределены на .app при активном #scrRecords
  assertTrue(/\.app:has\(#scrRecords\.active\)\{\s*--text:var\(--mm-text\); --muted:var\(--mm-muted\);/.test(mm), 'токены текста переопределены только для Главной');
  assertTrue(/--income:var\(--mm-income\);/.test(mm) && /--expense:var\(--mm-expense\);/.test(mm), 'доходы/расходы — цвета постановки на Главной');
  // глобальные значения тем не изменены (другие экраны выглядят как раньше)
  assertTrue(/--income:#22c55e;/.test(light) && /--expense:#ef4444;/.test(light), 'глобальные --income/--expense светлой темы не тронуты');
  assertTrue(/font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,sans-serif/.test(css), 'системный шрифт SF Pro / Inter');
}

// ============ §2 — голубой градиент убран только с Главной ============
{
  assertTrue(/\.app:has\(#scrRecords\.active\) \.finance-ambient\{display:none\}/.test(mm), 'сцена .finance-ambient на Главной не рисуется');
  assertTrue(/\.app:has\(\.immersive\.active\) \.finance-ambient\{display:block\}/.test(css), 'на остальных immersive-экранах сцена осталась');
  assertTrue(/\.app:has\(#scrRecords\.active\)\{[^}]*background:var\(--mm-bg\)\}/.test(mm), 'фон Главной — #F7F9FC');
  assertTrue(/html:has\(#scrRecords\.active\):not\(:has\(\.overlay\.show\)\)\{background:var\(--mm-bg\)\}/.test(mm),
    'системная область сверху на Главной — цвет фона Главной (корневой html, TASK_066)');
  const sync = fnSource('syncStatusBarColor') || '';
  assertTrue(/'--mm-bg':'--status-bar'/.test(sync), 'meta theme-color: на Главной --mm-bg, иначе прежний --status-bar');
  assertTrue(/navCompact\.expand\(\);[^\n]*\n\s*syncStatusBarColor\(\);/.test(script), 'theme-color пересчитывается при смене экрана');
}

// ============ §3 — DashboardHeader и PeriodSelector ============
{
  ['avatarBtn', 'avatarDot', 'searchTop', 'anaTop'].forEach(id =>
    assertEqual((html.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `шапка: #${id} сохранён`));
  assertTrue(/\$\('#searchTop'\)\.onclick=openSearch;/.test(script) && /\$\('#anaTop'\)\.onclick=\(\)=>showScreen\('scrCharts'\);/.test(script),
    'поиск и переход в аналитику — прежние обработчики');
  assertTrue(/\.app:has\(#scrRecords\.active\) \.topbar\{background:var\(--mm-bg\)/.test(mm), 'шапка на светлом фоне');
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
  ['fcFlow', 'fcFlowN', 'fcInc', 'fcIncN', 'fcExp', 'fcExpN', 'fcDist', 'fcDistBar', 'fcDistSpent', 'fcDistLeft', 'fcDistOver',
    'fcDistSpentLbl', 'fcDistSpentTxt', 'fcDistLeftTxt', 'fcDistLeftLbl', 'fcDistLeftRow', 'fcDistNote']
    .forEach(id => assertTrue(new RegExp(`id="${id}"`).test(home), `карточка: #${id} на Главной`));
  const iFlow = home.indexOf('id="fcFlow"'), iInc = home.indexOf('id="fcInc"'), iExp = home.indexOf('id="fcExp"'), iDist = home.indexOf('id="fcDist"');
  assertTrue(iFlow > -1 && iFlow < iInc && iInc < iExp && iExp < iDist, 'порядок: результат → доходы → расходы → распределение');
  assertTrue(/Доходы − Расходы/.test(home), 'формула результата подписана');
  assertTrue(!/fcRatio|hb-ratio|hb-stats/.test(html.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')), 'шкала TASK_053 (#fcRatio) и .hb-stats убраны полностью');
  assertTrue(/\.nic-card \.nic-flow\.flow-pos\{color:var\(--mm-income\)\}/.test(mm) && /\.nic-card \.nic-flow\.flow-neg\{color:var\(--mm-expense\)\}/.test(mm),
    'положительный результат зелёный, отрицательный красный');
  assertTrue(/\.nic-bar-spent\{background:var\(--mm-expense\)\}/.test(mm) && /\.nic-bar-left\{background:var\(--mm-income\)\}/.test(mm),
    'полоса: красное — потрачено, зелёное — осталось');
  assertTrue(/renderIncomeDistribution\(FC\.distribution\(totals\)\);/.test(script), 'распределение — из того же totals(), без своей агрегации');
  assertTrue(/\.nic-summary\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/.test(mm), 'доходы/расходы — две колонки, не переполняются');
}

// ============ §5 — renderIncomeDistribution() в vm (TASK_067A: перерасход, пустой период) ============
{
  const src = fnSource('fmtSharePct') + '\n' + fnSource('renderIncomeDistribution');
  assertTrue(!!fnSource('renderIncomeDistribution'), 'renderIncomeDistribution найдена');
  const els = {};
  const mk = () => ({ textContent: '', className: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } });
  ['#fcDist', '#fcDistBar', '#fcDistSpent', '#fcDistLeft', '#fcDistOver', '#fcDistSpentLbl', '#fcDistLeftRow', '#fcDistLeftLbl', '#fcDistSpentTxt', '#fcDistLeftTxt']
    .forEach(k => { els[k] = mk(); });
  // пробелы разрядов/дробей из ICU (U+00A0 / U+202F) приводим к обычному — сравниваем смысл, а не вид пробела
  const sp = x => String(x).replace(/[\u00a0\u202f]/g, ' ');
  const fmt = n => sp('€' + n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const ctx = { $: s => els[s], num: fmt };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const txt = () => els['#fcDistSpentTxt'].textContent + ' ' + els['#fcDistLeftTxt'].textContent + ' ' + els['#fcDistBar'].attrs['aria-label'];
  const widths = () => ['#fcDistSpent', '#fcDistLeft', '#fcDistOver'].map(k => els[k].style.width);
  // обычный период
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: false, sharePct: 62, spentPct: 62, leftPct: 38, overPct: 0,
    spentLabelPct: 62, leftLabelPct: 38, spent: 1240, left: 760, over: 0 });
  assertEqual(widths(), ['62%', '38%', '0%'], 'обычный период: потрачено + осталось, сегмента превышения нет');
  assertEqual([els['#fcDistSpentLbl'].textContent, sp(els['#fcDistSpentTxt'].textContent)], ['Потрачено', '62% · €1 240,00'], 'потрачено: процент и сумма');
  assertEqual([els['#fcDistLeftLbl'].textContent, els['#fcDistLeftTxt'].textContent], ['Осталось', '38% · €760,00'], 'осталось: процент и сумма');
  assertEqual(els['#fcDist'].className, 'nic-dist', 'обычное состояние без модификаторов');
  // пример из постановки TASK_067A
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: true, sharePct: 1348.55 / 866.68 * 100,
    spentPct: 866.68 / 1348.55 * 100, leftPct: 0, overPct: 100 - 866.68 / 1348.55 * 100,
    spentLabelPct: 156, leftLabelPct: 0, spent: 1348.55, left: 0, over: 481.87 });
  assertEqual(els['#fcDist'].className, 'nic-dist is-over', 'перерасход — модификатор is-over');
  assertEqual([els['#fcDistSpentLbl'].textContent, sp(els['#fcDistSpentTxt'].textContent)], ['Расходы от доходов', '155,6% · €1 348,55'],
    'фактический процент расходов от доходов с одной десятичной');
  assertEqual([els['#fcDistLeftLbl'].textContent, els['#fcDistLeftTxt'].textContent], ['Перерасход', '€481,87'], 'сумма перерасхода');
  assertTrue(parseFloat(els['#fcDistSpent'].style.width) > 64 && parseFloat(els['#fcDistOver'].style.width) > 35 && els['#fcDistLeft'].style.width === '0%',
    'полоса: 100% доходов + отдельный сегмент превышения');
  assertTrue(/over/.test(els['#fcDistLeftRow'].className), 'перерасход помечен классом .over');
  // доходов нет, расходы есть
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: false, isOver: true, sharePct: null, spentPct: 0, leftPct: 0, overPct: 100,
    spentLabelPct: null, leftLabelPct: null, spent: 250, left: 0, over: 250 });
  assertEqual(els['#fcDist'].className, 'nic-dist is-noincome', 'нулевые доходы — модификатор is-noincome');
  assertTrue(!/%|null|NaN|Infinity/.test(txt()), 'нулевые доходы: нет процентов и null/NaN/Infinity');
  assertEqual([els['#fcDistSpentLbl'].textContent, els['#fcDistSpentTxt'].textContent, els['#fcDistLeftLbl'].textContent], ['Расходы', '€250,00', 'Доходов нет'],
    'нулевые доходы: сумма расходов и «Доходов нет»');
  // нет операций
  ctx.renderIncomeDistribution({ hasData: false, hasIncome: false, isOver: false, sharePct: null, spentPct: 0, leftPct: 0, overPct: 0,
    spentLabelPct: null, leftLabelPct: null, spent: 0, left: 0, over: 0 });
  assertEqual(els['#fcDist'].className, 'nic-dist is-empty', 'нет операций — модификатор is-empty (вместо легенды — строка)');
  assertEqual(widths(), ['0%', '0%', '0%'], 'нет операций — нейтральная полоса');
  assertTrue(!/%|null|NaN|Infinity/.test(txt()), 'нет операций: без процентов');
  // доля меньше 0,5% — «<1%», не «0%»
  ctx.renderIncomeDistribution({ hasData: true, hasIncome: true, isOver: false, sharePct: 0.1, spentPct: 0.1, leftPct: 99.9, overPct: 0,
    spentLabelPct: 0, leftLabelPct: 100, spent: 1, left: 999, over: 0 });
  assertEqual([els['#fcDistSpentTxt'].textContent, els['#fcDistLeftTxt'].textContent], ['<1% · €1,00', '>99% · €999,00'], 'крошечная доля — «<1%» / «>99%»');
  // CSS: превышение — другой оттенок красного
  assertTrue(/--mm-expense-deep:#[0-9A-Fa-f]{6};/.test(light) && /--mm-expense-deep:#[0-9A-Fa-f]{6};/.test(dark), '--mm-expense-deep задан в обеих темах');
  assertTrue(/\.nic-bar-over\{background:var\(--mm-expense-deep\)/.test(mm), 'сегмент превышения — --mm-expense-deep');
  assertTrue(/\.nic-dist\.is-empty \.nic-dist-legend\{display:none\}/.test(mm) && /\.nic-dist\.is-empty \.nic-dist-note\{display:block\}/.test(mm),
    'пустой период — строка вместо легенды');
}

// ============ §5a — TASK_067A: компактная карточка и крупные суммы без обрезки ============
{
  assertTrue(/\.nic-card\{[^}]*padding:16px 18px 16px/.test(mm), 'карточка: вертикальные поля 16px (было 18)');
  assertTrue(/\.nic-summary\{[^}]*margin-top:12px\}/.test(mm) && /\.nic-dist\{margin-top:14px\}/.test(mm), 'меньше вертикальных отступов между блоками');
  assertTrue(/\.nic-card \.nic-flow\{[^}]*font-size:clamp\(32px,10vw,42px\)/.test(mm), 'крупный результат сохранён');
  const fit = fnSource('fitCardAmount') || '';
  assertTrue(/el\.style\.fontSize='';/.test(fit) && /while\(el\.scrollWidth>el\.clientWidth\+1&&px>minPx\)/.test(fit), 'fitCardAmount: уменьшает кегль, пока сумма не поместится');
  assertTrue(/fitCardAmount\(flowEl,22\);fitCardAmount\(\$\('#fcInc'\),13\);fitCardAmount\(\$\('#fcExp'\),13\);/.test(script), 'результат, доходы и расходы подгоняются по ширине');
  assertEqual((script.match(/function fitAmount\(/g) || []).length, 1, 'fitAmount() страницы операции не перекрыта');
  assertTrue(/\.nic-leg-v\{margin-top:2px;font-size:14px;white-space:normal;overflow-wrap:break-word\}/.test(mm), 'значения легенды переносятся, не обрезаются');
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
  assertTrue(/#scrRecords \.home-daycard\{border:none;border-radius:20px;box-shadow:var\(--mm-shadow\);background:var\(--mm-card\)\}/.test(mm), 'белые скруглённые карточки');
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
  assertTrue(/position:sticky;top:-1px;z-index:5/.test(head) && /background:var\(--mm-bg\)/.test(head), 'заголовок прилипает и закрывает строки под собой');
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
  assertTrue(/\.nic-card \.nic-flow\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/.test(mm), 'крупная сумма не выталкивает карточку');
  assertTrue(/\.nic-dist-legend\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/.test(mm), 'легенда распределения — две ужимаемые колонки');
  assertTrue(/\.home-tx \.home-sub \.home-acc\{display:inline-block;max-width:100%/.test(mm), 'название счёта не шире строки');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
