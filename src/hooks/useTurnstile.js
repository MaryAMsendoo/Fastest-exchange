import { useEffect, useRef, useState } from 'react';

const useTurnstile = (siteKey) => {
  const [token, setToken] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState('');
  const widgetIdRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const checkTurnstile = () => {
      if (window.turnstile) {
        setIsReady(true);
        return true;
      }
      return false;
    };

    if (checkTurnstile()) {
      return;
    }

    const script = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
    if (script) {
      script.addEventListener('load', () => {
        setIsReady(true);
      });
      script.addEventListener('error', () => {
        setError('Failed to load CAPTCHA script');
      });
    }

    const interval = setInterval(() => {
      if (checkTurnstile()) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const renderWidget = (container, callback) => {
    if (!window.turnstile) {
      setError('Turnstile not loaded. Please refresh the page.');
      return;
    }

    if (!siteKey || !siteKey.startsWith('0x4')) {
      setError('Invalid site key configuration');
      return;
    }

    if (!container) {
      setError('Container not found');
      return;
    }

    try {
      // For invisible mode, create a hidden container
      const hiddenContainer = document.createElement('div');
      hiddenContainer.style.display = 'none';
      document.body.appendChild(hiddenContainer);

      widgetIdRef.current = window.turnstile.render(hiddenContainer, {
        sitekey: siteKey,
        callback: (tkn) => {
          setToken(tkn);
          setError('');
          if (callback) callback(tkn);
          // Clean up hidden container
          document.body.removeChild(hiddenContainer);
        },
        'error-callback': (errorCode) => {
          let errorMessage = 'Security verification failed';
          
          // Specific error codes
          switch(errorCode) {
            case '400020':
              errorMessage = 'Invalid site key or domain configuration';
              break;
            case '400021':
              errorMessage = 'Invalid or expired site key';
              break;
            case '400022':
              errorMessage = 'Invalid widget ID';
              break;
            default:
              errorMessage = `Security verification failed (Code: ${errorCode})`;
          }
          
          setError(errorMessage);
          console.error('Turnstile error:', errorCode);
          
          // Clean up hidden container on error too
          if (document.body.contains(hiddenContainer)) {
            document.body.removeChild(hiddenContainer);
          }
        },
        theme: 'auto',
        size: 'invisible',
      });

      // Store container reference for cleanup
      containerRef.current = hiddenContainer;

    } catch (err) {
      setError('Failed to initialize security verification');
      console.error('Turnstile render error:', err);
    }
  };

  const execute = () => {
    if (window.turnstile && widgetIdRef.current) {
      window.turnstile.execute(widgetIdRef.current);
    }
  };

  const reset = () => {
    if (window.turnstile && widgetIdRef.current) {
      window.turnstile.reset(widgetIdRef.current);
      setToken('');
      setError('');
    }
  };

  const remove = () => {
    if (window.turnstile && widgetIdRef.current) {
      window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
      setToken('');
      setError('');
    }
    // Clean up hidden container
    if (containerRef.current && document.body.contains(containerRef.current)) {
      document.body.removeChild(containerRef.current);
    }
  };

  return {
    token,
    isReady,
    error,
    containerRef,
    renderWidget,
    execute,
    reset,
    remove,
  };
};

export default useTurnstile;