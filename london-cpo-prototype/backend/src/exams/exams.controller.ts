import { Controller, Get, Post, Put, Body, Param, UseGuards, Request, Ip, Headers } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    return await this.examsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return await this.examsService.findOne(id);
  }

  @Post('attempts')
  @UseGuards(JwtAuthGuard)
  async startAttempt(
    @Request() req,
    @Body() body: { exam_id: string },
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ) {
    return await this.examsService.startAttempt(
      req.user.userId,
      body.exam_id,
      ip,
      userAgent,
    );
  }

  @Put('attempts/:id/answer')
  @UseGuards(JwtAuthGuard)
  async recordAnswer(
    @Param('id') attemptId: string,
    @Body() body: { question_id: string; selected_option: string },
  ) {
    await this.examsService.recordAnswer(
      attemptId,
      body.question_id,
      body.selected_option,
    );
    return { message: 'Answer recorded' };
  }

  @Post('attempts/:id/background')
  @UseGuards(JwtAuthGuard)
  async recordBackground(@Param('id') attemptId: string) {
    await this.examsService.recordBackgroundEvent(attemptId);
    return { message: 'Background event recorded' };
  }

  @Post('attempts/:id/submit')
  @UseGuards(JwtAuthGuard)
  async submitAttempt(@Param('id') attemptId: string) {
    return await this.examsService.submitAttempt(attemptId);
  }

  @Get('attempts/me/history')
  @UseGuards(JwtAuthGuard)
  async getUserAttempts(@Request() req) {
    return await this.examsService.getUserAttempts(req.user.userId);
  }
}
