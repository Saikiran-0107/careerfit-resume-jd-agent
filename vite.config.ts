import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { callGeminiAPI } from './api/analyze.js';

function loadEnvIntoProcess(envPath: string) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function localApiPlugin(): Plugin {
  return {
    name: 'careerfit-local-api',
    configureServer(server) {
      loadEnvIntoProcess(path.resolve(__dirname, '.env'));
      loadEnvIntoProcess(path.resolve(__dirname, '..', '.env'));

      server.middlewares.use('/api/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            ok: true,
            geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
            model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          })
        );
      });

      server.middlewares.use('/api/analyze', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            const { resumeText, jdText, apiKey } = JSON.parse(body || '{}');
            if (!resumeText || resumeText.trim().length < 30) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Resume must be at least 30 characters.' }));
              return;
            }
            if (!jdText || jdText.trim().length < 30) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Job description must be at least 30 characters.' }));
              return;
            }

            const effectiveKey = (apiKey || process.env.GEMINI_API_KEY || '').trim();
            const modelName = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

            if (!effectiveKey) {
              res.end(
                JSON.stringify({
                  fallbackRecommended: true,
                  reason: 'No Gemini API key configured',
                })
              );
              return;
            }

            const result = await callGeminiAPI({
              resumeText,
              jdText,
              apiKey: effectiveKey,
              modelName,
            });
            res.end(JSON.stringify(result));
          } catch (err) {
            res.end(
              JSON.stringify({
                fallbackRecommended: true,
                reason: err instanceof Error ? err.message : 'Gemini request failed',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
});
