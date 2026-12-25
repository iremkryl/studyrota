import { getGradingScaleById } from '../constants/gradingScales.js';

// Geçerli sayısal not kontrolü (0 geçerlidir, null/boş geçersizdir)
export function hasValidScore(score) {
  return typeof score === 'number' && !Number.isNaN(score);
}

// Sayı yuvarlama
export function roundTo(value, decimals = 2) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

// 100'lük puanı harf notu ve 4'lük katsayıya çevirme
export function convertScoreToGrade(score, scaleId) {
  if (!hasValidScore(score)) return null;

  const clampedScore = roundTo(Math.max(0, Math.min(100, score)), 2);
  const scale = getGradingScaleById(scaleId);
  const matched =
    scale.grades.find((item) => clampedScore >= item.minScore) ||
    scale.grades[scale.grades.length - 1];

  return matched;
}

// Hedef not için gereken puan analizi
function analyzeTarget(targetScore, earnedPoints, completedWeight) {
  if (completedWeight === 0) {
    return {
      status: 'no_grades',
      requiredScore: roundTo(targetScore, 1),
      maxPossibleScore: 100,
    };
  }

  if (completedWeight >= 100) {
      const finalEarned = roundTo(earnedPoints, 2);
      return {
        status: finalEarned >= targetScore ? 'achieved_final' : 'missed_final',
        requiredScore: finalEarned >= targetScore ? 0 : null,
        maxPossibleScore: roundTo(finalEarned, 1),
      };
    }

  const remainingFraction = (100 - completedWeight) / 100;
  const neededRaw = (targetScore - earnedPoints) / remainingFraction;
  const maxPossible = earnedPoints + remainingFraction * 100;

  if (neededRaw <= 0) {
    return {
      status: 'already_reached',
      requiredScore: 0,
      maxPossibleScore: roundTo(maxPossible, 1),
    };
  }

  if (neededRaw > 100) {
    return {
      status: 'unreachable',
      requiredScore: roundTo(neededRaw, 1),
      maxPossibleScore: roundTo(maxPossible, 1),
    };
  }

  return {
    status: 'reachable',
    requiredScore: roundTo(neededRaw, 1),
    maxPossibleScore: roundTo(maxPossible, 1),
  };
}

// Ders bazlı not ve ilerleme hesabı
export function calculateCourseMetrics(course, courseAssessments, scaleId) {
  const totalCount = courseAssessments.length;
  let totalWeight = 0;
  let completedWeight = 0;
  let completedCount = 0;
  let earnedPoints = 0;
  let scoreSum = 0;

  for (const item of courseAssessments) {
    const weight = Number(item.weight) || 0;
    totalWeight += weight;

    if (hasValidScore(item.score)) {
      completedCount += 1;
      completedWeight += weight;
      earnedPoints += (item.score * weight) / 100;
      scoreSum += item.score;
    }
  }

  // Harf notundan önce yuvarlama
  const rawWeightedAverage =
    completedWeight > 0 ? (earnedPoints / completedWeight) * 100 : null;
  const weightedAverage =
    rawWeightedAverage !== null ? roundTo(rawWeightedAverage, 2) : null;
  const arithmeticAverage =
    completedCount > 0 ? roundTo(scoreSum / completedCount, 2) : null;
  const gradeInfo =
    weightedAverage !== null
      ? convertScoreToGrade(weightedAverage, scaleId)
      : null;

  const targetScore = Number(course.targetScore) || 0;
  const remainingWeight = Math.max(0, 100 - completedWeight);

  let weightStatus = 'under';
  if (Math.abs(totalWeight - 100) < 0.01) {
    weightStatus = 'complete';
  } else if (totalWeight > 100) {
    weightStatus = 'over';
  }

  const targetAnalysis = analyzeTarget(
    targetScore,
    earnedPoints,
    completedWeight
  );

  return {
    totalCount,
    completedCount,
    totalWeight: roundTo(totalWeight, 1),
    completedWeight: roundTo(completedWeight, 1),
    remainingWeight: roundTo(remainingWeight, 1),
    earnedPoints: roundTo(earnedPoints, 2),
    weightedAverage,
    arithmeticAverage,
    gradeInfo,
    weightStatus,
    targetAnalysis,
    isBelowTarget: weightedAverage !== null && weightedAverage < targetScore,
  };
}

// Dönem geneli özet hesabı
export function calculateTermSummary(
  courses,
  assessments,
  scaleId,
  averageMode = 'weighted'
) {
  let totalCredits = 0;
  let weightedScoreSum = 0;
  let weightedGpaSum = 0;
  let weightedCreditSum = 0;
  let arithmeticScoreSum = 0;
  let arithmeticGpaSum = 0;
  let gradedCourseCount = 0;
  let belowTargetCount = 0;

  for (const course of courses) {
    const credit = Number(course.credit) || 0;
    totalCredits += credit;

    const courseAssessments = assessments.filter(
      (item) => item.courseId === course.id
    );
    const metrics = calculateCourseMetrics(course, courseAssessments, scaleId);

    if (metrics.weightedAverage !== null && metrics.gradeInfo) {
      gradedCourseCount += 1;
      arithmeticScoreSum += metrics.weightedAverage;
      arithmeticGpaSum += metrics.gradeInfo.gpa;

      weightedScoreSum += metrics.weightedAverage * credit;
      weightedGpaSum += metrics.gradeInfo.gpa * credit;
      weightedCreditSum += credit;

      if (metrics.isBelowTarget) {
        belowTargetCount += 1;
      }
    }
  }

  let termAverage = null;
  let termGpa = null;

  if (gradedCourseCount > 0) {
    if (averageMode === 'weighted' && weightedCreditSum > 0) {
      termAverage = roundTo(weightedScoreSum / weightedCreditSum, 2);
      termGpa = roundTo(weightedGpaSum / weightedCreditSum, 2);
    } else {
      termAverage = roundTo(arithmeticScoreSum / gradedCourseCount, 2);
      termGpa = roundTo(arithmeticGpaSum / gradedCourseCount, 2);
    }
  }

  const courseIds = new Set(courses.map((course) => course.id));
  const scopedAssessments = assessments.filter((item) =>
    courseIds.has(item.courseId)
  );
  const completedAssessments = scopedAssessments.filter((item) =>
    hasValidScore(item.score)
  ).length;

  return {
    courseCount: courses.length,
    gradedCourseCount,
    totalCredits,
    averageMode,
    termAverage,
    termGpa,
    termLetter:
      termAverage !== null ? convertScoreToGrade(termAverage, scaleId) : null,
    belowTargetCount,
    totalAssessments: scopedAssessments.length,
    completedAssessments,
  };
}