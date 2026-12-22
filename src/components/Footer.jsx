import { ArrowUpRight, Compass, HeartHandshake } from "lucide-react";
import "./Footer.css";

export default function Footer({ settings, onInquiry }) {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <a href="/" className="brand">
            <Compass size={34} strokeWidth={1.3} />
            <span>{settings.logoText}<small>{settings.tagline}</small></span>
          </a>
          <p>Extraordinary places. Authentic experiences.<br />An island journey that's truly yours.</p>
        </div>
        <div className="footer-links">
          <h4>Explore the island</h4>
          <a href="/destinations">Destinations</a>
          <a href="/tour-packages">Tour packages</a>
          <a href="/previous-experiences">Travel experiences</a>
        </div>
        <div className="footer-links">
          <h4>A little about us</h4>
          <a href="/#about">Our story</a>
          <a href="/#article-cards">Travel tips</a>
          <button onClick={onInquiry}>Get in touch</button>
        </div>
        <div className="footer-invitation">
          <h4>Good things start with hello.</h4>
          <p>Let's talk about your Sri Lankan adventure.</p>
          <button onClick={onInquiry}>Say Ayubowan <ArrowUpRight size={17} /></button>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</span>
        <span>Made with a love for Sri Lanka <HeartHandshake size={14} /></span>
        <a href="/" onClick={() => window.scrollTo(0, 0)}>Back to top ↑</a>
      </div>
    </footer>
  );
}
