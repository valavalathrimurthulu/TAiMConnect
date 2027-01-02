
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveCurrentUser } from '../data/auth';

function Login() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    const formData = new FormData(event.currentTarget);

    const email = formData.get('email')
      ?.toString()
      .trim()
      .toLowerCase();

    const password = formData.get('password')
      ?.toString();

    if (!email || !password) {
      setMessage('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      setMessage('Connecting to server...');

      // Backend API URL
      const apiUrl = (
        import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api'
      ).replace(/\/+$/, '');

      // Login API request
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },

        body: JSON.stringify({
          email,
          password
        })
      });

      // Convert fetch response into JSON
      const data = await response.json();

      console.log('LOGIN API STATUS:', response.status);
      console.log('LOGIN API RESPONSE:', data);

      // Check API response
      if (!response.ok || !data.success) {
        setMessage(
          data.message || 'Login failed. Please check your details.'
        );
        return;
      }

      // Validate token and user
      if (!data.token || !data.user) {
        setMessage('Invalid server response. Please try again.');
        return;
      }

      // Validate user role
      const role = data.user.role?.toLowerCase();

      if (!['student', 'admin'].includes(role)) {
        setMessage(
          'Invalid user role. Please contact administrator.'
        );
        return;
      }

      // Save logged-in user and token
      saveCurrentUser(data.user, data.token);

      setMessage('Login successful! Opening dashboard...');

      // Role-based dashboard navigation
      if (role === 'admin') {
        navigate('/admin/dashboard', {
          replace: true
        });
      } else {
        navigate('/dashboard', {
          replace: true
        });
      }

    } catch (error) {
      console.error('Login error:', error);

      if (error instanceof TypeError) {
        setMessage(
          'Unable to connect to server. Please check your backend server and try again.'
        );
      } else {
        setMessage(
          'Something went wrong. Please try again.'
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">

      <section
        className="login-showcase"
        aria-label="TAiM Connect"
      >

        <Link
          className="brand"
          to="/login"
          aria-label="TAiM Connect home"
        >
          <span className="brand-mark" aria-hidden="true">
            T
          </span>

          <span>
            TAiM<span className="brand-light">Connect</span>
          </span>
        </Link>

        <div className="showcase-copy">

          <span className="eyebrow">
            A better way to work together
          </span>

          <h1>
            Good things happen when we connect.
          </h1>

          <p>
            Bring your team, ideas, and important work
            together in one place.
          </p>

        </div>

        <div className="showcase-footer">
          <span
            className="status-dot"
            aria-hidden="true"
          />

          Your workspace, ready when you are
        </div>

      </section>

      <section
        className="login-panel"
        aria-labelledby="login-title"
      >

        <div className="login-card">

          <div className="mobile-brand">

            <span
              className="brand-mark"
              aria-hidden="true"
            >
              T
            </span>

            <span>
              TAiM<span className="brand-light">Connect</span>
            </span>

          </div>

          <span className="eyebrow login-eyebrow">
            Welcome back
          </span>

          <h2 id="login-title">
            Sign in to your account
          </h2>

          <p className="login-intro">
            Enter your details to access your workspace.
          </p>

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
            />

            <div className="password-label-row">

              <label htmlFor="password">
                Password
              </label>

              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setMessage(
                    'Please contact your workspace administrator to reset your password.'
                  )
                }
              >
                Forgot password?
              </button>

            </div>

            <div className="password-input-wrap">

              <input
                id="password"
                name="password"
                type={passwordVisible ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                className="password-toggle"
                type="button"
                onClick={() =>
                  setPasswordVisible(visible => !visible)
                }
              >
                {passwordVisible ? 'Hide' : 'Show'}
              </button>

            </div>

            <div className="form-options">

              <label
                className="remember-option"
                htmlFor="remember"
              >

                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                />

                <span>Remember me</span>

              </label>

            </div>

            <button
              className="sign-in-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <p
              className="form-message"
              role="status"
              aria-live="polite"
            >
              {message}
            </p>

          </form>

          <p className="signup-prompt">
            New to TAiM Connect?{' '}

            <Link
              to="/register"
              className="register-link"
            >
              Register Now
            </Link>
          </p>

        </div>

        <p className="legal-note">
          © {new Date().getFullYear()} TAiM Connect
        </p>

      </section>

    </main>
  );
}

export default Login;
