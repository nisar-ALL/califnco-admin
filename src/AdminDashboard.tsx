import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  doc,
} from 'firebase/firestore';

import { signOut } from 'firebase/auth';
import { db, auth } from './firebase';

type Order = {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  items: {
    name: string;
    price: number;
    quantity: number;
  }[];
  total: number;
  status: string;
  createdAt: any;
};

type ServiceBooking = {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  issue: string;
  preferredDate: string;
  status: string;
  createdAt: any;
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [serviceLoading, setServiceLoading] = useState(true);

  // Fetch customer orders
  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orderData = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Order[];

      setOrders(orderData);
      setLoading(false);
    }, (error) => {
      console.error('Orders error:', error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Fetch service bookings
  useEffect(() => {
    const q = query(
      collection(db, 'serviceBookings'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingData = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as ServiceBooking[];

      setBookings(bookingData);
      setServiceLoading(false);
    }, (error) => {
      console.error('Service bookings error:', error);
      setServiceLoading(false);
    });

    return unsubscribe;
  }, []);

  // Update order status
  const changeStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
      alert('Order status updated!');
    } catch (error) {
      console.error(error);
      alert('Unable to update order status.');
    }
  };

  // Update service booking status
  const changeBookingStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'serviceBookings', id), { status });
      alert('Service booking status updated!');
    } catch (error) {
      console.error(error);
      alert('Unable to update service booking status.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const totalRevenue = orders.reduce(
    (sum, order) => sum + order.total,
    0
  );

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Califnco Admin</h1>
          <p style={{ margin: '5px 0 0', color: '#cbd5e1' }}>
            Store Management Dashboard
          </p>
        </div>

        <button style={styles.logout} onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main style={styles.main}>
        <h2>Dashboard Overview</h2>

        <div style={styles.stats}>
          <div style={styles.statCard}>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>

          <div style={styles.statCard}>
            <p>Total Order Value</p>
            <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          </div>

          <div style={styles.statCard}>
            <p>Pending Orders</p>
            <h2>
              {orders.filter((o) => o.status === 'pending').length}
            </h2>
          </div>

          <div style={styles.statCard}>
            <p>Service Requests</p>
            <h2>{bookings.length}</h2>
          </div>
        </div>

        <h2 style={{ marginTop: 35 }}>Customer Orders</h2>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found yet.</p>
        ) : (
          <div style={styles.orders}>
            {orders.map((order) => (
              <div key={order.id} style={styles.orderCard}>
                <div style={styles.orderTop}>
                  <div>
                    <h3>{order.customerName}</h3>
                    <p>{order.email}</p>
                    <p>Phone: {order.phone}</p>
                  </div>

                  <h2>
                    ₹{order.total?.toLocaleString('en-IN')}
                  </h2>
                </div>

                <hr />

                <h4>Delivery Address</h4>
                <p>
                  {order.address}, {order.city} - {order.pincode}
                </p>

                <h4>Products</h4>

                {order.items?.map((item, index) => (
                  <p key={index}>
                    {item.name} × {item.quantity} — ₹
                    {(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                ))}

                <div style={styles.statusRow}>
                  <strong>Order Status:</strong>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      changeStatus(order.id, e.target.value)
                    }
                    style={styles.select}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SERVICE DESK */}
        <h2 style={{ marginTop: 45 }}>Service Desk</h2>

        {serviceLoading ? (
          <p>Loading service bookings...</p>
        ) : bookings.length === 0 ? (
          <p>No service bookings found.</p>
        ) : (
          <div style={styles.orders}>
            {bookings.map((booking) => (
              <div key={booking.id} style={styles.orderCard}>
                <h3>{booking.customerName}</h3>

                <p><strong>Phone:</strong> {booking.phone}</p>

                <p><strong>Address:</strong> {booking.address}</p>

                <p><strong>Issue:</strong> {booking.issue}</p>

                <p>
                  <strong>Preferred Date:</strong>{' '}
                  {booking.preferredDate}
                </p>

                <div style={styles.statusRow}>
                  <strong>Booking Status:</strong>

                  <select
                    value={booking.status}
                    onChange={(e) =>
                      changeBookingStatus(booking.id, e.target.value)
                    }
                    style={styles.select}
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: '100vh',
    background: '#f1f5f9',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    background: '#172b4d',
    color: 'white',
    padding: '22px 5%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logout: {
    padding: '11px 22px',
    border: 'none',
    borderRadius: 8,
    background: '#ef4444',
    color: 'white',
    cursor: 'pointer',
  },
  main: {
    maxWidth: 1100,
    margin: 'auto',
    padding: 25,
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 18,
  },
  statCard: {
    background: 'white',
    padding: 22,
    borderRadius: 14,
    boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
  },
  orders: {
    display: 'grid',
    gap: 18,
  },
  orderCard: {
    background: 'white',
    padding: 22,
    borderRadius: 14,
    boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
  },
  orderTop: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 15,
    marginTop: 20,
    flexWrap: 'wrap',
  },
  select: {
    padding: 10,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
  },
};