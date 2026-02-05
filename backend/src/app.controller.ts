import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  healthCheck() {
    return this.appService.getHealthStatus();
  }

  @Get()
  getRoot() {
    return {
      message: 'Barber PWA API',
      version: '1.0.0',
      status: 'running',
    };
  }
}