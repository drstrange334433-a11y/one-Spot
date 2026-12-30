import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from './index';

const env = {
  ASSETS: { fetch: async () => new Response('asset') },
  SUPABASE_URL: 'https://supabase.test',
  SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
};

function withFetch(handler: (path: string, init: RequestInit) => unknown | Promise<unknown>) {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const value = await handler(url.pathname + url.search, init);
    if (value instanceof Response) return value;
    return new Response(JSON.stringify(value), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;
  return () => { globalThis.fetch = original; };
}

test('link API stores the supplied long destination and custom WhatsApp alias', async () => {
  const longUrl = 'https://example.com/' + 'a'.repeat(7800);
  const calls: string[] = [];
  const restore = withFetch((path, init) => {
    calls.push(path);
    if (path === '/rest/v1/site_settings?select=key,value') {
      return [{ key: 'allow_anonymous_short_links', value: true }];
    }
    if (path.startsWith('/rest/v1/short_links?select=id&code=eq.whatsapp')) return [];
    if (path === '/rest/v1/blocked_domains?select=domain') return [];
    if (path === '/rest/v1/rpc/create_short_link') {
      const body = JSON.parse(String(init.body));
      assert.equal(body.p_code, 'whatsapp');
      assert.equal(body.p_target_url, longUrl);
      return {
        id: 'link-id',
        code: body.p_code,
        target_url: body.p_target_url,
        expires_at: null,
        has_password: false,
        created_at: '2026-12-30T00:00:00.000Z',
      };
    }
    throw new Error('Unexpected Supabase request: ' + path);
  });

  try {
    const response = await handle(
      new Request('https://one-spot.pages.dev/api/links', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetUrl: longUrl, alias: 'whatsapp' }),
      }),
      env,
    );
    const result = await response.json() as { code: string; targetUrl: string };
    assert.equal(response.status, 201);
    assert.equal(result.code, 'whatsapp');
    assert.equal(result.targetUrl, longUrl);
    assert.ok(calls.includes('/rest/v1/rpc/create_short_link'));
  } finally {
    restore();
  }
});

test('link API rejects reserved aliases before attempting creation', async () => {
  const restore = withFetch((path) => {
    if (path === '/rest/v1/site_settings?select=key,value') {
      return [{ key: 'allow_anonymous_short_links', value: true }];
    }
    throw new Error('Unexpected Supabase request: ' + path);
  });
  try {
    const response = await handle(
      new Request('https://one-spot.pages.dev/api/links', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetUrl: 'https://example.com', alias: 'admin' }),
      }),
      env,
    );
    const result = await response.json() as { error: string };
    assert.equal(response.status, 400);
    assert.equal(result.error, 'reserved_alias');
  } finally {
    restore();
  }
});

test('link API reports a duplicate custom alias as a conflict', async () => {
  const restore = withFetch((path) => {
    if (path === '/rest/v1/site_settings?select=key,value') {
      return [{ key: 'allow_anonymous_short_links', value: true }];
    }
    if (path.startsWith('/rest/v1/short_links?select=id&code=eq.messenger')) {
      return [{ id: 'already-used' }];
    }
    throw new Error('Unexpected Supabase request: ' + path);
  });
  try {
    const response = await handle(
      new Request('https://one-spot.pages.dev/api/links', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetUrl: 'https://m.me/examplepage', alias: 'messenger' }),
      }),
      env,
    );
    const result = await response.json() as { error: string };
    assert.equal(response.status, 409);
    assert.equal(result.error, 'alias_taken');
  } finally {
    restore();
  }
});

test('link resolver returns the original destination and records a click', async () => {
  const targetUrl = 'https://example.com/a/very/long/destination?source=messenger';
  const calls: string[] = [];
  const restore = withFetch((path) => {
    calls.push(path);
    if (path === '/rest/v1/rpc/resolve_short_link') {
      return [{ status: 'ok', target_url: targetUrl, link_id: 'link-id', password_required: false }];
    }
    if (path === '/rest/v1/rpc/record_short_link_click') return null;
    throw new Error('Unexpected Supabase request: ' + path);
  });
  try {
    const response = await handle(
      new Request('https://one-spot.pages.dev/api/links/resolve', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: 'messenger' }),
      }),
      env,
    );
    const result = await response.json() as { status: string; targetUrl: string };
    assert.equal(response.status, 200);
    assert.equal(result.status, 'ok');
    assert.equal(result.targetUrl, targetUrl);
    assert.ok(calls.includes('/rest/v1/rpc/record_short_link_click'));
  } finally {
    restore();
  }
});

test('AI text API applies requested summary style and careful mode', async () => {
  let prompt = '';
  const aiEnv = {
    ...env,
    AI: {
      run: async (_model: string, input: { messages: Array<{ role: string; content: string }> }) => {
        prompt = input.messages[0].content;
        return { response: 'A concise summary.' };
      },
    },
  };
  const restore = withFetch((path) => {
    if (path === '/rest/v1/site_settings?select=key,value') {
      return [{ key: 'ai_daily_limit_anon', value: 10 }];
    }
    if (path === '/rest/v1/rpc/get_usage_count') return 0;
    if (path === '/rest/v1/rpc/increment_usage') return 1;
    throw new Error('Unexpected Supabase request: ' + path);
  });
  try {
    const response = await handle(
      new Request('https://one-spot.pages.dev/api/ai/text', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'summarize',
          text: 'A long article with important facts.',
          highThinking: true,
          options: { length: 'short' },
        }),
      }),
      aiEnv,
    );
    const result = await response.json() as { output: string };
    assert.equal(response.status, 200);
    assert.equal(result.output, 'A concise summary.');
    assert.match(prompt, /2–3 sentences/);
    assert.match(prompt, /Take extra care/);
  } finally {
    restore();
  }
});
