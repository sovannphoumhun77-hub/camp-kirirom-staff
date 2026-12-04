import { useEffect, useState } from 'react';
import {
  BedDouble,
  CalendarCheck,
  Camera,
  CreditCard,
  Edit3,
  Layers,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import PaymentModal from '../components/PaymentModal';
import { mediaService, paymentService, reservationService, roomService } from '../services';

export default function StaffDashboard() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [payTarget, setPayTarget] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setError('');
    try {
      const [r, rt, res, pays] = await Promise.all([
        roomService.getRooms(),
        roomService.getRoomTypes(),
        reservationService.getReservations(),
        paymentService.getPayments().catch(() => []),
      ]);
      setRooms(r);
      setRoomTypes(rt);
      setReservations(res);
      setPayments(pays);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const changeRoomStatus = async (roomId, status) => {
    try {
      await roomService.updateRoomStatus(roomId, status);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoomPhotoUpload = async (roomId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setMessage('');
    try {
      await mediaService.uploadRoomPhoto(roomId, file);
      setMessage(`បានបង្ហោះរូបភាពបន្ទប់ #${roomId} ដោយជោគជ័យ!`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoomTypePhotoUpload = async (roomTypeId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setMessage('');
    try {
      await mediaService.uploadRoomTypePhoto(roomTypeId, file);
      setMessage('បានបង្ហោះរូបភាពប្រភេទបន្ទប់ដោយជោគជ័យ!');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveRoomEdit = async (e) => {
    e.preventDefault();
    try {
      await roomService.updateRoom(editingRoom.roomId, {
        roomTypeId: Number(editingRoom.roomTypeId),
        roomNumber: editingRoom.roomNumber,
        floorNumber: Number(editingRoom.floorNumber),
      });
      setEditingRoom(null);
      setMessage('បានកែប្រែព័ត៌មានបន្ទប់ដោយជោគជ័យ!');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveTypeEdit = async (e) => {
    e.preventDefault();
    try {
      await roomService.updateRoomType(editingType.roomTypeId, {
        typeName: editingType.typeName,
        description: editingType.description,
        baseRate: Number(editingType.baseRate),
        maxOccupancy: Number(editingType.maxOccupancy),
      });
      setEditingType(null);
      setMessage('បានកែប្រែឈ្មោះ និងតម្លៃប្រភេទបន្ទប់ដោយជោគជ័យ!');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const changeReservationStatus = async (reservationId, status) => {
    try {
      await reservationService.updateStatus(reservationId, status);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const navSections = [
    {
      label: 'ប្រតិបត្តិការទទួលភ្ញៀវ (Front Desk)',
      items: [
        { id: 'rooms', label: 'បន្ទប់ & រូបភាព (Rooms)', icon: BedDouble },
        { id: 'room-types', label: 'ប្រភេទបន្ទប់ (Room Types)', icon: Layers },
        { id: 'reservations', label: 'ការកក់ & គិតលុយ (Bookings)', icon: CalendarCheck },
      ],
    },
  ];

  const availableCount = rooms.filter((r) => r.status === 'AVAILABLE').length;
  const occupiedCount = rooms.filter((r) => r.status === 'OCCUPIED').length;

  return (
    <DashboardLayout
      title="ផ្ទាំងបុគ្គលិកទទួលភ្ញៀវ (Staff Dashboard)"
      navSections={navSections}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topAction={
        <button className="btn btn-gold btn-sm" onClick={loadData}>
          <RefreshCw size={14} /> ធ្វើបច្ចុប្បន្នភាព
        </button>
      }
    >
      <div className="kpi-grid">
        <div className="card">
          <div style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>បន្ទប់ទំនេរ (Available)</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{availableCount}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>កំពុងស្នាក់នៅ (Occupied)</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--warning)' }}>{occupiedCount}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>ការកក់សរុប (Reservations)</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--romdoul-primary)' }}>{reservations.length}</div>
        </div>
      </div>

      {message && <div className="badge badge-success" style={{ padding: '10px 14px', borderRadius: 10 }}>{message}</div>}
      {error && <div className="badge badge-danger" style={{ padding: '10px 14px', borderRadius: 10 }}>{error}</div>}

      {activeTab === 'rooms' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>
            គ្រប់គ្រងបន្ទប់ កែឈ្មោះ &amp; បង្ហោះរូបភាព (Rooms Management)
          </h3>

          {editingRoom && (
            <form
              onSubmit={saveRoomEdit}
              style={{
                background: '#faf7f5',
                padding: 14,
                borderRadius: 12,
                marginBottom: 16,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 10,
              }}
            >
              <input
                className="input"
                required
                value={editingRoom.roomNumber}
                onChange={(e) => setEditingRoom({ ...editingRoom, roomNumber: e.target.value })}
                placeholder="លេខ/ឈ្មោះបន្ទប់"
              />
              <select
                className="input"
                value={editingRoom.roomTypeId}
                onChange={(e) => setEditingRoom({ ...editingRoom, roomTypeId: e.target.value })}
              >
                {roomTypes.map((rt) => (
                  <option key={rt.roomTypeId} value={rt.roomTypeId}>{rt.typeName}</option>
                ))}
              </select>
              <input
                className="input"
                type="number"
                value={editingRoom.floorNumber}
                onChange={(e) => setEditingRoom({ ...editingRoom, floorNumber: e.target.value })}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" type="submit">រក្សាទុក</button>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingRoom(null)}>បោះបង់</button>
              </div>
            </form>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 14 }}>
            {rooms.map((room) => (
              <div key={room.roomId} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <img
                  src={room.imageUrl || '/images/the-urban-siem-reap.jpg'}
                  alt={room.roomNumber}
                  style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10, opacity: room.imageUrl ? 1 : 0.45 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>បន្ទប់ {room.roomNumber}</strong>
                  <span className={`badge ${room.status === 'AVAILABLE' ? 'badge-success' : 'badge-warning'}`}>
                    {room.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>
                  {room.typeName} — ${room.baseRate}/យប់
                </div>
                <select
                  className="input"
                  value={room.status}
                  onChange={(e) => changeRoomStatus(room.roomId, e.target.value)}
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="CLEANING">CLEANING</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
                <div style={{ display: 'flex', gap: 8 }}>
                  <label className="btn btn-outline btn-sm" style={{ flex: 1, cursor: 'pointer' }}>
                    <Camera size={14} /> បង្ហោះរូប
                    <input type="file" accept="image/*" hidden onChange={(e) => handleRoomPhotoUpload(room.roomId, e)} />
                  </label>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditingRoom({ ...room })}>
                    <Edit3 size={14} /> កែប្រែ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'room-types' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>
            កែប្រែប្រភេទបន្ទប់ ឈ្មោះ តម្លៃ &amp; រូបភាព (Room Types)
          </h3>

          {editingType && (
            <form
              onSubmit={saveTypeEdit}
              style={{
                background: '#faf7f5',
                padding: 14,
                borderRadius: 12,
                marginBottom: 16,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 10,
              }}
            >
              <input
                className="input"
                required
                value={editingType.typeName}
                onChange={(e) => setEditingType({ ...editingType, typeName: e.target.value })}
                placeholder="ឈ្មោះប្រភេទបន្ទប់"
              />
              <input
                className="input"
                type="number"
                step="0.01"
                required
                value={editingType.baseRate}
                onChange={(e) => setEditingType({ ...editingType, baseRate: e.target.value })}
                placeholder="តម្លៃ ($)"
              />
              <input
                className="input"
                type="number"
                required
                value={editingType.maxOccupancy}
                onChange={(e) => setEditingType({ ...editingType, maxOccupancy: e.target.value })}
                placeholder="ចំនួនភ្ញៀវអតិបរមា"
              />
              <input
                className="input"
                value={editingType.description || ''}
                onChange={(e) => setEditingType({ ...editingType, description: e.target.value })}
                placeholder="ការពិពណ៌នា"
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" type="submit">រក្សាទុក</button>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingType(null)}>បោះបង់</button>
              </div>
            </form>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>រូបភាព</th>
                  <th>ឈ្មោះប្រភេទបន្ទប់</th>
                  <th>តម្លៃ/យប់</th>
                  <th>ចំនួនភ្ញៀវ</th>
                  <th>សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                {roomTypes.map((rt) => (
                  <tr key={rt.roomTypeId}>
                    <td>
                      <img
                        src={rt.imageUrl || '/images/the-urban-siem-reap.jpg'}
                        alt={rt.typeName}
                        style={{ width: 54, height: 38, objectFit: 'cover', borderRadius: 8 }}
                      />
                    </td>
                    <td><strong>{rt.typeName}</strong></td>
                    <td>${rt.baseRate}</td>
                    <td>{rt.maxOccupancy} នាក់</td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => setEditingType({ ...rt })}>
                        <Edit3 size={13} /> កែឈ្មោះ/តម្លៃ
                      </button>
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        <Camera size={13} /> រូបភាព
                        <input type="file" accept="image/*" hidden onChange={(e) => handleRoomTypePhotoUpload(rt.roomTypeId, e)} />
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reservations' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បញ្ជីការកក់ភ្ញៀវ &amp; គិតលុយ (Check-in / Payment)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>ភ្ញៀវ</th>
                  <th>បន្ទប់</th>
                  <th>ចូល - ចេញ</th>
                  <th>សរុប</th>
                  <th>ស្ថានភាព</th>
                  <th>គិតលុយ (Payment)</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((res) => (
                  <tr key={res.reservationId}>
                    <td>#{res.reservationId}</td>
                    <td>{res.guestName}</td>
                    <td><strong>{res.roomNumber}</strong></td>
                    <td>{res.checkInDate} → {res.checkOutDate}</td>
                    <td><strong>${res.totalAmount}</strong></td>
                    <td>
                      <select
                        className="input"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        value={res.status}
                        onChange={(e) => changeReservationStatus(res.reservationId, e.target.value)}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="CHECKED_IN">CHECKED_IN</option>
                        <option value="CHECKED_OUT">CHECKED_OUT</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-gold btn-sm" onClick={() => setPayTarget(res)}>
                        <CreditCard size={13} /> គិតលុយ (ABA/Card)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>ប្រតិបត្តិការទូទាត់ប្រាក់ (Transactions)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>លេខវិក្កយបត្រ</th>
                  <th>ភ្ញៀវ</th>
                  <th>បន្ទប់</th>
                  <th>វិធីទូទាត់</th>
                  <th>ចំនួនទឹកប្រាក់</th>
                  <th>កាលបរិច្ឆេទ</th>
                  <th>ស្ថានភាព</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--romdoul-muted)' }}>
                      មិនទាន់មានប្រតិបត្តិការទូទាត់នៅឡើយទេ
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.paymentId}>
                      <td>#PAY-{p.paymentId}</td>
                      <td>{p.guestName}</td>
                      <td><strong>{p.roomNumber}</strong></td>
                      <td><span className="badge badge-info">{p.paymentMethod}</span></td>
                      <td><strong>${p.amount}</strong></td>
                      <td>{p.paymentDate?.replace('T', ' ').slice(0, 16)}</td>
                      <td><span className="badge badge-success">{p.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PaymentModal
        reservation={payTarget}
        onClose={() => setPayTarget(null)}
        onSuccess={() => {
          setPayTarget(null);
          setMessage('បានកត់ត្រាការទូទាត់ប្រាក់ដោយជោគជ័យ!');
          loadData();
        }}
      />
    </DashboardLayout>
  );
}
