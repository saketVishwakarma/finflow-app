function simplifyDebts(expenses, members) {
  const netBalances = {};

  members.forEach(m => {
    netBalances[m.phone] = 0;
  });

  expenses.forEach(exp => {
    netBalances[exp.paidByPhone] = (netBalances[exp.paidByPhone] || 0) + exp.totalAmount;
    exp.splits.forEach(split => {
      netBalances[split.phone] = (netBalances[split.phone] || 0) - split.amountOwed;
    });
  });

  const debtors = [];
  const creditors = [];
  const phoneToName = {};

  members.forEach(m => {
    phoneToName[m.phone] = m.name;
  });

  Object.entries(netBalances).forEach(([phone, balance]) => {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded < -0.01) {
      debtors.push({ phone, name: phoneToName[phone] || phone, amount: -rounded });
    } else if (rounded > 0.01) {
      creditors.push({ phone, name: phoneToName[phone] || phone, amount: rounded });
    }
  });

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const payment = Math.min(debtor.amount, creditor.amount);
    const roundedPayment = Math.round(payment * 100) / 100;

    settlements.push({
      fromPhone: debtor.phone,
      fromName: debtor.name,
      toPhone: creditor.phone,
      toName: creditor.name,
      amount: roundedPayment
    });

    debtor.amount -= payment;
    creditor.amount -= payment;

    if (debtor.amount <= 0.01) i++;
    if (creditor.amount <= 0.01) j++;
  }

  return { netBalances, settlements };
}

module.exports = { simplifyDebts };
