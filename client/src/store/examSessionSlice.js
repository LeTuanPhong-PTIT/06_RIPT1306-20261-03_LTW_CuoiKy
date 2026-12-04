import { createSlice } from '@reduxjs/toolkit';

const DRAFT_KEY = 'online_exam_active_session';

const loadSavedSession = () => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const persistSession = (session) => {
  if (!session) {
    localStorage.removeItem(DRAFT_KEY);
  } else {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(session));
  }
};

const examSessionSlice = createSlice({
  name: 'examSession',
  initialState: { activeSession: loadSavedSession() },
  reducers: {
    startSession(state, action) {
      const session = { ...action.payload, answers: {}, flaggedIds: [], tabSwitchCount: 0, currentIndex: 0 };
      state.activeSession = session;
      persistSession(session);
    },
    setCurrentIndex(state, action) {
      if (!state.activeSession) return;
      state.activeSession.currentIndex = action.payload;
      persistSession(state.activeSession);
    },
    selectAnswer(state, action) {
      if (!state.activeSession) return;
      const { questionId, optionIndex, questionType } = action.payload;
      const current = state.activeSession.answers[questionId] || [];
      const next =
        questionType === 'multiple'
          ? current.includes(optionIndex)
            ? current.filter((idx) => idx !== optionIndex)
            : [...current, optionIndex].sort((a, b) => a - b)
          : [optionIndex];
      state.activeSession.answers = { ...state.activeSession.answers, [questionId]: next };
      persistSession(state.activeSession);
    },
    toggleFlag(state, action) {
      if (!state.activeSession) return;
      const questionId = action.payload;
      const exists = state.activeSession.flaggedIds.includes(questionId);
      state.activeSession.flaggedIds = exists
        ? state.activeSession.flaggedIds.filter((id) => id !== questionId)
        : [...state.activeSession.flaggedIds, questionId];
      persistSession(state.activeSession);
    },
    incrementTabSwitch(state) {
      if (!state.activeSession) return;
      state.activeSession.tabSwitchCount += 1;
      persistSession(state.activeSession);
    },
    clearSession(state) {
      state.activeSession = null;
      persistSession(null);
    },
  },
});

export const {
  startSession,
  setCurrentIndex,
  selectAnswer,
  toggleFlag,
  incrementTabSwitch,
  clearSession,
} = examSessionSlice.actions;
export default examSessionSlice.reducer;
