import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone, Send, Video } from 'lucide-react';
import { BRAND } from '../data/brand';
import { dispatchConciergeForm } from '../utils/dispatchEmail';
import { Reveal, SplitHeading } from '../components/motion';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [dispatchInfo, setDispatchInfo] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Bridal Custom Order');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const res = await dispatchConciergeForm({
      formType: 'contact',
      name,
      email,
      subject: `GRT Enquiry (${topic}) — ${name || 'Guest'}`,
      summary: `Topic: ${topic}\nMessage: ${message}`,
    });
    setDispatchInfo(res);
    setSending(false);
    setSent(true);
  };

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">T. Nagar Flagship &amp; Guest Care</span>
          <SplitHeading
            as="h1"
            text="Speak Directly With Our *GRT* *Concierge*"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Whether verifying an HUID code, requesting a Golden Eleven passbook transfer, or
            customising a temple haram, our senior team responds promptly.
          </p>
        </Reveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 28,
            marginTop: 32,
          }}
        >
          <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <div className="card" style={{ padding: 24 }}>
              <Phone size={20} color="var(--gold)" />
              <h3 style={{ margin: '10px 0 4px' }}>Flagship Helpline</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{BRAND.conciergePhone} (10 AM – 9 PM IST)</p>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <Mail size={20} color="var(--gold)" />
              <h3 style={{ margin: '10px 0 4px' }}>Concierge Desk</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{BRAND.conciergeEmail}</p>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <MapPin size={20} color="var(--gold)" />
              <h3 style={{ margin: '10px 0 4px' }}>Corporate &amp; Heritage House</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{BRAND.headquarters}</p>
            </div>
            <Link to="/book-appointment" className="btn btn-secondary">
              <Video size={16} />
              <span>Prefer a Live Video Appointment?</span>
            </Link>
          </div>

          <form
            onSubmit={handleSubmit}
            className="card"
            style={{ padding: 28, display: 'grid', gap: 16 }}
          >
            <h2 className="display-md" style={{ margin: 0 }}>
              Send a Concierge Note
            </h2>

            <div className="split-2">
              <div>
                <label className="field-label" htmlFor="ct-name">
                  Your Name
                </label>
                <input
                  id="ct-name"
                  className="input"
                  required
                  placeholder="Karthik Subramanian"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="ct-email">
                  Email (Optional)
                </label>
                <input
                  id="ct-email"
                  type="email"
                  className="input"
                  placeholder="karthik@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="ct-topic">
                Enquiry Topic
              </label>
              <select
                id="ct-topic"
                className="select"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option>Bridal Custom Order</option>
                <option>Golden Eleven Plan Support</option>
                <option>Old Gold Exchange &amp; XRF Query</option>
                <option>Corporate &amp; Silver Pooja Gifting</option>
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="ct-msg">
                Message
              </label>
              <textarea
                id="ct-msg"
                rows={4}
                className="textarea"
                required
                placeholder="Share your preferred city, design, or weight enquiry..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={sending}>
              <Send size={16} />
              <span>{sending ? 'Sending...' : 'Send Concierge Message'}</span>
            </button>

            {sent && (
              <div className="pill pill-emerald" style={{ justifyContent: 'space-between', flexWrap: 'wrap', padding: '12px 14px' }}>
                <span>
                  {dispatchInfo?.dispatched
                    ? `Dispatched via ${dispatchInfo.provider} for ${name || 'you'}.`
                    : `Message ready for ${name || 'you'}.`}
                </span>
                <a
                  href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                    `Namaskaram GRT! Name: ${name}\nTopic: ${topic}\nMessage: ${message}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--gold-bright)', fontWeight: 700 }}
                >
                  <MessageCircle size={15} /> Open in WhatsApp
                </a>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
