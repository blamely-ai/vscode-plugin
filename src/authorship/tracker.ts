// Editor live-tracker core (docs/attribution-v2-design.md §9). The editor sees
// every change; a FileTracker accumulates a file's working log IN MEMORY across
// those changes (human typing, completion accepts, chat/agent applies), so the
// baseline is always the file's last-known content and no pre-edit checkpoint is
// needed. The VS Code layer (next) creates one per open document, calls applyEdit
// on each change with the classified author, and flushes current() to the store
// on save/idle/focus-loss. This module is pure (no vscode/fs) so it is unit-tested
// directly and shares the single attribute() engine.

import { createHash } from 'crypto';
import { Author, WorkingLog, attribute, humanAuthor } from './attribute';

// How many past states of a file the tracker remembers for restore(). Every
// observed change adds one, so this is the depth of undo it can follow exactly.
const MAX_REMEMBERED_STATES = 200;

function contentKey(content: string): string {
    return createHash('sha256').update(content).digest('hex');
}

export class FileTracker {
    private log: WorkingLog | null;
    private lastContent: string;
    private dirty = false;
    // Content digest → the log (as JSON) that described that content. Insertion
    // order is recency: the oldest state is dropped first.
    private remembered = new Map<string, string>();

    /**
     * @param baseline the file's content the prior log describes (its current
     *   on-disk/known content at tracker start).
     * @param priorLog the loaded working log for this file, or null.
     */
    constructor(baseline: string, priorLog: WorkingLog | null = null) {
        this.lastContent = baseline;
        this.log = priorLog;
        this.remember();
    }

    /**
     * applyEdit folds one observed change into the in-memory log: it diffs the
     * last-known content against newContent and attributes the changed lines to
     * author (unchanged lines keep their prior author — so a human line an AI edit
     * re-emits stays Human). Order matters: feed changes in the order observed.
     */
    applyEdit(newContent: string, author: Author, nowMs = 0): void {
        if (newContent === this.lastContent) {
            return; // no-op change (e.g. a save with no edit)
        }
        this.log = attribute(this.log, this.lastContent, newContent, author, nowMs);
        this.lastContent = newContent;
        this.dirty = true;
        this.remember();
    }

    /**
     * restore handles a change that REPLAYS history — an undo or a redo — rather
     * than writing anything new. The content goes back to a state the file was in
     * before, so its authorship goes back with it: the log remembered for that
     * exact content is reinstated. Returns false if this content was never seen
     * (the undo reaches back past what the tracker observed); the change is then
     * folded as Human, like any content whose origin nobody saw.
     *
     * Without this an undo was invisible to the tracker, and whatever it brought
     * back was credited to the author of the NEXT change. Rejecting part of an AI
     * edit and undoing the rejection turned those AI lines Human.
     */
    restore(newContent: string, nowMs = 0): boolean {
        if (newContent === this.lastContent) {
            return true;
        }
        const snapshot = this.remembered.get(contentKey(newContent));
        if (snapshot === undefined) {
            this.applyEdit(newContent, humanAuthor(), nowMs);
            return false;
        }
        this.log = JSON.parse(snapshot) as WorkingLog | null;
        this.lastContent = newContent;
        this.dirty = true;
        this.remember();
        return true;
    }

    /** Remember the current log as the authorship of the current content. */
    private remember(): void {
        const key = contentKey(this.lastContent);
        this.remembered.delete(key); // re-insert as the most recent
        this.remembered.set(key, JSON.stringify(this.log));
        if (this.remembered.size > MAX_REMEMBERED_STATES) {
            const oldest = this.remembered.keys().next().value;
            if (oldest !== undefined) {
                this.remembered.delete(oldest);
            }
        }
    }

    /** The current working log (null if no edit has been applied yet). */
    current(): WorkingLog | null {
        return this.log;
    }

    /** Content the current log describes — the baseline for the next edit. */
    content(): string {
        return this.lastContent;
    }

    /** True if there are un-flushed edits; cleared by markFlushed(). */
    isDirty(): boolean {
        return this.dirty;
    }

    markFlushed(): void {
        this.dirty = false;
    }
}
