const SITE_KEY = (import.meta.env.VITE_RECAPTCHA_SITE_KEY || '').trim();

let scriptPromise = null;

    function injectScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve(window.grecaptcha || null);
        script.onerror = () => {
          script.remove();
          reject(new Error(`Failed to load ${src}`));
        };
        document.head.appendChild(script);
      });
    }

    function loadRecaptchaScript() {
      if (!SITE_KEY) return Promise.resolve(null);
      if (window.grecaptcha?.execute) return Promise.resolve(window.grecaptcha);
      if (scriptPromise) return scriptPromise;

      const encoded = encodeURIComponent(SITE_KEY);
      scriptPromise = injectScript(`https://www.google.com/recaptcha/api.js?render=${encoded}`)
        .catch(() => injectScript(`https://www.recaptcha.net/recaptcha/api.js?render=${encoded}`))
        .catch(() => {
          scriptPromise = null;
          throw new Error('Could not load reCAPTCHA. If you use an ad-blocker or Brave Shields, please allow reCAPTCHA and try again.');
        });

      return scriptPromise;
    }

    export async function getRecaptchaToken(action) {
      if (!SITE_KEY) return null;
      const grecaptcha = await loadRecaptchaScript();
      if (!grecaptcha) return null;
      return new Promise((resolve) => {
        grecaptcha.ready(() => {
          grecaptcha
            .execute(SITE_KEY, { action })
            .then(resolve)
            .catch(() => resolve(null));
        });
      });
    }
