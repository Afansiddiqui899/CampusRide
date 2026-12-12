import Icon from './Icon.jsx';
import { UserAvatar } from './Badges.jsx';
import { money, rideDay, rideTime } from '../utils.js';

export default function RideCard({ ride, action = null, showDescription = true }) {
  return (
    <article className="ride-card">
      <header className="ride-card-top">
        <div className="ride-driver">
          <UserAvatar name={ride.driver?.fullName} />
          <div>
            <strong>{ride.driver?.fullName || 'CampusRide driver'}</strong>
            <span>{ride.driver?.university || 'University member'}</span>
          </div>
        </div>
        <div className="ride-price">
          <strong>{money(ride.costPerPassenger)}</strong>
          <span>per passenger</span>
        </div>
      </header>

      <div className="ride-route">
        <div className="ride-route-line" aria-hidden="true">
          <span className="route-dot route-dot-start" />
          <span className="route-dash" />
          <span className="route-dot route-dot-end" />
        </div>
        <div className="ride-route-points">
          <div>
            <span className="ride-route-label">From</span>
            <strong>{ride.from}</strong>
          </div>
          <div>
            <span className="ride-route-label">To</span>
            <strong>{ride.to}</strong>
          </div>
        </div>
      </div>

      <div className="ride-meta">
        <span>
          <Icon name="calendar" size={15} /> {rideDay(ride)}
        </span>
        <span>
          <Icon name="clock" size={15} /> {rideTime(ride)}
        </span>
        <span>
          <Icon name="seat" size={15} /> {ride.seatsAvailable} of {ride.seats} seats left
        </span>
        <span>
          <Icon name="car" size={15} /> {ride.vehicleType}
        </span>
      </div>

      {showDescription && ride.description && <p className="ride-desc">{ride.description}</p>}

      {action && <footer className="ride-card-footer">{action}</footer>}
    </article>
  );
}
