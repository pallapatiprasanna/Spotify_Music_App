import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import PaymentModal from './PaymentModal';
import './Premium.css';

function Premium() {
  const [subscription, setSubscription] = useState('free');
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '', cardName: '', cardExpiry: '', cardCvv: '',
    upiId: '',
    bank: '',
    walletPhone: ''
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/subscription', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubscription(response.data.subscription);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setLoading(false);
    }
  };

  const handleUpgradeClick = (plan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/auth/upgrade-premium', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.setItem('subscription', 'premium');
      setSubscription('premium');
      setShowPaymentModal(false);
      navigate('/');
    } catch (error) {
      alert('Failed to activate premium. Please try again.');
    }
  };

  const handlePayment = async () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    const planDetails = {
      individual: { name: 'Premium Individual', price: '₹119' },
      duo: { name: 'Premium Duo', price: '₹149' },
      family: { name: 'Premium Family', price: '₹179' },
      student: { name: 'Premium Student', price: '₹59' }
    };
    
    const plan = planDetails[selectedPlan];

    // Simulate payment processing
    const confirmed = window.confirm(
      `Start Free Trial\n\n` +
      `Plan: ${plan.name}\n` +
      `Free trial: 1 month\n` +
      `After trial: ${plan.price}/month\n` +
      `Payment Method: ${paymentMethod}\n\n` +
      `You won't be charged today. After your free trial, you'll be charged ${plan.price} monthly.\n\n` +
      `Click OK to start your free trial`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/auth/upgrade-premium', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.setItem('subscription', 'premium');
      alert(
        '🎉 Welcome to Spotify Premium!\n\n' +
        `Your ${plan.name} free trial has started!\n` +
        `Enjoy 1 month free, then ${plan.price}/month.\n\n` +
        'You now have access to:\n' +
        '✅ Ad-free music\n' +
        '✅ Unlimited skips\n' +
        '✅ High quality audio\n' +
        '✅ Offline downloads\n\n' +
        'Cancel anytime before trial ends to avoid charges.'
      );
      setSubscription('premium');
      setShowPayment(false);
      navigate('/');
    } catch (error) {
      alert('Payment failed. Please try again.');
    }
  };

  if (loading) return <div style={{ color: 'white', padding: '50px' }}>Loading...</div>;

  // Payment Modal
  if (showPayment) {
    const planDetails = {
      individual: { name: 'Premium Individual', price: '₹119', accounts: '1 account' },
      duo: { name: 'Premium Duo', price: '₹149', accounts: '2 accounts' },
      family: { name: 'Premium Family', price: '₹179', accounts: 'Up to 6 accounts' },
      student: { name: 'Premium Student', price: '₹59', accounts: '1 account (Student verification required)' }
    };
    
    const plan = planDetails[selectedPlan];
    
    return (
      <div className="premium-container">
        <button className="btn-back" onClick={() => setShowPayment(false)}>← Back</button>
        <div className="payment-modal">
          <div className="payment-content">
            <button className="btn-close" onClick={() => setShowPayment(false)}>✕</button>
            <h1 style={{ fontSize: '2rem', marginBottom: '10px', marginTop: '0' }}>Complete Your Purchase</h1>
            <p style={{ color: '#b3b3b3', marginBottom: '30px' }}>Start your Premium journey today</p>
            
            <div className="payment-summary">
              <h3>Order Summary</h3>
              <div className="summary-item">
                <span>Plan:</span>
                <span>{plan.name}</span>
              </div>
              <div className="summary-item">
                <span>Accounts:</span>
                <span>{plan.accounts}</span>
              </div>
              <div className="summary-item">
                <span>Duration:</span>
                <span>1 Month</span>
              </div>
              <div className="summary-item">
                <span>Free trial:</span>
                <span>1 month</span>
              </div>
              <div className="summary-item total">
                <span>Total today:</span>
                <span>₹0</span>
              </div>
              <div className="summary-item">
                <span>After trial:</span>
                <span>{plan.price}/month</span>
              </div>
            </div>

            <div className="payment-methods">
              <h3>Select Payment Method</h3>
              <p style={{ color: '#b3b3b3', fontSize: '0.875rem', marginBottom: '15px' }}>
                You won't be charged until after your free trial ends
              </p>
              <div className="payment-options">
                <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="card"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="option-content">
                    <span className="option-icon">💳</span>
                    <span>Credit/Debit Card</span>
                  </div>
                </label>
                
                <label className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="upi"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="option-content">
                    <span className="option-icon">📱</span>
                    <span>UPI (GPay, PhonePe, Paytm)</span>
                  </div>
                </label>
                
                <label className={`payment-option ${paymentMethod === 'netbanking' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="netbanking"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="option-content">
                    <span className="option-icon">🏦</span>
                    <span>Net Banking</span>
                  </div>
                </label>
                
                <label className={`payment-option ${paymentMethod === 'wallet' ? 'selected' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="wallet"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="option-content">
                    <span className="option-icon">👛</span>
                    <span>Wallet (Paytm, PhonePe)</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Payment Details Form */}
            {paymentMethod === 'card' && (
              <div className="payment-details-form">
                <h3>Card Details</h3>
                <div className="form-group-pay">
                  <label>Card Number</label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    value={paymentDetails.cardNumber}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                      setPaymentDetails({ ...paymentDetails, cardNumber: val });
                    }}
                  />
                </div>
                <div className="form-group-pay">
                  <label>Cardholder Name</label>
                  <input
                    type="text"
                    placeholder="Name on card"
                    value={paymentDetails.cardName}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, cardName: e.target.value })}
                  />
                </div>
                <div className="form-row-pay">
                  <div className="form-group-pay">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      maxLength="5"
                      value={paymentDetails.cardExpiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, '');
                        if (val.length >= 2) val = val.slice(0,2) + '/' + val.slice(2);
                        setPaymentDetails({ ...paymentDetails, cardExpiry: val });
                      }}
                    />
                  </div>
                  <div className="form-group-pay">
                    <label>CVV</label>
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength="3"
                      value={paymentDetails.cardCvv}
                      onChange={(e) => setPaymentDetails({ ...paymentDetails, cardCvv: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="payment-details-form">
                <h3>UPI Details</h3>
                <div className="form-group-pay">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@gpay / yourname@paytm"
                    value={paymentDetails.upiId}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, upiId: e.target.value })}
                  />
                </div>
                <div className="upi-apps">
                  <span>Pay with:</span>
                  <span className="upi-app">GPay</span>
                  <span className="upi-app">PhonePe</span>
                  <span className="upi-app">Paytm</span>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="payment-details-form">
                <h3>Net Banking</h3>
                <div className="form-group-pay">
                  <label>Select Bank</label>
                  <select
                    value={paymentDetails.bank}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, bank: e.target.value })}
                    className="pay-select"
                  >
                    <option value="">-- Select your bank --</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="axis">Axis Bank</option>
                    <option value="kotak">Kotak Mahindra Bank</option>
                    <option value="bob">Bank of Baroda</option>
                    <option value="pnb">Punjab National Bank</option>
                    <option value="other">Other Bank</option>
                  </select>
                </div>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="payment-details-form">
                <h3>Wallet</h3>
                <div className="form-group-pay">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength="10"
                    value={paymentDetails.walletPhone}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, walletPhone: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
                <div className="upi-apps">
                  <span>Wallet:</span>
                  <span className="upi-app">Paytm</span>
                  <span className="upi-app">PhonePe</span>
                </div>
              </div>
            )}

            <button className="btn-pay" onClick={handlePayment}>
              Start Free Trial
            </button>
            
            <p className="payment-note">
              🔒 Secure payment powered by Razorpay. You'll be charged {plan.price} after your 1-month free trial. Cancel anytime.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (subscription === 'premium') {
    return (
      <div className="premium-container">
        <button className="btn-back" onClick={() => navigate('/')}>← Back to Home</button>

        {/* Payment Modal for preview */}
        {showPaymentModal && (
          <PaymentModal
            plan={{ name: 'Premium Individual', price: '₹119' }}
            onClose={() => setShowPaymentModal(false)}
            onSuccess={handlePaymentSuccess}
          />
        )}

        <div className="premium-hero premium-active">
          <h1>✨ You're Premium!</h1>
          <p>Enjoy all the benefits of Spotify Premium</p>
          <div className="premium-badge">PREMIUM MEMBER</div>
          <button 
            className="btn-upgrade" 
            style={{ marginTop: '20px', background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '14px', padding: '10px 24px' }}
            onClick={() => setShowPaymentModal(true)}
          >
            💳 View Payment Methods
          </button>
        </div>
        <div className="premium-features">
          <h2>Your Premium Benefits:</h2>
          <div className="features-grid">
            <div className="feature-card active">
              <div className="feature-icon">🎵</div>
              <h3>Ad-free music</h3>
              <p>Enjoy uninterrupted listening</p>
            </div>
            <div className="feature-card active">
              <div className="feature-icon">⏭️</div>
              <h3>Unlimited skips</h3>
              <p>Skip as many songs as you want</p>
            </div>
            <div className="feature-card active">
              <div className="feature-icon">📥</div>
              <h3>Download songs</h3>
              <p>Listen offline anytime</p>
            </div>
            <div className="feature-card active">
              <div className="feature-icon">🎧</div>
              <h3>High quality audio</h3>
              <p>320kbps streaming quality</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="premium-container">
      <button className="btn-back" onClick={() => navigate('/')}>← Back to Home</button>

      {/* New Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          plan={{
            name: selectedPlan === 'individual' ? 'Premium Individual' :
                  selectedPlan === 'duo' ? 'Premium Duo' :
                  selectedPlan === 'family' ? 'Premium Family' : 'Premium Student',
            price: selectedPlan === 'individual' ? '₹119' :
                   selectedPlan === 'duo' ? '₹149' :
                   selectedPlan === 'family' ? '₹179' : '₹59'
          }}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
      
      <div className="premium-hero">
        <h1>Get Premium Free for 1 Month</h1>
        <p>Just ₹119/month after. Cancel anytime.</p>
        <button className="btn-upgrade" onClick={() => handleUpgradeClick('individual')}>
          GET STARTED
        </button>
        <p className="terms">Terms and conditions apply. 1 month free not available for users who have already tried Premium.</p>
      </div>

      <div className="premium-comparison">
        <h2>Pick your Premium</h2>
        <p className="comparison-subtitle">Listen without limits on your phone, speaker, and other devices.</p>
        
        <div className="plans-grid-extended">
          {/* Free Plan */}
          <div className="plan-card">
            <div className="plan-header">
              <h3>Spotify Free</h3>
              <div className="plan-price">₹0</div>
              <p className="plan-duration">Forever</p>
            </div>
            <ul className="plan-features">
              <li className="enabled">✅ Play music in shuffle mode</li>
              <li className="enabled">✅ Listen to playlists</li>
              <li className="disabled">❌ Ad-free music listening</li>
              <li className="disabled">❌ Download songs</li>
              <li className="disabled">❌ Unlimited skips (6/hour)</li>
              <li className="disabled">❌ High quality audio</li>
              <li className="disabled">❌ Offline playback</li>
            </ul>
            <button className="btn-plan current">CURRENT PLAN</button>
          </div>

          {/* Individual Plan */}
          <div className="plan-card premium-card">
            <div className="plan-badge">MOST POPULAR</div>
            <div className="plan-header">
              <h3>Premium Individual</h3>
              <div className="plan-price">₹119<span>/month</span></div>
              <p className="plan-duration">1 account</p>
            </div>
            <ul className="plan-features">
              <li className="enabled">✅ Ad-free music listening</li>
              <li className="enabled">✅ Play anywhere - even offline</li>
              <li className="enabled">✅ On-demand playback</li>
              <li className="enabled">✅ Unlimited skips</li>
              <li className="enabled">✅ High quality audio (320kbps)</li>
              <li className="enabled">✅ Download 10,000 songs</li>
              <li className="enabled">✅ Cancel anytime</li>
            </ul>
            <button className="btn-plan premium" onClick={() => handleUpgradeClick('individual')}>
              GET PREMIUM
            </button>
            <p className="plan-note">1 month free for new users</p>
          </div>

          {/* Duo Plan */}
          <div className="plan-card premium-card">
            <div className="plan-badge">FOR COUPLES</div>
            <div className="plan-header">
              <h3>Premium Duo</h3>
              <div className="plan-price">₹149<span>/month</span></div>
              <p className="plan-duration">2 accounts</p>
            </div>
            <ul className="plan-features">
              <li className="enabled">✅ 2 Premium accounts for a couple</li>
              <li className="enabled">✅ Duo Mix: playlist for two</li>
              <li className="enabled">✅ Ad-free music listening</li>
              <li className="enabled">✅ Download songs offline</li>
              <li className="enabled">✅ Unlimited skips</li>
              <li className="enabled">✅ High quality audio</li>
              <li className="enabled">✅ Cancel anytime</li>
            </ul>
            <button className="btn-plan premium" onClick={() => handleUpgradeClick('duo')}>
              GET PREMIUM DUO
            </button>
            <p className="plan-note">1 month free for new users</p>
          </div>

          {/* Family Plan */}
          <div className="plan-card premium-card">
            <div className="plan-badge">BEST VALUE</div>
            <div className="plan-header">
              <h3>Premium Family</h3>
              <div className="plan-price">₹179<span>/month</span></div>
              <p className="plan-duration">Up to 6 accounts</p>
            </div>
            <ul className="plan-features">
              <li className="enabled">✅ 6 Premium accounts for family</li>
              <li className="enabled">✅ Family Mix: playlist for family</li>
              <li className="enabled">✅ Block explicit music</li>
              <li className="enabled">✅ Spotify Kids app</li>
              <li className="enabled">✅ Ad-free music listening</li>
              <li className="enabled">✅ Download songs offline</li>
              <li className="enabled">✅ Cancel anytime</li>
            </ul>
            <button className="btn-plan premium" onClick={() => handleUpgradeClick('family')}>
              GET PREMIUM FAMILY
            </button>
            <p className="plan-note">1 month free for new users</p>
          </div>

          {/* Student Plan */}
          <div className="plan-card premium-card">
            <div className="plan-badge">STUDENT DISCOUNT</div>
            <div className="plan-header">
              <h3>Premium Student</h3>
              <div className="plan-price">₹59<span>/month</span></div>
              <p className="plan-duration">1 account • Verification required</p>
            </div>
            <ul className="plan-features">
              <li className="enabled">✅ Special discount for students</li>
              <li className="enabled">✅ Ad-free music listening</li>
              <li className="enabled">✅ Download songs offline</li>
              <li className="enabled">✅ Unlimited skips</li>
              <li className="enabled">✅ High quality audio</li>
              <li className="enabled">✅ All Premium features</li>
              <li className="enabled">✅ Cancel anytime</li>
            </ul>
            <button className="btn-plan premium" onClick={() => handleUpgradeClick('student')}>
              GET PREMIUM STUDENT
            </button>
            <p className="plan-note">Offer available to verified students only</p>
          </div>
        </div>

        <div className="plans-comparison-table">
          <h3>Compare plans</h3>
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Features</th>
                <th>Free</th>
                <th>Individual</th>
                <th>Duo</th>
                <th>Family</th>
                <th>Student</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Ad-free music</td>
                <td>❌</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>Download songs</td>
                <td>❌</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>Unlimited skips</td>
                <td>6/hour</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
                <td>✅</td>
              </tr>
              <tr>
                <td>Audio quality</td>
                <td>Normal</td>
                <td>High (320kbps)</td>
                <td>High (320kbps)</td>
                <td>High (320kbps)</td>
                <td>High (320kbps)</td>
              </tr>
              <tr>
                <td>Number of accounts</td>
                <td>1</td>
                <td>1</td>
                <td>2</td>
                <td>6</td>
                <td>1</td>
              </tr>
              <tr>
                <td>Price per month</td>
                <td>₹0</td>
                <td>₹119</td>
                <td>₹149</td>
                <td>₹179</td>
                <td>₹59</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="premium-features">
        <h2>Why go Premium?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎵</div>
            <h3>Ad-free music</h3>
            <p>Enjoy uninterrupted listening</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📥</div>
            <h3>Offline playback</h3>
            <p>Download your favorite songs</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⏭️</div>
            <h3>Unlimited skips</h3>
            <p>Skip as many songs as you want</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎧</div>
            <h3>High quality</h3>
            <p>320kbps streaming quality</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Premium;
