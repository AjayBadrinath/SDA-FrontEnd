import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from './Footer';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

function QuickQuoteModal({ specTitle, specDetails, onClose }) {
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!accessKey) {
      setError('Quote form is not configured yet.');
      return;
    }

    try {
      setSending(true);
      const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Calculator RFQ: ${specTitle} — Smart Drives Automation`,
          from_name: 'Smart Drives Automation Website (Engineering Calculator)',
          name: name.trim(),
          organization: organization.trim(),
          phone: phone.trim(),
          email: email.trim(),
          calculated_specification: specDetails,
          additional_notes: notes.trim() || 'None',
          botcheck: false,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to send quote request right now.');
      }
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to send quote request right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="cert-lightbox" role="dialog" aria-modal="true" aria-label="Quick Quote Request" onClick={onClose}>
      <div className="quick-quote-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="cert-lightbox-close" aria-label="Close" onClick={onClose}>
          ×
        </button>

        {sent ? (
          <div className="quick-quote-success">
            <p className="catalog-eyebrow">RFQ SENT</p>
            <h3>Quote request received!</h3>
            <p>
              Our team in Korattur, Chennai has received your calculated specification and will get back to you shortly
              with pricing and availability.
            </p>
            <button type="button" className="panel-quote-cta mt-4" onClick={onClose}>
              Back to Calculators
            </button>
          </div>
        ) : (
          <>
            <p className="catalog-eyebrow">INSTANT SPECIFICATION QUOTE</p>
            <h3>Request a Quote</h3>
            <div className="quick-quote-spec-box">
              <small>Auto-filled from calculator</small>
              <pre>{specDetails}</pre>
            </div>

            <form className="quick-quote-form" onSubmit={handleSubmit}>
              <div className="tool-row-2">
                <div>
                  <label htmlFor="qq-name">Your Name *</label>
                  <input id="qq-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
                </div>
                <div>
                  <label htmlFor="qq-org">Company / Organization</label>
                  <input id="qq-org" type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Company name" />
                </div>
              </div>
              <div className="tool-row-2">
                <div>
                  <label htmlFor="qq-phone">Phone Number</label>
                  <input id="qq-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
                </div>
                <div>
                  <label htmlFor="qq-email">E-mail *</label>
                  <input id="qq-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
                </div>
              </div>
              <div>
                <label htmlFor="qq-notes">Preferred Brand / Quantity / Notes (Optional)</label>
                <input
                  id="qq-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Schneider or ABB, Qty 2, required this week"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="mt-2 flex items-center gap-3">
                <button type="submit" className="panel-quote-cta" disabled={sending}>
                  {sending ? 'Sending…' : 'Send Quote Request →'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

const STANDARD_KW = [0.75, 1.5, 2.2, 3.7, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110];
const STANDARD_CONTACTORS = [9, 12, 18, 25, 32, 40, 50, 65, 80, 95, 115, 150, 185, 225, 265, 330, 400];

const SOLID_PROTECTION = [
  { digit: 0, short: 'No protection', detail: 'No protection against contact or ingress of solid objects.' },
  { digit: 1, short: '> 50 mm objects', detail: 'Protected against large solid surfaces such as the back of a hand.' },
  { digit: 2, short: '> 12.5 mm (fingers)', detail: 'Protected against fingers and similar solid objects.' },
  { digit: 3, short: '> 2.5 mm (tools)', detail: 'Protected against tools, thick wires, and small objects.' },
  { digit: 4, short: '> 1 mm (wires)', detail: 'Protected against most wires, screws, and small debris.' },
  { digit: 5, short: 'Dust protected', detail: 'Limited dust ingress permitted; does not interfere with safe operation.' },
  { digit: 6, short: 'Dust-tight', detail: 'Complete protection against dust ingress (vacuum-tested).' },
];

const LIQUID_PROTECTION = [
  { digit: 0, short: 'No protection', detail: 'No protection against water or moisture ingress.' },
  { digit: 1, short: 'Dripping water', detail: 'Protected against vertically falling drops of water.' },
  { digit: 2, short: '15° dripping', detail: 'Protected against vertically falling drops when tilted up to 15°.' },
  { digit: 3, short: 'Spraying water', detail: 'Protected against water sprayed at up to 60° from vertical.' },
  { digit: 4, short: 'Splashing water', detail: 'Protected against water splashing from any direction.' },
  { digit: 5, short: 'Water jets', detail: 'Protected against low-pressure water jets from any direction.' },
  { digit: 6, short: 'Powerful jets', detail: 'Protected against heavy seas or powerful high-pressure washdown jets.' },
  { digit: 7, short: 'Immersion (1m)', detail: 'Protected against temporary immersion in water up to 1 m for 30 min.' },
  { digit: 8, short: 'Continuous immersion', detail: 'Protected against continuous immersion under specified pressure.' },
];

const IP_PRESETS = [
  { label: 'IP54', solid: 5, liquid: 4 },
  { label: 'IP55', solid: 5, liquid: 5 },
  { label: 'IP65', solid: 6, liquid: 5 },
  { label: 'IP66', solid: 6, liquid: 6 },
];

function MotorCalculator({ onRequestQuote }) {
  const [phase, setPhase] = useState('3');
  const [unit, setUnit] = useState('kW');
  const [power, setPower] = useState('7.5');
  const [voltage, setVoltage] = useState('415');
  const [pf, setPf] = useState('0.85');
  const [efficiency, setEfficiency] = useState('88');

  const result = useMemo(() => {
    const rawP = Math.max(0.1, Number(power) || 0);
    const kw = unit === 'HP' ? rawP * 0.7457 : rawP;
    const hp = unit === 'kW' ? rawP / 0.7457 : rawP;
    const v = Math.max(100, Number(voltage) || 415);
    const powerFactor = Math.min(1, Math.max(0.5, Number(pf) || 0.85));
    const eff = Math.min(100, Math.max(50, Number(efficiency) || 88)) / 100;

    const fla =
      phase === '3'
        ? (kw * 1000) / (Math.sqrt(3) * v * powerFactor * eff)
        : (kw * 1000) / (v * powerFactor * eff);

    const vfdKw = STANDARD_KW.find((s) => s >= kw) || Math.ceil(kw);
    const contactorA = STANDARD_CONTACTORS.find((c) => c >= fla * 1.15) || Math.ceil(fla * 1.25);
    const overloadMin = (fla * 0.85).toFixed(1);
    const overloadMax = (fla * 1.2).toFixed(1);

    return { kw, hp, fla, vfdKw, contactorA, overloadMin, overloadMax };
  }, [phase, unit, power, voltage, pf, efficiency]);

  const quoteSummary = `${result.kw.toFixed(2)} kW (${result.hp.toFixed(1)} HP) ${phase}-Phase ${voltage}V Motor`;
  const quoteDetails = [
    `Tool: Motor kW/HP → Amps & Sizing Calculator`,
    `Motor Power: ${result.kw.toFixed(2)} kW (${result.hp.toFixed(1)} HP)`,
    `Supply: ${phase}-Phase, ${voltage} V | PF: ${pf} | Efficiency: ${efficiency}%`,
    `Calculated Full Load Current (FLA): ${result.fla.toFixed(1)} A`,
    `Suggested VFD Frame: ${result.vfdKw} kW`,
    `Suggested AC-3 Contactor: >= ${result.contactorA} A`,
    `Suggested Overload Relay Range: ${result.overloadMin} – ${result.overloadMax} A`,
  ].join('\n');

  return (
    <div className="tool-panel">
      <div className="tool-grid">
        <div className="tool-inputs">
          <div className="tool-row-2">
            <div>
              <label htmlFor="motor-phase">Supply Phase</label>
              <select
                id="motor-phase"
                value={phase}
                onChange={(e) => {
                  const next = e.target.value;
                  setPhase(next);
                  setVoltage(next === '3' ? '415' : '230');
                }}
              >
                <option value="3">3-Phase AC (Industrial)</option>
                <option value="1">1-Phase AC</option>
              </select>
            </div>
            <div>
              <label htmlFor="motor-unit">Power Unit</label>
              <select id="motor-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option value="kW">Kilowatts (kW)</option>
                <option value="HP">Horsepower (HP)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="motor-power">Motor Power ({unit})</label>
            <input
              id="motor-power"
              type="number"
              min="0.1"
              step="0.1"
              value={power}
              onChange={(e) => setPower(e.target.value)}
            />
            {unit === 'kW' && (
              <div className="tool-quick-chips">
                {[1.5, 2.2, 3.7, 5.5, 7.5, 11, 15, 22, 37, 55].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={Number(power) === preset ? 'is-active' : ''}
                    onClick={() => setPower(String(preset))}
                  >
                    {preset} kW
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="tool-row-3">
            <div>
              <label htmlFor="motor-v">Voltage (V)</label>
              <input id="motor-v" type="number" value={voltage} onChange={(e) => setVoltage(e.target.value)} />
            </div>
            <div>
              <label htmlFor="motor-pf">Power Factor</label>
              <input
                id="motor-pf"
                type="number"
                step="0.01"
                min="0.5"
                max="1"
                value={pf}
                onChange={(e) => setPf(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="motor-eff">Efficiency (%)</label>
              <input
                id="motor-eff"
                type="number"
                min="50"
                max="99"
                value={efficiency}
                onChange={(e) => setEfficiency(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="tool-results">
          <p className="catalog-eyebrow">ESTIMATED MOTOR &amp; SWITCHGEAR SIZING</p>
          <div className="tool-stat-primary">
            <span>{result.fla.toFixed(1)} A</span>
            <small>Full Load Current (FLA)</small>
          </div>
          <div className="tool-stat-grid">
            <div className="tool-stat-box">
              <small>Converted Power</small>
              <strong>{result.kw.toFixed(2)} kW / {result.hp.toFixed(1)} HP</strong>
            </div>
            <div className="tool-stat-box">
              <small>Suggested VFD Frame</small>
              <strong>{result.vfdKw} kW Drive</strong>
            </div>
            <div className="tool-stat-box">
              <small>Suggested Contactor (AC-3)</small>
              <strong>≥ {result.contactorA} A</strong>
            </div>
            <div className="tool-stat-box">
              <small>Overload Relay Range</small>
              <strong>{result.overloadMin} – {result.overloadMax} A</strong>
            </div>
          </div>
          <p className="tool-disclaimer">
            Reference estimate only. Always verify final component ratings against motor nameplate FLA and OEM datasheets.
          </p>
          <div className="tool-result-actions">
            <button
              type="button"
              className="panel-quote-cta"
              onClick={() => onRequestQuote(quoteSummary, quoteDetails)}
            >
              Request Quote for This Spec →
            </button>
            <Link className="home-band-link" to="/lvswitchgear">
              Browse LV Switchgear →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function IpRatingDecoder({ onRequestQuote }) {
  const [solid, setSolid] = useState(6);
  const [liquid, setLiquid] = useState(6);

  const solidInfo = SOLID_PROTECTION[solid];
  const liquidInfo = LIQUID_PROTECTION[liquid];
  const ipCode = `IP${solid}${liquid}`;

  const recommendation = useMemo(() => {
    if (solid >= 6 && liquid >= 6) {
      return {
        env: 'Washdown, Food & Beverage, Pharma, or Outdoor Plants',
        enclosure: 'nVent HOFFMAN Stainless Steel (ASR / ADR) or MCS-HP IP66 / Type 4X Enclosures',
      };
    }
    if (solid >= 5 && liquid >= 5) {
      return {
        env: 'General Manufacturing, Automotive OEM & Dusty Shop Floors',
        enclosure: 'nVent HOFFMAN MAS Wall-Mount or MCS Floor-Standing IP55 / Type 12 Enclosures',
      };
    }
    return {
      env: 'Clean Indoor Control Rooms & Light Commercial Spaces',
      enclosure: 'Standard indoor electrical distribution & control cabinets',
    };
  }, [solid, liquid]);

  return (
    <div className="tool-panel">
      <div className="tool-grid">
        <div className="tool-inputs">
          <div>
            <label>Popular Industrial Presets</label>
            <div className="tool-quick-chips">
              {IP_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={solid === p.solid && liquid === p.liquid ? 'is-active' : ''}
                  onClick={() => {
                    setSolid(p.solid);
                    setLiquid(p.liquid);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ip-solid">First Digit — Solid / Dust Protection ({solid})</label>
            <select id="ip-solid" value={solid} onChange={(e) => setSolid(Number(e.target.value))}>
              {SOLID_PROTECTION.map((item) => (
                <option key={item.digit} value={item.digit}>
                  {item.digit} — {item.short}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ip-liquid">Second Digit — Water / Liquid Protection ({liquid})</label>
            <select id="ip-liquid" value={liquid} onChange={(e) => setLiquid(Number(e.target.value))}>
              {LIQUID_PROTECTION.map((item) => (
                <option key={item.digit} value={item.digit}>
                  {item.digit} — {item.short}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="tool-results">
          <p className="catalog-eyebrow">IEC 60529 INGRESS PROTECTION</p>
          <div className="tool-stat-primary">
            <span>{ipCode}</span>
            <small>{solidInfo.short} · {liquidInfo.short}</small>
          </div>
          <div className="tool-stat-grid">
            <div className="tool-stat-box">
              <small>Solid Protection ({solid})</small>
              <strong>{solidInfo.detail}</strong>
            </div>
            <div className="tool-stat-box">
              <small>Liquid Protection ({liquid})</small>
              <strong>{liquidInfo.detail}</strong>
            </div>
            <div className="tool-stat-box tool-stat-box--full">
              <small>Best Suited For</small>
              <strong>{recommendation.env}</strong>
            </div>
            <div className="tool-stat-box tool-stat-box--full">
              <small>Recommended nVent HOFFMAN Solution</small>
              <strong>{recommendation.enclosure}</strong>
            </div>
          </div>
          <div className="tool-result-actions">
            <button
              type="button"
              className="panel-quote-cta"
              onClick={() =>
                onRequestQuote(
                  `${ipCode} nVent HOFFMAN Enclosure`,
                  [
                    `Tool: IP Rating Decoder (IEC 60529)`,
                    `Selected Rating: ${ipCode} (${solidInfo.short} / ${liquidInfo.short})`,
                    `Application: ${recommendation.env}`,
                    `Recommended Enclosure: ${recommendation.enclosure}`,
                  ].join('\n')
                )
              }
            >
              Quote {ipCode} Enclosure →
            </button>
            <Link className="home-band-link" to="/nvent-hoffman-chennai">
              nVent HOFFMAN Enclosures →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function EnclosureCoolingCalculator({ onRequestQuote }) {
  const [heightMm, setHeightMm] = useState('1200');
  const [widthMm, setWidthMm] = useState('800');
  const [depthMm, setDepthMm] = useState('400');
  const [mounting, setMounting] = useState('wall');
  const [heatWatts, setHeatWatts] = useState('450');
  const [ambientC, setAmbientC] = useState('40');
  const [internalC, setInternalC] = useState('45');

  const result = useMemo(() => {
    const h = Math.max(0.2, (Number(heightMm) || 1200) / 1000);
    const w = Math.max(0.2, (Number(widthMm) || 800) / 1000);
    const d = Math.max(0.15, (Number(depthMm) || 400) / 1000);
    const qTotal = Math.max(0, Number(heatWatts) || 0);
    const tAmb = Number(ambientC) || 40;
    const tInt = Number(internalC) || 45;

    // IEC 60890 effective cooling surface area approximation
    let area = 1.8 * h * (w + d) + 1.4 * w * d;
    if (mounting === 'wall') area = 1.4 * w * (h + d) + 1.8 * d * h;
    if (mounting === 'bayed') area = 1.4 * w * (h + d) + 1.4 * d * h;

    const deltaT = tInt - tAmb;
    const kSteel = 5.5; // W / (m^2 * K) for painted sheet steel
    const passiveW = deltaT > 0 ? kSteel * area * deltaT : 0;
    const netCoolingW = Math.max(0, qTotal - passiveW);

    let mode = 'passive';
    let recommendation = 'Natural convection is sufficient — no active cooling required.';
    let airflowM3h = 0;

    if (deltaT <= 0 && qTotal > 0) {
      mode = 'ac';
      recommendation =
        'Enclosure Cooling Unit (Air Conditioner) required — ambient temperature equals or exceeds target internal temperature.';
    } else if (netCoolingW > 0) {
      mode = 'fan';
      airflowM3h = Math.ceil((3.1 * netCoolingW) / deltaT);
      recommendation = `Active ventilation recommended — Filter Fan (≥ ${airflowM3h} m³/h) or sealed Heat Exchanger / Cooling Unit for dusty/IP66 areas.`;
    }

    return { area, deltaT, passiveW, netCoolingW, airflowM3h, mode, recommendation };
  }, [heightMm, widthMm, depthMm, mounting, heatWatts, ambientC, internalC]);

  const quoteTitle = `Enclosure ${heightMm}×${widthMm}×${depthMm} mm Thermal Management`;
  const quoteDetails = [
    `Tool: Enclosure Cooling & Heat-Load Estimator (IEC 60890)`,
    `Dimensions (H×W×D): ${heightMm} × ${widthMm} × ${depthMm} mm (${mounting} mounting)`,
    `Internal Heat Load: ${heatWatts} W | Ambient: ${ambientC}°C | Target Internal: ${internalC}°C`,
    `Effective Surface Area: ${result.area.toFixed(2)} m² | Passive Dissipation: ${Math.round(result.passiveW)} W`,
    `Net Active Cooling Required: ${Math.round(result.netCoolingW)} W`,
    `Recommendation: ${result.recommendation}`,
  ].join('\n');

  return (
    <div className="tool-panel">
      <div className="tool-grid">
        <div className="tool-inputs">
          <div className="tool-row-3">
            <div>
              <label htmlFor="enc-h">Height (mm)</label>
              <input id="enc-h" type="number" value={heightMm} onChange={(e) => setHeightMm(e.target.value)} />
            </div>
            <div>
              <label htmlFor="enc-w">Width (mm)</label>
              <input id="enc-w" type="number" value={widthMm} onChange={(e) => setWidthMm(e.target.value)} />
            </div>
            <div>
              <label htmlFor="enc-d">Depth (mm)</label>
              <input id="enc-d" type="number" value={depthMm} onChange={(e) => setDepthMm(e.target.value)} />
            </div>
          </div>

          <div className="tool-row-2">
            <div>
              <label htmlFor="enc-mount">Mounting Style</label>
              <select id="enc-mount" value={mounting} onChange={(e) => setMounting(e.target.value)}>
                <option value="free">Free-Standing (all sides exposed)</option>
                <option value="wall">Wall-Mounted (back against wall)</option>
                <option value="bayed">Bayed / Suite (middle cabinet)</option>
              </select>
            </div>
            <div>
              <label htmlFor="enc-watts">Internal Heat Load (Watts)</label>
              <input id="enc-watts" type="number" min="0" value={heatWatts} onChange={(e) => setHeatWatts(e.target.value)} />
            </div>
          </div>

          <div className="tool-row-2">
            <div>
              <label htmlFor="enc-amb">Max Ambient Temp (°C)</label>
              <input id="enc-amb" type="number" value={ambientC} onChange={(e) => setAmbientC(e.target.value)} />
            </div>
            <div>
              <label htmlFor="enc-int">Max Allowed Internal Temp (°C)</label>
              <input id="enc-int" type="number" value={internalC} onChange={(e) => setInternalC(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="tool-results">
          <p className="catalog-eyebrow">THERMAL MANAGEMENT ESTIMATE (IEC 60890)</p>
          <div className="tool-stat-primary">
            <span>{Math.round(result.netCoolingW)} W</span>
            <small>Net Active Cooling Needed</small>
          </div>
          <div className="tool-stat-grid">
            <div className="tool-stat-box">
              <small>Effective Surface Area</small>
              <strong>{result.area.toFixed(2)} m²</strong>
            </div>
            <div className="tool-stat-box">
              <small>Passive Cabinet Dissipation</small>
              <strong>{Math.round(result.passiveW)} W</strong>
            </div>
            <div className="tool-stat-box tool-stat-box--full">
              <small>Recommendation</small>
              <strong>{result.recommendation}</strong>
            </div>
          </div>
          <p className="tool-disclaimer">
            Tip: For VFD panels in Chennai (38–42°C ambient), estimate ~3–4% of VFD kW as heat dissipation (e.g., 10 kW VFD ≈ 350W heat).
          </p>
          <div className="tool-result-actions">
            <button
              type="button"
              className="panel-quote-cta"
              onClick={() => onRequestQuote(quoteTitle, quoteDetails)}
            >
              Quote Enclosure &amp; Cooling →
            </button>
            <Link className="home-band-link" to="/enclosures">
              Browse Enclosures →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EngineeringTools() {
  const [activeTool, setActiveTool] = useState('motor');
  const [quoteModal, setQuoteModal] = useState(null);

  const openQuoteModal = (specTitle, specDetails) => {
    setQuoteModal({ specTitle, specDetails });
  };

  useEffect(() => {
    document.title = 'Free Industrial Engineering Calculators (Motor kW to Amps, IP Rating, Cooling) | Smart Drives Automation';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Free online calculators for electrical engineers and panel builders: 3-Phase Motor kW/HP to Amps & VFD sizing, IP Rating Decoder, and Enclosure Cooling Heat-Load Estimator by Smart Drives Automation, Chennai.'
      );
    }
  }, []);

  return (
    <>
      <main className="tools-page">
        <section className="catalog-shell">
          <header className="catalog-header">
            <p className="catalog-eyebrow">FREE INDUSTRIAL ENGINEER’S TOOLKIT</p>
            <h1>Sizing Calculators &amp; Reference Tools</h1>
            <p>
              Fast, practical electrical &amp; enclosure calculators built for plant engineers, OEMs, and panel builders.
              Calculate specs in seconds and request genuine OEM quotes directly.
            </p>
          </header>

          <div className="catalog-tabs" role="tablist" aria-label="Engineering calculators">
            <button
              type="button"
              role="tab"
              aria-selected={activeTool === 'motor'}
              className={activeTool === 'motor' ? 'is-active' : ''}
              onClick={() => setActiveTool('motor')}
            >
              Motor kW / HP → Amps
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTool === 'ip'}
              className={activeTool === 'ip' ? 'is-active' : ''}
              onClick={() => setActiveTool('ip')}
            >
              IP Rating Decoder
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTool === 'cooling'}
              className={activeTool === 'cooling' ? 'is-active' : ''}
              onClick={() => setActiveTool('cooling')}
            >
              Enclosure Cooling
            </button>
          </div>

          {activeTool === 'motor' && <MotorCalculator onRequestQuote={openQuoteModal} />}
          {activeTool === 'ip' && <IpRatingDecoder onRequestQuote={openQuoteModal} />}
          {activeTool === 'cooling' && <EnclosureCoolingCalculator onRequestQuote={openQuoteModal} />}
        </section>
      </main>
      {quoteModal && (
        <QuickQuoteModal
          specTitle={quoteModal.specTitle}
          specDetails={quoteModal.specDetails}
          onClose={() => setQuoteModal(null)}
        />
      )}
      <Footer />
    </>
  );
}
