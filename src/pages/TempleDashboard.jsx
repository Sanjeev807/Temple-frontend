import React, { useEffect, useMemo, useState } from 'react';
import templeApi from '../api/templeApi';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import MetricCard from '../components/MetricCard';
import StatusPill from '../components/StatusPill';

const emptyBooking = {
  sevaId: '',
  date: '',
  timeSlot: '07:00 AM - 08:00 AM',
};

const emptyDonation = {
  amount: '',
  category: 'temple',
};

const emptyEvent = {
  title: '',
  description: '',
  date: '',
};

const TempleDashboard = ({ user, onLogout }) => {
  const [sevas, setSevas] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [donations, setDonations] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState(emptyBooking);
  const [donationForm, setDonationForm] = useState(emptyDonation);
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [health, setHealth] = useState('checking');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sevaData, eventData, bookingData, donationData, dashboardData] = await Promise.all([
        templeApi.sevas.list(),
        templeApi.events.list(),
        templeApi.bookings.list().catch(() => ({ bookings: [] })),
        templeApi.donations.list().catch(() => ({ donations: [] })),
        user.role === 'admin' ? templeApi.admin.dashboard().catch(() => null) : Promise.resolve(null),
      ]);

      setSevas(sevaData.sevas || []);
      setEvents(eventData.events || []);
      setBookings(bookingData.bookings || []);
      setDonations(donationData.donations || []);
      setAdminStats(dashboardData?.stats || null);
      setHealth('connected');
    } catch (error) {
      setHealth('offline');
      setMessage(error.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    templeApi.health().then(() => setHealth('connected')).catch(() => setHealth('offline'));
  }, []);

  const selectedSeva = useMemo(() => sevas.find((item) => item._id === bookingForm.sevaId), [sevas, bookingForm.sevaId]);

  const submitBooking = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const result = await templeApi.bookings.create(bookingForm);
      setBookings((current) => [result.booking, ...current]);
      setBookingForm(emptyBooking);
      setMessage('Booking submitted successfully');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const submitDonation = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const result = await templeApi.donations.create(donationForm);
      setDonations((current) => [result.donation, ...current]);
      setDonationForm(emptyDonation);
      setMessage(`Donation order created. Razorpay order: ${result.razorpayOrder.id}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const submitEvent = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const result = await templeApi.events.create(eventForm);
      setEvents((current) => [result.event, ...current]);
      setEventForm(emptyEvent);
      setMessage('Event created successfully');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const approveBooking = async (bookingId) => {
    const result = await templeApi.bookings.updateStatus(bookingId, 'approved');
    setBookings((current) => current.map((booking) => (booking._id === bookingId ? result.booking : booking)));
  };

  const rejectBooking = async (bookingId) => {
    const result = await templeApi.bookings.updateStatus(bookingId, 'rejected');
    setBookings((current) => current.map((booking) => (booking._id === bookingId ? result.booking : booking)));
  };

  const refreshData = async () => {
    await loadAll();
  };

  return (
    <div className="dashboard-shell">
      <div className="hero-row">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h2>{user.name}</h2>
          <p className="muted">Role: {user.role}</p>
        </div>
        <div className="hero-actions">
          <StatusPill tone={health === 'connected' ? 'cyan' : 'danger'}>{health}</StatusPill>
          <StatusPill tone={user.role === 'admin' ? 'violet' : 'cyan'}>{user.role}</StatusPill>
          <button className="ghost-button" type="button" onClick={refreshData}>Refresh</button>
          <button className="ghost-button" type="button" onClick={onLogout}>Logout</button>
        </div>
      </div>

      {message ? <div className="notice-banner">{message}</div> : null}

      {loading ? <LoadingState /> : null}

      <div className="stats-grid">
        <MetricCard title="Sevas" subtitle="Preloaded catalog" value={sevas.length} detail="Configured from backend seed data" />
        <MetricCard title="Bookings" subtitle="Your current activity" value={bookings.length} detail="Requests and approvals" />
        <MetricCard title="Donations" subtitle="Orders and receipts" value={donations.length} detail="Razorpay-backed flow" />
        <MetricCard title="Events" subtitle="Upcoming festivals" value={events.length} detail="Festivals and observances" />
      </div>

      {adminStats ? (
        <Card title="Admin Dashboard" subtitle="Live summary">
          <div className="stats-grid compact">
            <div><span>Total bookings</span><strong>{adminStats.totalBookings}</strong></div>
            <div><span>Total donations</span><strong>{adminStats.totalDonations}</strong></div>
            <div><span>Donation amount</span><strong>INR {adminStats.totalDonationAmount}</strong></div>
            <div><span>Pending bookings</span><strong>{adminStats.pendingBookings}</strong></div>
          </div>
        </Card>
      ) : null}

      <div className="content-grid two-col">
        <Card title="Book a seva" subtitle="Choose a date, time slot, and service">
          <form className="form-grid" onSubmit={submitBooking}>
            <label>
              <span>Seva</span>
              <select value={bookingForm.sevaId} onChange={(event) => setBookingForm({ ...bookingForm, sevaId: event.target.value })}>
                <option value="">Select seva</option>
                {sevas.map((seva) => (
                  <option key={seva._id} value={seva._id}>{seva.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Date</span>
              <input type="date" value={bookingForm.date} onChange={(event) => setBookingForm({ ...bookingForm, date: event.target.value })} />
            </label>
            <label>
              <span>Time slot</span>
              <select value={bookingForm.timeSlot} onChange={(event) => setBookingForm({ ...bookingForm, timeSlot: event.target.value })}>
                <option>07:00 AM - 08:00 AM</option>
                <option>08:00 AM - 09:00 AM</option>
                <option>09:00 AM - 10:00 AM</option>
                <option>10:00 AM - 11:00 AM</option>
                <option>05:00 PM - 06:00 PM</option>
                <option>06:00 PM - 07:00 PM</option>
              </select>
            </label>
            <button className="primary-button" type="submit" disabled={loading || !bookingForm.sevaId || !bookingForm.date}>
              Create booking
            </button>
          </form>
          {selectedSeva ? <p className="muted">Selected seva: {selectedSeva.name} | INR {selectedSeva.price}</p> : null}
        </Card>

        <Card title="Donation flow" subtitle="Temple or annadana support">
          <form className="form-grid" onSubmit={submitDonation}>
            <label>
              <span>Amount</span>
              <input type="number" min="1" value={donationForm.amount} onChange={(event) => setDonationForm({ ...donationForm, amount: event.target.value })} />
            </label>
            <label>
              <span>Category</span>
              <select value={donationForm.category} onChange={(event) => setDonationForm({ ...donationForm, category: event.target.value })}>
                <option value="temple">Temple</option>
                <option value="annadana">Annadana</option>
              </select>
            </label>
            <button className="primary-button" type="submit" disabled={loading || !donationForm.amount}>
              Create donation order
            </button>
          </form>
        </Card>
      </div>

      <div className="content-grid two-col">
        <Card title="Seva catalog" subtitle="Default entries from the backend">
          {sevas.length === 0 && !loading ? (
            <EmptyState
              title="No sevas loaded"
              description="Check the backend connection or seed the default seva catalog again."
              action={<button className="small-button" type="button" onClick={refreshData}>Retry</button>}
            />
          ) : (
            <div className="list-stack">
              {sevas.map((seva) => (
                <article key={seva._id} className="list-item">
                  <div>
                    <h3>{seva.name}</h3>
                    <p>{seva.description}</p>
                  </div>
                  <div className="list-meta">
                    <StatusPill tone="cyan">INR {seva.price}</StatusPill>
                    <span>{seva.duration} min</span>
                    <span>{seva.maxBookingsPerSlot}/slot</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>

        <Card title="Upcoming events" subtitle="Festivals and special observances">
          <form className="form-grid compact-form" onSubmit={submitEvent}>
            <label>
              <span>Title</span>
              <input value={eventForm.title} onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} />
            </label>
            <label>
              <span>Description</span>
              <input value={eventForm.description} onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })} />
            </label>
            <label>
              <span>Date</span>
              <input type="date" value={eventForm.date} onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })} />
            </label>
            <button className="primary-button" type="submit">Add event</button>
          </form>
          {events.length === 0 && !loading ? (
            <EmptyState title="No upcoming events" description="Add a festival or observance to display it here." />
          ) : (
            <div className="list-stack">
              {events.map((eventItem) => (
                <div key={eventItem._id} className="event-row">
                  <div>
                    <h3>{eventItem.title}</h3>
                    <p>{eventItem.description}</p>
                  </div>
                  <StatusPill tone="violet">{new Date(eventItem.date).toLocaleDateString()}</StatusPill>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="content-grid two-col">
        <Card title="Bookings" subtitle="View and moderate booking requests">
          {bookings.length === 0 && !loading ? (
            <EmptyState title="No bookings yet" description="Create a seva booking to see it appear in this list." />
          ) : (
            <div className="list-stack">
              {bookings.map((booking) => (
                <article key={booking._id} className="list-item booking-item">
                  <div>
                    <h3>{booking.sevaId?.name || 'Seva'}</h3>
                    <p>{new Date(booking.date).toLocaleDateString()} | {booking.timeSlot}</p>
                    <p>{booking.userId?.name || 'Guest'} - {booking.userId?.email || ''}</p>
                  </div>
                  <div className="booking-actions">
                    <StatusPill tone={booking.status === 'approved' ? 'cyan' : booking.status === 'rejected' ? 'danger' : 'violet'}>{booking.status}</StatusPill>
                    {user.role === 'admin' ? (
                      <div className="button-row">
                        <button className="small-button" type="button" onClick={() => approveBooking(booking._id)}>Approve</button>
                        <button className="small-button ghost" type="button" onClick={() => rejectBooking(booking._id)}>Reject</button>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>

        <Card title="Donations" subtitle="Recent donation entries and receipt links">
          {donations.length === 0 && !loading ? (
            <EmptyState title="No donations yet" description="Donation orders will show here once they are created." />
          ) : (
            <div className="list-stack">
              {donations.map((donation) => (
                <article key={donation._id} className="list-item">
                  <div>
                    <h3>INR {donation.amount}</h3>
                    <p>{donation.category}</p>
                  </div>
                  <div className="list-meta">
                    <StatusPill tone={donation.status === 'paid' ? 'cyan' : 'violet'}>{donation.status}</StatusPill>
                    {donation.receiptUrl ? <a href={donation.receiptUrl}>Receipt</a> : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default TempleDashboard;