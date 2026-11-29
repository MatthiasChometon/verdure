import { JwtService } from '@nestjs/jwt';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { expect } from 'vitest';
import { AiService } from '../../../infrastructure/ai/service';
import { type Database } from '../../../infrastructure/database/token';
import { MailService } from '../../../infrastructure/mail/service';
import { bootTestApp } from '../../../infrastructure/testing/test-app';
import { BackgroundTasks } from '../../../infrastructure/background/service';
import { SessionCookie } from '../../auth/currentUser/cookie';
import { AiStub } from '../../../infrastructure/testing/ai.stub';
import { user } from '../../user/schema';
import { insertTestUser } from '../../user/testing/test-user';
import { MailStub } from '../../../infrastructure/testing/mail.stub';
import { improvementRequest } from '../../improvementRequest/schema';
import { bugReport, reportBlock } from '../schema';

export const ADMIN_EMAIL = 'admin@test.dev';
export const READER_EMAIL = 'reader@test.dev';

// Must be set before the module compiles — Admins reads it from env, not a stub.
process.env.ADMIN_EMAILS = ADMIN_EMAIL;

export type GraphqlBody<T> = { data?: T; errors?: unknown[] };

// Boots the whole app once against the test database, records the emails it
// would send, and hands out an admin session and a plain reader session.
export class BugReportTestHarness {
  private app!: NestFastifyApplication;
  database!: Database;
  readonly mail = new MailStub();
  adminToken!: string;
  readerToken!: string;

  async init(): Promise<void> {
    const { app, database } = await bootTestApp([
      { provide: AiService, useValue: new AiStub() },
      { provide: MailService, useValue: this.mail },
    ]);
    this.app = app;
    this.database = database;

    await this.reset();
    await this.database.delete(user);
    const admin = await insertTestUser(this.database, 'admin');
    const reader = await insertTestUser(this.database, 'reader');

    const jwt = this.app.get(JwtService);
    this.adminToken = await jwt.signAsync({ sub: admin.id });
    this.readerToken = await jwt.signAsync({ sub: reader.id });
  }

  // The announcement leaves after the answer: wait for it before reading the mailbox.
  async announced(): Promise<void> {
    await this.app.get(BackgroundTasks).idle();
  }

  async reset(): Promise<void> {
    // A previous test's announcement may still be leaving: let it finish first.
    await this.announced();
    await this.database.delete(bugReport);
    await this.database.delete(reportBlock);
    await this.database.delete(improvementRequest);
    this.mail.reset();
  }

  async close(): Promise<void> {
    await this.reset();
    await this.database.delete(user);
    await this.app.close();
  }

  // Raw call: returns the GraphQL body (data + errors). Token optional, for the
  // auth cases that assert on `errors`.
  async request<T>(
    query: string,
    variables?: Record<string, unknown>,
    token?: string,
  ): Promise<GraphqlBody<T>> {
    const headers =
      token === undefined
        ? {}
        : { cookie: `${this.app.get(SessionCookie).token}=${token}` };
    const response = await this.app.inject({
      method: 'POST',
      url: '/graphql',
      headers,
      payload: { query, variables },
    });
    return response.json<GraphqlBody<T>>();
  }

  // Happy-path call: asserts a body with no errors and returns its data.
  async graphql<T>(
    query: string,
    token: string,
    variables?: Record<string, unknown>,
  ): Promise<T> {
    const body = await this.request<T>(query, variables, token);
    expect(body.errors).toBeUndefined();
    return body.data as T;
  }
}
