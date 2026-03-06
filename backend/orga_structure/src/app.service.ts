
import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

// src/app.service.ts
@Injectable()
export class AppService implements OnModuleInit {
  constructor(private dataSource: DataSource) {}

  onModuleInit() {
    console.log('DB connection ready?', this.dataSource.isInitialized);
  }

  getDbStatus() {
    return { connected: this.dataSource.isInitialized };
  }
}