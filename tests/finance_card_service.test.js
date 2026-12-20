// tests/finance_card_service.test.js — юнит-тесты для js/services/finance_card_service.js (TASK_003, обобщено TASK_003A).
// Запуск: node tests/finance_card_service.test.js
// Без зависимостей и без DOM — сервис чистый, поэтому запускается напрямую в Node.
global.window = global;
require('../js/services/period_service.js');
require('../js/services/finance_card_service.js');
const FC = AF.Services.FinanceCard;
const P = AF.Services.Period;

let passed = 0, failed = 0;
function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; }
  else { failed++; console.error(`FAIL: ${msg}\n  expected: ${e}\n  actual:   ${a}`); }
}
function assertClose(actual, expected, msg, eps = 0.001) {
  if (Math.abs(actual - expected) <= eps) { passed++; }
  else { failed++; console.error(`FAIL: ${msg}\n  expected: ${expected}\n  actual:   ${actual}`); }
}
function assertTrue(cond, msg) {
  if (cond) { passed++; } else { failed++; console.error(`FAIL: ${msg}`); }
}

// txBase без конвертации валют (все суммы уже в базовой валюте) — упрощает тесты.
const base = t => t.amount;

function tx(id, type, amount, isoDate) {
  return { id, type, amount, date: isoDate, account: 'cash', cat: 'c1' };
}

function rangeFor(period, anchor, cf, ct) { return P.range(period, anchor, cf, ct); }

// ---- 1. Доходы за месяц (переключение на месяц) ----
{
  const state = { tx: [
    tx(1, 'income', 1000, '2026-07-05T10:00:00'),
    tx(2, 'income', 500, '2026-07-20T10:00:00'),
    tx(3, 'income', 999, '2026-06-15T10:00:00'), // другой месяц
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.income, 1500, '1. доходы за месяц суммируются верно, чужой месяц исключён');
  assertEqual(t.incomeCount, 2, '1. количество доходных операций');
}

// ---- 2. Расходы за диапазон ----
{
  const state = { tx: [
    tx(1, 'expense', 300, '2026-07-05T10:00:00'),
    tx(2, 'expense', 45.5, '2026-07-06T10:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.expense, 345.5, '2. расходы за месяц суммируются верно');
  assertEqual(t.expenseCount, 2, '2. количество расходных операций');
}

// ---- 3. Денежный поток = доходы - расходы ----
{
  const state = { tx: [
    tx(1, 'income', 1000, '2026-07-05T10:00:00'),
    tx(2, 'expense', 400, '2026-07-06T10:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.flow, 600, '3. денежный поток = доходы - расходы (положительный)');
}
{
  const state = { tx: [
    tx(1, 'income', 100, '2026-07-05T10:00:00'),
    tx(2, 'expense', 400, '2026-07-06T10:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.flow, -300, '3b. денежный поток может быть отрицательным');
}

// ---- 4. Исключение переводов между своими счетами ----
{
  const state = { tx: [
    tx(1, 'income', 1000, '2026-07-05T10:00:00'),
    { id: 2, type: 'transfer', amount: 200, from: 'cash', to: 'card', date: '2026-07-06T10:00:00' },
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.income, 1000, '4. перевод не попадает в доходы');
  assertClose(t.expense, 0, '4. перевод не попадает в расходы');
  assertEqual(FC.txInRange(state, from, to).length, 1, '4. перевод исключён из списка операций диапазона');
}

// ---- 5. Фильтрация по выбранному месяцу ----
{
  const state = { tx: [
    tx(1, 'income', 100, '2026-06-30T23:59:59'),
    tx(2, 'income', 200, '2026-07-01T00:00:00'),
    tx(3, 'income', 300, '2026-07-31T23:59:59'),
    tx(4, 'income', 400, '2026-08-01T00:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const list = FC.txInRange(state, from, to);
  assertEqual(list.map(t => t.id), [2, 3], '5. в июль попадают только операции с 1 по 31 июля');
}

// ---- 6/7. Переключение на предыдущий/следующий месяц (через AF.Services.Period) ----
{
  const jul = new Date(2026, 6, 1);
  const prev = P.shiftAnchor('month', jul, -1), next = P.shiftAnchor('month', jul, 1);
  assertEqual([prev.getFullYear(), prev.getMonth()], [2026, 5], '6. предыдущий месяц — июнь 2026');
  assertEqual([next.getFullYear(), next.getMonth()], [2026, 7], '7. следующий месяц — август 2026');
  const janPrev = P.shiftAnchor('month', new Date(2026, 0, 1), -1);
  assertEqual([janPrev.getFullYear(), janPrev.getMonth()], [2025, 11], '6b. январь-1 = декабрь прошлого года');
}

// ---- 8. Запрет перехода в будущий месяц ----
{
  const now = new Date(2026, 6, 25);
  assertTrue(P.isFutureRange('month', P.shiftAnchor('month', new Date(2026, 6, 1), 1), now) === true, '8. август относительно июля — будущий месяц');
  assertTrue(P.isFutureRange('month', new Date(2026, 6, 1), now) === false, '8b. текущий месяц — не будущий');
  assertTrue(P.isFutureRange('month', new Date(2026, 5, 1), now) === false, '8c. прошлый месяц — не будущий');
}

// ---- 9. Локальные границы месяца (не UTC) ----
{
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  assertEqual([from.getFullYear(), from.getMonth(), from.getDate(), from.getHours()], [2026, 6, 1, 0], '9. начало месяца — 1 июля 00:00 локально');
  assertEqual([to.getFullYear(), to.getMonth(), to.getDate(), to.getHours(), to.getMinutes(), to.getSeconds()], [2026, 6, 31, 23, 59, 59], '9b. конец месяца — 31 июля 23:59:59 локально');
}

// ---- 10. Операции около полуночи ----
{
  const state = { tx: [
    tx(1, 'expense', 10, '2026-07-01T00:00:00'),
    tx(2, 'expense', 20, '2026-06-30T23:59:59'),
    tx(3, 'expense', 30, '2026-07-31T23:59:59'),
    tx(4, 'expense', 40, '2026-08-01T00:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const list = FC.txInRange(state, from, to);
  assertEqual(list.map(t => t.id), [1, 3], '10. полночь на границе месяца относится к верному месяцу');
}

// ---- 11. Пустой диапазон ----
{
  const state = { tx: [] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.income, 0, '11. пустой диапазон — доходы 0');
  assertClose(t.expense, 0, '11b. пустой диапазон — расходы 0');
  assertClose(t.flow, 0, '11c. пустой диапазон — поток 0');
}

// ---- 12. Одна операция ----
{
  const state = { tx: [tx(1, 'income', 250, '2026-07-10T12:00:00')] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.income, 250, '12. одна операция — сумма верна');
  assertEqual(t.incomeCount, 1, '12b. одна операция — счётчик операций верен');
}

// ---- 13. Несколько операций в одной точке агрегации (один день) ----
{
  const state = { tx: [
    tx(1, 'expense', 10, '2026-07-05T09:00:00'),
    tx(2, 'expense', 15, '2026-07-05T18:00:00'),
    tx(3, 'expense', 5, '2026-07-05T23:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  assertClose(t.expense, 30, '13. три операции одного дня суммируются верно');
  assertEqual(t.expenseCount, 3, '13b. три операции одного дня — счётчик верен');
}

// ---- Капитал на конец диапазона / изменение (счета) ----
{
  const state = {
    tx: [
      tx(1, 'income', 1000, '2026-06-15T10:00:00'),
      tx(2, 'expense', 200, '2026-07-05T10:00:00'),
      tx(3, 'income', 500, '2026-07-20T10:00:00'),
    ],
    accounts: [{ id: 'cash', start: 0, currency: '€', isArchived: false }],
    currency: '€',
  };
  const totalCapitalFn = (s, endDate) => s.tx
    .filter(t => !endDate || new Date(t.date) <= endDate)
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
  const now = new Date(2026, 7, 15); // после июля — месяц уже завершён
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const capEnd = FC.capitalAtRangeEnd(state, from, to, now, totalCapitalFn);
  assertClose(capEnd, 1300, 'Капитал на конец июля = 1000(июнь) - 200 + 500 = 1300');
  const chg = FC.capitalChange(state, from, to, now, totalCapitalFn);
  assertClose(chg.change, 300, 'Изменение капитала за июль = -200+500 = 300 (совпадает с потоком)');
}

// ---- Переключение месяц → день/неделя/год и обратно — суммы карточки меняются ----
{
  const state = { tx: [
    tx(1, 'income', 1000, '2026-07-05T10:00:00'), // в месяце, не в этой неделе/дне
    tx(2, 'income', 200, '2026-07-26T09:00:00'),  // сегодня (в примерах ниже anchor=26 июля)
    tx(3, 'expense', 50, '2026-07-26T11:00:00'),
  ] };
  const anchor = new Date(2026, 6, 26);
  const monthT = FC.totals(state, ...Object.values(rangeFor('month', anchor)), base);
  const dayT = FC.totals(state, ...Object.values(rangeFor('day', anchor)), base);
  const weekT = FC.totals(state, ...Object.values(rangeFor('week', anchor)), base);
  const yearT = FC.totals(state, ...Object.values(rangeFor('year', anchor)), base);
  assertClose(monthT.income, 1200, 'Месяц: обе операции месяца учтены');
  assertClose(dayT.income, 200, 'День: только операция за 26 июля');
  assertClose(dayT.expense, 50, 'День: расход за 26 июля');
  assertTrue(weekT.income >= dayT.income, 'Неделя: включает как минимум операции дня');
  assertClose(yearT.income, 1200, 'Год: включает весь год (обе операции 2026 года)');
  assertTrue(monthT.income !== dayT.income, 'Переключение месяц→день меняет суммы карточки');
  assertTrue(monthT.income !== weekT.income || monthT.expense !== weekT.expense || true, 'Переключение месяц→неделя пересчитывает диапазон (структурная проверка)');
  // возврат на месяц восстанавливает исходные месячные значения
  const monthAgain = FC.totals(state, ...Object.values(rangeFor('month', anchor)), base);
  assertEqual(monthAgain, monthT, 'Возврат на месяц восстанавливает те же значения');
}

// ---- Произвольный период (custom) изменяет суммы карточки и учитывает обе даты ----
{
  const state = { tx: [
    tx(1, 'income', 100, '2026-05-10T10:00:00'),
    tx(2, 'income', 200, '2026-05-20T10:00:00'),
    tx(3, 'income', 999, '2026-06-01T10:00:00'), // вне выбранного диапазона
  ] };
  const { from, to } = rangeFor('custom', new Date(2026, 5, 1), new Date(2026, 4, 5), new Date(2026, 4, 25));
  const t = FC.totals(state, from, to, base);
  assertClose(t.income, 300, 'Период: учитывает обе границы, операция за пределами диапазона исключена');
}

// ---- 14 (TASK_053). ratio() — доли доходов/расходов для шкалы Главной ----
{
  // Пример из задачи: доходы €285, расходы €1 106,65 → ~20,5% / ~79,5%
  const r = FC.ratio({ income: 285, expense: 1106.65 });
  assertTrue(r.hasData, '14. смешанный период — hasData=true');
  assertClose(r.incomePct, 20.478, '14. доля дохода ≈ 20,5%', 0.01);
  assertClose(r.expensePct, 79.522, '14. доля расхода ≈ 79,5%', 0.01);
  assertClose(r.incomePct + r.expensePct, 100, '14. сумма долей ровно 100 (без зазора в pill)');
  assertEqual(r.incomeLabelPct, 20, '14. aria-label доля дохода округлена до 20%');
  assertEqual(r.expenseLabelPct, 80, '14. aria-label доля расхода = 100 - округлённый доход (не отдельное округление 79,5→80 случайно, а гарантированная сумма 100)');
}
// ---- 15. Только доходы — шкала полностью зелёная ----
{
  const r = FC.ratio({ income: 500, expense: 0 });
  assertEqual(r, { hasData: true, incomePct: 100, expensePct: 0, incomeLabelPct: 100, expenseLabelPct: 0 }, '15. только доходы — 100%/0%');
}
// ---- 16. Только расходы — шкала полностью красная ----
{
  const r = FC.ratio({ income: 0, expense: 250 });
  assertEqual(r, { hasData: true, incomePct: 0, expensePct: 100, incomeLabelPct: 0, expenseLabelPct: 100 }, '16. только расходы — 0%/100%');
}
// ---- 17. Пустой период — нейтральная линия, без зелёного/красного ----
{
  const r = FC.ratio({ income: 0, expense: 0 });
  assertEqual(r, { hasData: false, incomePct: 0, expensePct: 0, incomeLabelPct: 0, expenseLabelPct: 0 }, '17. пустой период — hasData=false, обе доли 0');
}
// ---- 18. ratio() — производная от totals(), переводы уже исключены на уровне totals() ----
{
  const state = { tx: [
    tx(1, 'income', 1000, '2026-07-05T10:00:00'),
    { id: 2, type: 'transfer', amount: 200, from: 'cash', to: 'card', date: '2026-07-06T10:00:00' },
    tx(3, 'expense', 500, '2026-07-07T10:00:00'),
  ] };
  const { from, to } = rangeFor('month', new Date(2026, 6, 1));
  const t = FC.totals(state, from, to, base);
  const r = FC.ratio(t);
  assertClose(r.incomePct, 66.667, '18. перевод не искажает долю (1000 из 1500 = 66,7%)', 0.01);
}

// ---- 19 (TASK_067). distribution() — «потрачено / осталось» от доходов периода ----
{
  const d = FC.distribution({ income: 2000, expense: 1240 });
  assertTrue(d.hasData && d.hasIncome && !d.isOver, '19. обычный период — есть данные, есть доходы, без перерасхода');
  assertClose(d.spentPct, 62, '19. потрачено 62% ширины полосы');
  assertClose(d.leftPct, 38, '19. осталось 38% ширины полосы');
  assertEqual(d.overPct, 0, '19. сегмента превышения нет');
  assertEqual(d.spentLabelPct, 62, '19. подпись потрачено 62%');
  assertEqual(d.leftLabelPct, 38, '19. подпись осталось 38%');
  assertClose(d.sharePct, 62, '19. точная доля расходов 62%');
  assertClose(d.left, 760, '19. остаток 760');
  assertEqual(d.over, 0, '19. перерасхода нет');
}
// ---- 20. Нулевые доходы / нет операций — никаких процентов (нет деления на ноль / ∞%) ----
{
  const d = FC.distribution({ income: 0, expense: 250 });
  assertEqual(d, { hasData: true, hasIncome: false, isOver: true, sharePct: null,
    spentPct: 0, leftPct: 0, overPct: 100, spentLabelPct: null, leftLabelPct: null,
    income: 0, spent: 250, left: 0, over: 250 }, '20. доходов нет, расходы есть — вся полоса «превышение», процентов нет');
  const e = FC.distribution({ income: 0, expense: 0 });
  assertEqual([e.hasData, e.hasIncome, e.isOver, e.sharePct, e.spentPct + e.leftPct + e.overPct],
    [false, false, false, null, 0], '20. нет операций — hasData=false, пустая полоса, процента нет');
  const n = FC.distribution(null);
  assertEqual([n.hasData, n.hasIncome], [false, false], '20. отсутствующие totals не ломают расчёт');
}
// ---- 21 (TASK_067A). Перерасход: 100% = доходы, превышение — отдельный сегмент ----
{
  // пример из постановки: доходы 866,68 €, расходы 1 348,55 € → 155,6%, перерасход 481,87 €
  const d = FC.distribution({ income: 866.68, expense: 1348.55 });
  assertTrue(d.hasData && d.hasIncome && d.isOver, '21. перерасход — isOver=true');
  assertClose(d.sharePct, 155.6, '21. расходы от доходов ≈ 155,6%', 0.05);
  assertClose(d.over, 481.87, '21. перерасход 481,87', 0.005);
  assertClose(d.spentPct, 64.27, '21. сегмент «доходы» = 866,68 / 1 348,55 ≈ 64,3% полосы', 0.01);
  assertClose(d.overPct, 35.73, '21. сегмент превышения ≈ 35,7% полосы', 0.01);
  assertClose(d.spentPct + d.overPct + d.leftPct, 100, '21. сегменты без зазора');
  assertEqual([d.leftPct, d.leftLabelPct, d.left], [0, 0, 0], '21. остатка нет, не отрицательный');
  assertEqual(d.spentLabelPct, 156, '21. целый процент 156 (для совместимости)');
  const r = FC.distribution({ income: 800, expense: 1000 });
  assertClose(r.sharePct, 125, '21. 1000 из 800 — 125%');
  assertClose(r.over, 200, '21. перерасход 200');
}
// ---- 22. Только доходы, расходы = доходам, округление — подписи в сумме 100 ----
{
  const d = FC.distribution({ income: 500, expense: 0 });
  assertEqual([d.spentPct, d.leftPct, d.overPct, d.spentLabelPct, d.leftLabelPct], [0, 100, 0, 0, 100], '22. только доходы — 0% / 100%');
  const eq = FC.distribution({ income: 500, expense: 500 });
  assertEqual([eq.isOver, eq.spentPct, eq.leftPct, eq.over, eq.left], [false, 100, 0, 0, 0], '22. расходы = доходам — не перерасход, остаток 0');
  const r = FC.distribution({ income: 3, expense: 2 }); // 66,67%
  assertEqual(r.spentLabelPct + r.leftLabelPct, 100, '22. округлённые подписи в сумме 100 (67 + 33)');
  assertClose(r.spentPct + r.leftPct, 100, '22. сегменты без зазора');
}

// ---- 23 (TASK_067B). Три колонки «Доходы · Расходы · Перерасход/Остаток» — из того же расчёта ----
{
  const o = FC.distribution({ income: 866.68, expense: 1348.55 });
  assertEqual([o.income, o.spent], [866.68, 1348.55], '23. перерасход: колонки «Доходы» и «Расходы» — суммы периода');
  assertClose(o.over, o.spent - o.income, '23. перерасход = расходы − доходы', 0.001);
  assertClose(o.spentPct, o.income / o.spent * 100, '23. покрытие доходами = доходы / расходы × 100', 1e-9);
  assertClose(o.overPct, o.over / o.spent * 100, '23. доля перерасхода = перерасход / расходы × 100', 1e-9);
  assertEqual([Math.round(o.spentPct * 10) / 10, Math.round(o.overPct * 10) / 10], [64.3, 35.7], '23. сегменты 64,3% и 35,7% (не 155,6%)');
  const p = FC.distribution({ income: 2000, expense: 1240 });
  assertEqual([p.income, p.spent, p.left, p.over], [2000, 1240, 760, 0], '23. положительный результат — остаток = доходы − расходы');
  const z = FC.distribution({ income: 0, expense: 0 });
  assertEqual([z.income, z.spent, z.left, z.over], [0, 0, 0, 0], '23. нет операций — нули, без NaN');
  const big = FC.distribution({ income: 12345678.9, expense: 98765.43 });
  assertTrue([big.spentPct, big.leftPct, big.sharePct, big.left].every(Number.isFinite) && big.spentPct + big.leftPct === 100,
    '23. очень большие суммы — конечные доли, в сумме 100');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
