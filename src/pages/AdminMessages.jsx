
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const API_URL = 'http://localhost:5000/api/messages';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);
  const token = localStorage.getItem('token');

  const students = useMemo(() => {
    const studentMap = new Map();

    messages.forEach((msg) => {
      const student =
        msg.sender?.role === 'student' ? msg.sender :
        msg.recipient?.role === 'student' ? msg.recipient :
        null;

      if (!student?._id) return;

      const existing = studentMap.get(student._id);

      if (!existing || new Date(msg.createdAt) > new Date(existing.createdAt)) {
        studentMap.set(student._id, {
          ...student,
          lastMessage: msg.message,
          createdAt: msg.createdAt,
        });
      }
    });

    return Array.from(studentMap.values()).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [messages]);

  const selectedStudent = students.find(
    (student) => student._id === selectedStudentId
  );

  const conversation = useMemo(() => {
    if (!selectedStudentId) return [];

    return messages.filter(
      (msg) =>
        msg.sender?._id === selectedStudentId ||
        msg.recipient?._id === selectedStudentId
    );
  }, [messages, selectedStudentId]);

  const fetchMessages = useCallback(async () => {
    if (!token) {
      setError('Please login again.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load messages');
      }

      const receivedMessages = data.messages || [];
      setMessages(receivedMessages);

      // Select the first available student conversation
      if (!selectedStudentId && receivedMessages.length > 0) {
        const firstStudentMessage = receivedMessages.find(
          (msg) => msg.sender?.role === 'student' ||
                   msg.recipient?.role === 'student'
        );

        const studentId =
          firstStudentMessage?.sender?.role === 'student'
            ? firstStudentMessage.sender._id
            : firstStudentMessage?.recipient?._id;

        if (studentId) {
          setSelectedStudentId(studentId);
        }
      }

      setError('');
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [token, selectedStudentId]);

  useEffect(() => {
    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);

    return () => clearInterval(interval);
  }, [fetchMessages]);

  // Mark selected student's messages as read
  useEffect(() => {
    if (!selectedStudentId || !token) return;

    const hasUnread = conversation.some(
      (msg) => msg.sender?._id === selectedStudentId && !msg.isRead
    );

    if (!hasUnread) return;

    const markAsRead = async () => {
      try {
        await fetch(`${API_URL}/read`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMessages((previous) =>
          previous.map((msg) =>
            msg.sender?._id === selectedStudentId
              ? { ...msg, isRead: true }
              : msg
          )
        );
      } catch (err) {
        console.error('Unable to mark messages as read:', err);
      }
    };

    markAsRead();
  }, [selectedStudentId, conversation, token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  const handleReply = async (e) => {
    e.preventDefault();

    const messageText = newMessage.trim();

    if (!messageText || !selectedStudentId || sending) return;

    try {
      setSending(true);
      setError('');

      const response = await fetch(
        `${API_URL}/reply/${selectedStudentId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: messageText,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Reply could not be sent');
      }

      setNewMessage('');
      await fetchMessages();
    } catch (err) {
      setError(err.message || 'Reply sending failed');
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
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.title}>Student Messages</h2>
          <p style={styles.subtitle}>
            View student conversations and provide support
          </p>
        </div>
      </div>

      <div style={styles.chatLayout}>
        {/* Student List */}
        <div style={styles.studentPanel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Conversations</h3>
            <span style={styles.count}>{students.length}</span>
          </div>

          {loading ? (
            <p style={styles.info}>Loading students...</p>
          ) : students.length === 0 ? (
            <p style={styles.info}>No student messages yet.</p>
          ) : (
            students.map((student) => {
              const unreadCount = messages.filter(
                (msg) =>
                  msg.sender?._id === student._id &&
                  !msg.isRead
              ).length;

              return (
                <button
                  type="button"
                  key={student._id}
                  onClick={() => setSelectedStudentId(student._id)}
                  style={{
                    ...styles.studentItem,
                    ...(selectedStudentId === student._id
                      ? styles.selectedStudent
                      : {}),
                  }}
                >
                  <div style={styles.studentAvatar}>
                    {student.name?.charAt(0)?.toUpperCase() || 'S'}
                  </div>

                  <div style={styles.studentDetails}>
                    <strong style={styles.studentName}>
                      {student.name || 'Student'}
                    </strong>
                    <span style={styles.lastMessage}>
                      {student.lastMessage}
                    </span>
                  </div>

                  {unreadCount > 0 && (
                    <span style={styles.unreadBadge}>
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Chat Window */}
        <div style={styles.chatPanel}>
          {selectedStudent ? (
            <>
              <div style={styles.chatHeader}>
                <div style={styles.studentAvatar}>
                  {selectedStudent.name?.charAt(0)?.toUpperCase() || 'S'}
                </div>

                <div>
                  <h3 style={styles.studentName}>
                    {selectedStudent.name}
                  </h3>
                  <p style={styles.studentEmail}>
                    {selectedStudent.email}
                  </p>
                </div>
              </div>

              <div style={styles.messageArea}>
                {conversation.map((msg) => {
                  const isAdmin = msg.sender?.role === 'admin';

                  return (
                    <div
                      key={msg._id}
                      style={{
                        ...styles.messageRow,
                        justifyContent: isAdmin ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <div
                        style={{
                          ...styles.messageBubble,
                          ...(isAdmin
                            ? styles.adminBubble
                            : styles.studentBubble),
                        }}
                      >
                        <p style={styles.messageText}>{msg.message}</p>

                        <div style={styles.messageMeta}>
                          <span>{formatTime(msg.createdAt)}</span>

                          {isAdmin && (
                            <span>
                              {msg.isRead ? '✓✓ Read' : '✓ Sent'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div ref={chatEndRef}></div>
              </div>

              {error && <p style={styles.error}>{error}</p>}

              <form onSubmit={handleReply} style={styles.inputArea}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Reply to student..."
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
            </>
          ) : (
            <div style={styles.emptyChat}>
              <div style={{ fontSize: '40px' }}>💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a student from the conversation list.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: '20px',
    width: '100%',
    boxSizing: 'border-box',
  },
  pageHeader: {
    marginBottom: '20px',
  },
  title: {
    margin: 0,
    color: '#1e293b',
    fontSize: '25px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
    marginTop: '6px',
  },
  chatLayout: {
    display: 'grid',
    gridTemplateColumns: 'minmax(220px, 300px) minmax(0, 1fr)',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    minHeight: '560px',
  },
  studentPanel: {
    borderRight: '1px solid #e2e8f0',
    minWidth: 0,
  },
  panelHeader: {
    padding: '18px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e2e8f0',
  },
  panelTitle: {
    margin: 0,
    fontSize: '16px',
    color: '#1e293b',
  },
  count: {
    background: '#eff6ff',
    color: '#2563eb',
    padding: '4px 9px',
    borderRadius: '20px',
    fontSize: '12px',
  },
  info: {
    padding: '20px',
    color: '#64748b',
    fontSize: '13px',
  },
  studentItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '14px',
    border: 'none',
    borderBottom: '1px solid #f1f5f9',
    background: '#fff',
    cursor: 'pointer',
    textAlign: 'left',
  },
  selectedStudent: {
    background: '#eff6ff',
  },
  studentAvatar: {
    width: '40px',
    height: '40px',
    flexShrink: 0,
    borderRadius: '50%',
    background: '#2563eb',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
  },
  studentDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    minWidth: 0,
    flex: 1,
  },
  studentName: {
    fontSize: '13px',
    color: '#1e293b',
  },
  lastMessage: {
    fontSize: '11px',
    color: '#64748b',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  unreadBadge: {
    background: '#2563eb',
    color: '#fff',
    borderRadius: '50%',
    minWidth: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
  },
  chatPanel: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  chatHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '15px 20px',
    borderBottom: '1px solid #e2e8f0',
  },
  studentEmail: {
    margin: '4px 0 0',
    fontSize: '12px',
    color: '#64748b',
  },
  messageArea: {
    flex: 1,
    height: '420px',
    overflowY: 'auto',
    padding: '20px',
    background: '#f8fafc',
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
  adminBubble: {
    background: '#2563eb',
    color: '#fff',
    borderBottomRightRadius: '3px',
  },
  studentBubble: {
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
  inputArea: {
    display: 'flex',
    gap: '10px',
    padding: '15px',
    borderTop: '1px solid #e2e8f0',
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: '12px',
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
  error: {
    color: '#dc2626',
    padding: '0 15px',
    fontSize: '13px',
  },
  emptyChat: {
    margin: 'auto',
    textAlign: 'center',
    color: '#64748b',
    padding: '30px',
  },
};
