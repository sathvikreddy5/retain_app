// ==========================================
// RETAIN RETENTION ENGINE
// ==========================================

const calculateRetention = ({
  previousRetention = 50,
  quizScore,
  difficulty = 3,
  daysSinceRevision = 0,
}) => {
  // ------------------------------------------
  // 1. Performance component
  // ------------------------------------------

  const performanceScore = quizScore;

  // ------------------------------------------
  // 2. Previous knowledge component
  // ------------------------------------------

  const previousScore = previousRetention;

  // ------------------------------------------
  // 3. Difficulty adjustment
  // ------------------------------------------

  const difficultyFactor = 1 + (difficulty - 3) * 0.05;

  // ------------------------------------------
  // 4. Time decay
  // ------------------------------------------

  const decay = Math.min(daysSinceRevision * 2, 20);

  // ------------------------------------------
  // 5. Calculate new retention
  // ------------------------------------------

  let newRetention = previousScore * 0.4 + performanceScore * 0.6;

  newRetention = newRetention * difficultyFactor;

  newRetention = newRetention - decay;

  // ------------------------------------------
  // Keep value between 0 and 100
  // ------------------------------------------

  newRetention = Math.max(0, Math.min(100, newRetention));

  return Math.round(newRetention);
};

// ==========================================
// RISK LEVEL
// ==========================================

const getRiskLevel = (retention) => {
  if (retention < 50) {
    return "HIGH";
  }

  if (retention < 70) {
    return "MEDIUM";
  }

  return "LOW";
};

// ==========================================
// NEXT REVISION
// ==========================================

const getNextRevisionDays = (retention) => {
  if (retention < 50) {
    return 1;
  }

  if (retention < 70) {
    return 2;
  }

  if (retention < 85) {
    return 4;
  }

  return 7;
};

module.exports = {
  calculateRetention,
  getRiskLevel,
  getNextRevisionDays,
};
