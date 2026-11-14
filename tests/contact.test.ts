import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { POST } from '../src/app/api/send/route';

const validMessage = {
  fullName: 'Camille',
  email: 'camille@example.com',
  subject: 'Projet 3D',
  message: 'Un projet de test sans envoi réel.',
};

test('contact API validates input and reports actual delivery to the owner', async (t) => {
  const previousKey = process.env.RESEND_API_KEY;
  t.after(() => {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  });
  t.mock.method(console, 'error', () => {});
  const sent: { body: Record<string, unknown>; key: string | null }[] = [];
  let responses: { status: number; body: unknown }[] = [];
  t.mock.method(
    globalThis,
    'fetch',
    async (input: string | URL | Request, init?: RequestInit) => {
      const request = new Request(input, init);
      assert.equal(request.url, 'https://api.resend.com/emails');
      sent.push({
        body: await request.json(),
        key: request.headers.get('Idempotency-Key'),
      });
      const response = responses.shift();
      assert.ok(response, 'Unexpected email request');
      return Response.json(response.body, { status: response.status });
    }
  );
  const submit = (body: unknown, key: string = randomUUID()) =>
    POST(
      new Request('http://localhost/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify(body),
      })
    );

  await t.test(
    'missing service and invalid JSON have explicit statuses',
    async () => {
      delete process.env.RESEND_API_KEY;
      assert.equal((await submit(validMessage)).status, 503);
      assert.equal(
        (
          await POST(
            new Request('http://localhost/api/send', {
              method: 'POST',
              body: '{',
            })
          )
        ).status,
        400
      );
      assert.equal((await submit(null)).status, 400);
      assert.equal(sent.length, 0);
    }
  );

  process.env.RESEND_API_KEY = 're_test_do_not_send';
  await t.test(
    'whitespace, oversized fields and invalid keys are rejected without sending',
    async () => {
      for (const invalid of [
        { ...validMessage, fullName: '   ' },
        { ...validMessage, subject: 'x'.repeat(121) },
        { ...validMessage, message: 'x'.repeat(1001) },
        { ...validMessage, email: 'invalid' },
      ])
        assert.equal((await submit(invalid)).status, 400);
      assert.equal((await submit(validMessage, 'bad-key')).status, 400);
      assert.equal(sent.length, 0);
    }
  );

  await t.test(
    'a filled honeypot is handled on the server without sending',
    async () => {
      assert.equal(
        (await submit({ ...validMessage, company: 'bot' })).status,
        200
      );
      assert.equal(sent.length, 0);
    }
  );

  await t.test(
    'a failed owner notification never confirms or announces success',
    async () => {
      responses = [
        {
          status: 500,
          body: { name: 'application_error', message: 'Test failure' },
        },
      ];
      sent.length = 0;
      const result = await submit(validMessage);
      assert.equal(result.status, 502);
      assert.equal((await result.json()).success, undefined);
      assert.equal(sent.length, 1);
      assert.deepEqual(sent[0].body.to, ['yohandoens.yd@gmail.com']);
    }
  );

  await t.test(
    'confirmation failure preserves success once the owner has the message',
    async () => {
      responses = [
        { status: 200, body: { id: 'notification-test' } },
        {
          status: 500,
          body: { name: 'application_error', message: 'Test failure' },
        },
      ];
      sent.length = 0;
      const result = await submit(validMessage);
      assert.equal(result.status, 200);
      const data = await result.json();
      assert.equal(data.success, true);
      assert.equal(data.confirmationSent, false);
      assert.match(data.message, /transmis à Yohan/);
      assert.equal(sent.length, 2);
    }
  );

  await t.test(
    'successful sends carry stable, distinct idempotency keys and reply-to',
    async () => {
      responses = [
        { status: 200, body: { id: 'notification-test' } },
        { status: 200, body: { id: 'confirmation-test' } },
      ];
      sent.length = 0;
      const key = randomUUID();
      const result = await submit(
        { ...validMessage, fullName: '  Camille  ' },
        key
      );
      assert.equal(result.status, 200);
      assert.equal((await result.json()).confirmationSent, true);
      assert.equal(sent[0].key, `contact-notification/${key}`);
      assert.equal(sent[1].key, `contact-confirmation/${key}`);
      assert.equal(sent[0].body.reply_to, validMessage.email);
      assert.match(
        String(sent[0].body.subject),
        /Nouveau contact: Camille - Projet 3D/
      );
      assert.deepEqual(sent[1].body.to, [validMessage.email]);
    }
  );
});
