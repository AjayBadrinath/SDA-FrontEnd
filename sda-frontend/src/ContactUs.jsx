import { Footer } from './Footer';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BomQuoteTab from './BomQuoteTab';

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

export default function ContactUs() {
  const succesfulSubmit = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedProduct = searchParams.get('product') || '';
  const activeMode = searchParams.get('mode') === 'bom' ? 'bom' : 'standard';
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

  const switchMode = (mode) => {
    const next = new URLSearchParams(searchParams);
    if (mode === 'bom') {
      next.set('mode', 'bom');
    } else {
      next.delete('mode');
    }
    setSearchParams(next, { replace: true });
  };

  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [message, setMessage] = useState(() =>
    requestedProduct
      ? `Hello Smart Drives Automation team,\n\nI would like to request a quote / more information regarding: ${requestedProduct}.`
      : ''
  );

  useEffect(() => {
    if (requestedProduct) {
      setMessage(
        `Hello Smart Drives Automation team,\n\nI would like to request a quote / more information regarding: ${requestedProduct}.`
      );
    }
  }, [requestedProduct]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!accessKey) {
      setSubmitError('Contact form is not configured yet. Please add VITE_WEB3FORMS_ACCESS_KEY in Vercel.');
      return;
    }

    const formData = new FormData(e.currentTarget);
    const firstName = String(formData.get('first_name') || '').trim();
    const lastName = String(formData.get('last_name') || '').trim();

    const payload = {
      access_key: accessKey,
      subject: requestedProduct
        ? `Quote Request: ${requestedProduct} — Smart Drives Automation`
        : 'New Enquiry — Smart Drives Automation',
      from_name: 'Smart Drives Automation Website',
      name: `${firstName} ${lastName}`.trim(),
      organization: String(formData.get('organization') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      ...(requestedProduct ? { product: requestedProduct } : {}),
      message: message.trim(),
      botcheck: Boolean(formData.get('botcheck')),
    };

    try {
      setSending(true);
      const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to send your enquiry right now. Please try again.');
      }
      succesfulSubmit('/submitted');
    } catch (err) {
      setSubmitError(err.message || 'Unable to send your enquiry right now. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className='contact-page flex flex-col z-0 justify-center'>
        <div className='mt-10'></div>

        <div className={`contact-card ${activeMode === 'bom' ? 'contact-card--wide' : ''} p-6 rounded-2xl shadow-[0_0_30px_aqua] z-0 m-auto mt-10 flex flex-col items-center`}>
          <div className="w-full mb-6 pb-5 border-b border-sky-200/20">
            <p className="catalog-eyebrow">GET IN TOUCH</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Contact Smart Drives Automation</h1>
            <p className="mt-2 text-sm text-slate-300">
              Direct email:{' '}
              <a href="mailto:badri@sdrives.in" className="text-teal-400 font-semibold underline">
                badri@sdrives.in
              </a>{' '}
              · Mon – Sat, 9:00 AM – 6:00 PM IST
            </p>
            <div className="contact-mode-tabs" role="tablist" aria-label="Enquiry type">
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'standard'}
                className={activeMode === 'standard' ? 'is-active' : ''}
                onClick={() => switchMode('standard')}
              >
                General Enquiry
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'bom'}
                className={activeMode === 'bom' ? 'is-active' : ''}
                onClick={() => switchMode('bom')}
              >
                AI Paste BOM / Quick RFQ ✨
              </button>
            </div>
          </div>
          {activeMode === 'bom' ? (
            <BomQuoteTab />
          ) : (
          <form className="w-full max-w-lg" onSubmit={onSubmit}>
            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
            {requestedProduct && (
              <div className="mb-6 rounded-lg border border-teal-400/40 bg-teal-950/60 px-4 py-3 text-sm text-teal-100">
                Requesting quote for: <strong>{requestedProduct}</strong>
              </div>
            )}
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-first-name">
                  First Name
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="first_name" id="grid-first-name" type="text" placeholder="Jane" required />
              </div>
              <div className="w-full md:w-1/2 px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-last-name">
                  Last Name
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="last_name" id="grid-last-name" type="text" placeholder="Doe" />
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="org">
                  Organization
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="organization" id="org" type="text" />
                <p className="text-gray-600 text-xs italic">Your Company Name</p>
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="phone">
                  Phone Number
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="phone" id="phone" type="tel" />
                <p className="text-gray-600 text-xs italic">Your Company Phone Number</p>
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="email">
                  E-mail
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="email" id="email" type="email" required />
                <p className="text-gray-600 text-xs italic">Format org/name@domain.com</p>
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="message">
                  Message
                </label>
                <textarea
                  className="no-resize appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500 h-48 resize-none"
                  name="message"
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
                <p className="text-gray-600 text-xs italic">Any Enquiry Pls Feel Free to Drop in</p>
              </div>
            </div>
            {submitError && <p className="text-red-500 text-sm mb-4">{submitError}</p>}
            <div className="md:flex md:items-center">
              <div className="md:w-1/3">
                <button className="shadow bg-teal-400 hover:bg-teal-500 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded disabled:opacity-60" type="submit" disabled={sending}>
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </div>
              <div className="md:w-2/3"></div>
            </div>
          </form>
          )}
        </div>

        <div className="contact-map-card">
          <div className="contact-map-header">
            <div>
              <p className="catalog-eyebrow">OUR LOCATION</p>
              <h2>Visit Smart Drives Automation</h2>
              <p>Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai - 600 080</p>
            </div>
            <a
              href="https://maps.app.goo.gl/3Z5DFrUe7QdRw83e6"
              target="_blank"
              rel="noopener noreferrer"
              className="panel-quote-cta"
            >
              Open in Google Maps ↗
            </a>
          </div>
          <div className="contact-map-frame">
            <iframe
              title="Smart Drives Automation Location"
              src="https://maps.google.com/maps?q=13.1112259,80.1870469(Smart%20Drives%20Automation)&z=15&output=embed"
              width="100%"
              height="360"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        <br />
        <hr />
        <Footer />
      </div>
    </>
  );
}
