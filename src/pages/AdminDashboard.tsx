
import { useEffect, useState } from "react";
import {
    Sparkles,
    Code2,
    Users,
    BookOpen,
    CircleCheckBig,
    Clock3,
    AlertCircle,
    TrendingUp
} from "lucide-react";

import { getToken } from "../data/auth";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminDashboard() {
    const [students, setStudents] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = getToken();

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [studentsResponse, assignmentsResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/students`, { headers }),
                        fetch(`${API_URL}/assignments`, { headers }),
                    ]);

                const studentsData = await studentsResponse.json();
                const assignmentsData = await assignmentsResponse.json();

                if (!studentsResponse.ok || !assignmentsResponse.ok) {
                    throw new Error(
                        studentsData.message ||
                        assignmentsData.message ||
                        "Failed to load dashboard data"
                    );
                }

                setStudents(studentsData.students || []);
                setAssignments(assignmentsData.assignments || []);
            } catch (err) {
                setError(err.message || "Unable to load dashboard");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const totalStudents = students.length;
    const totalAssignments = assignments.length;

    const submittedAssignments = assignments.filter(
        (item) =>
            ["Submitted", "Approved", "Rejected"].includes(item.status)
    );

    const pendingAssignments = assignments.filter(
        (item) => item.status === "Assigned"
    );

    const overdueAssignments = assignments.filter(
        (item) =>
            item.status === "Assigned" &&
            item.deadline &&
            new Date(item.deadline) < new Date()
    );

    const actualSubmissions = assignments.filter(
        (item) => item.submittedAt && item.deadline
    );

    const onTimeSubmissions = actualSubmissions.filter(
        (item) =>
            new Date(item.submittedAt) <= new Date(item.deadline)
    );

    const punctuality = actualSubmissions.length
        ? Math.round(
            (onTimeSubmissions.length / actualSubmissions.length) * 100
        )
        : 0;

    if (loading) {
        return <h2>Loading dashboard...</h2>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <>
            {/* Admin Welcome Banner */}
            <section className="welcome-banner">
                <div className="welcome-copy">
                    <span className="welcome-tag">
                        <Sparkles size={14} />
                        Admin Overview
                    </span>

                    <h1>Welcome back, Admin! 👋</h1>

                    <p>
                        Manage students, track assignments and monitor
                        overall learning progress with TAiM Connect.
                    </p>
                </div>

                <div className="banner-illustration" aria-hidden="true">
                    <div className="monitor-card">
                        <div className="window-bar" />
                        <div className="code-lines">
                            <span />
                            <span />
                            <span />
                        </div>
                    </div>

                    <div className="floating-badge">
                        <Code2 size={16} />
                        <span>Admin</span>
                    </div>
                </div>
            </section>

            {/* Admin Dashboard Content */}
            <div className="content-grid">
                <div className="content-main">

                    {/* Overview Card */}
                    <section className="info-card program-card">
                        <div className="program-header">
                            <div>
                                <p className="card-label">Overall Overview</p>
                                <h2>TAiM Connect</h2>
                            </div>

                            <span className="status-badge active">
                                Active
                            </span>
                        </div>

                        <div className="program-meta">
                            <div>
                                <Users size={16} />
                                <span>{totalStudents} Students</span>
                            </div>

                            <div>
                                <BookOpen size={16} />
                                <span>{totalAssignments} Assignments</span>
                            </div>

                            <div>
                                <CircleCheckBig size={16} />
                                <span>
                                    {submittedAssignments.length} Submitted
                                </span>
                            </div>
                        </div>

                        <div className="program-stats">
                            <div>
                                <span>Total Students</span>
                                <strong>{totalStudents}</strong>
                            </div>

                            <div>
                                <span>Total Assignments</span>
                                <strong>{totalAssignments}</strong>
                            </div>
                        </div>
                    </section>

                    {/* Assignment Summary */}
                    <section className="info-card program-card">
                        <div className="program-header">
                            <div>
                                <p className="card-label">
                                    Assignment Management
                                </p>
                                <h2>Assignment Summary</h2>
                            </div>
                        </div>

                        <div className="program-meta">
                            <div>
                                <CircleCheckBig size={16} />
                                <span>
                                    Submitted: {submittedAssignments.length}
                                </span>
                            </div>

                            <div>
                                <Clock3 size={16} />
                                <span>
                                    Pending: {pendingAssignments.length}
                                </span>
                            </div>

                            <div>
                                <AlertCircle size={16} />
                                <span>
                                    Overdue: {overdueAssignments.length}
                                </span>
                            </div>
                        </div>

                        <div className="program-stats">
                            <div>
                                <span>Pending Assignments</span>
                                <strong>{pendingAssignments.length}</strong>
                            </div>

                            <div>
                                <span>Overdue Assignments</span>
                                <strong>{overdueAssignments.length}</strong>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="content-side">

                    {/* Submission Performance */}
                    <section className="info-card program-card">
                        <div className="program-header">
                            <div>
                                <p className="card-label">
                                    Submission Performance
                                </p>
                                <h2>On-Time Submissions</h2>
                            </div>

                            <TrendingUp size={20} />
                        </div>

                        <div className="progress-block">
                            <div className="progress-meta">
                                <span>Punctuality Rate</span>
                                <strong>{punctuality}%</strong>
                            </div>

                            <div
                                className="progress-bar"
                                aria-label="On-time submission rate"
                            >
                                <span
                                    style={{ width: `${punctuality}%` }}
                                />
                            </div>
                        </div>

                        <div className="program-stats">
                            <div>
                                <span>On-Time</span>
                                <strong>{onTimeSubmissions.length}</strong>
                            </div>

                            <div>
                                <span>Total Submitted</span>
                                <strong>{actualSubmissions.length}</strong>
                            </div>
                        </div>
                    </section>

                    {/* Student Summary */}
                    <section className="info-card program-card">
                        <div className="program-header">
                            <div>
                                <p className="card-label">Student Management</p>
                                <h2>Students Overview</h2>
                            </div>
                        </div>

                        <div className="program-meta">
                            <div>
                                <Users size={16} />
                                <span>Registered Students</span>
                            </div>
                        </div>

                        <div className="program-stats">
                            <div>
                                <span>Total Students</span>
                                <strong>{totalStudents}</strong>
                            </div>

                            <div>
                                <span>Assignments Created</span>
                                <strong>{totalAssignments}</strong>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
