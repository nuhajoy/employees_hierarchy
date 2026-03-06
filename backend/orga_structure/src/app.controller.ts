// src/app.controller.ts
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private svc: AppService) {}

  @Get('db-status')
  dbStatus() {
    return this.svc.getDbStatus();
  }
}