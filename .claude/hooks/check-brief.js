// Stop hook (H5): every reply must end with the brief-me short block (CLAUDE.md,
// Response Format). When Claude finishes a reply without the 🧭 block, this
// sends it back once to append the brief.
//
// Allowed without a brief:
//   - a reply that is only a short clarifying question (CLAUDE.md "When to skip it")
//   - a turn with no text at all (nothing to judge)
//   - a second stop in the same turn (stop_hook_active), so it never loops
'use strict';

const fs = require('fs');
const { run } = require('./lib');

const MARKER = '\u{1F9ED}'; // 🧭
const QUESTION_MAX_CHARS = 600;

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.filter((b) => b && b.type === 'text').map((b) => b.text).join('\n');
}

// A real user prompt (not a tool result) marks the start of the current turn.
function isUserPrompt(entry) {
  if (!entry || entry.type !== 'user' || !entry.message) return false;
  const c = entry.message.content;
  if (typeof c === 'string') return true;
  return Array.isArray(c) && c.some((b) => b && b.type === 'text');
}

// The last text Claude wrote in the current turn, read from the transcript.
function lastReplyFromTranscript(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return '';
  const lines = fs.readFileSync(transcriptPath, 'utf8').split('\n');
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (!lines[i].trim()) continue;
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch (err) {
      continue; // a partly written last line; the earlier lines are complete
    }
    if (isUserPrompt(entry)) return '';
    if (entry.type === 'assistant' && entry.message) {
      const text = textOf(entry.message.content);
      if (text.trim()) return text;
    }
  }
  return '';
}

function verdict(input) {
  if (input.stop_hook_active) return null;
  const reply = typeof input.last_assistant_message === 'string'
    ? input.last_assistant_message
    : lastReplyFromTranscript(input.transcript_path);
  const text = reply.trim();
  if (!text) return null;
  if (text.includes(MARKER)) return null;
  if (text.endsWith('?') && text.length <= QUESTION_MAX_CHARS) return null;
  return {
    decision: 'block',
    reason:
      'Your reply has no brief at the end. CLAUDE.md requires every reply to end with the ' +
      'brief-me short block (--- then "# 🧭 <Task Name>" with Status, Done, Problem, Need from you, Next). ' +
      'Append only the brief now. Do not repeat the reply or run any tools.',
  };
}

if (require.main === module) {
  run('check-brief', (input) => {
    const v = verdict(input);
    if (v) process.stdout.write(JSON.stringify(v));
  });
}

module.exports = { verdict, lastReplyFromTranscript };
