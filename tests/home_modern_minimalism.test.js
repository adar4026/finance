// tests/home_modern_minimalism.test.js — TASK_067: Главная в стиле Modern Minimalism.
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
  ['fcFlow', 'fcFlowN', 'fcInc', 'fcIncN', 'fcExp', 'fcExpN', 'fcDistBar', 'fcDistSpent', 'fcDistLeft', 'fcDistSpentTxt', 'fcDistLeftTxt', 'fcDistLeftLbl', 'fcDistLeftRow']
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

// ============ §5 — renderIncomeDistribution() в vm ============
{
  const src = fnSource('renderIncomeDistribution');
  assertTrue(!!src, 'renderIncomeDistribution найдена');
  const els = {};
  const mk = () => ({ textContent: '', className: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } });
  ['#fcDistBar', '#fcDistSpent', '#fcDistLeft', '#fcDistLeftRow', '#fcDistLeftLbl', '#fcDistSpentTxt', '#fcDistLeftTxt'].forEach(k => { els[k] = mk(); });
  const ctx = { $: s => els[s], num: n => '€' + n };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  // обычный период
  ctx.renderIncomeDistribution({ hasIncome: true, spentPct: 62, leftPct: 38, spentLabelPct: 62, leftLabelPct: 38, spent: 1240, left: 760, over: 0 });
  assertEqual([els['#fcDistSpent'].style.width, els['#fcDistLeft'].style.width], ['62%', '38%'], 'ширины сегментов');
  assertEqual(els['#fcDistSpentTxt'].textContent, '62% · €1240', 'под полосой: процент и сумма потраченного');
  assertEqual([els['#fcDistLeftLbl'].textContent, els['#fcDistLeftTxt'].textContent], ['Осталось', '38% · €760'], 'под полосой: процент и сумма остатка');
  // нулевые доходы — никаких процентов
  ctx.renderIncomeDistribution({ hasIncome: false, spentPct: 0, leftPct: 0, spentLabelPct: null, leftLabelPct: null, spent: 250, left: 0, over: 250 });
  assertTrue(!/%/.test(els['#fcDistSpentTxt'].textContent + els['#fcDistLeftTxt'].textContent), 'нулевые доходы: процентов нет');
  assertTrue(!/null|NaN|Infinity/.test(els['#fcDistSpentTxt'].textContent + els['#fcDistLeftTxt'].textContent + els['#fcDistBar'].attrs['aria-label']),
    'нулевые доходы: нет null/NaN/Infinity');
  assertEqual(els['#fcDistLeftLbl'].textContent, 'Доходов нет', 'нулевые доходы: подпись «Доходов нет»');
  assertEqual([els['#fcDistSpent'].style.width, els['#fcDistLeft'].style.width], ['0%', '0%'], 'нулевые доходы: нейтральная полоса');
  // перерасход
  ctx.renderIncomeDistribution({ hasIncome: true, spentPct: 100, leftPct: 0, spentLabelPct: 125, leftLabelPct: 0, spent: 1000, left: 0, over: 200 });
  assertEqual([els['#fcDistLeftLbl'].textContent, els['#fcDistLeftTxt'].textContent], ['Перерасход', '€200'], 'перерасход вместо «Осталось»');
  assertTrue(/over/.test(els['#fcDistLeftRow'].className), 'перерасход помечен классом .over (красный)');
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

// ============ §7 — AddTransactionButton ============
{
  assertTrue(/<button class="fab-add" id="addBtn" type="button" aria-label="Добавить операцию"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"\/><\/svg><\/button>/.test(html),
    'круглая кнопка с белым «+», тот же #addBtn');
  assertTrue(!/id="addBtn"/.test(html.slice(html.indexOf('<div class="scroll-area"'), html.indexOf('</div><!-- /.scroll-area -->'))),
    'кнопка вне прокручиваемой области (fixed не зависит от анимации экрана)');
  const fab = (mm.match(/\.fab-add\{([^}]*)\}/) || [])[1] || '';
  assertTrue(/width:56px;height:56px;border-radius:50%/.test(fab), 'круглая 56×56');
  assertTrue(/background:var\(--mm-blue\)/.test(fab) && /color:#fff/.test(fab), 'синяя с белым значком');
  assertTrue(/bottom:calc\(var\(--navh\) \+ env\(safe-area-inset-bottom\) \+ 16px\)/.test(fab), 'над нижней панелью с учётом safe-area');
  assertTrue(/body:has\(#scrRecords\.active\) \.fab-add\{display:flex\}/.test(mm) && /display:none/.test(fab), 'видна только на Главной');
  assertTrue(/#scrRecords\{padding-top:4px;padding-bottom:84px\}/.test(mm), 'резерв под кнопкой — последняя запись не перекрывается');
}

// ============ §8 — BottomNavigation ============
{
  const nav = html.slice(html.indexOf('<div class="nav" role="navigation"'), html.indexOf('<!-- TASK_067: AddTransactionButton'));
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
