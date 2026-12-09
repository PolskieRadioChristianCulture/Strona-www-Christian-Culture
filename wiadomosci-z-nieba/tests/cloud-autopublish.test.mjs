import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { runDailyCycle } from '../src/pipeline.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

test('chmurowa idempotencja: świeża baza SQLite nie nadpisuje istniejącego wpisu w Firestore', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wzn-cloud-idem-'));
  let setCalls = 0;
  try {
    const adapter = {
      firestoreClient: {
        async getPost(postId) {
          return {
            exists: true,
            data: { id: postId, publishedAt: '2026-12-07T06:00:05.000Z' },
          };
        },
        async setPost() {
          setCalls++;
          return { postId: 'unexpected' };
        },
      },
      async verifyPost() {
        return { found: true };
      },
      async publish() {
        setCalls++;
        return { ok: true };
      },
    };

    const res = await runDailyCycle({
      date: new Date('2026-12-07T12:00:00Z'),
      mode: 'PRODUCTION_LIVE',
      rootDir: REPO_ROOT,
      dbPath: path.join(tmpDir, 'fresh.sqlite'),
      alertsPath: path.join(tmpDir, 'ALERTS.md'),
      adapter,
      actorContext: { authenticated: true, role: 'server_admin', provider: 'github_actions' },
    });

    assert.equal(res.ok, true);
    assert.equal(res.skipped, true);
    assert.equal(res.status, 'SKIPPED_DUPLICATE');
    assert.equal(res.existingPostId, 'wzn_post_2026-12-07');
    assert.equal(setCalls, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('autopublikacja-chmura.mjs: próba poranna i wieczorna działają bez zapisów produkcyjnych', () => {
  const script = path.join(REPO_ROOT, 'scripts', 'wiadomosci-z-nieba', 'autopublikacja-chmura.mjs');
  const outMorning = execFileSync(process.execPath, [script, '--slot', 'morning', '--data', '2026-12-07'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.match(outMorning, /Próba poranna OK: 2026-12-07/);

  const outEvening = execFileSync(process.execPath, [script, '--slot', 'evening', '--data', '2026-12-07'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.match(outEvening, /Próba wieczorna OK: wzn_chat_2026-12-07_evening/);
});

test('workflow GitHub Actions wzn-autopublikacja-chmura.yml zawiera harmonogram 07:00/19:00, dogrywki po resecie i auto-odzyskiwanie', () => {
  const wfPath = path.join(REPO_ROOT, '.github', 'workflows', 'wzn-autopublikacja-chmura.yml');
  const yml = fs.readFileSync(wfPath, 'utf8');
  assert.match(yml, /cron:\s*'5,35 5,6 \* \* \*'/);
  assert.match(yml, /cron:\s*'15 7,8,9,11,14 \* \* \*'/);
  assert.match(yml, /cron:\s*'5,35 17,18 \* \* \*'/);
  assert.match(yml, /cron:\s*'15 19,20 \* \* \*'/);
  assert.match(yml, /\$H" -ge 6 \] && \[ "\$H" -le 18/);
  assert.match(yml, /\$H" -ge 19 \] && \[ "\$H" -le 23/);
  assert.match(yml, /secrets\.FIREBASE_SA_LUMINA/);
  assert.match(yml, /secrets\.CLOUDFLARE_API_TOKEN/);
  assert.match(yml, /secrets\.LUMINA_DEPLOY_KEY/);
  assert.match(yml, /node-version:\s*'24'/);
  assert.match(yml, /TZ=Europe\/Warsaw/);

  const scriptPath = path.join(REPO_ROOT, 'scripts', 'wiadomosci-z-nieba', 'autopublikacja-chmura.mjs');
  const scriptSrc = fs.readFileSync(scriptPath, 'utf8');
  assert.match(scriptSrc, /async function runEveningLive[\s\S]*getPost\(`wzn_post_\$\{DATA\}`\)[\s\S]*await runMorningLive\(\)/);
  assert.match(scriptSrc, /cc-wzn-autopublikacja\.lock/);
});
