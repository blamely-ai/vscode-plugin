import { strict as assert } from 'assert';
import { Author, AuthorType, WorkingLog, humanAuthor } from '../authorship/attribute';
import { FileTracker } from '../authorship/tracker';

function types(wl: WorkingLog | null, n: number): AuthorType[] {
    const out: AuthorType[] = new Array(n);
    for (const r of (wl?.lines ?? [])) {
        for (let ln = r.start; ln <= r.end && ln <= n; ln++) {
            out[ln - 1] = r.author;
        }
    }
    return out;
}

const ai: Author = { author: 'ai', tool: 'copilot', gen_type: 'completion' };

describe('Attribution v2 FileTracker (TS)', () => {
    it('accumulates human typing then an AI completion in order', () => {
        // Start from an empty file the human is editing.
        const t = new FileTracker('', null);
        t.applyEdit('h1\nh2\n', humanAuthor(), 1); // human types two lines
        t.applyEdit('h1\nh2\ndone();\n', ai, 2);    // accepts a completion on line 3

        assert.deepEqual(types(t.current(), 3), ['human', 'human', 'ai']);
        assert.ok(t.isDirty());
        t.markFlushed();
        assert.ok(!t.isDirty());
    });

    it('an AI re-emit of a human line keeps it Human', () => {
        const t = new FileTracker('keep me\n', null); // baseline is a human line (prior log null → human)
        t.applyEdit('keep me\nai added\n', ai, 1);     // agent rewrites, re-including "keep me"
        assert.deepEqual(types(t.current(), 2), ['human', 'ai']);
    });

    it('ignores a no-op change (save with no edit)', () => {
        const t = new FileTracker('x\n', null);
        t.applyEdit('x\n', ai, 1);
        assert.equal(t.current(), null, 'no edit → no log created');
        assert.ok(!t.isDirty());
    });

    // Regression: an agent (e.g. Claude Code) creates a file via Write — the keystroke
    // tracker never sees it, but the CLI writes a working log crediting the AI. When the
    // editor FIRST tracks the file (a later human paste), it must SEED from that prior
    // log, not null. Seeding from null defaulted every untouched AI line to Human and the
    // flush clobbered the file's attribution (repro: student-register.html → 124 Human).
    it('seeds from the prior working log so an agent-written file is not clobbered', () => {
        const claude: Author = { author: 'ai', tool: 'claude', gen_type: 'chat' };
        const agentContent = 'a1\na2\na3\n';
        // The CLI's working log for the agent Write: all three lines are Claude's.
        const priorLog = new FileTracker('', null);
        priorLog.applyEdit(agentContent, claude, 1);
        assert.deepEqual(types(priorLog.current(), 3), ['ai', 'ai', 'ai']);

        // Editor first sees the file at a human paste of one line. Seeded from the prior
        // log + its baseline (what seed() does), only the pasted line is Human.
        const t = new FileTracker(agentContent, priorLog.current());
        t.applyEdit('a1\na2\npasted\na3\n', humanAuthor(), 2);
        assert.deepEqual(types(t.current(), 4), ['ai', 'ai', 'human', 'ai']);
    });

    it('without a prior log the same first edit defaults untouched lines to Human (the bug)', () => {
        // Contrast: priorLog null is exactly the pre-fix behaviour — the agent lines are lost.
        const t = new FileTracker('a1\na2\na3\n', null);
        t.applyEdit('a1\na2\npasted\na3\n', humanAuthor(), 1);
        assert.deepEqual(types(t.current(), 4), ['human', 'human', 'human', 'human']);
    });

    // ── Undo / redo ──────────────────────────────────────────────────────────
    // Reported case: Copilot wrote a block, the user rejected part of a later change
    // and pressed Undo, and the lines the undo brought back showed as Human.

    const base = 'function a() {\n}\n';
    const withAi = 'function a() {\n  const x = compute();\n  if (x) {\n    log(x);\n  }\n\n  return x;\n}\n';
    const rejected = 'function a() {\n  const x = compute();\n  return x;\n}\n';

    it('an undo puts back the authorship the restored content had', () => {
        const t = new FileTracker(base, null);
        t.applyEdit(withAi, ai, 1);
        const before = types(t.current(), 8);
        t.applyEdit(rejected, humanAuthor(), 2); // the rejection: lines removed, no AI signal
        t.markFlushed();

        assert.equal(t.restore(withAi, 3), true, 'the pre-rejection content is a state the tracker has seen');
        assert.deepEqual(types(t.current(), 8), before, 'undo must restore the lines exactly as they were attributed');
        assert.equal(t.content(), withAi);
        assert.ok(t.isDirty(), 'the restored log has to reach the disk');
    });

    it('the change after an undo is diffed against the restored content, not the pre-undo one', () => {
        const t = new FileTracker(base, null);
        t.applyEdit(withAi, ai, 1);
        const before = types(t.current(), 8);
        t.applyEdit(rejected, humanAuthor(), 2);
        t.restore(withAi, 3);
        t.applyEdit(withAi + '// note\n', humanAuthor(), 4); // the human then types a line

        // Before restore() existed the undo was skipped, this edit was diffed
        // against `rejected`, and lines 3-6 came out Human.
        assert.deepEqual(types(t.current(), 9), [...before, 'human']);
    });

    it('a redo goes forward the same way', () => {
        const t = new FileTracker(base, null);
        t.applyEdit(withAi, ai, 1);
        t.applyEdit(rejected, humanAuthor(), 2);
        const afterReject = types(t.current(), 4);
        t.restore(withAi, 3);   // undo
        assert.equal(t.restore(rejected, 4), true); // redo
        assert.deepEqual(types(t.current(), 4), afterReject);
    });

    it('an undo back to the content the tracker started from restores the prior log', () => {
        // Seeded from disk: an agent wrote line 2 (the CLI recorded it).
        const prior: WorkingLog = {
            schema: 'blamely/working-log/1',
            lines: [
                { start: 1, end: 1, author: 'human' },
                { start: 2, end: 2, author: 'ai', tool: 'copilot', gen_type: 'chat' },
            ],
        } as WorkingLog;
        const t = new FileTracker('h1\nagent2\n', prior);
        t.applyEdit('h1\n', humanAuthor(), 1);           // line 2 removed
        assert.equal(t.restore('h1\nagent2\n', 2), true); // undo
        assert.deepEqual(types(t.current(), 2), ['human', 'ai']);
    });

    it('content the tracker never saw is folded as Human', () => {
        const t = new FileTracker('a\n', null);
        t.applyEdit('a\nb\n', ai, 1);
        // An undo that reaches back past the tracker: this text was never observed.
        assert.equal(t.restore('a\nb\nolder line\n', 2), false);
        assert.deepEqual(types(t.current(), 3), ['human', 'ai', 'human']);
    });

    it('restoring the current content is a no-op', () => {
        const t = new FileTracker('a\n', null);
        assert.equal(t.restore('a\n'), true);
        assert.ok(!t.isDirty());
    });
});
