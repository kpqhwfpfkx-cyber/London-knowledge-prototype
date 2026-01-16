import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  AppState,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ExamInProgressScreen = ({ route, navigation }: any) => {
  const { attemptId, questions, timeLimit } = route.params;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(timeLimit ? timeLimit * 60 : null);

  const currentQuestion = questions[currentQuestionIndex];

  // Track app backgrounding (anti-cheat)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'background') {
        try {
          const token = await AsyncStorage.getItem('access_token');
          await axios.post(
            `http://localhost:3000/api/v1/exams/attempts/${attemptId}/background`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (error) {
          console.error('Failed to record background event:', error);
        }
      }
    });

    return () => subscription.remove();
  }, []);

  // Timer
  useEffect(() => {
    if (!timeRemaining) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const selectAnswer = async (option: string) => {
    const questionId = currentQuestion.id;
    
    // Update local state
    setAnswers({ ...answers, [questionId]: option });

    // Record answer on backend
    try {
      const token = await AsyncStorage.getItem('access_token');
      await axios.put(
        `http://localhost:3000/api/v1/exams/attempts/${attemptId}/answer`,
        {
          question_id: questionId,
          selected_option: option,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Failed to record answer:', error);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitExam = async () => {
    Alert.alert(
      'Submit Exam',
      'Are you sure you want to submit? You cannot change your answers after submission.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('access_token');
              const response = await axios.post(
                `http://localhost:3000/api/v1/exams/attempts/${attemptId}/submit`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );

              navigation.replace('ExamResults', { results: response.data });
            } catch (error) {
              Alert.alert('Error', 'Failed to submit exam');
            }
          },
        },
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.questionCounter}>
          Question {currentQuestionIndex + 1} of {questions.length}
        </Text>
        {timeRemaining !== null && (
          <Text style={styles.timer}>{formatTime(timeRemaining)}</Text>
        )}
      </View>

      {/* Question */}
      <ScrollView style={styles.content}>
        <Text style={styles.questionText}>{currentQuestion.question_text}</Text>

        {/* Options */}
        {currentQuestion.options.map((option: any) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.option,
              answers[currentQuestion.id] === option.key && styles.optionSelected,
            ]}
            onPress={() => selectAnswer(option.key)}
          >
            <Text
              style={[
                styles.optionText,
                answers[currentQuestion.id] === option.key && styles.optionTextSelected,
              ]}
            >
              {option.key}. {option.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
          onPress={previousQuestion}
          disabled={currentQuestionIndex === 0}
        >
          <Text style={styles.navButtonText}>← Previous</Text>
        </TouchableOpacity>

        {currentQuestionIndex === questions.length - 1 ? (
          <TouchableOpacity style={styles.submitButton} onPress={submitExam}>
            <Text style={styles.submitButtonText}>SUBMIT</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.navButton} onPress={nextQuestion}>
            <Text style={styles.navButtonText}>Next →</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  questionCounter: {
    color: '#888',
    fontSize: 14,
  },
  timer: {
    color: '#b8860b',
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  questionText: {
    fontSize: 18,
    color: '#ffffff',
    marginBottom: 24,
    lineHeight: 26,
  },
  option: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#333',
  },
  optionSelected: {
    borderColor: '#b8860b',
    backgroundColor: '#2a2408',
  },
  optionText: {
    color: '#ffffff',
    fontSize: 16,
  },
  optionTextSelected: {
    color: '#b8860b',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
  },
  navButton: {
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    color: '#b8860b',
    fontSize: 16,
  },
  submitButton: {
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#b8860b',
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ExamInProgressScreen;
