import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';

const pages = readdirSync('dist', { recursive: true })
  .filter((file) => file.endsWith('index.html'))
  .map((file) => [file, readFileSync(resolve('dist', file), 'utf8').replace(/\s+/g, ' ')]);
const page = (path) => readFileSync(resolve('dist', path, 'index.html'), 'utf8').replace(/\s+/g, ' ');

// The product behavior behind each rule is in docs.vifi.us:
// your-agent/recording-and-compliance, calls-and-callers/messages.
test('no page repeats product claims the app does not support', () => {
  const outdated = [
    [/turn on recording/i, 'recording is already on for new accounts'],
    [/(?:replay|play back) (?:it )?anytime/i, 'recordings are deleted after the retention period'],
    [/never invents/i, 'an AI agent cannot guarantee this'],
    [/take messages,? and send texts/i, 'callers can only get one fixed follow-up text'],
  ];
  assert.ok(pages.length > 30);
  for (const [file, html] of pages) {
    for (const [pattern, why] of outdated) {
      assert.doesNotMatch(html, pattern, `${file}: ${why}`);
    }
  }
});

test('recording default and retention are stated where recordings are described', () => {
  for (const path of ['faq', 'how-it-works']) {
    assert.match(page(path), /Recording is on for new accounts/);
    assert.match(page(path), /90 days/);
  }
});

test('analytics carries its beta label', () => {
  assert.match(page('features'), /Call analytics \(beta\)/);
});
