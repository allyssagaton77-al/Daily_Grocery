import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import ErrorAlert from '../components/ErrorAlert';
import { askAssistant } from '../api/ai';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatPrice } from '../utils/currency';

const messageId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const SUGGESTIONS = [
  'How much are apples?',
  'Do you have fresh milk?',
  'What fruits do you have?',
  'I need something for a healthy breakfast',
];

const GREETING = {
  id: 'greeting',
  role: 'assistant',
  text: 'Hi! Ask me about prices, products, or categories. I answer using our store catalog, so I won’t guess.',
};

export default function AIAssistant() {
  const navigate = useNavigate();
  const { online } = useNetworkStatus();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([GREETING]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fallback, setFallback] = useState(false);
  const endRef = useRef(null);
  const controllerRef = useRef(null);
  const lastQueryRef = useRef('');

  const runQuery = async (rawText) => {
    const text = String(rawText || '').trim().slice(0, 280);
    if (!text || !online || loading) return;

    lastQueryRef.current = text;
    setMessages((prev) => [...prev, { id: messageId(), role: 'user', text }]);
    setQuery('');
    setError(null);
    setFallback(false);
    setLoading(true);
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const { data } = await askAssistant(text, controller.signal);
      // Prices/stock come ONLY from verified DB records in the API response.
      setMessages((prev) => [
        ...prev,
        {
          id: messageId(),
          role: 'assistant',
          text: String(data?.answer || data?.message || 'Here are some fresh picks for you.'),
          products: data?.products || [],
          source: data?.source === 'ai'
            ? (data?.grounded ? 'AI + verified catalog' : 'AI answer')
            : data?.degraded
              ? 'Catalog fallback · AI busy'
              : 'Verified store info',
        },
      ]);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(err);
      if (err.status === 503 || err.code === 'AI_UNAVAILABLE') setFallback(true);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    runQuery(query);
  };

  const clearChat = () => {
    controllerRef.current?.abort();
    setMessages([GREETING]);
    setError(null);
    setFallback(false);
    setLoading(false);
    setQuery('');
  };

  return (
    <div className="page ai-page">
      <section className="ai-intro">
        <div className="ai-header-row">
          <span className="pill"><Icon name="sparkles" size={14} /> AI-Assisted</span>
          <button className="text-button" onClick={clearChat} disabled={loading}>
            <Icon name="trash" size={14} /> Clear chat
          </button>
        </div>
        <h1>Ask me anything about the store</h1>
        <p>Ask for prices, availability, or recipe ideas. Every answer comes from our real product catalog — no invented items or prices.</p>
        <div className="notice subtle"><Icon name="lock" size={15} /> Your query goes to our own backend — never directly to an AI provider.</div>
      </section>

      <div className="ai-suggestions">
        <span className="muted tiny">Quick prompts</span>
        <div className="chip-row wrap">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              className="chip"
              disabled={!online || loading}
              onClick={() => runQuery(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {!online && (
        <div className="notice"><Icon name="offline" size={16} /> The AI assistant needs a connection. Browse cached products instead.</div>
      )}

      <div className="chat-list" aria-live="polite">
        {messages.map((message) => (
          <article key={message.id} className={`chat-message ${message.role}`}>
            {message.role === 'assistant' && <span className="avatar"><Icon name="sparkles" size={16} /></span>}
            <div className="bubble">
              {message.role === 'assistant' && (
                <span className="ai-label">{message.source || 'AI-Assisted · verified products'}</span>
              )}
              <p>{message.text}</p>
              {message.products?.length > 0 && (
                <>
                  <span className="ai-products-label">Verified catalog</span>
                  <div className="ai-product-chips">
                    {message.products.slice(0, 4).map((product) => (
                      <Link className="ai-product-chip" to={`/products/${product.id}`} key={product.id}>
                        {product.name}<span>{formatPrice(product.price)}{product.unit ? `/${product.unit}` : ''}</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </article>
        ))}
        {loading && (
          <div className="chat-message assistant">
            <span className="avatar"><Icon name="sparkles" size={16} /></span>
            <div className="bubble typing" aria-label="Assistant is thinking">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <ErrorAlert
        error={error}
        onRetry={() => {
          setError(null);
          setFallback(false);
          runQuery(lastQueryRef.current);
        }}
      />

      {fallback && (
        <div className="fallback-box">
          <strong>Switch to keyword search</strong>
          <p>The AI service is down, but you can still find items in the catalog.</p>
          <button className="button" onClick={() => navigate('/products')}>Browse all products</button>
        </div>
      )}

      <form className="chat-composer" onSubmit={submit}>
        <label className="sr-only" htmlFor="ai-query">Ask the assistant</label>
        <input
          id="ai-query"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, 280))}
          placeholder="e.g. How much are apples?"
          maxLength={280}
          disabled={!online || loading}
          title={!online ? 'Requires an internet connection' : undefined}
        />
        <span className="char-count">{query.length}/280</span>
        <button className="button" type="submit" disabled={!online || loading || !query.trim()} aria-label="Send question">
          <Icon name="next" size={18} />
        </button>
      </form>
    </div>
  );
}
