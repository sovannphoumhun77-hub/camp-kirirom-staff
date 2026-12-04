import { useState } from 'react';
import { CreditCard, Landmark, QrCode, Banknote, X, CheckCircle2 } from 'lucide-react';
import { paymentService } from '../services';

export default function PaymentModal({ reservation, onClose, onSuccess }) {
  const [channel, setChannel] = useState('ABA_QR');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8891');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('342');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!reservation) return null;

  const mapToDbMethod = () => {
    if (channel === 'ABA_QR') return 'ONLINE';
    if (channel === 'ACLEDA') return 'BANK_TRANSFER';
    if (channel === 'VISA') return 'CREDIT_CARD';
    return 'CASH';
  };

  const handlePay = async () => {
    setError('');
    setLoading(true);
    try {
      await paymentService.createPayment({
        reservationId: reservation.reservationId,
        amount: Number(reservation.totalAmount),
        paymentMethod: mapToDbMethod(),
        providerNote: channel,
      });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(25, 18, 15, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
      }}
    >
      <div className="card" style={{ maxWidth: 480, width: '100%', padding: 24, position: 'relative' }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: '#f4efec',
            border: 'none',
            borderRadius: 8,
            padding: 6,
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>
          ទូទាត់ប្រាក់ (Payment Checkout)
        </h3>
        <p style={{ fontSize: 13, color: 'var(--romdoul-muted)', marginBottom: 16 }}>
          ការកក់ #{reservation.reservationId} • បន្ទប់ {reservation.roomNumber} • ចំនួនទឹកប្រាក់{' '}
          <strong style={{ color: 'var(--romdoul-primary)', fontSize: 16 }}>${reservation.totalAmount}</strong>
        </p>

        {/* Channel Selector */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 18 }}>
          {[
            { id: 'ABA_QR', label: 'ABA KHQR', icon: QrCode },
            { id: 'ACLEDA', label: 'ACLEDA', icon: Landmark },
            { id: 'VISA', label: 'Visa Card', icon: CreditCard },
            { id: 'CASH', label: 'សាច់ប្រាក់', icon: Banknote },
          ].map((item) => {
            const Icon = item.icon;
            const active = channel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setChannel(item.id)}
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                style={{ flexDirection: 'column', padding: '10px 6px', gap: 4, fontSize: 11 }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Payment Channel Body */}
        {channel === 'ABA_QR' && (
          <div
            style={{
              border: '1px solid #e5d8d2',
              borderRadius: 14,
              overflow: 'hidden',
              textAlign: 'center',
              marginBottom: 16,
            }}
          >
            <div style={{ background: '#c8102e', color: '#fff', padding: '10px', fontWeight: 700, letterSpacing: 1 }}>
              KHQR • ABA PAY
            </div>
            <div style={{ padding: 18, background: '#fff' }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>ROMDOUL HOTEL</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#c8102e', margin: '4px 0 12px' }}>
                ${reservation.totalAmount} USD
              </div>
              <svg width="140" height="140" viewBox="0 0 100 100" style={{ margin: '0 auto', border: '1px solid #eee', padding: 6, borderRadius: 8 }}>
                <rect x="6" y="6" width="24" height="24" fill="#111" />
                <rect x="10" y="10" width="16" height="16" fill="#fff" />
                <rect x="14" y="14" width="8" height="8" fill="#111" />
                <rect x="70" y="6" width="24" height="24" fill="#111" />
                <rect x="74" y="10" width="16" height="16" fill="#fff" />
                <rect x="78" y="14" width="8" height="8" fill="#111" />
                <rect x="6" y="70" width="24" height="24" fill="#111" />
                <rect x="10" y="74" width="16" height="16" fill="#fff" />
                <rect x="14" y="78" width="8" height="8" fill="#111" />
                <rect x="38" y="12" width="8" height="8" fill="#111" />
                <rect x="52" y="12" width="10" height="8" fill="#111" />
                <rect x="38" y="38" width="24" height="24" rx="4" fill="#c8102e" />
                <text x="50" y="54" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">$</text>
                <rect x="12" y="42" width="14" height="8" fill="#111" />
                <rect x="72" y="44" width="14" height="10" fill="#111" />
                <rect x="40" y="72" width="16" height="8" fill="#111" />
                <rect x="64" y="70" width="22" height="14" fill="#111" />
                <rect x="42" y="84" width="12" height="10" fill="#111" />
              </svg>
              <div style={{ fontSize: 12, color: 'var(--romdoul-muted)', marginTop: 8 }}>
                ស្កេនជាមួយ ABA Mobile ឬកម្មវិធីធនាគារ KHQR
              </div>
            </div>
          </div>
        )}

        {channel === 'ACLEDA' && (
          <div style={{ background: '#f5f8fc', border: '1px solid #cfe0f5', borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: '#1b3b6f', marginBottom: 6 }}>ACLEDA Bank / ToanChet</div>
            <div style={{ fontSize: 13 }}>ឈ្មោះគណនី (Account Name): <strong>ROMDOUL HOTEL CO., LTD</strong></div>
            <div style={{ fontSize: 13 }}>លេខគណនី (USD): <strong>0100-0288-9912-34</strong></div>
            <div style={{ fontSize: 13, marginTop: 6, color: 'var(--romdoul-muted)' }}>
              ចំនួនទឹកប្រាក់ត្រូវផ្ទេរ: <strong>${reservation.totalAmount}</strong>
            </div>
          </div>
        )}

        {channel === 'VISA' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600 }}>លេខកាត (Visa / Mastercard)</label>
              <input className="input" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>ថ្ងៃផុតកំណត់ (MM/YY)</label>
                <input className="input" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>CVV</label>
                <input className="input" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {channel === 'CASH' && (
          <div style={{ background: '#f7f4f1', borderRadius: 12, padding: 16, marginBottom: 16, fontSize: 13 }}>
            ទទួលប្រាក់សុទ្ធនៅតុទទួលភ្ញៀវ (Front Desk Cash Payment): <strong>${reservation.totalAmount} USD</strong>
          </div>
        )}

        {error && <div className="badge badge-danger" style={{ width: '100%', padding: 10, borderRadius: 8, marginBottom: 12 }}>{error}</div>}

        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading} onClick={handlePay}>
          <CheckCircle2 size={17} />
          <span>{loading ? 'កំពុងកត់ត្រាការទូទាត់...' : `បញ្ជាក់ការទូទាត់ ($${reservation.totalAmount})`}</span>
        </button>
      </div>
    </div>
  );
}
