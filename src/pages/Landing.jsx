import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import RideCard from '../components/RideCard.jsx';
import { Spinner } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { api } from '../services/api.js';

const DEMO_DRIVER = 'demo.driver@campusride.test';
const DEMO_PASSENGER = 'demo.passenger@campusride.test';
const DEMO_PASSWORD = 'CampusRide@123';

const FEATURES = [
  {
    icon: 'user',
    title: 'Easy Student Registration',
    text: 'Create a campus profile in under a minute with your university and student ID — no fees, no paperwork.',
  },
  {
    icon: 'shield',
    title: 'Secure Login',
    text: 'Hashed passwords and secure session tokens keep your account, bookings and details protected.',
  },
  {
    icon: 'search',
    title: 'Find Available Rides',
    text: 'Filter by route, date, seats, vehicle type and price to find a ride that fits your timetable.',
  },
  {
    icon: 'car',
    title: 'Offer a Ride',
    text: 'Drivers publish empty seats with route details and cost sharing in just a few clicks.',
  },
  {
    icon: 'wallet',
    title: 'Affordable Travel',
    text: 'Split fuel and toll costs with co-passengers instead of paying for the whole trip alone.',
  },
  {
    icon: 'users',
    title: 'Cost Sharing',
    text: 'Every passenger gets a fair cost-per-seat amount calculated from the real trip data.',
  },
  {
    icon: 'ticket',
    title: 'Booking Management',
    text: 'Confirm seats, review passengers and cancel bookings with automatic seat release.',
  },
  {
    icon: 'calculator',
    title: 'Transparent Calculations',
    text: 'See the fuel required, fuel cost, savings and totals behind every shared ride.',
  },
];

const STEPS = [
  {
    icon: 'user',
    title: 'Create your student account',
    text: 'Register with your university details and choose whether you want to drive or ride along.',
  },
  {
    icon: 'search',
    title: 'Find or offer a ride',
    text: 'Search open seats by route and time, or publish your own trip with the seats you can share.',
  },
  {
    icon: 'calculator',
    title: 'Share the cost fairly',
    text: 'The cost engine works out fuel use, cost per passenger and everyone’s savings instantly.',
  },
  {
    icon: 'route',
    title: 'Travel together',
    text: 'Confirm your seat, receive notifications and enjoy a cheaper, friendlier campus commute.',
  },
];

const WHY = [
  {
    icon: 'shield',
    title: 'Campus-first community',
    text: 'Built around university emails, student IDs and departments — a network you can trust.',
  },
  {
    icon: 'leaf',
    title: 'Fewer empty seats',
    text: 'Every shared ride means one less solo car on the road and a lighter footprint for campus.',
  },
  {
    icon: 'calculator',
    title: 'Numbers you can see',
    text: 'Full formula breakdowns, saved results and a printable summary for every calculation.',
  },
  {
    icon: 'bell',
    title: 'Clear communication',
    text: 'Booking, cancellation and reminder notifications keep drivers and passengers in sync.',
  },
];

const FAQS = [
  {
    q: 'How much does CampusRide cost?',
    a: 'Nothing. CampusRide is a free campus planning tool. You only share the actual fuel and trip costs with the people in the car.',
  },
  {
    q: 'How is the cost per passenger calculated?',
    a: 'The ride distance is divided by the vehicle mileage to get fuel required, multiplied by the fuel price, then added to additional expenses and divided by the number of passengers.',
  },
  {
    q: 'Do I need a car to use CampusRide?',
    a: 'No. Passenger accounts can search open rides and book seats. Driver accounts can publish rides and manage bookings.',
  },
  {
    q: 'What happens if a driver cancels a ride?',
    a: 'Every passenger on that ride is notified automatically and the booking is cancelled. Seat counts are updated immediately.',
  },
  {
    q: 'Is my personal information safe?',
    a: 'Passwords are hashed before storage and sessions use signed tokens. Passenger contact details are only shown to the driver of a booked ride.',
  },
  {
    q: 'Why do some results say JavaScript fallback?',
    a: 'Calculations use a real C++ engine when a C++ compiler is available. If not, the same formulas run in JavaScript and the interface tells you which engine produced the result.',
  },
];

function MiniStat({ target, suffix, label, prefix = '' }) {
  const value = useCountUp(target, 1200);
  const rounded = Math.round(value);
  return (
    <div className="mini-stat">
      <strong>
        {prefix}
        {rounded.toLocaleString('en-IN')}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 520 430" className="hero-svg">
        <defs>
          <linearGradient id="heroCard" x1="40" y1="30" x2="480" y2="400" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0e3b33" />
            <stop offset="1" stopColor="#071e1a" />
          </linearGradient>
          <linearGradient id="heroRoute" x1="100" y1="340" x2="400" y2="110" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7ef0d2" />
            <stop offset="1" stopColor="#f6a821" />
          </linearGradient>
        </defs>
        <rect x="16" y="22" width="488" height="386" rx="30" fill="url(#heroCard)" stroke="rgba(255,255,255,0.12)" />
        <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
          <path d="M80 22v386M160 22v386M240 22v386M320 22v386M400 22v386" />
          <path d="M16 100h488M16 180h488M16 260h488M16 340h488" />
        </g>
        <g fill="rgba(255,255,255,0.045)">
          <rect x="70" y="115" width="70" height="45" rx="9" />
          <rect x="180" y="60" width="80" height="55" rx="9" />
          <rect x="330" y="200" width="90" height="60" rx="9" />
          <rect x="120" y="280" width="70" height="50" rx="9" />
          <rect x="300" y="90" width="55" height="40" rx="9" />
        </g>
        <path
          d="M100 335c55-20 40-95 115-110s85 30 150-15 30-70 60-85"
          fill="none"
          stroke="url(#heroRoute)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="1 13"
        />
        <circle cx="100" cy="335" r="11" fill="#082420" stroke="#7ef0d2" strokeWidth="4" />
        <circle cx="100" cy="335" r="3.6" fill="#7ef0d2" />
        <g transform="translate(392 98)">
          <circle r="12" fill="#082420" stroke="#f6a821" strokeWidth="4" />
          <circle r="4" fill="#f6a821" />
        </g>
        <g transform="translate(232 196)">
          <rect x="-44" y="-24" width="88" height="48" rx="16" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" />
          <path
            d="M-30 6h60M-22 6l6-13h24l9 13"
            stroke="#eafff8"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-18" cy="9" r="4.2" fill="#9df0d8" />
          <circle cx="18" cy="9" r="4.2" fill="#9df0d8" />
        </g>
        <g fontFamily="inherit" fontSize="12" fill="rgba(234,255,248,0.75)">
          <text x="64" y="372">Greenfield University</text>
          <text x="336" y="72">Downtown</text>
        </g>
      </svg>

      <div className="hero-float hero-float-card">
        <span className="hero-float-icon">
          <Icon name="wallet" size={18} />
        </span>
        <div>
          <strong>₹157.80</strong>
          <span>per passenger</span>
        </div>
      </div>

      <div className="hero-float hero-float-seats">
        <span className="hero-float-icon hero-float-icon-amber">
          <Icon name="seat" size={18} />
        </span>
        <div>
          <strong>3 seats shared</strong>
          <span>Greenfield → Downtown</span>
        </div>
      </div>

      <div className="hero-float hero-float-engine">
        <span className="pulse-dot" />
        <span>C++ calculation engine</span>
      </div>
    </div>
  );
}

export default function Landing() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [rides, setRides] = useState([]);
  const [ridesLoading, setRidesLoading] = useState(true);
  const [ridesError, setRidesError] = useState('');
  const [demoBusy, setDemoBusy] = useState('');
  const [faqOpen, setFaqOpen] = useState(0);
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [contactNote, setContactNote] = useState('');

  const loadRides = () => {
    setRidesLoading(true);
    setRidesError('');
    api
      .get('/rides')
      .then((data) => setRides((data.rides || []).slice(0, 3)))
      .catch((error) => setRidesError(error.message))
      .finally(() => setRidesLoading(false));
  };

  useEffect(() => {
    loadRides();
  }, []);

  const offerTarget = useMemo(() => {
    if (!user) return '/register?role=driver';
    return user.role === 'driver' ? '/offer-ride' : '/find-ride';
  }, [user]);

  const findTarget = user ? '/find-ride' : '/login';

  const demoLogin = async (email, label) => {
    setDemoBusy(label);
    try {
      const signedIn = await login(email, DEMO_PASSWORD, true);
      toast(`Signed in as ${signedIn.fullName} (${signedIn.role} demo).`);
      navigate('/dashboard');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setDemoBusy('');
    }
  };

  const submitContact = (event) => {
    event.preventDefault();
    setContactNote('');
    if (!contact.name.trim() || !contact.email.trim() || !contact.message.trim()) {
      setContactNote('Please fill in your name, email and message first.');
      return;
    }
    const subject = encodeURIComponent(`CampusRide enquiry from ${contact.name.trim()}`);
    const body = encodeURIComponent(`${contact.message.trim()}\n\nFrom: ${contact.name.trim()} (${contact.email.trim()})`);
    window.location.href = `mailto:hello@campusride.test?subject=${subject}&body=${body}`;
    setContactNote('Your email app should open with the message ready to send.');
  };

  return (
    <div className="landing">
      <Navbar />

      <section className="hero" id="home">
        <div className="hero-bg" aria-hidden="true">
          <span className="hero-blob hero-blob-one" />
          <span className="hero-blob hero-blob-two" />
          <span className="hero-grid" />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy fade-in-up">
            <span className="pill pill-dark">
              <span className="pulse-dot" /> Built for university communities
            </span>
            <h1>
              Smart Campus Travel.
              <br />
              Shared Rides.
              <br />
              <span className="hero-highlight">Lower Costs.</span>
            </h1>
            <p className="hero-lead">
              CampusRide connects university students and drivers to share transportation, reduce travel
              expenses and make campus commuting easier.
            </p>

            <div className="hero-actions">
              <Link to={findTarget} className="btn btn-primary btn-lg">
                <Icon name="search" size={18} /> Find a Ride
              </Link>
              <Link to={offerTarget} className="btn btn-outline-light btn-lg">
                <Icon name="car" size={18} /> Offer a Ride
              </Link>
            </div>
            <div className="hero-subactions">
              <Link to="/register" className="link-light">
                Create Free Account <Icon name="arrowRight" size={15} />
              </Link>
              <span className="hero-divider" />
              <Link to="/login" className="link-light">
                Login <Icon name="arrowRight" size={15} />
              </Link>
            </div>

            <div className="demo-row">
              <span className="demo-label">Visible demo logins</span>
              <button
                type="button"
                className="btn btn-demo"
                onClick={() => demoLogin(DEMO_DRIVER, 'driver')}
                disabled={Boolean(demoBusy)}
              >
                {demoBusy === 'driver' ? <Spinner size={14} /> : <Icon name="car" size={16} />}
                Demo Driver
              </button>
              <button
                type="button"
                className="btn btn-demo"
                onClick={() => demoLogin(DEMO_PASSENGER, 'passenger')}
                disabled={Boolean(demoBusy)}
              >
                {demoBusy === 'passenger' ? <Spinner size={14} /> : <Icon name="ticket" size={16} />}
                Demo Passenger
              </button>
            </div>
          </div>

          <div className="hero-visual fade-in-up">
            <HeroArt />
          </div>
        </div>

        <div className="container hero-stats">
          <MiniStat target={12400} suffix="+" label="students sharing rides" />
          <MiniStat target={38000} suffix="+" label="campus trips planned" />
          <MiniStat target={18} suffix=".6L" prefix="₹" label="community savings" />
          <div className="mini-stat mini-stat-note">
            <strong>0 setup</strong>
            <span>no accounts, keys or cloud services</span>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container about-grid">
          <div className="about-copy fade-in-up">
            <span className="eyebrow">About CampusRide</span>
            <h2>One campus. One shared route to everywhere.</h2>
            <p>
              Most student journeys are short, frequent and half-empty. CampusRide turns those spare seats
              into a reliable, affordable travel network for the whole university — from lecture halls and
              hostels to metro stations, malls and airports.
            </p>
            <p>
              Drivers publish rides with real trip details. Passengers book seats. The cost engine shows the
              fuel used, the fair share per passenger and exactly how much everyone saved. No spreadsheets,
              no guessing, no awkward money conversations.
            </p>
            <div className="about-pillars">
              <div>
                <span className="pillar-icon">
                  <Icon name="users" size={20} />
                </span>
                <strong>Students first</strong>
                <span>Built around campus routines and student budgets.</span>
              </div>
              <div>
                <span className="pillar-icon">
                  <Icon name="leaf" size={20} />
                </span>
                <strong>Lighter footprint</strong>
                <span>Every shared seat means fewer solo cars in traffic.</span>
              </div>
              <div>
                <span className="pillar-icon">
                  <Icon name="calculator" size={20} />
                </span>
                <strong>Open numbers</strong>
                <span>Every result is traceable through a visible formula.</span>
              </div>
            </div>
          </div>

          <div className="about-art fade-in-up">
            <div className="about-map card">
              <svg viewBox="0 0 360 300" fill="none" aria-hidden="true">
                <rect x="0" y="0" width="360" height="300" rx="18" fill="#f2f8f6" />
                <g stroke="#d7e9e4" strokeWidth="1.5">
                  <path d="M0 75h360M0 150h360M0 225h360M72 0v300M144 0v300M216 0v300M288 0v300" />
                </g>
                <path
                  d="M56 240c40-8 34-78 100-84s70-58 140-62"
                  stroke="#0e7f6b"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="2 10"
                />
                <circle cx="56" cy="240" r="9" fill="#ffffff" stroke="#0e7f6b" strokeWidth="4" />
                <circle cx="296" cy="94" r="9" fill="#ffffff" stroke="#f6a821" strokeWidth="4" />
                <g transform="translate(138 128)">
                  <rect x="0" y="0" width="70" height="34" rx="11" fill="#0e7f6b" />
                  <path d="M12 25h46l-4-9H20Z" fill="#eafff8" />
                  <circle cx="21" cy="27" r="3.4" fill="#9df0d8" />
                  <circle cx="49" cy="27" r="3.4" fill="#9df0d8" />
                </g>
              </svg>
              <div className="about-map-card">
                <span className="pill pill-soft">
                  <Icon name="route" size={14} /> 14 km · 3 seats
                </span>
                <strong>₹157.80 per passenger</strong>
                <span>vs ₹300 solo trip</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tint" id="how">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>From account to arrival in four steps</h2>
            <p>No downloads, no setup screens, no waiting. Just a smarter way to share campus travel.</p>
          </div>
          <div className="steps-grid">
            {STEPS.map((step, index) => (
              <article className="step-card fade-in-up" key={step.title} style={{ animationDelay: `${index * 80}ms` }}>
                <span className="step-number">0{index + 1}</span>
                <span className="step-icon">
                  <Icon name={step.icon} size={24} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="find">
        <div className="container">
          <div className="section-head section-head-split">
            <div>
              <span className="eyebrow">Find available rides</span>
              <h2>Seats are open right now</h2>
              <p>Upcoming rides published by drivers across the campus community.</p>
            </div>
            <Link to={findTarget} className="btn btn-outline">
              Browse all rides <Icon name="arrowRight" size={16} />
            </Link>
          </div>

          {ridesLoading && (
            <div className="rides-grid">
              {[0, 1, 2].map((index) => (
                <div className="skeleton-card" key={index}>
                  <div className="skeleton skeleton-line w60" />
                  <div className="skeleton skeleton-line w90" />
                  <div className="skeleton skeleton-line w80" />
                  <div className="skeleton skeleton-line w40" />
                </div>
              ))}
            </div>
          )}

          {!ridesLoading && ridesError && (
            <div className="alert alert-error">
              <span className="alert-dot" />
              <span>
                We couldn’t load rides right now ({ridesError}).{' '}
                <button type="button" className="link-btn" onClick={loadRides}>
                  Try again
                </button>
              </span>
            </div>
          )}

          {!ridesLoading && !ridesError && rides.length === 0 && (
            <div className="card empty-inline">
              <Icon name="route" size={28} />
              <div>
                <strong>No open rides at the moment.</strong>
                <span>Check back soon or offer a ride yourself to get the campus moving.</span>
              </div>
              <Link to={user ? '/offer-ride' : '/register?role=driver'} className="btn btn-primary btn-sm">
                Offer a ride
              </Link>
            </div>
          )}

          {!ridesLoading && !ridesError && rides.length > 0 && (
            <div className="rides-grid">
              {rides.map((ride, index) => (
                <div key={ride.id} className="fade-in-up" style={{ animationDelay: `${index * 80}ms` }}>
                  <RideCard
                    ride={ride}
                    action={
                      <Link to={findTarget} className="btn btn-outline btn-sm btn-block">
                        View & book
                      </Link>
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-tint" id="why">
        <div className="container why-grid">
          <div className="section-head">
            <span className="eyebrow">Why choose CampusRide</span>
            <h2>A carpool planner that understands campus life</h2>
            <p>
              Built for quick trips between lectures, hostels and the city — with the clarity of a real
              calculator and the comfort of a trusted student community.
            </p>
            <Link to="/register" className="btn btn-primary">
              Join the community <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="why-list">
            {WHY.map((item, index) => (
              <article className="why-card fade-in-up" key={item.title} style={{ animationDelay: `${index * 70}ms` }}>
                <span className="why-icon">
                  <Icon name={item.icon} size={21} />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Features</span>
            <h2>Everything you need for shared campus travel</h2>
            <p>Eight thoughtful tools, one clear workflow — from registration to savings report.</p>
          </div>
          <div className="features-grid">
            {FEATURES.map((feature, index) => (
              <article className="feature-card fade-in-up" key={feature.title} style={{ animationDelay: `${index * 55}ms` }}>
                <span className="feature-icon">
                  <Icon name={feature.icon} size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tint" id="benefits">
        <div className="container benefits-grid">
          <div>
            <span className="eyebrow">Benefits for students</span>
            <h2>Keep more money, time and parking slots</h2>
            <p>
              Whether you drive once a week or catch a ride every morning, shared campus travel pays off in
              more ways than one.
            </p>
            <ul className="benefit-list">
              <li>
                <span className="benefit-check">
                  <Icon name="check" size={14} />
                </span>
                Cut weekly travel costs by sharing fuel and tolls
              </li>
              <li>
                <span className="benefit-check">
                  <Icon name="check" size={14} />
                </span>
                Fewer empty seats and fewer solo cars on campus roads
              </li>
              <li>
                <span className="benefit-check">
                  <Icon name="check" size={14} />
                </span>
                Meet verified students from your university and department
              </li>
              <li>
                <span className="benefit-check">
                  <Icon name="check" size={14} />
                </span>
                Plan around lectures, weekend trips and airport runs
              </li>
              <li>
                <span className="benefit-check">
                  <Icon name="check" size={14} />
                </span>
                Track every calculation with printable savings summaries
              </li>
            </ul>
          </div>

          <div className="calc-cta card">
            <span className="pill pill-soft">
              <Icon name="calculator" size={14} /> Cost sharing calculator
            </span>
            <h3>See your fare before you ride</h3>
            <p>
              Enter distance, mileage, fuel price and passengers. CampusRide shows fuel required, total ride
              cost, cost per passenger and total group savings — and tells you which engine calculated it.
            </p>
            <div className="calc-cta-preview">
              <div>
                <span>Fuel required</span>
                <strong>1.3333 L</strong>
              </div>
              <div>
                <span>Cost / passenger</span>
                <strong>₹157.78</strong>
              </div>
              <div>
                <span>Group savings</span>
                <strong>₹426.67</strong>
              </div>
            </div>
            <Link to={user ? '/calculator' : '/login'} className="btn btn-primary">
              Open the calculator <Icon name="arrowRight" size={16} />
            </Link>
            <span className="calc-cta-note">Results are saved to your history when you’re signed in.</span>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container faq-wrap">
          <div className="section-head">
            <span className="eyebrow">FAQ</span>
            <h2>Questions students ask us</h2>
          </div>
          <div className="faq-list">
            {FAQS.map((item, index) => {
              const open = faqOpen === index;
              return (
                <div className={`faq-item${open ? ' faq-open' : ''}`} key={item.q}>
                  <button
                    type="button"
                    className="faq-question"
                    onClick={() => setFaqOpen(open ? -1 : index)}
                    aria-expanded={open}
                  >
                    <span>{item.q}</span>
                    <Icon name={open ? 'close' : 'plus'} size={18} />
                  </button>
                  {open && <p className="faq-answer fade-in">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-tint" id="contact">
        <div className="container contact-grid">
          <div className="contact-copy">
            <span className="eyebrow">Contact</span>
            <h2>Let’s get your campus moving</h2>
            <p>
              Questions about the planner, the cost engine or bringing CampusRide to your university? Send a
              note and our student team will reply.
            </p>
            <div className="contact-cards">
              <a className="contact-card" href="mailto:hello@campusride.test">
                <span className="contact-icon">
                  <Icon name="mail" size={20} />
                </span>
                <div>
                  <strong>Email</strong>
                  <span>hello@campusride.test</span>
                </div>
              </a>
              <a className="contact-card" href="tel:+918000123456">
                <span className="contact-icon">
                  <Icon name="phone" size={20} />
                </span>
                <div>
                  <strong>Phone</strong>
                  <span>+91 80001 23456</span>
                </div>
              </a>
              <div className="contact-card">
                <span className="contact-icon">
                  <Icon name="pin" size={20} />
                </span>
                <div>
                  <strong>Campus office</strong>
                  <span>Student Centre, Greenfield University</span>
                </div>
              </div>
            </div>
          </div>

          <form className="contact-form card" onSubmit={submitContact} noValidate>
            <h3>Send us a note</h3>
            <label className="field">
              <span>Your name</span>
              <input
                type="text"
                value={contact.name}
                onChange={(event) => setContact({ ...contact, name: event.target.value })}
                placeholder="Meera Patel"
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={contact.email}
                onChange={(event) => setContact({ ...contact, email: event.target.value })}
                placeholder="you@university.edu"
              />
            </label>
            <label className="field">
              <span>Message</span>
              <textarea
                rows="4"
                value={contact.message}
                onChange={(event) => setContact({ ...contact, message: event.target.value })}
                placeholder="Tell us what you need help with…"
              />
            </label>
            {contactNote && (
              <div className={`alert ${contactNote.startsWith('Please') ? 'alert-error' : 'alert-success'}`}>
                <span className="alert-dot" />
                <span>{contactNote}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              <Icon name="mail" size={16} /> Open email draft
            </button>
            <span className="form-note">
              This opens your email app with the message prefilled — no external services involved.
            </span>
          </form>
        </div>
      </section>

      <section className="cta-band" id="calculator-cta">
        <div className="container cta-band-inner">
          <div>
            <h2>Ready to share your next ride?</h2>
            <p>Create a free student account and start saving on every trip across campus.</p>
          </div>
          <div className="cta-band-actions">
            <Link to="/register" className="btn btn-amber btn-lg">
              Create Free Account
            </Link>
            <Link to={findTarget} className="btn btn-outline-light btn-lg">
              Find a Ride
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
