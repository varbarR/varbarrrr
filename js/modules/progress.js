/**
 * Модуль отслеживания прогресса обучения в LocalStorage.
 * Сохраняет прочитанные темы, лучшие баллы за тесты и решенные практические задачи.
 */

const STORAGE_KEY = "sql_school_progress";

const defaultProgress = {
  completedTopics: [], // ID прочитанных тем
  testScores: {},      // { topicId: { score, total } }
  solvedTasks: [],     // ID решенных практических задач в песочнице
};

export function getProgress() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    return { ...defaultProgress };
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Ошибка чтения прогресса, сброс к значениям по умолчанию", e);
    return { ...defaultProgress };
  }
}

export function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markTopicAsRead(topicId) {
  const p = getProgress();
  if (!p.completedTopics.includes(topicId)) {
    p.completedTopics.push(topicId);
    saveProgress(p);
  }
}

export function saveTestResult(topicId, score, total) {
  const p = getProgress();
  if (!p.testScores[topicId] || p.testScores[topicId].score < score) {
    p.testScores[topicId] = { score, total, date: new Date().toLocaleDateString() };
    saveProgress(p);
  }
}

export function markTaskAsSolved(taskId) {
  const p = getProgress();
  if (!p.solvedTasks.includes(taskId)) {
    p.solvedTasks.push(taskId);
    saveProgress(p);
  }
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...defaultProgress };
}

export function getProgressStats(allTopics, allTasks) {
  const p = getProgress();
  
  const topicsTotal = allTopics.length;
  const topicsCompleted = p.completedTopics.length;
  const topicsPercent = topicsTotal > 0 ? Math.round((topicsCompleted / topicsTotal) * 100) : 0;

  const tasksTotal = allTasks.length;
  const tasksCompleted = p.solvedTasks.length;
  const tasksPercent = tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0;

  // Рассчитываем средний балл за тесты
  const testResults = Object.values(p.testScores);
  let totalCorrect = 0;
  let totalQuestions = 0;
  testResults.forEach(res => {
    totalCorrect += res.score;
    totalQuestions += res.total;
  });
  const avgTestScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const overallPercent = Math.round((topicsPercent + tasksPercent) / 2);

  return {
    topicsTotal,
    topicsCompleted,
    topicsPercent,
    tasksTotal,
    tasksCompleted,
    tasksPercent,
    avgTestScore,
    overallPercent
  };
}
