import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/system';
import { FaPaperPlane, FaCommentDots, FaTimes, FaWhatsapp } from 'react-icons/fa';
import { BLOG_API_URL } from './blogApi';
import { getRecaptchaToken } from './recaptcha';

const MessageContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ theme, isUser }) => ({
  display: 'flex',
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(1.25),
}));

const MessageBubble = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ theme, isUser }) => ({
  padding: theme.spacing(1.1, 1.5),
  maxWidth: '86%',
  borderRadius: theme.spacing(1.5),
  backgroundColor: isUser ? '#0f766e' : '#123653',
  color: '#f8fafc',
}));

const Timestamp = styled(Typography)(({ theme }) => ({
  fontSize: '0.7rem',
  color: '#94a3b8',
  marginTop: theme.spacing(0.5),
  display: 'block',
}));

const TypingIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1),
  color: '#b8cce0',
}));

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
            style={{
              color: '#5eead4',
              fontWeight: 700,
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            }}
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
            style={{
              color: '#5eead4',
              fontWeight: 700,
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            }}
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
    <Box sx={{ fontSize: '0.875rem', lineHeight: 1.55, wordBreak: 'break-word' }}>
      {lines.map((line, i) => (
        <Box key={i} sx={{ minHeight: line.trim() === '' ? '0.5rem' : 'auto' }}>
          {renderInlineFormatted(line, `l${i}`, onNavigate)}
        </Box>
      ))}
    </Box>
  );
}

const ChatBot = () => {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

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

    setMessages((prevMessages) => [...prevMessages, newMessage]);
    setInputMessage('');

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
      setMessages((prevMessages) => [
        ...prevMessages,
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

  const handleSendMessage = () => sendText(inputMessage);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleNavigateFromChat = () => {
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  return (
    <div>
      {!isOpen && (
        <Box
          sx={{
            position: 'fixed',
            bottom: { xs: 14, sm: 22 },
            right: { xs: 14, sm: 22 },
            zIndex: 1500,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25,
            alignItems: 'center',
          }}
        >
          {whatsappNumber && (
            <IconButton
              component="a"
              href={`https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent('Hello Smart Drives Automation, I would like to enquire about your products.')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              sx={{
                bgcolor: '#16a34a',
                color: '#ffffff',
                width: 50,
                height: 50,
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                '&:hover': { bgcolor: '#15803d' },
              }}
            >
              <FaWhatsapp size={26} />
            </IconButton>
          )}
          <IconButton
            aria-label="Open SDA Assistant"
            sx={{
              bgcolor: '#0f766e',
              color: '#ffffff',
              width: 54,
              height: 54,
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              '&:hover': { bgcolor: '#0d9488' },
            }}
            onClick={() => setIsOpen(true)}
          >
            <FaCommentDots size={24} />
          </IconButton>
        </Box>
      )}
      {isOpen && (
        <Container
          maxWidth="sm"
          sx={{
            position: 'fixed',
            bottom: { xs: 12, sm: 20 },
            right: { xs: 12, sm: 20 },
            width: { xs: 'calc(100vw - 24px)', sm: '390px' },
            height: { xs: 'min(76svh, 500px)', sm: '490px' },
            p: 0,
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            borderRadius: 2.5,
            overflow: 'hidden',
            border: '1px solid rgba(125, 211, 252, 0.28)',
            zIndex: 1500,
          }}
        >
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: '#061525',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2,
                py: 1.25,
                bgcolor: '#0a243b',
                borderBottom: '1px solid rgba(125, 211, 252, 0.2)',
              }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ color: '#f8fafc', fontWeight: 700, lineHeight: 1.2 }}>
                  SDA Assistant
                </Typography>
                <Typography variant="caption" sx={{ color: '#2dd4bf' }}>
                  Smart Drives Automation · Live Site Guide
                </Typography>
              </Box>
              <IconButton
                aria-label="Close chat"
                sx={{ color: '#b8cce0' }}
                onClick={() => setIsOpen(false)}
              >
                <FaTimes size={16} />
              </IconButton>
            </Box>
            <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 1.5, sm: 2 } }}>
              {messages.map((message) => (
                <MessageContainer key={message.id} isUser={message.isUser}>
                  <MessageBubble isUser={message.isUser}>
                    <FormattedMessage text={message.text} onNavigate={handleNavigateFromChat} />
                    <Timestamp variant="caption">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Timestamp>
                  </MessageBubble>
                </MessageContainer>
              ))}
              {messages.length === 1 && !isTyping && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendText(q)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '9999px',
                        border: '1px solid rgba(45, 212, 191, 0.45)',
                        background: 'rgba(15, 118, 110, 0.2)',
                        color: '#99f6e4',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </Box>
              )}
              {isTyping && (
                <TypingIndicator>
                  <CircularProgress size={16} sx={{ mr: 1, color: '#2dd4bf' }} />
                  <Typography variant="body2">SDA Assistant is typing…</Typography>
                </TypingIndicator>
              )}
              <div ref={messagesEndRef} />
            </Box>
            <Box
              component="form"
              sx={{
                p: { xs: 1, sm: 1.5 },
                backgroundColor: '#0a243b',
                borderTop: '1px solid rgba(125, 211, 252, 0.2)',
              }}
              onSubmit={(e) => e.preventDefault()}
            >
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Ask about products, brands, or pages…"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                inputProps={{ maxLength: 500 }}
                InputProps={{
                  endAdornment: (
                    <Button
                      color="primary"
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || isTyping}
                      sx={{ minWidth: 42, height: 36, px: 1.5 }}
                    >
                      <FaPaperPlane />
                    </Button>
                  ),
                }}
              />
            </Box>
          </Box>
          <Snackbar
            open={!!error}
            autoHideDuration={6000}
            onClose={() => setError(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
              {error}
            </Alert>
          </Snackbar>
        </Container>
      )}
    </div>
  );
};

export default ChatBot;
