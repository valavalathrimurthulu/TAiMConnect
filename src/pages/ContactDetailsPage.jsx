
import { useState } from 'react';
import {
  Phone,
  Mail,
  Building2,
  UserRound,
  MessageCircle,
  Send
} from 'lucide-react';

export default function ContactDetailsPage({ adminMode = false }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    type: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Contact Message to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setFeedback({
      type: '',
      message: ''
    });

    try {
      const response = await fetch(
        'http://localhost:5000/api/contact-messages',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Failed to submit your message'
        );
      }

      setFeedback({
        type: 'success',
        message: 'Your message has been submitted successfully!'
      });

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });

    } catch (error) {
      console.error('Contact Form Error:', error);

      setFeedback({
        type: 'error',
        message: error.message || 'Unable to send message. Please try again.'
      });

    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    'Hello Akhil, I need assistance regarding TAiM Connect.'
  );

  return (
    <div className="page-container contact-page">

      <div className="page-header">
        <h1>Contact Details</h1>
        <p>Get in touch with TAiM The AI Mentors.</p>
      </div>

      <div className="contact-content">

        {/* Contact Information */}
        <div className="support-card contact-card">

          <div className="contact-profile">
            <div className="mentor-avatar">
              <UserRound size={30} />
            </div>

            <h2>Akhil Kothapalli</h2>
            <p>AI Mentor & Technology Specialist</p>
          </div>

          <div className="contact-info">

            <div className="contact-item">
              <Phone size={25} />
              <strong>Phone Number</strong>
              <p>
                <a href="tel:+919494465448">
                  +91 94944 65448
                </a>
              </p>
            </div>

            <div className="contact-item">
              <Mail size={25} />
              <strong>Email Address</strong>
              <p>
                <a href="mailto:akhil.kothapalli22551@gmail.com">
                  akhil.kothapalli22551@gmail.com
                </a>
              </p>
            </div>

            <div className="contact-item">
              <Building2 size={25} />
              <strong>Organization</strong>
              <p>TAiM The AI Mentors</p>
            </div>

          </div>

          <div className="contact-actions">
            <a
              href={`https://wa.me/919494465448?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-btn"
            >
              <MessageCircle size={20} />
              Message on WhatsApp
            </a>
          </div>

        </div>

        {/* Contact Form */}
        <div className="support-card message-card">

          <h2>Send Us a Message</h2>

          <p>
            Have any questions? Contact our support team.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="contact-name">Your Name</label>
              <input
                id="contact-name"
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Email Address</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                placeholder="Enter subject"
                value={formData.subject}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Your Message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="Write your message here..."
                rows={4}
                value={formData.message}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            {/* Success / Error Message */}
            {feedback.message && (
              <p
                role="status"
                aria-live="polite"
                style={{
                  color: feedback.type === 'success' ? 'green' : 'red',
                  marginTop: '10px'
                }}
              >
                {feedback.message}
              </p>
            )}

            <button
              type="submit"
              className="send-message-btn"
              disabled={loading}
            >
              <Send size={18} />
              {loading ? 'Sending...' : 'Send Message'}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
}
