
import { useEffect, useState } from "react";

import {
  getAllCourses,
  getCurriculumByCourse,
  createCurriculum,
  addModule,
  addTopic,
  addLesson,
  updateCurriculumStatus,
} from "../services/curriculumService";

function CurriculumPage({ adminMode = false }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [curriculum, setCurriculum] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Admin form state
  const [activeForm, setActiveForm] = useState("");

  const [moduleName, setModuleName] = useState("");
  const [moduleLevel, setModuleLevel] = useState("Beginner");
  const [moduleDescription, setModuleDescription] = useState("");

  const [selectedModule, setSelectedModule] = useState("");
  const [topicName, setTopicName] = useState("");
  const [topicDescription, setTopicDescription] = useState("");

  const [selectedTopic, setSelectedTopic] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState("Article");
  const [lessonDescription, setLessonDescription] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [lessonDuration, setLessonDuration] = useState("");

  // Expand / Collapse
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedTopics, setExpandedTopics] = useState({});

  // Student progress (local browser storage)
  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("completedCurriculumLessons") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    loadCourses();
  }, []);

  // =====================================
  // LOAD COURSES
  // =====================================

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCourses();
      const courseList = response.data || [];

      setCourses(courseList);

      if (courseList.length > 0) {
        setSelectedCourse(courseList[0]._id);
        await loadCurriculum(courseList[0]._id);
      } else {
        setCurriculum(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOAD CURRICULUM
  // =====================================

  const loadCurriculum = async (courseId) => {
    if (!courseId) return;

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await getCurriculumByCourse(courseId);
      const data = response.data || null;

      if (!adminMode && data?.status !== "Published") {
        setCurriculum(null);
        setMessage("This curriculum is not published yet.");
        return;
      }

      setCurriculum(data);

      // Reset selected module when course changes
      setSelectedModule("");
      setSelectedTopic("");

      // Expand all modules and topics initially
      const moduleState = {};
      const topicState = {};

      (data?.modules || []).forEach((module) => {
        moduleState[module._id] = true;

        (module.topics || []).forEach((topic) => {
          topicState[topic._id] = true;
        });
      });

      setExpandedModules(moduleState);
      setExpandedTopics(topicState);
    } catch (err) {
      setCurriculum(null);

      if (adminMode && err.response?.status === 404) {
        setMessage("No curriculum found. Create a new curriculum.");
      } else {
        setError(
          err.response?.data?.message || "Unable to load curriculum."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // COURSE CHANGE
  // =====================================

  const handleCourseChange = async (event) => {
    const courseId = event.target.value;

    setSelectedCourse(courseId);
    setCurriculum(null);
    setActiveForm("");
    setSelectedModule("");
    setSelectedTopic("");

    await loadCurriculum(courseId);
  };

  // =====================================
  // CREATE CURRICULUM
  // =====================================

  const handleCreateCurriculum = async () => {
    if (!selectedCourse) {
      setError("Please select a course.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await createCurriculum(selectedCourse);

      setMessage("Curriculum created successfully.");

      await loadCurriculum(selectedCourse);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create curriculum."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // ADD MODULE
  // =====================================

  const handleAddModule = async (event) => {
    event.preventDefault();

    if (!moduleName.trim()) {
      setError("Please enter module name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await addModule(curriculum._id, {
        moduleName: moduleName.trim(),
        level: moduleLevel,
        description: moduleDescription,
      });

      setModuleName("");
      setModuleLevel("Beginner");
      setModuleDescription("");

      setActiveForm("");
      setMessage("Module added successfully.");

      await loadCurriculum(selectedCourse);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add module."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // ADD TOPIC
  // =====================================

  const handleAddTopic = async (event) => {
    event.preventDefault();

    if (!selectedModule || !topicName.trim()) {
      setError("Please select a module and enter topic name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await addTopic(curriculum._id, selectedModule, {
        topicName: topicName.trim(),
        description: topicDescription,
      });

      setTopicName("");
      setTopicDescription("");

      setActiveForm("");
      setMessage("Topic added successfully.");

      await loadCurriculum(selectedCourse);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add topic."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // ADD LESSON
  // =====================================

  const handleAddLesson = async (event) => {
    event.preventDefault();

    if (!selectedModule || !selectedTopic || !lessonTitle.trim()) {
      setError("Please select module, topic and enter lesson title.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await addLesson(
        curriculum._id,
        selectedModule,
        selectedTopic,
        {
          lessonTitle: lessonTitle.trim(),
          lessonType,
          description: lessonDescription,
          content: lessonContent,
          videoUrl,
          duration: Number(lessonDuration) || 0,
          isPublished: true,
        }
      );

      setLessonTitle("");
      setLessonDescription("");
      setLessonContent("");
      setVideoUrl("");
      setLessonDuration("");

      setActiveForm("");
      setMessage("Lesson added successfully.");

      await loadCurriculum(selectedCourse);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add lesson."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // PUBLISH CURRICULUM
  // =====================================

  const handlePublish = async () => {
    if (!curriculum?._id) return;

    const confirmed = window.confirm(
      "Are you sure you want to publish this curriculum?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await updateCurriculumStatus(curriculum._id, "Published");

      setMessage("Curriculum published successfully.");

      await loadCurriculum(selectedCourse);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to publish curriculum."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // EXPAND / COLLAPSE
  // =====================================

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const toggleTopic = (topicId) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicId]: !prev[topicId],
    }));
  };

  // =====================================
  // SELECTED MODULE
  // =====================================

  const modules = curriculum?.modules || [];

  const selectedModuleData = modules.find(
    (module) => module._id === selectedModule
  );

  const selectedCourseData = courses.find(
    (course) => course._id === selectedCourse
  );

  // =====================================
  // CURRICULUM STATISTICS
  // =====================================

  const totalModules = modules.length;

  const totalTopics = modules.reduce(
    (total, module) => total + (module.topics || []).length,
    0
  );

  const allLessons = modules.flatMap((module) =>
    (module.topics || []).flatMap((topic) => topic.lessons || [])
  );

  const visibleLessons = adminMode
    ? allLessons
    : allLessons.filter((lesson) => lesson.isPublished !== false);

  const totalLessons = visibleLessons.length;

  // =====================================
  // STUDENT LESSON COMPLETION
  // =====================================

  const markLessonComplete = (lessonId) => {
    const updated = completedLessons.includes(lessonId)
      ? completedLessons.filter((id) => id !== lessonId)
      : [...completedLessons, lessonId];

    setCompletedLessons(updated);

    localStorage.setItem(
      "completedCurriculumLessons",
      JSON.stringify(updated)
    );
  };

  const completedCount = visibleLessons.filter((lesson) =>
    completedLessons.includes(lesson._id)
  ).length;

  const progress = totalLessons
    ? Math.round((completedCount / totalLessons) * 100)
    : 0;

  // =====================================
  // FORM HELPERS
  // =====================================

  const openForm = (formName) => {
    setActiveForm((prev) => (prev === formName ? "" : formName));
    setError("");
    setMessage("");
  };

  const closeForm = () => {
    setActiveForm("");
    setError("");
  };

  const handleModuleSelect = (event) => {
    setSelectedModule(event.target.value);
    setSelectedTopic("");
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div style={styles.container}>

      {/* PAGE HEADER */}

      <div style={styles.pageHeader}>
        <div>
          <div style={styles.breadcrumb}>
            TAiM Connect / {adminMode ? "Admin" : "Student"} / Curriculum
          </div>

          <h1 style={styles.heading}>
            {adminMode ? "Curriculum Management" : "My Curriculum"}
          </h1>

          <p style={styles.subtitle}>
            {adminMode
              ? "Create and manage your professional course learning structure."
              : "Explore your course lessons and track your learning progress."}
          </p>
        </div>

        {curriculum && (
          <span
            style={{
              ...styles.status,
              ...(curriculum.status === "Published"
                ? styles.published
                : styles.draft),
            }}
          >
            {curriculum.status || "Draft"}
          </span>
        )}
      </div>

      {/* ALERT MESSAGES */}

      {message && (
        <div style={styles.success}>
          <span>✓</span> {message}
          <button
            type="button"
            style={styles.closeAlert}
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div style={styles.error}>
          {error}
          <button
            type="button"
            style={styles.closeAlert}
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {/* COURSE SELECTION */}

      <div style={styles.courseCard}>
        <div>
          <label style={styles.label}>SELECT COURSE</label>

          <select
            value={selectedCourse}
            onChange={handleCourseChange}
            style={styles.input}
          >
            <option value="">Select a course</option>

            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.courseName || course.title || course.name}
              </option>
            ))}
          </select>
        </div>

        {adminMode && selectedCourse && !curriculum && !loading && (
          <button
            type="button"
            onClick={handleCreateCurriculum}
            disabled={loading}
            style={styles.primaryButton}
          >
            + Create Curriculum
          </button>
        )}
      </div>

      {courses.length === 0 && !loading && (
        <div style={styles.emptyCard}>
          <span style={styles.emptyIcon}>📚</span>
          <h3>No Courses Available</h3>
          <p>No courses are currently available for this account.</p>
        </div>
      )}

      {loading && (
        <div style={styles.loading}>
          <div style={styles.loader}></div>
          Loading curriculum...
        </div>
      )}

      {/* CURRICULUM CONTENT */}

      {curriculum && !loading && (
        <>

          {/* COURSE OVERVIEW */}

          <div style={styles.overviewCard}>
            <div style={styles.overviewHeader}>
              <div>
                <span style={styles.overviewLabel}>
                  {adminMode ? "COURSE OVERVIEW" : "YOUR LEARNING PATH"}
                </span>

                <h2 style={styles.courseTitle}>
                  {selectedCourseData?.courseName ||
                    selectedCourseData?.title ||
                    selectedCourseData?.name ||
                    "Course Curriculum"}
                </h2>
              </div>

              <div style={styles.courseIcon}>📘</div>
            </div>

            <div style={styles.statsGrid}>
              <div style={styles.statBox}>
                <span style={styles.statIcon}>📚</span>
                <div>
                  <h3>{totalModules}</h3>
                  <p>Modules</p>
                </div>
              </div>

              <div style={styles.statBox}>
                <span style={styles.statIcon}>📖</span>
                <div>
                  <h3>{totalTopics}</h3>
                  <p>Topics</p>
                </div>
              </div>

              <div style={styles.statBox}>
                <span style={styles.statIcon}>▶</span>
                <div>
                  <h3>{totalLessons}</h3>
                  <p>Lessons</p>
                </div>
              </div>
            </div>

            {!adminMode && (
              <div style={styles.progressSection}>
                <div style={styles.progressHeader}>
                  <strong>Learning Progress</strong>
                  <strong style={styles.progressValue}>
                    {progress}%
                  </strong>
                </div>

                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${progress}%`,
                    }}
                  />
                </div>

                <p style={styles.progressText}>
                  {completedCount} of {totalLessons} lessons completed
                </p>
              </div>
            )}
          </div>

          {/* ADMIN ACTIONS */}

          {adminMode && (
            <div style={styles.actionCard}>
              <div style={styles.actionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>
                    Curriculum Actions
                  </h2>
                  <p style={styles.subtitle}>
                    Build your course step by step.
                  </p>
                </div>
              </div>

              <div style={styles.actionGrid}>
                <button
                  type="button"
                  style={{
                    ...styles.actionButton,
                    ...(activeForm === "module"
                      ? styles.activeAction
                      : {}),
                  }}
                  onClick={() => openForm("module")}
                >
                  <span style={styles.actionIcon}>▤</span>
                  <strong>Add Module</strong>
                  <small>Create a learning section</small>
                </button>

                <button
                  type="button"
                  style={{
                    ...styles.actionButton,
                    ...(activeForm === "topic"
                      ? styles.activeAction
                      : {}),
                  }}
                  onClick={() => openForm("topic")}
                >
                  <span style={styles.actionIcon}>▣</span>
                  <strong>Add Topic</strong>
                  <small>Create a chapter</small>
                </button>

                <button
                  type="button"
                  style={{
                    ...styles.actionButton,
                    ...(activeForm === "lesson"
                      ? styles.activeAction
                      : {}),
                  }}
                  onClick={() => openForm("lesson")}
                >
                  <span style={styles.actionIcon}>▶</span>
                  <strong>Add Lesson</strong>
                  <small>Add learning content</small>
                </button>

                <button
                  type="button"
                  style={styles.publishAction}
                  onClick={handlePublish}
                  disabled={loading || curriculum.status === "Published"}
                >
                  <span style={styles.actionIcon}>✓</span>
                  <strong>
                    {curriculum.status === "Published"
                      ? "Published"
                      : "Publish"}
                  </strong>
                  <small>Release to students</small>
                </button>
              </div>
            </div>
          )}

          {/* ADD MODULE FORM */}

          {adminMode && activeForm === "module" && (
            <div style={styles.formCard}>
              <div style={styles.formHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Add New Module</h2>
                  <p style={styles.subtitle}>
                    Create a new section for your course.
                  </p>
                </div>

                <button
                  type="button"
                  style={styles.closeButton}
                  onClick={closeForm}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddModule}>
                <label style={styles.label}>Module Name *</label>

                <input
                  style={styles.input}
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  placeholder="Example: HTML Fundamentals"
                  required
                />

                <label style={styles.label}>Module Level *</label>

                <select
                  style={styles.input}
                  value={moduleLevel}
                  onChange={(e) => setModuleLevel(e.target.value)}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>

                <label style={styles.label}>Description</label>

                <textarea
                  style={styles.textarea}
                  value={moduleDescription}
                  onChange={(e) =>
                    setModuleDescription(e.target.value)
                  }
                  placeholder="Enter module description..."
                  rows={4}
                />

                <div style={styles.formFooter}>
                  <button
                    type="button"
                    style={styles.cancelButton}
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    style={styles.primaryButton}
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Save Module"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ADD TOPIC FORM */}

          {adminMode && activeForm === "topic" && (
            <div style={styles.formCard}>
              <div style={styles.formHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Add New Topic</h2>
                  <p style={styles.subtitle}>
                    Add a chapter inside an existing module.
                  </p>
                </div>

                <button
                  type="button"
                  style={styles.closeButton}
                  onClick={closeForm}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddTopic}>
                <label style={styles.label}>Select Module *</label>

                <select
                  style={styles.input}
                  value={selectedModule}
                  onChange={handleModuleSelect}
                  required
                >
                  <option value="">Select module</option>

                  {modules.map((module) => (
                    <option key={module._id} value={module._id}>
                      {module.moduleName}
                    </option>
                  ))}
                </select>

                <label style={styles.label}>Topic Name *</label>

                <input
                  style={styles.input}
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                  placeholder="Example: Introduction to HTML"
                  required
                />

                <label style={styles.label}>Description</label>

                <textarea
                  style={styles.textarea}
                  value={topicDescription}
                  onChange={(e) =>
                    setTopicDescription(e.target.value)
                  }
                  placeholder="Enter topic description..."
                  rows={4}
                />

                <div style={styles.formFooter}>
                  <button
                    type="button"
                    style={styles.cancelButton}
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    style={styles.primaryButton}
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Save Topic"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ADD LESSON FORM */}

          {adminMode && activeForm === "lesson" && (
            <div style={styles.formCard}>
              <div style={styles.formHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Add New Lesson</h2>
                  <p style={styles.subtitle}>
                    Add videos, articles and practical learning content.
                  </p>
                </div>

                <button
                  type="button"
                  style={styles.closeButton}
                  onClick={closeForm}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddLesson}>
                <label style={styles.label}>Select Module *</label>

                <select
                  style={styles.input}
                  value={selectedModule}
                  onChange={handleModuleSelect}
                  required
                >
                  <option value="">Select module</option>

                  {modules.map((module) => (
                    <option key={module._id} value={module._id}>
                      {module.moduleName}
                    </option>
                  ))}
                </select>

                <label style={styles.label}>Select Topic *</label>

                <select
                  style={styles.input}
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  required
                >
                  <option value="">Select topic</option>

                  {selectedModuleData?.topics?.map((topic) => (
                    <option key={topic._id} value={topic._id}>
                      {topic.topicName}
                    </option>
                  ))}
                </select>

                <label style={styles.label}>Lesson Title *</label>

                <input
                  style={styles.input}
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Example: What is HTML?"
                  required
                />

                <label style={styles.label}>Lesson Type *</label>

                <select
                  style={styles.input}
                  value={lessonType}
                  onChange={(e) => setLessonType(e.target.value)}
                >
                  <option>Video</option>
                  <option>Article</option>
                  <option>Practical</option>
                  <option>Live Class</option>
                </select>

                <label style={styles.label}>Description</label>

                <textarea
                  style={styles.textarea}
                  value={lessonDescription}
                  onChange={(e) =>
                    setLessonDescription(e.target.value)
                  }
                  placeholder="Short lesson description..."
                  rows={3}
                />

                <label style={styles.label}>Lesson Content</label>

                <textarea
                  style={styles.textarea}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Enter lesson notes or article content..."
                  rows={6}
                />

                <label style={styles.label}>Video URL</label>

                <input
                  type="url"
                  style={styles.input}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://example.com/video"
                />

                <label style={styles.label}>
                  Duration (minutes)
                </label>

                <input
                  type="number"
                  min="0"
                  style={styles.input}
                  value={lessonDuration}
                  onChange={(e) =>
                    setLessonDuration(e.target.value)
                  }
                  placeholder="Example: 30"
                />

                <div style={styles.formFooter}>
                  <button
                    type="button"
                    style={styles.cancelButton}
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    style={styles.primaryButton}
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Save Lesson"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* COURSE CURRICULUM */}

          <div style={styles.curriculumCard}>
            <div style={styles.curriculumHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  Course Curriculum
                </h2>

                <p style={styles.subtitle}>
                  Complete course learning structure.
                </p>
              </div>

              <span style={styles.countBadge}>
                {totalModules} Modules
              </span>
            </div>

            {modules.length === 0 && (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>📚</span>
                <h3>No Modules Added</h3>
                <p>
                  {adminMode
                    ? "Start by adding your first course module."
                    : "Course content will appear here once available."}
                </p>
              </div>
            )}

            {modules.map((module, index) => (
              <div key={module._id} style={styles.moduleCard}>

                {/* MODULE HEADER */}

                <button
                  type="button"
                  style={styles.moduleHeader}
                  onClick={() => toggleModule(module._id)}
                >
                  <div style={styles.moduleLeft}>
                    <span style={styles.moduleNumber}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 style={styles.moduleTitle}>
                        {module.moduleName}
                      </h3>

                      <div style={styles.moduleMeta}>
                        <span style={styles.levelBadge}>
                          {module.level || "Beginner"}
                        </span>

                        <span>
                          {(module.topics || []).length} Topics
                        </span>

                        <span>
                          {(module.topics || []).reduce(
                            (total, topic) =>
                              total + (topic.lessons || []).length,
                            0
                          )} Lessons
                        </span>
                      </div>
                    </div>
                  </div>

                  <span style={styles.expandIcon}>
                    {expandedModules[module._id] === false ? "+" : "−"}
                  </span>
                </button>

                {module.description && (
                  <p style={styles.moduleDescription}>
                    {module.description}
                  </p>
                )}

                {/* TOPICS */}

                {expandedModules[module._id] !== false && (
                  <div style={styles.topicContainer}>
                    {(module.topics || []).map(
                      (topic, topicIndex) => (
                        <div key={topic._id} style={styles.topicCard}>

                          <button
                            type="button"
                            style={styles.topicHeader}
                            onClick={() => toggleTopic(topic._id)}
                          >
                            <div>
                              <h4 style={styles.topicTitle}>
                                {index + 1}.{topicIndex + 1}{" "}
                                {topic.topicName}
                              </h4>

                              <span style={styles.topicMeta}>
                                {(topic.lessons || []).filter(
                                  (lesson) =>
                                    adminMode ||
                                    lesson.isPublished !== false
                                ).length} Lessons
                              </span>
                            </div>

                            <span style={styles.expandIcon}>
                              {expandedTopics[topic._id] === false
                                ? "+"
                                : "−"}
                            </span>
                          </button>

                          {topic.description && (
                            <p style={styles.topicDescription}>
                              {topic.description}
                            </p>
                          )}

                          {/* LESSONS */}

                          {expandedTopics[topic._id] !== false && (
                            <div style={styles.lessonList}>
                              {(topic.lessons || [])
                                .filter(
                                  (lesson) =>
                                    adminMode ||
                                    lesson.isPublished !== false
                                )
                                .map((lesson, lessonIndex) => (
                                  <div
                                    key={lesson._id}
                                    style={styles.lessonCard}
                                  >
                                    <div style={styles.lessonMain}>
                                      <span style={styles.lessonNumber}>
                                        {lessonIndex + 1}
                                      </span>

                                      <div style={{ flex: 1 }}>
                                        <strong style={styles.lessonTitle}>
                                          {lesson.lessonTitle}
                                        </strong>

                                        <div style={styles.lessonMeta}>
                                          <span>
                                            {lesson.lessonType}
                                          </span>

                                          {lesson.duration > 0 && (
                                            <span>
                                              {lesson.duration} min
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {!adminMode && (
                                        <label style={styles.completeLabel}>
                                          <input
                                            type="checkbox"
                                            checked={completedLessons.includes(
                                              lesson._id
                                            )}
                                            onChange={() =>
                                              markLessonComplete(
                                                lesson._id
                                              )
                                            }
                                          />
                                          <span>
                                            {completedLessons.includes(
                                              lesson._id
                                            )
                                              ? "Completed"
                                              : "Mark Done"}
                                          </span>
                                        </label>
                                      )}
                                    </div>

                                    {lesson.description && (
                                      <p style={styles.lessonDescription}>
                                        {lesson.description}
                                      </p>
                                    )}

                                    {lesson.videoUrl && (
                                      <a
                                        href={lesson.videoUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={styles.lessonLink}
                                      >
                                        ▶ Watch Lesson
                                      </a>
                                    )}

                                    {lesson.content && (
                                      <div style={styles.lessonContent}>
                                        {lesson.content}
                                      </div>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* PUBLISH STATUS */}

          {adminMode && (
            <div style={styles.bottomInfo}>
              <div>
                <strong>Curriculum Status</strong>
                <p>
                  {curriculum.status === "Published"
                    ? "This curriculum is published."
                    : "This curriculum is currently in draft mode."}
                </p>
              </div>

              <span
                style={{
                  ...styles.status,
                  ...(curriculum.status === "Published"
                    ? styles.published
                    : styles.draft),
                }}
              >
                {curriculum.status || "Draft"}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// =====================================
// PROFESSIONAL LMS STYLES
// =====================================

const styles = {
  container: {
    width: "100%",
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "28px",
    boxSizing: "border-box",
    color: "#1e293b",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "26px",
  },

  breadcrumb: {
    color: "#94a3b8",
    fontSize: "12px",
    marginBottom: "10px",
  },

  heading: {
    fontSize: "27px",
    fontWeight: "750",
    margin: 0,
    color: "#172554",
  },

  subtitle: {
    fontSize: "13px",
    color: "#64748b",
    marginTop: "7px",
    lineHeight: "1.6",
  },

  status: {
    display: "inline-flex",
    alignItems: "center",
    padding: "7px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
  },

  published: {
    background: "#dcfce7",
    color: "#166534",
  },

  draft: {
    background: "#fef3c7",
    color: "#92400e",
  },

  success: {
    position: "relative",
    background: "#dcfce7",
    color: "#166534",
    padding: "13px 40px 13px 15px",
    borderRadius: "9px",
    marginBottom: "18px",
    fontSize: "13px",
  },

  error: {
    position: "relative",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "13px 40px 13px 15px",
    borderRadius: "9px",
    marginBottom: "18px",
    fontSize: "13px",
  },

  closeAlert: {
    position: "absolute",
    right: "12px",
    top: "7px",
    border: "none",
    background: "transparent",
    fontSize: "22px",
    cursor: "pointer",
    color: "inherit",
  },

  courseCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "22px",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
  },

  label: {
    display: "block",
    color: "#475569",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "8px",
    letterSpacing: "0.4px",
  },

  input: {
    width: "100%",
    padding: "12px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#ffffff",
    color: "#1e293b",
    outlineColor: "#2563eb",
    marginBottom: "16px",
  },

  textarea: {
    width: "100%",
    padding: "12px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
    resize: "vertical",
    fontFamily: "inherit",
    lineHeight: "1.6",
    marginBottom: "16px",
  },

  primaryButton: {
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    padding: "12px 19px",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "13px",
  },

  overviewCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "22px",
    boxShadow: "0 3px 12px rgba(15,23,42,0.03)",
  },

  overviewHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "22px",
  },

  overviewLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "1px",
  },

  courseTitle: {
    fontSize: "21px",
    fontWeight: "700",
    margin: "8px 0 0",
    color: "#172554",
  },

  courseIcon: {
    width: "48px",
    height: "48px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#eff6ff",
    borderRadius: "12px",
    fontSize: "24px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "14px",
  },

  statBox: {
    background: "#f8fafc",
    border: "1px solid #edf2f7",
    borderRadius: "10px",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },

  statIcon: {
    fontSize: "23px",
  },

  statBoxNumber: {
    fontSize: "22px",
  },

  statBoxUnused: {},

  progressSection: {
    marginTop: "24px",
    borderTop: "1px solid #e2e8f0",
    paddingTop: "18px",
  },

  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    marginBottom: "10px",
  },

  progressValue: {
    color: "#15803d",
    fontSize: "17px",
  },

  progressTrack: {
    width: "100%",
    height: "9px",
    background: "#e2e8f0",
    borderRadius: "20px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "#16a34a",
    borderRadius: "20px",
    transition: "width 0.3s ease",
  },

  progressText: {
    color: "#64748b",
    fontSize: "12px",
    marginTop: "9px",
  },

  actionCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "22px",
    marginBottom: "22px",
  },

  actionHeader: {
    marginBottom: "18px",
  },

  sectionTitle: {
    fontSize: "19px",
    fontWeight: "700",
    color: "#172554",
    margin: 0,
  },

  actionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "12px",
  },

  actionButton: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "8px",
    padding: "17px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    background: "#ffffff",
    color: "#1e293b",
    cursor: "pointer",
    textAlign: "left",
  },

  activeAction: {
    border: "1px solid #2563eb",
    background: "#eff6ff",
  },

  actionIcon: {
    fontSize: "24px",
    color: "#2563eb",
    fontWeight: "700",
  },

  publishAction: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "8px",
    padding: "17px",
    borderRadius: "10px",
    border: "1px solid #bbf7d0",
    background: "#f0fdf4",
    color: "#166534",
    cursor: "pointer",
    textAlign: "left",
  },

  formCard: {
    background: "#ffffff",
    border: "1px solid #bfdbfe",
    borderRadius: "13px",
    padding: "24px",
    marginBottom: "22px",
    boxShadow: "0 4px 15px rgba(37,99,235,0.05)",
  },

  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },

  closeButton: {
    background: "#f1f5f9",
    border: "none",
    borderRadius: "7px",
    width: "32px",
    height: "32px",
    fontSize: "22px",
    cursor: "pointer",
    color: "#475569",
  },

  formFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "12px",
  },

  cancelButton: {
    background: "#f1f5f9",
    color: "#334155",
    border: "none",
    padding: "12px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  curriculumCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "22px",
  },

  curriculumHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "22px",
  },

  countBadge: {
    background: "#eff6ff",
    color: "#1d4ed8",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
  },

  moduleCard: {
    border: "1px solid #e2e8f0",
    borderRadius: "11px",
    marginBottom: "14px",
    padding: "17px",
    background: "#ffffff",
  },

  moduleHeader: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    padding: 0,
    textAlign: "left",
    color: "#1e293b",
  },

  moduleLeft: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    minWidth: 0,
  },

  moduleNumber: {
    minWidth: "38px",
    height: "38px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#eff6ff",
    color: "#2563eb",
    borderRadius: "9px",
    fontWeight: "700",
    fontSize: "13px",
  },

  moduleTitle: {
    margin: "0 0 8px",
    fontSize: "16px",
    fontWeight: "700",
  },

  moduleMeta: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    color: "#64748b",
    fontSize: "11px",
  },

  levelBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    borderRadius: "20px",
    padding: "4px 9px",
    fontWeight: "700",
  },

  expandIcon: {
    color: "#2563eb",
    fontSize: "23px",
    fontWeight: "600",
    minWidth: "22px",
    textAlign: "center",
  },

  moduleDescription: {
    fontSize: "13px",
    lineHeight: "1.6",
    color: "#64748b",
    margin: "14px 0",
  },

  topicContainer: {
    borderTop: "1px solid #e2e8f0",
    marginTop: "16px",
    paddingTop: "8px",
    paddingLeft: "16px",
  },

  topicCard: {
    borderLeft: "3px solid #93c5fd",
    padding: "8px 0 8px 15px",
    marginTop: "10px",
  },

  topicHeader: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    padding: "5px 0",
    textAlign: "left",
    color: "#334155",
  },

  topicTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "700",
  },

  topicMeta: {
    display: "inline-block",
    marginTop: "6px",
    color: "#64748b",
    fontSize: "11px",
  },

  topicDescription: {
    fontSize: "12px",
    color: "#64748b",
    lineHeight: "1.6",
  },

  lessonList: {
    marginTop: "10px",
  },

  lessonCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
    padding: "13px",
    marginBottom: "10px",
  },

  lessonMain: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    flexWrap: "wrap",
  },

  lessonNumber: {
    width: "28px",
    height: "28px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "7px",
    background: "#e2e8f0",
    color: "#475569",
    fontSize: "12px",
    fontWeight: "700",
  },

  lessonTitle: {
    fontSize: "13px",
    color: "#1e293b",
  },

  lessonMeta: {
    display: "flex",
    gap: "12px",
    marginTop: "5px",
    fontSize: "11px",
    color: "#64748b",
  },

  completeLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    color: "#15803d",
    cursor: "pointer",
  },

  lessonDescription: {
    fontSize: "12px",
    color: "#64748b",
    lineHeight: "1.6",
    marginTop: "10px",
  },

  lessonLink: {
    display: "inline-block",
    fontSize: "12px",
    fontWeight: "700",
    color: "#2563eb",
    marginTop: "8px",
    textDecoration: "none",
  },

  lessonContent: {
    marginTop: "10px",
    padding: "12px",
    background: "#ffffff",
    borderRadius: "7px",
    border: "1px solid #e2e8f0",
    fontSize: "13px",
    lineHeight: "1.7",
    color: "#334155",
    whiteSpace: "pre-wrap",
  },

  bottomInfo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "18px",
    marginBottom: "20px",
  },

  emptyCard: {
    background: "#ffffff",
    padding: "40px 20px",
    textAlign: "center",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
  },

  emptyState: {
    textAlign: "center",
    padding: "40px 15px",
    color: "#64748b",
  },

  emptyIcon: {
    fontSize: "38px",
  },

  loading: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#2563eb",
    padding: "25px",
    fontSize: "13px",
  },

  loader: {
    width: "17px",
    height: "17px",
    border: "2px solid #bfdbfe",
    borderTop: "2px solid #2563eb",
    borderRadius: "50%",
  },
};

export default CurriculumPage;
