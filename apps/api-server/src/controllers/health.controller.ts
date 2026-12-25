import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle()
@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({
    summary: 'Health Check Endpoint for CI/CD Smoke Tests & Container Probes',
  })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy and ready to serve traffic',
  })
  checkHealth() {
    return {
      status: 'ok',
      service: 'wearsy-backend',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'production',
    };
  }
}
