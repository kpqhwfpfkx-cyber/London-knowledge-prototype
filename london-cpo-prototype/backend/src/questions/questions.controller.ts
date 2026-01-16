import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get('preview')
  async getPreview(@Query('count') count: string = '10') {
    // Public endpoint - limited questions for preview
    const questions = await this.questionsService.findRandomQuestions(parseInt(count));
    
    // Remove correct answers for preview
    return questions.map(q => ({
      id: q.id,
      question_text: q.question_text,
      options: [
        { key: 'A', text: q.option_a },
        { key: 'B', text: q.option_b },
        { key: 'C', text: q.option_c },
        { key: 'D', text: q.option_d },
      ],
      category: q.category,
      difficulty: q.difficulty,
    }));
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Query() filters: any) {
    return await this.questionsService.findAll(filters);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return await this.questionsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() questionData: any) {
    return await this.questionsService.create(questionData);
  }
}
