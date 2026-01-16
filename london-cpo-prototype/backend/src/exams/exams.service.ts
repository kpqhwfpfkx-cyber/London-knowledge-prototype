import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exam } from './entities/exam.entity';
import { ExamAttempt } from './entities/exam-attempt.entity';
import { QuestionsService } from '../questions/questions.service';

@Injectable()
export class ExamsService {
  constructor(
    @InjectRepository(Exam)
    private examsRepository: Repository<Exam>,
    @InjectRepository(ExamAttempt)
    private attemptsRepository: Repository<ExamAttempt>,
    private questionsService: QuestionsService,
  ) {}

  async findAll(): Promise<Exam[]> {
    return await this.examsRepository.find({ where: { is_active: true } });
  }

  async findOne(id: string): Promise<Exam> {
    return await this.examsRepository.findOne({ where: { id } });
  }

  async startAttempt(userId: string, examId: string, ipAddress?: string, userAgent?: string): Promise<any> {
    const exam = await this.findOne(examId);
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Get random questions
    const questions = await this.questionsService.findRandomQuestions(exam.question_count);
    
    if (questions.length < exam.question_count) {
      throw new BadRequestException('Not enough questions available');
    }

    // Shuffle options for each question (anti-cheat)
    const shuffledQuestions = questions.map(q => this.questionsService.shuffleOptions(q));

    // Create attempt record
    const attempt = this.attemptsRepository.create({
      user_id: userId,
      exam_id: examId,
      status: 'IN_PROGRESS',
      questions_data: {
        questions: shuffledQuestions,
        answers: {},
        correct_answers: questions.reduce((acc, q) => {
          acc[q.id] = q.correct_option;
          return acc;
        }, {}),
      },
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    const savedAttempt = await this.attemptsRepository.save(attempt);

    // Return questions without correct answers
    return {
      attempt_id: savedAttempt.id,
      exam_name: exam.name,
      time_limit_minutes: exam.time_limit_minutes,
      question_count: exam.question_count,
      pass_percentage: exam.pass_percentage,
      questions: shuffledQuestions,
    };
  }

  async recordAnswer(attemptId: string, questionId: string, selectedOption: string): Promise<void> {
    const attempt = await this.attemptsRepository.findOne({ where: { id: attemptId } });
    
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Attempt is not in progress');
    }

    // Update answers in questions_data
    attempt.questions_data.answers[questionId] = selectedOption;
    await this.attemptsRepository.save(attempt);
  }

  async submitAttempt(attemptId: string): Promise<any> {
    const attempt = await this.attemptsRepository.findOne({ where: { id: attemptId } });
    
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Attempt already submitted');
    }

    const exam = await this.findOne(attempt.exam_id);
    
    // Calculate score
    const { answers, correct_answers, questions } = attempt.questions_data;
    let score = 0;
    const results = [];

    for (const question of questions) {
      const userAnswer = answers[question.id];
      const correctAnswer = correct_answers[question.id];
      const isCorrect = userAnswer === correctAnswer;
      
      if (isCorrect) {
        score++;
      }

      results.push({
        question_id: question.id,
        question_text: question.question_text,
        user_answer: userAnswer,
        correct_answer: correctAnswer,
        is_correct: isCorrect,
      });
    }

    const percentage = (score / questions.length) * 100;
    const passed = percentage >= exam.pass_percentage;

    // Calculate time taken
    const timeTaken = Math.floor((new Date().getTime() - attempt.time_started.getTime()) / 1000);

    // Update attempt
    attempt.status = 'COMPLETED';
    attempt.score = score;
    attempt.percentage = percentage;
    attempt.passed = passed;
    attempt.time_completed = new Date();
    attempt.time_taken_seconds = timeTaken;

    await this.attemptsRepository.save(attempt);

    return {
      attempt_id: attemptId,
      status: 'COMPLETED',
      score,
      total_questions: questions.length,
      percentage: percentage.toFixed(2),
      passed,
      time_taken_seconds: timeTaken,
      results,
    };
  }

  async recordBackgroundEvent(attemptId: string): Promise<void> {
    const attempt = await this.attemptsRepository.findOne({ where: { id: attemptId } });
    
    if (attempt && attempt.status === 'IN_PROGRESS') {
      attempt.background_count++;
      
      // Terminate if too many background events (anti-cheat)
      if (attempt.background_count >= 3) {
        attempt.status = 'TERMINATED';
        attempt.terminated_reason = 'Excessive app backgrounding detected';
      }
      
      await this.attemptsRepository.save(attempt);
    }
  }

  async getUserAttempts(userId: string): Promise<ExamAttempt[]> {
    return await this.attemptsRepository.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });
  }
}
