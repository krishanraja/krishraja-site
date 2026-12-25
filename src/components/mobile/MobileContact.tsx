import { ContactPanel } from '@/components/Contact';
import { contact } from '@/content';

export default function MobileContact() {
  return (
    <section id={contact.id} className="h-sec h-sky contact-section mobile-contact">
      <div className="shell"><ContactPanel /></div>
    </section>
  );
}
