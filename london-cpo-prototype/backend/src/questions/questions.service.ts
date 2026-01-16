import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './entities/question.entity';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
  ) {}

  async findAll(filters?: {
    category?: string;
    difficulty?: number;
    is_published?: boolean;
  }): Promise<Question[]> {
    const query = this.questionsRepository.createQueryBuilder('question');

    if (filters?.category) {
      query.andWhere('question.category = :category', { category: filters.category });
    }

    if (filters?.difficulty) {
      query.andWhere('question.difficulty = :difficulty', { difficulty: filters.difficulty });
    }

    if (filters?.is_published !== undefined) {
      query.andWhere('question.is_published = :is_published', { is_published: filters.is_published });
    }

    return await query.getMany();
  }

  async findRandomQuestions(count: number, filters?: {
    category?: string;
    difficulty?: number;
  }): Promise<Question[]> {
    const query = this.questionsRepository.createQueryBuilder('question')
      .where('question.is_published = :is_published', { is_published: true });

    if (filters?.category) {
      query.andWhere('question.category = :category', { category: filters.category });
    }

    if (filters?.difficulty) {
      query.andWhere('question.difficulty = :difficulty', { difficulty: filters.difficulty });
    }

    query.orderBy('RANDOM()').limit(count);

    return await query.getMany();
  }

  async findOne(id: string): Promise<Question> {
    return await this.questionsRepository.findOne({ where: { id } });
  }

  async create(questionData: Partial<Question>): Promise<Question> {
    const question = this.questionsRepository.create(questionData);
    return await this.questionsRepository.save(question);
  }

  async update(id: string, updateData: Partial<Question>): Promise<Question> {
    await this.questionsRepository.update(id, updateData);
    return await this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    await this.questionsRepository.delete(id);
  }

  // Shuffle options for a question (anti-cheat)
  shuffleOptions(question: Question): any {
    const options = [
      { key: 'A', text: question.option_a },
      { key: 'B', text: question.option_b },
      { key: 'C', text: question.option_c },
      { key: 'D', text: question.option_d },
    ];

    // Fisher-Yates shuffle
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return {
      id: question.id,
      question_text: question.question_text,
      options,
      category: question.category,
      difficulty: question.difficulty,
    };
  }
}
