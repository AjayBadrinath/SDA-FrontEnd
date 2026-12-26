import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BLOG_API_URL } from './blogApi';
import { getRecaptchaToken } from './recaptcha';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

const SAMPLE_BOM = `Need urgent quote:
- 5 nos Schneider 25A 3-pole contactor 230V coil (LC1D25M7)
- 2 nVent Hoffman wall mount enclosure 800x600x300 IP66
- 1 ABB 5.5kW 3-phase VFD ACS355
- 4 Siemens 16A MCB C-curve`;

const EMPTY_ROW = { brand: '', item: '', partNumber: '', specs: '', quantity: 1 };

export default function BomQuoteTab() {
  const navigate = useNavigate();
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

  const [rawText, setRawText] = useState('');
  const [items, setItems] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');

  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleParse = async () => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setParseError('Paste your part list, email, or Excel rows first.');
      return;
    }
    setParseError('');
    setParsing(true);
    try {
      const recaptchaToken = await getRecaptchaToken('parse_bom');
      const res = await fetch(`${BLOG_API_URL}/api/parse-bom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, recaptchaToken }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.items)) {
        throw new Error(data.error || 'Unable to parse BOM right now.');
      }
      setItems(data.items);
    } catch (err) {
      setParseError(err.message || 'Unable to parse BOM right now.');
    } finally {
      setParsing(false);
    }
  };

  const updateRow = (index, field, value) => {
    setItems((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? { ...row, [field]: field === 'quantity' ? Math.max(1, Number.parseInt(value, 10) || 1) : value }
          : row
      )
    );
  };

  const removeRow = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addRow = () => {
    setItems((prev) => [...prev, { ...EMPTY_ROW }]);
  };

  const handleSubmitRfq = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!accessKey) {
      setSubmitError('Contact form is not configured yet. Please add VITE_WEB3FORMS_ACCESS_KEY in Vercel.');
      return;
    }

    const validItems = items.filter((r) => r.item.trim() || r.partNumber.trim());
    if (validItems.length === 0) {
      setSubmitError('Please extract or add at least one item before submitting.');
      return;
    }

    const formattedBom = validItems
      .map(
        (r, i) =>
          `${i + 1}. [${r.brand || 'Any'}] ${r.item || 'Part'}${r.partNumber ? ` | Part#: ${r.partNumber}` : ''}${r.specs ? ` | Specs: ${r.specs}` : ''} | Qty: ${r.quantity}`
      )
      .join('\n');

    const payload = {
      access_key: accessKey,
      subject: `BOM Quote Request (${validItems.length} item${validItems.length > 1 ? 's' : ''}) — Smart Drives Automation`,
      from_name: 'Smart Drives Automation Website (AI BOM RFQ)',
      name: name.trim(),
      organization: organization.trim(),
      phone: phone.trim(),
      email: email.trim(),
      bom_items: formattedBom,
      notes: notes.trim() || 'None',
      botcheck: false,
    };

    try {
      setSending(true);
      const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to submit BOM enquiry right now.');
      }
      navigate('/submitted');
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit BOM enquiry right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bom-wrapper">
      <div className="bom-step">
        <div className="bom-step-header">
          <label htmlFor="bom-raw-input" className="bom-label">
            1. Paste your BOM, WhatsApp list, or part numbers
          </label>
          <button
            type="button"
            className="bom-sample-btn"
            onClick={() => {
              setRawText(SAMPLE_BOM);
              setParseError('');
            }}
          >
            Try sample BOM
          </button>
        </div>
        <textarea
          id="bom-raw-input"
          className="bom-textarea"
          rows={5}
          maxLength={3000}
          placeholder="Example: 5 nos Schneider 25A contactor LC1D25M7, 2 nVent 800x600x300 IP66 wall enclosures, 1 ABB 5.5kW VFD..."
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
        />
        <div className="bom-parse-actions">
          <button
            type="button"
            className="panel-quote-cta"
            onClick={handleParse}
            disabled={parsing || !rawText.trim()}
          >
            {parsing ? 'Extracting with AI…' : 'Extract Items with AI ✨'}
          </button>
          <button type="button" className="bom-secondary-btn" onClick={addRow}>
            + Add Row Manually
          </button>
        </div>
        {parseError && <p className="text-red-500 text-sm mt-3">{parseError}</p>}
      </div>

      {items.length > 0 && (
        <form className="bom-rfq-form" onSubmit={handleSubmitRfq}>
          <div className="bom-step-header">
            <h2 className="bom-subheading">2. Review &amp; edit extracted items ({items.length})</h2>
            <button type="button" className="bom-sample-btn" onClick={addRow}>
              + Add row
            </button>
          </div>

          <div className="bom-table-scroll">
            <table className="bom-table">
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Item / Description</th>
                  <th>Part No.</th>
                  <th>Specs</th>
                  <th>Qty</th>
                  <th aria-label="Remove" />
                </tr>
              </thead>
              <tbody>
                {items.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <input
                        type="text"
                        value={row.brand}
                        onChange={(e) => updateRow(idx, 'brand', e.target.value)}
                        placeholder="Brand"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.item}
                        onChange={(e) => updateRow(idx, 'item', e.target.value)}
                        placeholder="Product"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.partNumber}
                        onChange={(e) => updateRow(idx, 'partNumber', e.target.value)}
                        placeholder="Optional"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.specs}
                        onChange={(e) => updateRow(idx, 'specs', e.target.value)}
                        placeholder="Rating / IP / Size"
                      />
                    </td>
                    <td className="bom-qty-cell">
                      <input
                        type="number"
                        min={1}
                        value={row.quantity}
                        onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="bom-remove-btn"
                        aria-label="Remove row"
                        onClick={() => removeRow(idx)}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="bom-subheading mt-6">3. Your contact details</h2>
          <div className="bom-contact-grid">
            <div>
              <label htmlFor="bom-name" className="bom-label">Full Name *</label>
              <input id="bom-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="bom-org" className="bom-label">Organization</label>
              <input id="bom-org" type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Company name" />
            </div>
            <div>
              <label htmlFor="bom-phone" className="bom-label">Phone Number</label>
              <input id="bom-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
            </div>
            <div>
              <label htmlFor="bom-email" className="bom-label">E-mail *</label>
              <input id="bom-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="bom-notes" className="bom-label">Delivery timeline / additional notes</label>
            <input
              id="bom-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Required in Chennai within 2 weeks"
            />
          </div>

          {submitError && <p className="text-red-500 text-sm mt-3">{submitError}</p>}

          <div className="mt-5">
            <button type="submit" className="panel-quote-cta" disabled={sending}>
              {sending ? 'Submitting RFQ…' : `Submit BOM Quote (${items.length} items) →`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
