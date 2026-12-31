import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { COLORS, RADII, SPACING, SolMascot } from 'shared-ui';
import { useProgressStore, calculateQuizStars } from 'core-logic';
import { selectQuizQuestions, QuizQuestion } from '../data/quizData';
import { planets } from '../data/planets';

export default function QuizScreen({ navigation, routeParams }: any) {
  const planetId: string | undefined = routeParams?.planetId;
  const targetPlanet = planetId ? planets.find((p) => p.id === planetId) : undefined;
  const quizScopeLabel = targetPlanet ? `${targetPlanet.name} Quiz` : 'Solar System Quiz';
  const accentColor = targetPlanet?.color || COLORS.astronomy;
  const recordQuizResult = useProgressStore((s) => s.recordQuizResult);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const startQuiz = () => {
    setActiveQuestions(selectQuizQuestions(planetId, 5));
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowResults(false);
    setSelectedAnswer(null);
  };

  useEffect(() => {
    startQuiz();
  }, [planetId]);

  const question = activeQuestions[currentQuestionIndex];
  if (!question) return null;

  const isCorrect = selectedAnswer === question.correctAnswer;

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    if (answer === question.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex((idx) => idx + 1);
      setSelectedAnswer(null);
    } else {
      recordQuizResult('astronomy', score, activeQuestions.length, planetId);
      setShowResults(true);
    }
  };

  const starsEarned = calculateQuizStars(score, activeQuestions.length);
  const progressPct = ((currentQuestionIndex + (selectedAnswer ? 1 : 0)) / activeQuestions.length) * 100;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {showResults ? (
          <View style={styles.card}>
            <SolMascot size="lg" variant="space" />
            <Text style={styles.title}>
              {targetPlanet ? `${targetPlanet.name} Quiz Complete!` : 'Solar System Quiz Complete!'}
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3].map((n) => (
                <Text key={n} style={[styles.bigStar, n <= starsEarned ? styles.starGold : styles.starDim]}>
                  ★
                </Text>
              ))}
            </View>
            <Text style={styles.scoreText}>
              You scored {score} out of {activeQuestions.length}
            </Text>
            <Text style={styles.resultNote}>
              {starsEarned === 3
                ? 'Superstar Explorer! You mastered these space facts!'
                : starsEarned === 2
                  ? 'Great work! Try one more round for all 3 stars!'
                  : 'Good start! Explore the planet cards and try again!'}
            </Text>

            <TouchableOpacity style={styles.actionButton} onPress={startQuiz} activeOpacity={0.85}>
              <Text style={styles.actionButtonText}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.outlineButton]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.85}
            >
              <Text style={styles.outlineButtonText}>Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={[styles.scopeBadge, { borderColor: accentColor }]}>
              <Text style={[styles.scopeBadgeText, { color: accentColor }]}>★ {quizScopeLabel}</Text>
            </View>
            <View style={styles.topMetaRow}>
              <Text style={styles.progressText}>
                Question {currentQuestionIndex + 1} of {activeQuestions.length}
              </Text>
              <Text style={styles.scorePill}>Score: {score}</Text>
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>

            <Text style={styles.questionText}>{question.question}</Text>

            <View style={styles.optionsContainer}>
              {question.options.map((option: string, index: number) => {
                let buttonStyle: StyleProp<ViewStyle> = styles.optionButton;
                let textStyle: StyleProp<TextStyle> = styles.optionText;

                if (selectedAnswer) {
                  if (option === question.correctAnswer) {
                    buttonStyle = [styles.optionButton, styles.correctOption];
                    textStyle = [styles.optionText, styles.correctText];
                  } else if (option === selectedAnswer) {
                    buttonStyle = [styles.optionButton, styles.wrongOption];
                    textStyle = [styles.optionText, styles.wrongText];
                  }
                }

                return (
                  <TouchableOpacity
                    key={index}
                    style={buttonStyle}
                    onPress={() => handleAnswer(option)}
                    disabled={!!selectedAnswer}
                    activeOpacity={0.75}
                  >
                    <Text style={textStyle}>{option}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {selectedAnswer ? (
              <View
                style={[
                  styles.feedbackBox,
                  isCorrect ? styles.feedbackCorrect : styles.feedbackWrong,
                ]}
              >
                <Text style={[styles.feedbackHeading, { color: isCorrect ? COLORS.success : COLORS.gold }]}>
                  {isCorrect ? '✓ Spot On!' : `Not quite! The answer is ${question.correctAnswer}.`}
                </Text>
                <Text style={styles.feedbackBody}>{question.explanation}</Text>
                <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.85}>
                  <Text style={styles.nextButtonText}>
                    {currentQuestionIndex < activeQuestions.length - 1 ? 'Next Question →' : 'See Results →'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 580,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    padding: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    gap: SPACING.md,
  },
  scopeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  scopeBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  topMetaRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  scorePill: {
    color: COLORS.goldLight,
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    fontSize: 13,
    fontWeight: '800',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.astronomy,
    borderRadius: RADII.pill,
  },
  questionText: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginVertical: SPACING.md,
    lineHeight: 30,
  },
  optionsContainer: {
    width: '100%',
    gap: SPACING.sm,
  },
  optionButton: {
    width: '100%',
    paddingVertical: 15,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  optionText: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  correctOption: {
    backgroundColor: 'rgba(74, 222, 128, 0.18)',
    borderColor: COLORS.success,
  },
  correctText: {
    color: COLORS.success,
  },
  wrongOption: {
    backgroundColor: 'rgba(248, 113, 113, 0.18)',
    borderColor: COLORS.danger,
  },
  wrongText: {
    color: COLORS.danger,
  },
  feedbackBox: {
    width: '100%',
    borderRadius: RADII.md,
    padding: SPACING.lg,
    borderWidth: 1,
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  feedbackCorrect: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  feedbackWrong: {
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  feedbackHeading: {
    fontSize: 16,
    fontWeight: '800',
  },
  feedbackBody: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  nextButton: {
    marginTop: SPACING.xs,
    backgroundColor: COLORS.astronomy,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  nextButtonText: {
    color: COLORS.textInverse,
    fontSize: 15,
    fontWeight: '900',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bigStar: { fontSize: 38 },
  starGold: { color: COLORS.gold },
  starDim: { color: 'rgba(255,255,255,0.18)' },
  scoreText: {
    color: COLORS.astronomy,
    fontSize: 20,
    fontWeight: '800',
  },
  resultNote: {
    color: COLORS.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  actionButton: {
    backgroundColor: COLORS.purple,
    width: '100%',
    paddingVertical: 14,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  actionButtonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
  },
  outlineButtonText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
});
