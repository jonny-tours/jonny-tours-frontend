import { useState } from "react";
import { ArrowUpRight, Compass, Menu, X } from "lucide-react";
import "./Header.css";

const nav = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Tour Packages", href: "/tour-packages" },
  { label: "Experiences", href: "/previous-experiences" },
  { label: "About Us", href: "/#about" },
];

export default function Header({ settings, onInquiry }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <a href="/" className="brand" aria-label={`${settings.businessName} home`}>
          <Compass size={37} strokeWidth={1.3} />
          <span>{settings.logoText}<small>{settings.tagline}</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map((item) => {
            const isActive = (item.href === "/destinations" && window.location.pathname.startsWith("/destinations"))
              || (item.href === "/tour-packages" && window.location.pathname.startsWith("/tour-packages"))
              || (item.href === "/previous-experiences" && window.location.pathname.startsWith("/previous-experiences"))
              || (item.href === "/" && window.location.pathname === "/");
            return <a key={item.label} href={item.href} className={isActive ? "active" : ""}>{item.label}</a>;
          })}
        </nav>
        <button className="button header-contact" onClick={onInquiry}>Let's Talk <ArrowUpRight size={16} /></button>
        <button className="menu-button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {nav.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
          <button onClick={onInquiry}>Let's Talk <ArrowUpRight size={16} /></button>
        </nav>
      )}
    </>
  );
}
