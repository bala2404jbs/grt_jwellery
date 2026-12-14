import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, MessageCircle, Video } from 'lucide-react';
import { SHOWROOMS } from '../data/showrooms';
import { BRAND } from '../data/brand';
import { useTrousseau } from '../hooks/useTrousseau';
import { dispatchConciergeForm } from '../utils/dispatchEmail';
import { Reveal, SplitHeading } from '../components/motion';

const TIME_SLOTS = [
  '10:30 AM – 11:30 AM',
  '12:00 PM – 01:00 PM',
  '03:00 PM – 04:00 PM',
  '05:30 PM – 06:30 PM',
  '07:00 PM – 08:00 PM',
];

const CATEGORIES = [
  'Temple Bridal Harams & Vanki',
  '22K Heritage Gold & Bangles',
  'Oriana Certified Diamonds',
  '950 Platinum Love Bands',
  'Silver & Pooja Articles',
  'Golden Eleven / Old Gold Exchange',
];

export default function BookAppointment() {
  const [searchParams] = useSearchParams();
  const { items: trousseauItems } = useTrousseau();
  const isTrousseau = searchParams.get('trousseau') === '1' && trousseauItems.length > 0;
  const initialItem = searchParams.get('item') || '';
  const initialShowroom = searchParams.get('showroom') || SHOWROOMS[0].name;

  const trousseauSummary = isTrousseau
    ? `Shortlisted Trousseau (${trousseauItems.length} pieces): ${trousseauItems
        .map((it) => `${it.name} (${it.netWeightGrams}g${it.customNote ? `, ${it.customNote}` : ''})`)
        .join('; ')}`
    : '';

  const [mode, setMode] = useState('video'); // 'video' | 'store'
  const [showroom, setShowroom] = useState(initialShowroom);
  const [date, setDate] = useState('2026-12-20');
  const [slot, setSlot] = useState(TIME_SLOTS[1]);
  const [interest, setInterest] = useState(
    isTrousseau
      ? `Bridal Trousseau (${trousseauItems.length} pieces)`
      : initialItem
      ? `Try-On Request: ${initialItem}`
      : CATEGORIES[0]
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState(
    trousseauSummary || (initialItem ? `Shortlisted piece: ${initialItem}` : '')
  );
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dispatchInfo, setDispatchInfo] = useState(null);

  const plainSummary = `Booking Type: ${
    mode === 'video' ? 'Live Video Shopping Call' : 'In-Store Bridal Appointment'
  }\nShowroom: ${showroom}\nDate & Slot: ${date} (${slot})\nInterest: ${interest}\nName: ${
    name || 'Guest'
  }\nPhone: ${phone || '-'}\nNotes: ${notes || 'None'}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await dispatchConciergeForm({
      formType: 'appointment',
      name,
      email,
      phone,
      subject: `GRT Appointment: ${name || 'Guest'} (${date})`,
      summary: plainSummary,
    });
    setDispatchInfo(res);
    setSubmitting(false);
    setSubmitted(true);
  };

  const whatsappSummary = encodeURIComponent(`Namaskaram GRT Concierge!\n${plainSummary}`);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Private Concierge &amp; Bridal Lounge</span>
          <SplitHeading
            as="h1"
            text="Book *In-Store* Bridal Lounge or *Live* *Video* Shopping"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Reserve a dedicated master stylist at any GRT flagship or inspect live scale, clasp,
            and stone lustre over high-definition Video Call.
          </p>
        </Reveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            gap: 28,
            marginTop: 32,
          }}
        >
          <form onSubmit={handleSubmit} className="card" style={{ padding: 'clamp(22px, 4vw, 34px)' }}>
            {/* Mode Switch */}
            <div className="split-2" style={{ marginBottom: 22 }}>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'video' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMode('video')}
              >
                <Video size={16} />
                <span>Live Video Shopping</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'store' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMode('store')}
              >
                <MapPin size={16} />
                <span>In-Store Bridal Visit</span>
              </button>
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label className="field-label" htmlFor="bk-showroom">
                  {mode === 'video' ? 'Originating Flagship Studio' : 'Preferred Showroom'}
                </label>
                <select
                  id="bk-showroom"
                  className="select"
                  value={showroom}
                  onChange={(e) => setShowroom(e.target.value)}
                >
                  {SHOWROOMS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="split-2">
                <div>
                  <label className="field-label" htmlFor="bk-date">
                    Preferred Date
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    className="input"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="bk-slot">
                    Time Slot (IST)
                  </label>
                  <select
                    id="bk-slot"
                    className="select"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                  >
                    {TIME_SLOTS.map((ts) => (
                      <option key={ts} value={ts}>
                        {ts}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="bk-interest">
                  Category / Shortlist
                </label>
                <select
                  id="bk-interest"
                  className="select"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                >
                  {isTrousseau && (
                    <option value={`Bridal Trousseau (${trousseauItems.length} pieces)`}>
                      Bridal Trousseau ({trousseauItems.length} pieces)
                    </option>
                  )}
                  {initialItem && (
                    <option value={`Try-On Request: ${initialItem}`}>
                      Try-On Request: {initialItem}
                    </option>
                  )}
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="split-2">
                <div>
                  <label className="field-label" htmlFor="bk-name">
                    Full Name
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    placeholder="Ananya Sundaram"
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="bk-phone">
                    WhatsApp / Mobile
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    placeholder="+91 98400 00000"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="bk-email">
                  Email Address
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  placeholder="ananya@example.com"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="bk-notes">
                  Weight Range / Bridal Notes (Optional)
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  className="textarea"
                  placeholder="Looking for 60–80g Lakshmi haram + matching Kemp bangles..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Calendar size={16} />
                <span>{submitting ? 'Submitting Request...' : 'Confirm Appointment Summary'}</span>
              </button>
            </div>
          </form>

          {/* Right Summary / Confirmation */}
          <div style={{ display: 'grid', gap: 20, alignContent: 'start' }}>
            {submitted ? (
              <div
                className="card"
                style={{
                  padding: 28,
                  borderColor: 'var(--gold)',
                  background: 'linear-gradient(160deg, var(--surface) 0%, var(--emerald-soft) 100%)',
                }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: '#45d490' }}>
                  <CheckCircle2 size={24} />
                  <span style={{ fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.82rem' }}>
                    {dispatchInfo?.dispatched
                      ? `Confirmation Sent (${dispatchInfo.provider})`
                      : 'Reservation Request Prepared'}
                  </span>
                </div>
                <h2 className="display-md" style={{ marginTop: 12, marginBottom: 14 }}>
                  Vanakkam, {name || 'Guest'}
                </h2>
                <div className="breakup-box" style={{ marginBottom: 18 }}>
                  <div className="breakup-row">
                    <span>Experience</span>
                    <strong>{mode === 'video' ? 'Live Video Shopping' : 'In-Store Bridal Visit'}</strong>
                  </div>
                  <div className="breakup-row">
                    <span>Flagship</span>
                    <strong>{showroom}</strong>
                  </div>
                  <div className="breakup-row">
                    <span>Date &amp; Slot</span>
                    <strong>{date} · {slot}</strong>
                  </div>
                  <div className="breakup-row">
                    <span>Focus</span>
                    <strong>{interest}</strong>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  <a
                    href={`https://wa.me/${BRAND.whatsappNumber}?text=${whatsappSummary}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-emerald"
                  >
                    <MessageCircle size={17} />
                    <span>Send Booking via WhatsApp</span>
                  </a>
                  <a
                    href={`mailto:${BRAND.conciergeEmail}?subject=${encodeURIComponent(
                      `GRT Appointment: ${name || 'Guest'} (${date})`
                    )}&body=${whatsappSummary}`}
                    className="btn btn-secondary"
                  >
                    Send Summary via Email
                  </a>
                </div>
              </div>
            ) : (
              <div className="card" style={{ padding: 26 }}>
                <span className="eyebrow">What To Expect</span>
                <h2 className="display-md" style={{ marginTop: 8, marginBottom: 12 }}>
                  Curated Before You Arrive
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.94rem', margin: '0 0 16px' }}>
                  Our bridal curator pre-pulls 8–12 matching pieces in your desired gram weight and
                  prepares itemised HUID rate tags ahead of your slot.
                </p>
                <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem' }}>
                  <div className="pill">1. Daylight-balanced macro video inspection</div>
                  <div className="pill">2. Live neck/wrist drape &amp; clasp weight demo</div>
                  <div className="pill">3. Complimentary valet &amp; private lounge in-store</div>
                </div>
              </div>
            )}

            <div className="card" style={{ overflow: 'hidden' }}>
              <img
                src="/images/showroom-tnagar.jpg"
                alt="GRT Jewellers T. Nagar Chennai Bridal Lounge"
                style={{ width: '100%', height: 220, objectFit: 'cover' }}
              />
              <div style={{ padding: 18 }}>
                <strong>Usman Road T. Nagar Flagship</strong>
                <div style={{ fontSize: '0.86rem', color: 'var(--muted)', marginTop: 4 }}>
                  Direct Concierge: {BRAND.conciergePhone} · {BRAND.conciergeEmail}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
