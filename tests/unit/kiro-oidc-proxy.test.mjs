import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { kiroOidcFetch } from '../../src/lib/oauth/services/kiroOidcFetch.js';

 test('Kiro OIDC uses CONNECT through the configured proxy', async () => {
  const proxy = createServer();
  proxy.listen(0, '127.0.0.1');
  await once(proxy, 'listening');
  const key = 'OAUTH_PROXY_URL';
  const previous = process.env[key];
  process.env[key] = `http://127.0.0.1:${proxy.address().port}`;
  try {
    const seen = once(proxy, 'connect').then(([request, socket]) => {
      socket.end('HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n');
      return request.url;
    });
    const result = assert.rejects(kiroOidcFetch('https://oidc.us-east-1.amazonaws.com/token', {
      signal: AbortSignal.timeout(3000),
    }));
    const [target] = await Promise.all([seen, result]);
    assert.equal(target, 'oidc.us-east-1.amazonaws.com:443');
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
    proxy.close();
  }
});
