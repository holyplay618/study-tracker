const KEY = 'studySubjects';

const DEFAULT_SUBJECTS = [
  { id: 'subj-1', name: 'Mathematics', color: '#3b82f6', goalHours: 10 },
  { id: 'subj-2', name: 'Computer Science', color: '#8b5cf6', goalHours: 15 },
  { id: 'subj-3', name: 'Physics', color: '#ec4899', goalHours: 8 },
  { id: 'subj-4', name: 'Literature', color: '#10b981', goalHours: 5 },
];

// 2. getAllSubjects() - returns array of subjects
export const getAllSubjects = () => {
  try {
    const data = localStorage.getItem(KEY);
    const subjects = data ? JSON.parse(data) : DEFAULT_SUBJECTS;
    console.log(`[Subjects Debug] Retrieved all subjects count: ${subjects.length}`);
    return subjects;
  } catch (error) {
    console.error('[Subjects Debug] Error retrieving subjects:', error);
    return DEFAULT_SUBJECTS;
  }
};

// 1. saveSubject({name, color, goalHours}) - stores subject in localStorage
export const saveSubject = ({ name, color, goalHours }) => {
  try {
    const subjects = getAllSubjects();
    const newSubject = {
      id: `subj-${Date.now()}`,
      name: name.trim(),
      color: color || '#3b82f6',
      goalHours: parseFloat(goalHours) || 5
    };
    subjects.push(newSubject);
    localStorage.setItem(KEY, JSON.stringify(subjects));
    console.log('[Subjects Debug] Saved new subject:', newSubject);
    return subjects;
  } catch (error) {
    console.error('[Subjects Debug] Error saving subject:', error);
    return [];
  }
};

// 3. deleteSubject(id) - removes a subject
export const deleteSubject = (id) => {
  try {
    const subjects = getAllSubjects();
    const updated = subjects.filter(sub => sub.id !== id);
    localStorage.setItem(KEY, JSON.stringify(updated));
    console.log(`[Subjects Debug] Deleted subject id: ${id}. Remaining: ${updated.length}`);
    return updated;
  } catch (error) {
    console.error(`[Subjects Debug] Error deleting subject id ${id}:`, error);
    return [];
  }
};

// 4. updateSubject(id, data) - edits a subject
export const updateSubject = (id, data) => {
  try {
    const subjects = getAllSubjects();
    const index = subjects.findIndex(sub => sub.id === id);
    if (index !== -1) {
      subjects[index] = { ...subjects[index], ...data };
      localStorage.setItem(KEY, JSON.stringify(subjects));
      console.log(`[Subjects Debug] Updated subject id: ${id} successfully with:`, data);
      return subjects;
    }
    console.warn(`[Subjects Debug] Subject with id ${id} not found to update.`);
    return subjects;
  } catch (error) {
    console.error(`[Subjects Debug] Error updating subject id ${id}:`, error);
    return [];
  }
};

export const subjects = {
  getAllSubjects,
  saveSubject,
  deleteSubject,
  updateSubject
};
