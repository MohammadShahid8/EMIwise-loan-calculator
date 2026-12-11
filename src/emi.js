
export function calculateEmi(amount, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100
  const growth = Math.pow(1 + monthlyRate, months)

  let emi

  if (monthlyRate === 0) {
    emi = amount / months
  } else {
    emi = (amount * monthlyRate * growth) / (growth - 1)
  }

  const totalInterest = (emi * months) - amount

  return { emi, totalInterest }
}
