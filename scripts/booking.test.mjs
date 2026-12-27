import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';

const html = path => readFileSync(resolve('dist', path, 'index.html'), 'utf8');
const pages = [
  'features',
  ...['home-services', 'hvac', 'plumbing', 'electricians', 'medical-practices', 'legal', 'real-estate']
    .map(slug => `solutions/${slug}`),
];
const guide = 'https://docs.vifi.us/your-agent/appointments/';

test('booking is labelled beta and names each supported calendar', () => {
  for (const path of pages) {
    const section = html(path).split('<section').find(part => part.includes(guide));
    assert.ok(section, path);
    assert.match(section, /class="pill"[^>]*>Beta</, path);
    for (const name of ['Google Calendar', 'Outlook / Microsoft 365', 'Square Appointments', 'Cal.com']) {
      assert.ok(section.includes(name), `${path}: ${name}`);
    }
  }
});

test('features page lists the ten supported languages', () => {
  const page = html('features');
  for (const language of ['English', 'Dutch', 'French', 'German', 'Hindi', 'Italian', 'Japanese', 'Portuguese', 'Russian', 'Spanish']) {
    assert.ok(page.includes(language), language);
  }
});
