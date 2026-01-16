import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ExamsListScreen = ({ navigation }: any) => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.get('http://localhost:3000/api/v1/exams', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExams(response.data);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const startExam = async (examId: string) => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.post(
        'http://localhost:3000/api/v1/exams/attempts',
        { exam_id: examId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Navigate to exam in progress
      navigation.navigate('ExamInProgress', {
        attemptId: response.data.attempt_id,
        questions: response.data.questions,
        timeLimit: response.data.time_limit_minutes,
      });
    } catch (error) {
      console.error('Failed to start exam:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#b8860b" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Exams</Text>
      </View>

      {exams.map((exam: any) => (
        <View key={exam.id} style={styles.examCard}>
          <Text style={styles.examTitle}>{exam.name}</Text>
          <Text style={styles.examDescription}>{exam.description}</Text>
          
          <View style={styles.examDetails}>
            <Text style={styles.detail}>
              📝 {exam.question_count} questions
            </Text>
            {exam.time_limit_minutes && (
              <Text style={styles.detail}>
                ⏱️ {exam.time_limit_minutes} minutes
              </Text>
            )}
            <Text style={styles.detail}>
              ✅ Pass: {exam.pass_percentage}%
            </Text>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => startExam(exam.id)}
          >
            <Text style={styles.startButtonText}>START EXAM</Text>
          </TouchableOpacity>
        </View>
      ))}

      {exams.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No exams available</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  loading: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  examCard: {
    backgroundColor: '#1a1a1a',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  examTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  examDescription: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
  },
  examDetails: {
    marginBottom: 16,
  },
  detail: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
  },
  startButton: {
    backgroundColor: '#b8860b',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  empty: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
});

export default ExamsListScreen;
