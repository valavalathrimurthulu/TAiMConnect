
import API from "./api";

// Get all courses
export const getAllCourses = async () => {
  const response = await API.get("/courses");
  return response.data;
};

// Get course by ID
export const getCourseById = async (courseId) => {
  const response = await API.get(`/courses/${courseId}`);
  return response.data;
};

// Create curriculum
export const createCurriculum = async (courseId) => {
  const response = await API.post("/curriculum", { courseId });
  return response.data;
};

// Get curriculum by course ID
export const getCurriculumByCourse = async (courseId) => {
  const response = await API.get(`/curriculum/course/${courseId}`);
  return response.data;
};

// Add module
export const addModule = async (curriculumId, moduleData) => {
  const response = await API.post(
    `/curriculum/${curriculumId}/modules`,
    moduleData
  );
  return response.data;
};

// Add topic
export const addTopic = async (curriculumId, moduleId, topicData) => {
  const response = await API.post(
    `/curriculum/${curriculumId}/modules/${moduleId}/topics`,
    topicData
  );
  return response.data;
};

// Add lesson
export const addLesson = async (
  curriculumId,
  moduleId,
  topicId,
  lessonData
) => {
  const response = await API.post(
    `/curriculum/${curriculumId}/modules/${moduleId}/topics/${topicId}/lessons`,
    lessonData
  );
  return response.data;
};

// Update curriculum status
export const updateCurriculumStatus = async (curriculumId, status) => {
  const response = await API.patch(
    `/curriculum/${curriculumId}/status`,
    { status }
  );
  return response.data;
};
