import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaBolt, FaCommentDots, FaPaperPlane, FaRedo, FaTimes, FaWhatsapp } from 'react-icons/fa';
import { BLOG_API_URL } from './blogApi';
import { getRecaptchaToken } from './recaptcha';

const WELCOME_MESSAGE = {
  id: 'welcome',
  text: 'Hi! I’m the **SDA Assistant**. Ask me anything about Smart Drives Automation — products, brands, datasheets, blogs, or our Chennai office — and I’ll guide you right to the page you need.',
  isUser: false,
  timestamp: new Date().toISOString(),
};

const QUICK_PROMPTS = [
  'Show me nVent enclosures',
  'What brands do you distribute?',
  'Where is your office located?',
  'Show latest blogs',
];

function renderInlineFormatted(text, keyPrefix, onNavigate) {
  const tokenRegex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3].trim();
      const isInternal = href.startsWith('/');
      if (isInternal) {
        parts.push(
          <Link
            key={`${keyPrefix}-link-${idx++}`}
            to={href}
            onClick={onNavigate}
            className="sda-chat-link"
          >
            {label}
          </Link>
        );
      } else {
        parts.push(
          <a
            key={`${keyPrefix}-ext-${idx++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="sda-chat-link"
          >
            {label} ↗
          </a>
        );
      }
    } else if (match[4]) {
      parts.push(<strong key={`${keyPrefix}-b-${idx++}`}>{match[4]}</strong>);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function FormattedMessage({ text, onNavigate }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="sda-chat-text">
      {lines.map((line, i) => (
        <div key={i} className={line.trim() === '' ? 'sda-chat-spacer' : undefined}>
          {renderInlineFormatted(line, `l${i}`, onNavigate)}
        </div>
      ))}
    </div>
  );
}

const ChatBot = () => {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  const sendText = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const newMessage = {
      id: Date.now(),
      text: trimmed,
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    const history = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ text: m.text, isUser: m.isUser }));

    setMessages((prev) => [...prev, newMessage]);
    setInputMessage('');
    setError('');

    try {
      setIsTyping(true);
      const recaptchaToken = await getRecaptchaToken('chat');
      const res = await fetch(`${BLOG_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: trimmed, history, recaptchaToken }),
      });
      const data = await res.json();
      if (!res.ok || !data.response) {
        throw new Error(data.error || 'Unable to get a response.');
      }
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: data.response,
          isUser: false,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendText(inputMessage);
  };

  const handleReset = () => {
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date().toISOString() }]);
    setError('');
  };

  const handleNavigateFromChat = () => {
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  return (
    <div className="sda-chat-root">
      {!isOpen && (
        <div className="sda-chat-launchers">
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent('Hello Smart Drives Automation, I would like to enquire about your products.')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="sda-chat-wa-btn"
            >
              <FaWhatsapp size={24} />
            </a>
          )}
          <button
            type="button"
            className="sda-chat-fab"
            aria-label="Open SDA Assistant"
            onClick={() => setIsOpen(true)}
          >
            <span className="sda-chat-fab-dot" aria-hidden="true" />
            <FaCommentDots size={20} />
            <span className="sda-chat-fab-label">Ask SDA AI</span>
          </button>
        </div>
      )}

      {isOpen && (
        <section className="sda-chat-window" aria-label="SDA Assistant">
          <header className="sda-chat-header">
            <div className="sda-chat-header-id">
              <div className="sda-chat-avatar" aria-hidden="true">
                <FaBolt size={15} />
              </div>
              <div>
                <div className="sda-chat-title-row">
                  <h2>SDA Assistant</h2>
                  <span className="sda-chat-online" title="Online" />
                </div>
                <p>Live Catalogue &amp; Site Guide</p>
              </div>
            </div>
            <div className="sda-chat-header-actions">
              <button
                type="button"
                className="sda-chat-icon-btn"
                title="Reset conversation"
                aria-label="Reset conversation"
                onClick={handleReset}
              >
                <FaRedo size={12} />
              </button>
              <button
                type="button"
                className="sda-chat-icon-btn"
                title="Close chat"
                aria-label="Close chat"
                onClick={() => setIsOpen(false)}
              >
                <FaTimes size={15} />
              </button>
            </div>
          </header>

          <div className="sda-chat-body">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`sda-chat-row ${message.isUser ? 'is-user' : 'is-bot'}`}
              >
                <div className={`sda-chat-bubble ${message.isUser ? 'is-user' : 'is-bot'}`}>
                  <FormattedMessage text={message.text} onNavigate={handleNavigateFromChat} />
                  <time className="sda-chat-time">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </div>
              </div>
            ))}

            {messages.length === 1 && !isTyping && (
              <div className="sda-chat-prompts">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="sda-chat-prompt-chip"
                    onClick={() => sendText(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {isTyping && (
              <div className="sda-chat-row is-bot">
                <div className="sda-chat-bubble is-bot sda-chat-typing" aria-label="SDA Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {error && (
              <div className="sda-chat-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
                  ×
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="sda-chat-footer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="sda-chat-input"
              placeholder="Ask about products, brands, or pages…"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              maxLength={500}
              disabled={isTyping}
            />
            <button
              type="submit"
              className="sda-chat-send"
              aria-label="Send message"
              disabled={!inputMessage.trim() || isTyping}
            >
              <FaPaperPlane size={14} />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

export default ChatBot;
