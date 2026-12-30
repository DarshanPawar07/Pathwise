import { api } from './api';
import type {
  CourseResponse, CreateCourseRequest, UpdateCourseRequest,
  CourseFilter, PagedResult, LessonResponse, CreateLessonRequest,
} from '@/types';

export const courseService = {
  getAll: async (filters?: CourseFilter): Promise<PagedResult<CourseResponse>> => {
    const res = await api.get<PagedResult<CourseResponse>>('/courses', { params: { ...filters, pageNumber: filters?.page } });
    return res.data;
  },

  getMyCourses: async (): Promise<PagedResult<CourseResponse>> => {
    const response = await api.get<PagedResult<CourseResponse>>('/instructor/courses', { params: { pageSize: 100 } });
    return response.data;
  },

  getInstructorCourse: async (id: number): Promise<CourseResponse> => {
    const response = await api.get<CourseResponse>(`/instructor/courses/${id}`);
    return response.data;
  },

  getById: async (id: number): Promise<CourseResponse> => {
    const res = await api.get<CourseResponse>(`/courses/${id}`);
    return res.data;
  },

  enroll: async (courseId: number): Promise<void> => {
    await api.post(`/courses/${courseId}/enroll`);
  },

  unenroll: async (courseId: number): Promise<void> => {
    await api.delete(`/courses/${courseId}/enroll`);
  },

getEnrolled: async (): Promise<CourseResponse[]> => {
    const res = await api.get<CourseResponse[]>('/courses/enrolled');
    return res.data;
  },

  downloadMaterial: async (id: number, fileName: string) => {
    const response = await api.get<Blob>(`/lessons/materials/${id}`, { responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  getLessons: async (courseId: number): Promise<LessonResponse[]> => {
    const res = await api.get<LessonResponse[]>(`/courses/${courseId}/lessons`);
    return res.data;
  },

  getLessonById: async (courseId: number, lessonId: number): Promise<LessonResponse> => {
    const res = await api.get<LessonResponse>(`/courses/${courseId}/lessons/${lessonId}`);
    return res.data;
  },

  create: async (data: CreateCourseRequest): Promise<CourseResponse> => {
    const res = await api.post<CourseResponse>('/instructor/courses', data);
    return res.data;
  },

  update: async (id: number, data: UpdateCourseRequest): Promise<CourseResponse> => {
    const res = await api.put<CourseResponse>(`/instructor/courses/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/instructor/courses/${id}`);
  },

  publish: async (id: number): Promise<void> => {
    await api.patch(`/instructor/courses/${id}/publish`);
  },

  unpublish: async (id: number): Promise<void> => {
    await api.patch(`/instructor/courses/${id}/unpublish`);
  },

  createLesson: async (data: CreateLessonRequest): Promise<LessonResponse> => {
    const res = await api.post<LessonResponse>(`/courses/${data.courseId}/lessons`, data);
    return res.data;
  },

  updateLesson: async (courseId: number, lessonId: number, data: Partial<CreateLessonRequest>): Promise<LessonResponse> => {
    const res = await api.put<LessonResponse>(`/courses/${courseId}/lessons/${lessonId}`, data);
    return res.data;
  },

  deleteLesson: async (courseId: number, lessonId: number): Promise<void> => {
    await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
  },

  uploadMaterial: async (lessonId: number, formData: FormData) => {
    const res = await api.post(`/lessons/${lessonId}/materials`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<{ url: string }>('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  },

  getAllAdmin: async (filters?: CourseFilter): Promise<PagedResult<CourseResponse>> => {
    const res = await api.get<PagedResult<CourseResponse>>('/admin/courses', { params: { ...filters, pageNumber: filters?.page } });
    return res.data;
  },

  publishAdmin: async (id: number): Promise<void> => {
    await api.patch(`/admin/courses/${id}/publish`);
  },

  unpublishAdmin: async (id: number): Promise<void> => {
    await api.patch(`/admin/courses/${id}/unpublish`);
  },

  deleteAdmin: async (id: number): Promise<void> => {
    await api.delete(`/admin/courses/${id}`);
  },

  // ─── Instructor Lesson Management (ownership-checked) ──────────────────────
  getInstructorLessons: async (courseId: number): Promise<LessonResponse[]> => {
    const res = await api.get<LessonResponse[]>(`/instructor/courses/${courseId}/lessons`);
    return res.data;
  },

  createInstructorLesson: async (courseId: number, data: Omit<CreateLessonRequest, 'courseId'>): Promise<LessonResponse> => {
    const res = await api.post<LessonResponse>(`/instructor/courses/${courseId}/lessons`, { ...data, courseId });
    return res.data;
  },

  updateInstructorLesson: async (lessonId: number, data: Partial<CreateLessonRequest>): Promise<LessonResponse> => {
    const res = await api.put<LessonResponse>(`/instructor/lessons/${lessonId}`, data);
    return res.data;
  },

  setLessonPublished: async (lessonId: number, published: boolean): Promise<void> => {
    await api.patch(`/instructor/lessons/${lessonId}/${published ? 'publish' : 'unpublish'}`);
  },

  deleteInstructorLesson: async (lessonId: number): Promise<void> => {
    await api.delete(`/instructor/lessons/${lessonId}`);
  },

  reorderLessons: async (courseId: number, orderedIds: number[]): Promise<void> => {
    await api.post(`/instructor/courses/${courseId}/lessons/reorder`, { orderedIds });
  },
};






