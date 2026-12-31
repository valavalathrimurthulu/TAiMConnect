
import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Register() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    gender: "",
    dateOfBirth: "",
    phoneNumber: "",
    location: "",
    candidateType: "",
    collegeName: "",
    yearOfStudy: "",
    branch: "",
    passoutYear: "",
    internshipDuration: "",
    internshipDomain: "",
    experienceType: "",
    experienceYears: "",
    presentSkills: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setSuccess(false);

    const requiredFields = [
      "firstName",
      "lastName",
      "email",
      "password",
      "gender",
      "dateOfBirth",
      "phoneNumber",
      "location",
      "candidateType",
      "internshipDuration",
      "internshipDomain",
      "experienceType"
    ];

    for (const field of requiredFields) {
      if (!String(formData[field] || "").trim()) {
        setMessage("Please fill all required fields.");
        return;
      }
    }

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phoneNumber.trim())) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    const dateOfBirth = new Date(formData.dateOfBirth);

    if (
      Number.isNaN(dateOfBirth.getTime()) ||
      dateOfBirth >= new Date()
    ) {
      setMessage("Please enter a valid date of birth.");
      return;
    }

    const fullName =
      `${formData.firstName.trim()} ${formData.lastName.trim()}`;

    const payload = {
      ...formData,
      name: fullName,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phoneNumber: formData.phoneNumber.trim(),
      location: formData.location.trim(),
      experienceYears: formData.experienceYears
        ? Number(formData.experienceYears)
        : undefined,
      presentSkills: formData.presentSkills
        ? formData.presentSkills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : []
    };

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed.");
        return;
      }

      console.log("Registration API Response:", data);

      setSuccess(true);
      setMessage(
        data.message ||
        "Registration submitted successfully. Waiting for admin approval."
      );

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        gender: "",
        dateOfBirth: "",
        phoneNumber: "",
        location: "",
        candidateType: "",
        collegeName: "",
        yearOfStudy: "",
        branch: "",
        passoutYear: "",
        internshipDuration: "",
        internshipDomain: "",
        experienceType: "",
        experienceYears: "",
        presentSkills: ""
      });

    } catch (error) {
      console.error("Registration API Error:", error);
      setMessage("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">

      {/* Left Showcase */}
      <section className="login-showcase">

        <a href="/login" className="brand">
          <span className="brand-mark">T</span>
          <span>
            TAiM<span className="brand-light"> Connect</span>
          </span>
        </a>

        <div className="showcase-copy">
          <span className="eyebrow">
            A better way to work together
          </span>

          <h1>Good things happen when we connect.</h1>

          <p>
            Bring your team, ideas, and important work
            together in one place.
          </p>
        </div>

        <div className="showcase-footer">
          <span className="status-dot"></span>
          Your workspace, ready when you are
        </div>

      </section>

      {/* Registration Panel */}
      <section className="login-panel">

        <a href="/login" className="mobile-brand">
          <span className="brand-mark">T</span>
          <span>
            TAiM<span className="brand-light"> Connect</span>
          </span>
        </a>

        <div className="login-card">

          <span className="eyebrow login-eyebrow">
            GET STARTED
          </span>

          <h2>Create your account</h2>

          <div className="login-intro">
            <p>
              Enter your details to register with TAiM Connect.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>

            <label htmlFor="firstName">First name *</label>
            <input
              id="firstName"
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter first name"
              autoComplete="given-name"
              required
            />

            <label htmlFor="lastName" style={{ marginTop: "21px" }}>
              Last name *
            </label>
            <input
              id="lastName"
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter last name"
              autoComplete="family-name"
              required
            />

            <label htmlFor="email" style={{ marginTop: "21px" }}>
              Email address *
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

            <label htmlFor="password" style={{ marginTop: "21px" }}>
              Password *
            </label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={6}
              required
            />

            <label htmlFor="gender" style={{ marginTop: "21px" }}>
              Gender *
            </label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <label htmlFor="dateOfBirth" style={{ marginTop: "21px" }}>
              Date of birth *
            </label>
            <input
              id="dateOfBirth"
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
              required
            />

            <label htmlFor="phoneNumber" style={{ marginTop: "21px" }}>
              Mobile number *
            </label>
            <input
              id="phoneNumber"
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              maxLength={10}
              required
            />

            <label htmlFor="location" style={{ marginTop: "21px" }}>
              Address / Location *
            </label>
            <textarea
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter your complete address"
              rows={3}
              required
            />

            <label htmlFor="candidateType" style={{ marginTop: "21px" }}>
              Candidate type *
            </label>
            <select
              id="candidateType"
              name="candidateType"
              value={formData.candidateType}
              onChange={handleChange}
              required
            >
              <option value="">Select candidate type</option>
              <option value="College Student">College Student</option>
              <option value="Job Seeker">Job Seeker</option>
            </select>

            <label htmlFor="collegeName" style={{ marginTop: "21px" }}>
              College name
            </label>
            <input
              id="collegeName"
              type="text"
              name="collegeName"
              value={formData.collegeName}
              onChange={handleChange}
              placeholder="Enter college name"
            />

            <label htmlFor="yearOfStudy" style={{ marginTop: "21px" }}>
              Current study status / Year
            </label>
            <input
              id="yearOfStudy"
              type="text"
              name="yearOfStudy"
              value={formData.yearOfStudy}
              onChange={handleChange}
              placeholder="Example: Final Year / Completed"
            />

            <label htmlFor="branch" style={{ marginTop: "21px" }}>
              Branch / Department
            </label>
            <input
              id="branch"
              type="text"
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              placeholder="Example: CSE, ECE, IT"
            />

            <label htmlFor="passoutYear" style={{ marginTop: "21px" }}>
              Pass-out year
            </label>
            <input
              id="passoutYear"
              type="number"
              name="passoutYear"
              value={formData.passoutYear}
              onChange={handleChange}
              placeholder="Example: 2025"
              min="1950"
              max="2100"
            />

            <label htmlFor="internshipDomain" style={{ marginTop: "21px" }}>
              Internship domain *
            </label>
            <select
              id="internshipDomain"
              name="internshipDomain"
              value={formData.internshipDomain}
              onChange={handleChange}
              required
            >
              <option value="">Select internship domain</option>
              <option value="Full Stack Python">Full Stack Python</option>
              <option value="Full Stack Java">Full Stack Java</option>
              <option value="Full Stack MERN">Full Stack MERN</option>
              <option value="Full Stack MEAN">Full Stack MEAN</option>
              
            </select>

            <label htmlFor="internshipDuration" style={{ marginTop: "21px" }}>
              Internship duration *
            </label>
            <select
              id="internshipDuration"
              name="internshipDuration"
              value={formData.internshipDuration}
              onChange={handleChange}
              required
            >
              <option value="">Select duration</option>
              <option value="3 Months">3 Months</option>
              <option value="6 Months">6 Months</option>
            </select>

            <label htmlFor="experienceType" style={{ marginTop: "21px" }}>
              Experience type *
            </label>
            <select
              id="experienceType"
              name="experienceType"
              value={formData.experienceType}
              onChange={handleChange}
              required
            >
              <option value="">Select experience type</option>
              <option value="Fresher">Fresher</option>
              <option value="Experienced">Experienced</option>
            </select>

            <label htmlFor="experienceYears" style={{ marginTop: "21px" }}>
              Experience years
            </label>
            <input
              id="experienceYears"
              type="number"
              name="experienceYears"
              value={formData.experienceYears}
              onChange={handleChange}
              placeholder="Example: 1"
              min="0"
              max="50"
            />

            <label htmlFor="presentSkills" style={{ marginTop: "21px" }}>
              Present skills
            </label>
            <input
              id="presentSkills"
              type="text"
              name="presentSkills"
              value={formData.presentSkills}
              onChange={handleChange}
              placeholder="Example: HTML, CSS, JavaScript"
            />

            <button
              type="submit"
              className="sign-in-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            {message && (
              <p
                className="form-message"
                role="status"
                style={{
                  color: success ? "#15803d" : "#b42318"
                }}
              >
                {message}
              </p>
            )}

            {success && (
              <p className="form-message" role="status">
                Your registration is submitted. Please wait for admin approval.
                Check your email for the Registration Confirmation Letter.
              </p>
            )}

          </form>

          <p className="signup-prompt">
            Already have an account? <a href="/login">Sign in</a>
          </p>

        </div>

        <p className="legal-note">
          © 2026 TAiM Connect
        </p>

      </section>
    </div>
  );
}

export default Register;
