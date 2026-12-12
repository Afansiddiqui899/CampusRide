import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../services/api.js';
import Icon from '../components/Icon.jsx';
import RideCard from '../components/RideCard.jsx';
import { StatCard } from '../components/Stats.jsx';
import { EmptyState, PageLoader, Spinner } from '../components/Feedback.jsx';
import { money } from '../utils.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isDriver = user?.role === 'driver';

  const [rides, setRides] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rideData, mineData] = await Promise.all([
        api.get('/rides'),
        isDriver ? api.get('/rides/mine') : api.get('/bookings/mine'),
      ]);
      setRides(rideData.rides || []);
      setMine(isDriver ? mineData.rides || [] : mineData.bookings || []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [isDriver]);

  useEffect(() => {
    load();
  }, [load]);

  const bookRide = async (ride) => {
    if (bookingId) return;
    setBookingId(ride.id);
    try {
      await api.post('/bookings', { rideId: ride.id, seats: 1 });
      toast(`Seat booked on ${ride.from} → ${ride.to}.`, 'success');
      await load();
    } catch (bookError) {
      toast(bookError.message, 'error');
    } finally {
      setBookingId('');
    }
  };

  if (loading) {
    return (
      <div className="app-loading">
        <PageLoader label="Loading your dashboard…" />
      </div>
    );
  }

  const openSeats = rides.reduce((sum, ride) => sum + (ride.seatsAvailable || 0), 0);
  const activeBookings = mine.filter((booking) => booking.status === 'active');
  const totalSpent = activeBookings.reduce((sum, booking) => sum + Number(booking.totalCost || 0), 0);
  const seatsShared = mine.reduce((sum, ride) => sum + (ride.bookedSeats || 0), 0);
  const firstName = user?.fullName ? user.fullName.split(' ')[0] : 'there';

  return (
    <div className="dashboard fade-in">
      <section className="dash-head">
        <div>
          <span className="eyebrow">Welcome back</span>
          <h2>Hi, {firstName}</h2>
          <p>
            {isDriver
              ? 'Here is what is happening across the campus ride network today.'
              : 'Find an open seat, keep track of your bookings and travel for less.'}
          </p>
        </div>
        <div className="dash-head-badge">
          <Icon name={isDriver ? 'car' : 'ticket'} size={18} />
          <span>{isDriver ? 'Driver account' : 'Passenger account'}</span>
        </div>
      </section>

      {error && (
        <div className="alert alert-error">
          <span className="alert-dot" />
          <span>
            {error}{' '}
            <button type="button" className="link-btn" onClick={load}>
              Try again
            </button>
          </span>
        </div>
      )}

      <section className="stats-grid">
        <StatCard icon="route" label="Open rides" value={rides.length} tone="teal" />
        <StatCard icon="seat" label="Seats available" value={openSeats} tone="amber" delay={70} />
        {isDriver ? (
          <>
            <StatCard icon="car" label="Rides published" value={mine.length} tone="blue" delay={140} />
            <StatCard icon="users" label="Seats shared" value={seatsShared} tone="purple" delay={210} />
          </>
        ) : (
          <>
            <StatCard icon="ticket" label="Active bookings" value={activeBookings.length} tone="blue" delay={140} />
            <StatCard icon="wallet" label="Total spent" value={totalSpent} money tone="purple" delay={210} />
          </>
        )}
      </section>

      <div className="dash-columns">
        <section className="card dash-panel">
          <header className="dash-panel-head">
            <div>
              <span className="eyebrow">Open rides</span>
              <h3>Seats available now</h3>
            </div>
            <Link to="/" className="btn btn-outline btn-sm">
              Homepage <Icon name="arrowRight" size={15} />
            </Link>
          </header>

          {rides.length === 0 ? (
            <EmptyState
              icon={<Icon name="route" size={28} />}
              title="No open rides right now"
              text="New rides are published by drivers across campus every day. Check back soon."
            />
          ) : (
            <div className="rides-grid rides-grid-compact">
              {rides.slice(0, 3).map((ride) => (
                <RideCard
                  key={ride.id}
                  ride={ride}
                  action={
                    isDriver ? null : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm btn-block"
                        onClick={() => bookRide(ride)}
                        disabled={Boolean(bookingId)}
                      >
                        {bookingId === ride.id ? <Spinner size={15} /> : <Icon name="ticket" size={15} />}
                        Book 1 seat
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        <aside className="card dash-account">
          <span className="eyebrow">Your account</span>
          <div className="dash-account-row">
            <span className="dash-account-icon">
              <Icon name="user" size={18} />
            </span>
            <div>
              <strong>{user?.fullName}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <div className="dash-account-row">
            <span className="dash-account-icon">
              <Icon name="pin" size={18} />
            </span>
            <div>
              <strong>{user?.university}</strong>
              <span>{user?.department}</span>
            </div>
          </div>
          <div className="dash-account-row">
            <span className="dash-account-icon">
              <Icon name="shield" size={18} />
            </span>
            <div>
              <strong>Student ID</strong>
              <span>{user?.studentId}</span>
            </div>
          </div>

          {!isDriver && activeBookings.length > 0 && (
            <div className="dash-account-note">
              <span>Active bookings</span>
              <strong>{money(totalSpent)}</strong>
              <em>{activeBookings.length} upcoming ride(s)</em>
            </div>
          )}
          {isDriver && mine.length > 0 && (
            <div className="dash-account-note">
              <span>Published rides</span>
              <strong>{mine.length}</strong>
              <em>{seatsShared} seat(s) shared with students</em>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
