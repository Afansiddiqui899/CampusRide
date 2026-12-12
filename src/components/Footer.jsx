import { Link } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>
            A student-first carpool planner that makes campus commuting cheaper, friendlier and a little
            greener.
          </p>
          <span className="footer-note">
            <Icon name="leaf" size={15} /> Built for campus communities
          </span>
        </div>

        <div className="footer-col">
          <h4>Product</h4>
          <a href="#find">Find a Ride</a>
          <a href="#features">Features</a>
          <a href="#calculator-cta">Cost Calculator</a>
          <Link to="/register">Create account</Link>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <a href="#about">About</a>
          <a href="#how">How it works</a>
          <a href="#why">Why CampusRide</a>
          <a href="#faq">FAQ</a>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <a href="mailto:hello@campusride.test">hello@campusride.test</a>
          <a href="tel:+918000123456">+91 80001 23456</a>
          <span>Greenfield University · Student Centre</span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} CampusRide. All rights reserved.</span>
        <span>Zero-setup demo · Local JSON database · No cloud accounts</span>
      </div>
    </footer>
  );
}
