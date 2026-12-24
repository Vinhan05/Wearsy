import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiGatewayService } from '../services/ai-gateway.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('System & AI Bridge')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('system')
export class SystemController {
  constructor(private readonly aiGatewayService: AiGatewayService) {}

  @Get('ai-status')
  @ApiOperation({
    summary: 'Kiểm tra URL AI Orchestrator đang hoạt động trên Render',
  })
  getAiStatus() {
    return this.aiGatewayService.getStatus();
  }
}
