import { Footer } from './Footer';
import { useState, useRef, useEffect } from 'react';
import emailjs from 'emailjs-com';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function ContactUs() {
  const succesfulSubmit = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedProduct = searchParams.get('product') || '';
  const form = useRef();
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

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    setSending(true);
    emailjs.sendForm('service_s1dcjcf', 'template_p90es18', form.current, 'JenjWX8WP8BxxQWOB').then(
      () => {
        setSending(false);
        succesfulSubmit('/submitted');
      },
      () => {
        setSending(false);
        setSubmitError('Unable to send your enquiry right now. Please try again.');
      }
    );
  };

  return (
    <>
      <div className='contact-page flex flex-col z-0 justify-center'>
        <div className='mt-10'></div>

        <div className="contact-card p-4 rounded-2xl shadow-[0_0_30px_aqua] z-0 m-auto mt-10 flex justify-center items-center">
          <form ref={form} className="w-full max-w-lg" onSubmit={onSubmit}>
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
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name='Fn' id="grid-first-name" type="text" placeholder="Jane" required />
              </div>
              <div className="w-full md:w-1/2 px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-last-name">
                  Last Name
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name='ln' id="grid-last-name" type="text" placeholder="Doe" />
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="org">
                  Organization
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="og" id="org" type="text" />
                <p className="text-gray-600 text-xs italic">Your Company Name</p>
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="phone">
                  Phone Number
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="ph" id="phone" type="tel" />
                <p className="text-gray-600 text-xs italic">Your Company Phone Number</p>
              </div>
            </div>
            <div className="flex flex-wrap -mx-3 mb-6">
              <div className="w-full px-3">
                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="email">
                  E-mail
                </label>
                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" name="em" id="email" type="email" required />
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
                  name='mg'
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
        </div>

        <br />
        <br />
        <hr />
        <Footer />
      </div>
    </>
  );
}
