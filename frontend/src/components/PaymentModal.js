import React, { useState } from 'react';
import './PaymentModal.css';

function PaymentModal({ plan, onClose, onSuccess }) {
  const [step, setStep] = useState('method'); // method | card | upi | netbanking | processing | success
  const [cardFlipped, setCardFlipped] = useState(false);
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('');

  const formatCardNumber = (val) => {
    return val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  };

  const formatExpiry = (val) => {
    let v = val.replace(/\D/g, '');
    if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2);
    return v.slice(0, 5);
  };

  const handlePay = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }, 2500);
  };

  return (
    <div className="pay-modal-overlay" onClick={onClose}>
      <div className="pay-modal" onClick={(e) => e.stopPropagation()}>
        <button className="pay-modal-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="pay-modal-header">
          <h2>Complete Purchase</h2>
          <p className="pay-plan-name">{plan.name} • {plan.price}/month</p>
          <p className="pay-trial-note">🎉 1 month free trial • ₹0 today</p>
        </div>

        {/* Step: Choose Method */}
        {step === 'method' && (
          <div className="pay-methods">
            <p className="pay-methods-title">Select Payment Method</p>
            <button className="pay-method-btn" onClick={() => setStep('card')}>
              <span className="pay-method-icon">💳</span>
              <div>
                <div className="pay-method-name">Credit / Debit Card</div>
                <div className="pay-method-sub">Visa, Mastercard, RuPay</div>
              </div>
              <span className="pay-method-arrow">›</span>
            </button>
            <button className="pay-method-btn" onClick={() => setStep('upi')}>
              <span className="pay-method-icon">📱</span>
              <div>
                <div className="pay-method-name">UPI</div>
                <div className="pay-method-sub">GPay, PhonePe, Paytm</div>
              </div>
              <span className="pay-method-arrow">›</span>
            </button>
            <button className="pay-method-btn" onClick={() => setStep('netbanking')}>
              <span className="pay-method-icon">🏦</span>
              <div>
                <div className="pay-method-name">Net Banking</div>
                <div className="pay-method-sub">All major banks</div>
              </div>
              <span className="pay-method-arrow">›</span>
            </button>
          </div>
        )}

        {/* Step: Card */}
        {step === 'card' && (
          <div className="pay-card-section">
            <button className="pay-back-btn" onClick={() => setStep('method')}>← Back</button>

            {/* 3D Card */}
            <div className={`credit-card-wrapper ${cardFlipped ? 'flipped' : ''}`}>
              <div className="credit-card">
                <div className="card-front">
                  <div className="card-chip">▬▬</div>
                  <div className="card-number">
                    {card.number || '•••• •••• •••• ••••'}
                  </div>
                  <div className="card-bottom">
                    <div>
                      <div className="card-label">CARD HOLDER</div>
                      <div className="card-value">{card.name || 'YOUR NAME'}</div>
                    </div>
                    <div>
                      <div className="card-label">EXPIRES</div>
                      <div className="card-value">{card.expiry || 'MM/YY'}</div>
                    </div>
                  </div>
                  <div className="card-logo">VISA</div>
                </div>
                <div className="card-back">
                  <div className="card-stripe"></div>
                  <div className="card-cvv-section">
                    <div className="card-cvv-label">CVV</div>
                    <div className="card-cvv-box">{card.cvv ? '•'.repeat(card.cvv.length) : '•••'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Form */}
            <div className="card-form">
              <div className="card-field">
                <label>Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={card.number}
                  maxLength={19}
                  onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                  onFocus={() => setCardFlipped(false)}
                />
              </div>
              <div className="card-field">
                <label>Cardholder Name</label>
                <input
                  type="text"
                  placeholder="Name on card"
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value.toUpperCase() })}
                  onFocus={() => setCardFlipped(false)}
                />
              </div>
              <div className="card-field-row">
                <div className="card-field">
                  <label>Expiry</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={card.expiry}
                    maxLength={5}
                    onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                    onFocus={() => setCardFlipped(false)}
                  />
                </div>
                <div className="card-field">
                  <label>CVV</label>
                  <input
                    type="password"
                    placeholder="•••"
                    value={card.cvv}
                    maxLength={3}
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })}
                    onFocus={() => setCardFlipped(true)}
                    onBlur={() => setCardFlipped(false)}
                  />
                </div>
              </div>
              <button className="pay-confirm-btn" onClick={handlePay}>
                🔒 Start Free Trial
              </button>
            </div>
          </div>
        )}

        {/* Step: UPI */}
        {step === 'upi' && (
          <div className="pay-upi-section">
            <button className="pay-back-btn" onClick={() => setStep('method')}>← Back</button>
            <div className="upi-logos">
              <span className="upi-logo-badge">G Pay</span>
              <span className="upi-logo-badge">PhonePe</span>
              <span className="upi-logo-badge">Paytm</span>
            </div>
            <div className="card-field">
              <label>Enter UPI ID</label>
              <input
                type="text"
                placeholder="yourname@gpay"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
            <button className="pay-confirm-btn" onClick={handlePay}>
              🔒 Verify & Pay
            </button>
          </div>
        )}

        {/* Step: Net Banking */}
        {step === 'netbanking' && (
          <div className="pay-nb-section">
            <button className="pay-back-btn" onClick={() => setStep('method')}>← Back</button>
            <div className="card-field">
              <label>Select Bank</label>
              <select value={bank} onChange={(e) => setBank(e.target.value)} className="pay-select-bank">
                <option value="">-- Choose your bank --</option>
                <option>State Bank of India</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Kotak Mahindra Bank</option>
                <option>Bank of Baroda</option>
                <option>Punjab National Bank</option>
              </select>
            </div>
            <button className="pay-confirm-btn" onClick={handlePay}>
              🔒 Proceed to Bank
            </button>
          </div>
        )}

        {/* Step: Processing */}
        {step === 'processing' && (
          <div className="pay-processing">
            <div className="pay-spinner"></div>
            <p>Processing payment...</p>
            <p className="pay-processing-sub">Please wait, do not close this window</p>
          </div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <div className="pay-success">
            <div className="pay-success-icon">✅</div>
            <h2>Payment Successful!</h2>
            <p>Welcome to Premium! 🎉</p>
            <p className="pay-processing-sub">Your free trial has started</p>
          </div>
        )}

        <p className="pay-secure-note">🔒 256-bit SSL encrypted • Powered by Razorpay</p>
      </div>
    </div>
  );
}

export default PaymentModal;
