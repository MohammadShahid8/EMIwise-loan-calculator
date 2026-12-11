
import { useState } from 'react'
import { calculateEmi } from './emi'
import './App.css'

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

function App() {
  const [amount, setAmount] = useState('500000')
  const [rate, setRate] = useState('10.5')
  const [tenure, setTenure] = useState('36')

  const [result, setResult] = useState(null)
  const [errors, setErrors] = useState({})

  function updateField(field, value) {
    if (field === 'amount') setAmount(value)
    if (field === 'rate') setRate(value)
    if (field === 'tenure') setTenure(value)

    setResult(null)
    setErrors((previous) => ({ ...previous, [field]: '' }))
  }

  function handleCalculate(event) {
    event.preventDefault()

    const loanAmount = Number(amount)
    const interestRate = Number(rate)
    const months = Number(tenure)

    const newErrors = {}

    if (amount.trim() === '' || !Number.isFinite(loanAmount)) {
      newErrors.amount = 'Please enter a valid loan amount.'
    } else if (loanAmount <= 0) {
      newErrors.amount = 'Loan amount must be greater than zero.'
    }

    if (rate.trim() === '' || !Number.isFinite(interestRate)) {
      newErrors.rate = 'Please enter a valid interest rate.'
    } else if (interestRate < 0) {
      newErrors.rate = 'Interest rate cannot be negative.'
    }

    if (tenure.trim() === '' || !Number.isFinite(months)) {
      newErrors.tenure = 'Please enter a valid tenure.'
    } else if (!Number.isInteger(months) || months <= 0) {
      newErrors.tenure = 'Enter a positive whole number of months.'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      setResult(null)
      return
    }

    const calculation = calculateEmi(loanAmount, interestRate, months)

    setResult({
      emi: calculation.emi,
      totalInterest: calculation.totalInterest,
      totalPayment: calculation.emi * months,
      principal: loanAmount,
    })
  }

  function handleReset() {
    setAmount('')
    setRate('')
    setTenure('')
    setResult(null)
    setErrors({})
  }

  const principalPercentage = result
    ? (result.principal / result.totalPayment) * 100
    : 0

  const interestPercentage = result
    ? (result.totalInterest / result.totalPayment) * 100
    : 0

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="EMIwise home">
          <span className="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 17.5 9.2 12l3.5 3.5L20 7.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14.5 7.5H20V13"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>EMI<span className="brand-accent">wise</span></span>
        </a>

        <div className="topbar-right">
          <span className="secure-indicator">
            <span className="secure-dot" />
            Free financial tool
          </span>
          <span className="topbar-divider" />
          <span className="topbar-caption">Simple. Clear. Smart.</span>
        </div>
      </header>

      <main className="main-content">
        <section className="intro-section">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            SMART LOAN PLANNING
          </div>

          <h1>
            Plan your loan.
            <br />
            <span>Know your EMI.</span>
          </h1>

          <p className="intro-description">
            Make confident borrowing decisions with a clear picture of your
            monthly payments, interest, and total repayment.
          </p>
        </section>

        <section className="calculator-layout">
          <div className="form-card">
            <div className="card-heading">
              <div>
                <span className="section-kicker">YOUR LOAN DETAILS</span>
                <h2>Calculate your EMI</h2>
                <p>Enter a few details to get your estimate.</p>
              </div>
              <div className="heading-icon">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect
                    x="4"
                    y="3"
                    width="16"
                    height="18"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 7h8M8 11h2m4 0h2M8 15h2m4 0h2M8 18h8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <form onSubmit={handleCalculate} noValidate>
              <div className="field-group">
                <div className="field-label-row">
                  <label htmlFor="loan-amount">Loan amount</label>
                  <span className="field-hint">Principal amount</span>
                </div>

                <div className={`input-wrap ${errors.amount ? 'input-error' : ''}`}>
                  <span className="input-prefix">₹</span>
                  <input
                    id="loan-amount"
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => updateField('amount', e.target.value)}
                    placeholder="e.g. 500000"
                    aria-invalid={Boolean(errors.amount)}
                    aria-describedby={errors.amount ? 'amount-error' : undefined}
                  />
                  <span className="input-suffix">INR</span>
                </div>
                {errors.amount && (
                  <p className="error-message" id="amount-error">
                    {errors.amount}
                  </p>
                )}

                <div className="quick-amounts">
                  <span>Quick select</span>
                  {[100000, 500000, 1000000].map((value) => (
                    <button
                      className={Number(amount) === value ? 'quick-chip active' : 'quick-chip'}
                      type="button"
                      key={value}
                      onClick={() => updateField('amount', String(value))}
                    >
                      {value >= 100000
                        ? `${value / 100000}L`
                        : `${value / 1000}K`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-group">
                <div className="field-label-row">
                  <label htmlFor="interest-rate">Interest rate</label>
                  <span className="field-hint">Per annum</span>
                </div>

                <div className={`input-wrap ${errors.rate ? 'input-error' : ''}`}>
                  <input
                    id="interest-rate"
                    type="number"
                    min="0"
                    step="any"
                    value={rate}
                    onChange={(e) => updateField('rate', e.target.value)}
                    placeholder="e.g. 10.5"
                    aria-invalid={Boolean(errors.rate)}
                    aria-describedby={errors.rate ? 'rate-error' : undefined}
                  />
                  <span className="input-suffix"> % p.a.</span>
                </div>
                {errors.rate && (
                  <p className="error-message" id="rate-error">
                    {errors.rate}
                  </p>
                )}
              </div>

              <div className="field-group">
                <div className="field-label-row">
                  <label htmlFor="loan-tenure">Loan tenure</label>
                  <span className="field-hint">Repayment period</span>
                </div>

                <div className={`input-wrap ${errors.tenure ? 'input-error' : ''}`}>
                  <input
                    id="loan-tenure"
                    type="number"
                    min="1"
                    step="1"
                    value={tenure}
                    onChange={(e) => updateField('tenure', e.target.value)}
                    placeholder="e.g. 36"
                    aria-invalid={Boolean(errors.tenure)}
                    aria-describedby={errors.tenure ? 'tenure-error' : undefined}
                  />
                  <span className="input-suffix">Months</span>
                </div>
                {errors.tenure && (
                  <p className="error-message" id="tenure-error">
                    {errors.tenure}
                  </p>
                )}
              </div>

              <div className="form-actions">
                <button className="calculate-button" type="submit">
                  Calculate EMI
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button className="reset-button" type="button" onClick={handleReset}>
                  Reset
                </button>
              </div>
            </form>

            <div className="privacy-note">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Your calculations happen instantly in your browser.
            </div>
          </div>

          <div className="result-card">
            <div className="result-card-top">
              <div>
                <span className="result-kicker">YOUR ESTIMATED EMI</span>
                <h2>Monthly payment</h2>
              </div>
              <div className="result-icon">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 17V7m0 10h16M8 14l3-3 3 2 5-6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {result ? (
              <>
                <div className="emi-value">
                  {formatCurrency(result.emi)}
                  <span>/ month</span>
                </div>
                <div className="result-status">
                  <span className="status-dot" />
                  Your estimate is ready
                </div>

                <div className="result-divider" />

                <div className="breakdown-heading">
                  <span>Repayment breakdown</span>
                  <span className="breakdown-total">
                    {formatCurrency(result.totalPayment)}
                  </span>
                </div>

                <div className="breakdown-bar" aria-label="Principal and interest breakdown">
                  <div
                    className="principal-bar"
                    style={{ width: `${principalPercentage}%` }}
                  />
                  <div
                    className="interest-bar"
                    style={{ width: `${interestPercentage}%` }}
                  />
                </div>

                <div className="breakdown-legend">
                  <div className="legend-item">
                    <span className="legend-dot principal-dot" />
                    <div>
                      <span className="legend-label">Loan amount</span>
                      <strong>{formatCurrency(result.principal)}</strong>
                    </div>
                  </div>

                  <div className="legend-item">
                    <span className="legend-dot interest-dot" />
                    <div>
                      <span className="legend-label">Total interest</span>
                      <strong>{formatCurrency(result.totalInterest)}</strong>
                    </div>
                  </div>
                </div>

                <div className="total-payment-box">
                  <span>Total amount payable</span>
                  <strong>{formatCurrency(result.totalPayment)}</strong>
                </div>

                <p className="result-footnote">
                  This is an estimate based on the details entered. Actual loan
                  terms may vary by lender.
                </p>
              </>
            ) : (
              <div className="empty-result">
                <div className="empty-illustration">
                  <svg viewBox="0 0 120 100" fill="none" aria-hidden="true">
                    <rect
                      x="22"
                      y="12"
                      width="76"
                      height="76"
                      rx="15"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M39 32h42M39 45h12m18 0h12M39 58h12m18 0h12M39 71h42"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="91" cy="19" r="12" fill="#173F46" stroke="#58D6BD" strokeWidth="2" />
                    <path
                      d="m86 19 3.5 3.5L96 15"
                      stroke="#8CF0D8"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3>Your EMI breakdown awaits</h3>
                <p>
                  Enter your loan details and hit calculate to see your monthly
                  payment and complete repayment breakdown.
                </p>
                <div className="empty-hint">
                  <span className="hint-sparkle">✦</span>
                  Takes just a few seconds
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bottom-info">
          <div className="info-item">
            <span className="info-icon">01</span>
            <div>
              <strong>Enter your details</strong>
              <p>Add your loan amount, rate and tenure.</p>
            </div>
          </div>
          <div className="info-item">
            <span className="info-icon">02</span>
            <div>
              <strong>Get your EMI estimate</strong>
              <p>See your monthly repayment instantly.</p>
            </div>
          </div>
          <div className="info-item">
            <span className="info-icon">03</span>
            <div>
              <strong>Plan with clarity</strong>
              <p>Understand principal and interest costs.</p>
            </div>
          </div>
        </section>

        <footer className="footer">
          <span>© {new Date().getFullYear()} EMIwise</span>
          <span>Made for smarter loan planning</span>
        </footer>
      </main>
    </div>
  )
}

export default App
