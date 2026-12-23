// The sign in's refusal of a gateway that is not an address. The refusal comes before the command listens on the
// loopback, so a refused command ends at once: a server opened first kept the command running until its ten minutes
// ran out, and the timer then rejected a promise nothing awaited any more.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signIn } from './loopbackSignIn.ts';
import type { SignInDeps } from './loopbackSignIn.ts';

// The servers this process listens with. The sign in opens one on the loopback; the test runner opens none.
const listeningServers = () => process.getActiveResourcesInfo().filter((name) => name === 'TCPServerWrap').length;

function deps(gateway: string): SignInDeps {
  return {
    gateway,
    fetch: async () => {
      throw new Error('The gateway was called.');
    },
    print: () => undefined,
    openBrowser: () => undefined,
    timeoutMs: 50,
  };
}

test('a gateway that is not an http or https address is refused before the loopback server listens', async () => {
  for (const gateway of ['not-a-url', '--no-browser', 'localhost:8787', 'ftp://gateway.test']) {
    const error = await signIn(deps(gateway)).then(() => null, (reason: Error) => reason);
    assert.ok(error, `${gateway}: the sign in went through`);
    assert.equal(listeningServers(), 0, `${gateway}: the loopback server is still listening after the refusal`);
    assert.equal(error.message, `The gateway is not an http or https address: ${gateway}`);
  }
});
