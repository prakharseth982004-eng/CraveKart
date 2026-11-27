
import {
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-about">
          <h2>Crave<span>Kart.</span></h2>

          <p>
            Delicious food, delivered to your doorstep.
            Discover your favourite meals and enjoy every bite!
          </p>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/prakhar_seth_09/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              Instagram
            </a>

            <a href="#" aria-label="Facebook">Facebook</a>
            <a href="#" aria-label="Twitter">Twitter</a>
          </div>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="#categories">Categories</a>
          <a href="#restaurants">Restaurants</a>
          <a href="#offers">Special Offers</a>
        </div>

        <div className="footer-links">
          <h3>Help & Support</h3>
          <a href="#">About Us</a>
          
          <a href="#">Privacy Policy</a>
          <a href="#">Terms & Conditions</a>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p><MapPin size={17} /> India</p>
          <p><Phone size={17} /> +91 78804 20449</p>
          <p><Mail size={17} /> support@cravekart.com</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} CraveKart. All rights reserved.
        </p>
        <p>Made with ❤️ for food lovers.</p>
      </div>
    </footer>
  );
}

export default Footer;
