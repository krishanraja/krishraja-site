import { Linkedin } from 'lucide-react';
import { nav, site } from '@/content';

/**
 * The foot of the page on both trees: the name, the line, the links as plain
 * text, the rights line. LinkedIn closes the list as its own mark, as before.
 */
const Footer = () => (
  <footer className="h-foot">
    <div className="who">
      <h3><a href="#hero">{nav.brand}</a></h3>
      <p>{nav.footerTagline}</p>
    </div>
    <nav aria-label={nav.sitemapLabel}>
      {nav.footerItems.map((item) => (
        <a key={item.href} href={item.href}>{item.label}</a>
      ))}
      <a className="in" href={site.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label={nav.linkedInAria}><Linkedin size={20} aria-hidden /></a>
    </nav>
    <small>© {new Date().getFullYear()} {nav.brand}. {nav.footerRights}</small>
  </footer>
);

export default Footer;
