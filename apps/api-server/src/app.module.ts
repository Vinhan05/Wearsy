import { Logger, Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { getDatabaseConfig } from './config/database.config';
import { RoutesModule } from './routes/routes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 giây
        limit: 10, // Tối đa 10 requests / phút (Rate limiting chống Brute Force)
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: getDatabaseConfig,
    }),
    RoutesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit(): Promise<void> {
    if (typeof this.dataSource?.query !== 'function') {
      return;
    }

    if (this.dataSource.options?.type !== 'postgres') {
      this.logger.warn(
        `Skipping PostgreSQL schema bootstrap for driver: ${String(this.dataSource.options?.type)}`,
      );
      return;
    }

    try {
      await this.dataSource.query(`
        CREATE TABLE IF NOT EXISTS pending_email_otps (
          email VARCHAR(255) PRIMARY KEY,
          code_hash CHAR(64) NOT NULL,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          failed_attempts INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT pending_email_otps_attempts_nonnegative
            CHECK (failed_attempts >= 0)
        );
      `);
      await this.dataSource.query(`
        CREATE INDEX IF NOT EXISTS idx_pending_email_otps_expires_at
          ON pending_email_otps(expires_at);
      `);
      await this.dataSource.query(`
        CREATE TABLE IF NOT EXISTS revoked_access_tokens (
          token_hash CHAR(64) PRIMARY KEY,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await this.dataSource.query(`
        CREATE INDEX IF NOT EXISTS idx_revoked_access_tokens_expires_at
          ON revoked_access_tokens(expires_at);
      `);
      await this.dataSource.query(`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = 'users'
          ) THEN
            ALTER TABLE users ADD COLUMN IF NOT EXISTS "consentAcceptedAt" TIMESTAMP WITH TIME ZONE;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS "consentVersion" VARCHAR(50);
            ALTER TABLE users ADD COLUMN IF NOT EXISTS "analyticsConsent" BOOLEAN NOT NULL DEFAULT false;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(512);
          END IF;
        END $$;
      `);
      this.logger.log('Database schema bootstrap completed successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Database schema bootstrap failed: ${message}`);
    }
  }
}
