
import { useCallback, useEffect, useRef, useState } from 'react';

const API_URL = 'http://localhost:5000/api/messages';

export default function StudentChat() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);
  const token = localStorage.getItem('token');

  const fetchMessages = useCallback(async () => {
    if (!token) {
      setError('Please login to continue.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load messages');
      }

      const chatMessages = data.messages || [];
      setMessages(chatMessages);

      // Mark messages received by the student as read
      const hasUnreadMessages = chatMessages.some(
        (msg) => msg.sender?.role === 'admin' && !msg.isRead
      );

      if (hasUnreadMessages) {
        await fetch(`${API_URL}/read`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMessages((previous) =>
          previous.map((msg) =>
            msg.sender?.role === 'admin'
              ? { ...msg, isRead: true }
              : msg
          )
        );
      }

      setError('');
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);

    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    const messageText = newMessage.trim();

    if (!messageText || sending) return;

    if (!token) {
      setError('Please login again.');
      return;
    }

    try {
      setSending(true);
      setError('');

      const response = await fetch(`${API_URL}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: messageText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Message could not be sent');
      }

      setNewMessage('');
      await fetchMessages();
    } catch (err) {
      setError(err.message || 'Message sending failed');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.heading}>Messages</h2>
          <p style={styles.subtitle}>
            Communicate with the TAiM Admin team
          </p>
        </div>
        <div style={styles.status}>
          <span style={styles.statusDot}></span>
          Admin Support
        </div>
      </div>

      <div style={styles.chatCard}>
        <div style={styles.chatHeader}>
          <div style={styles.avatar}>A</div>
          <div>
            <h3 style={styles.adminName}>TAiM Admin</h3>
            <p style={styles.onlineText}>Support conversation</p>
          </div>
        </div>

        <div style={styles.messageArea}>
          {loading ? (
            <p style={styles.infoText}>Loading messages...</p>
          ) : messages.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>💬</div>
              <h3>No messages yet</h3>
              <p>Send a message to start a conversation with Admin.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isStudent = msg.sender?.role === 'student';

              return (
                <div
                  key={msg._id}
                  style={{
                    ...styles.messageRow,
                    justifyContent: isStudent ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      ...styles.messageBubble,
                      ...(isStudent
                        ? styles.studentBubble
                        : styles.adminBubble),
                    }}
                  >
                    <p style={styles.messageText}>{msg.message}</p>

                    <div style={styles.messageMeta}>
                      <span>{formatTime(msg.createdAt)}</span>
                      {isStudent && (
                        <span style={styles.readStatus}>
                          {msg.isRead ? '✓✓ Read' : '✓ Sent'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          <div ref={chatEndRef}></div>
        </div>

        {error && (
          <p style={styles.error}>{error}</p>
        )}

        <form onSubmit={handleSendMessage} style={styles.inputArea}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            style={styles.input}
            disabled={sending}
          />

          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            style={{
              ...styles.sendButton,
              opacity: !newMessage.trim() || sending ? 0.6 : 1,
            }}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    width: '100%',
    padding: '20px',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
  },
  heading: {
    margin: 0,
    fontSize: '25px',
    color: '#1e293b',
  },
  subtitle: {
    margin: '6px 0 0',
    color: '#64748b',
    fontSize: '14px',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#475569',
    fontSize: '13px',
  },
  statusDot: {
    width: '9px',
    height: '9px',
    borderRadius: '50%',
    background: '#22c55e',
  },
  chatCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  chatHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 20px',
    borderBottom: '1px solid #e2e8f0',
  },
  avatar: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    background: '#2563eb',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  adminName: {
    margin: 0,
    fontSize: '15px',
    color: '#1e293b',
  },
  onlineText: {
    margin: '4px 0 0',
    fontSize: '12px',
    color: '#64748b',
  },
  messageArea: {
    height: '430px',
    overflowY: 'auto',
    padding: '20px',
    background: '#f8fafc',
  },
  infoText: {
    textAlign: 'center',
    color: '#64748b',
    padding: '30px',
  },
  emptyState: {
    textAlign: 'center',
    color: '#64748b',
    padding: '100px 15px',
  },
  emptyIcon: {
    fontSize: '38px',
    marginBottom: '10px',
  },
  messageRow: {
    display: 'flex',
    marginBottom: '15px',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: '11px 14px',
    borderRadius: '12px',
    overflowWrap: 'anywhere',
  },
  studentBubble: {
    background: '#2563eb',
    color: '#fff',
    borderBottomRightRadius: '3px',
  },
  adminBubble: {
    background: '#fff',
    color: '#1e293b',
    border: '1px solid #e2e8f0',
    borderBottomLeftRadius: '3px',
  },
  messageText: {
    margin: 0,
    fontSize: '14px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap',
  },
  messageMeta: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    marginTop: '7px',
    fontSize: '10px',
    opacity: 0.8,
  },
  readStatus: {
    fontWeight: '600',
  },
  error: {
    color: '#dc2626',
    fontSize: '13px',
    padding: '0 16px',
  },
  inputArea: {
    display: 'flex',
    gap: '10px',
    padding: '15px',
    borderTop: '1px solid #e2e8f0',
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: '12px 14px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    outline: 'none',
    fontSize: '14px',
  },
  sendButton: {
    padding: '0 22px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
};
