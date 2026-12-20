// services/finance_card_service.js — чистые расчёты для главной финансовой карточки (TASK_003, обобщено TASK_003A).
// Flutter → services/finance_card_service.dart
// Не обращается к DOM/localStorage напрямую — только к переданному state, явному диапазону
// {from,to} и внешним callback'ам (totalCapitalFn/txBaseFn), поэтому полностью юнит-тестируем
// без браузера. TASK_003A: раньше работал только с календарным месяцем (cardMonth) — теперь
// принимает произвольный диапазон, вычисленный AF.Services.Period (единый источник периода
// для Дня/Недели/Месяца/Года/Периода на Главной).
window.AF = window.AF || {}; AF.Services = AF.Services || {};
AF.Services.FinanceCard = {
  // Операции диапазона [from,to] без переводов между собственными счетами
  // (type==='transfer' — не доход/расход, исключается самой моделью данных).
  txInRange(state, from, to) {
    return (state.tx || []).filter(t => {
      if (t.type !== 'income' && t.type !== 'expense') return false;
      const d = new Date(t.date);
      return d >= from && d <= to;
    });
  },

  // Доходы/расходы/поток за диапазон. txBaseFn(t) -> сумма операции в базовой валюте.
  totals(state, from, to, txBaseFn) {
    const list = this.txInRange(state, from, to);
    const incomeList = list.filter(t => t.type === 'income');
    const expenseList = list.filter(t => t.type === 'expense');
    const income = incomeList.reduce((s, t) => s + txBaseFn(t), 0);
    const expense = expenseList.reduce((s, t) => s + txBaseFn(t), 0);
    return {
      income, expense, flow: income - expense,
      incomeCount: incomeList.length, expenseCount: expenseList.length,
    };
  },

  // Капитал на конец диапазона; для диапазона, содержащего текущий момент, — капитал на данный момент.
  capitalAtRangeEnd(state, from, to, now, totalCapitalFn) {
    now = now || new Date();
    const end = to < now ? to : now;
    return totalCapitalFn(state, end);
  },

  // Изменение капитала за диапазон = капитал(конец диапазона) - капитал(момент перед началом диапазона).
  // Совпадает с (доходы-расходы), т.к. переводы между своими счетами капитал не меняют.
  capitalChange(state, from, to, now, totalCapitalFn) {
    const startCapital = totalCapitalFn(state, new Date(from.getTime() - 1));
    const endCapital = this.capitalAtRangeEnd(state, from, to, now, totalCapitalFn);
    const change = endCapital - startCapital;
    const pct = Math.abs(startCapital) > 0.5 ? (change / Math.abs(startCapital)) * 100 : null;
    return { change, pct, startCapital, endCapital };
  },

  // TASK_053: доли доходов/расходов для тонкой шкалы под Доходы/Расходы/Поток —
  // производная от уже посчитанного totals(), вторая агрегация не создаётся.
  // incomePct+expensePct===100 при hasData, чтобы сегменты без зазора заполняли pill.
  // *LabelPct — целые проценты для aria-label (та же гарантия суммы, независимого
  // округления второго значения нет — не даёт 99%/101%).
  ratio(totals) {
    const income = totals.income > 0 ? totals.income : 0;
    const expense = totals.expense > 0 ? totals.expense : 0;
    const total = income + expense;
    if (total <= 0) {
      return { hasData: false, incomePct: 0, expensePct: 0, incomeLabelPct: 0, expenseLabelPct: 0 };
    }
    const incomePct = (income / total) * 100;
    const incomeLabelPct = Math.round(incomePct);
    return {
      hasData: true,
      incomePct, expensePct: 100 - incomePct,
      incomeLabelPct, expenseLabelPct: 100 - incomeLabelPct,
    };
  },

  // TASK_067: распределение доходов периода для NetIncomeCard — «потрачено / осталось».
  // Производная от уже посчитанного totals(), вторая агрегация не создаётся; сами доходы,
  // расходы и поток не пересчитываются.
  //  - hasIncome=false при доходах ≤ 0: процентов нет вовсе (деление на ноль / «∞%» исключены),
  //    UI показывает только сумму расходов.
  //  - spentPct/leftPct — ширины сегментов полосы (0..100, в сумме ровно 100 при hasIncome);
  //    при перерасходе полоса целиком красная.
  //  - spentLabelPct — целый процент потраченного от доходов, может быть > 100 (перерасход
  //    показывается честно: «125%»); leftLabelPct = 100 − spentLabelPct, не ниже 0 — без
  //    независимого округления (нет 99% + 2%).
  //  - left — остаток (≥ 0), over — перерасход (≥ 0); ровно одно из них может быть > 0.
  distribution(totals) {
    const income = totals && totals.income > 0 ? totals.income : 0;
    const expense = totals && totals.expense > 0 ? totals.expense : 0;
    if (income <= 0) {
      return { hasIncome: false, spentPct: 0, leftPct: 0, spentLabelPct: null, leftLabelPct: null,
        spent: expense, left: 0, over: expense };
    }
    const share = (expense / income) * 100;
    const spentPct = Math.min(100, share);
    const spentLabelPct = Math.round(share);
    return {
      hasIncome: true,
      spentPct, leftPct: 100 - spentPct,
      spentLabelPct, leftLabelPct: Math.max(0, 100 - spentLabelPct),
      spent: expense,
      left: Math.max(0, income - expense),
      over: Math.max(0, expense - income),
    };
  },
};
