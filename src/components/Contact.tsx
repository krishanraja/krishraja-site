import BlockTitle from '@/components/home/BlockTitle';
import { Btn } from '@/components/home/shared';
import { contact } from '@/content';

/**
 * The only place on the page that asks for anything: the heading, one line,
 * the email as the button with its address under it, and three ruled links.
 */
export function ContactPanel() {
  const [email, ...otherWays] = contact.links;
  return (
    <div className="contact-shell">
      <div className="contact-intro">
        <BlockTitle className="h-h2" text={contact.title} />
        <p>{contact.sub}</p>
        <Btn label={email.action} href={email.href} external={email.external} />
        <p className="contact-address">{email.detail}</p>
      </div>
      <ul className="contact-secondary">
        {otherWays.map(link => (
          <li key={link.href}>
            <a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined}>
              <strong>{link.action}</strong>
              <small>{link.detail}</small>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Contact() {
  return (
    <section id={contact.id} className="h-sec h-sky contact-section">
      <div className="shell"><ContactPanel /></div>
    </section>
  );
}
