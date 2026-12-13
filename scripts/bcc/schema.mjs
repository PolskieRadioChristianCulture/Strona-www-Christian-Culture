export const VALID_WORKFLOW_STATUSES = Object.freeze([
  'draft',
  'in_review',
  'editor_approved',
  'published'
]);

export const VALID_REVIEW_STATUSES = Object.freeze([
  'pending',
  'verified'
]);

export const VALID_COVERAGES = Object.freeze([
  'partial',
  'complete'
]);

const ALLOWED_TRANSITIONS = Object.freeze({
  draft: new Set(['in_review']),
  in_review: new Set(['draft', 'editor_approved']),
  editor_approved: new Set(['in_review', 'published']),
  published: new Set(['editor_approved', 'in_review'])
});

export function canTransitionStatus(fromStatus, toStatus) {
  if (!ALLOWED_TRANSITIONS[fromStatus]) return false;
  return ALLOWED_TRANSITIONS[fromStatus].has(toStatus);
}

export function isEligibleForPublicIndex(chapterData) {
  if (!chapterData || typeof chapterData !== 'object') return false;
  if (chapterData.status !== 'published') return false;
  if (!chapterData.approval || !chapterData.approval.approvedBy || !chapterData.approval.approvedAt) {
    return false;
  }
  if (chapterData.reviewStatus !== 'verified' && chapterData.allowUnreviewedPublication !== true) {
    return false;
  }
  return true;
}

export function validateBooksCatalog(catalog) {
  const errors = [];
  if (!catalog || !Array.isArray(catalog.books)) {
    return ['books.json must contain a books array'];
  }
  if (catalog.books.length !== 66) {
    errors.push(`Expected 66 books, got ${catalog.books.length}`);
  }
  const seenIds = new Set();
  const seenSlugs = new Set();
  let totalChapters = 0;
  let totalExpectedVerses = 0;

  for (const b of catalog.books) {
    if (!b.bookId || !/^[1-3]?[A-Z]{2,3}$/.test(b.bookId)) {
      errors.push(`Invalid bookId: ${b.bookId}`);
    }
    if (seenIds.has(b.bookId)) errors.push(`Duplicate bookId: ${b.bookId}`);
    seenIds.add(b.bookId);

    if (!b.slug || !/^[a-z0-9-]+$/.test(b.slug)) {
      errors.push(`Invalid slug for ${b.bookId}: ${b.slug}`);
    }
    if (seenSlugs.has(b.slug)) errors.push(`Duplicate slug: ${b.slug}`);
    seenSlugs.add(b.slug);

    if (!['ot', 'nt'].includes(b.testament)) {
      errors.push(`Invalid testament for ${b.bookId}: ${b.testament}`);
    }
    if (!Number.isInteger(b.chapterCount) || b.chapterCount < 1) {
      errors.push(`Invalid chapterCount for ${b.bookId}`);
    } else {
      totalChapters += b.chapterCount;
    }
    if (!Number.isInteger(b.expectedVerseCount) || b.expectedVerseCount < 1) {
      errors.push(`Invalid expectedVerseCount for ${b.bookId}`);
    } else {
      totalExpectedVerses += b.expectedVerseCount;
    }
  }

  if (totalChapters !== 1189) {
    errors.push(`Total chapters across 66 books must be 1189, got ${totalChapters}`);
  }
  if (totalExpectedVerses !== 31102) {
    errors.push(`Total Protestant canon expected verses must be 31102, got ${totalExpectedVerses}`);
  }

  return errors;
}

export function validateChapterSnapshot(ch, booksCatalog) {
  const errors = [];
  if (!ch || typeof ch !== 'object') return ['Chapter must be an object'];

  if (!VALID_WORKFLOW_STATUSES.includes(ch.status)) {
    errors.push(`Invalid workflow status: ${ch.status}`);
  }
  if (!VALID_REVIEW_STATUSES.includes(ch.reviewStatus)) {
    errors.push(`Invalid reviewStatus: ${ch.reviewStatus}`);
  }
  if (!VALID_COVERAGES.includes(ch.coverage)) {
    errors.push(`Invalid coverage: ${ch.coverage}`);
  }
  if (!ch.revision || !/^\d+\.\d+\.\d+$/.test(ch.revision)) {
    errors.push(`Invalid semantic revision: ${ch.revision}`);
  }
  if (!Number.isInteger(ch.expectedVerseCount) || ch.expectedVerseCount < 1) {
    errors.push(`Invalid expectedVerseCount: ${ch.expectedVerseCount}`);
  }
  if (!Array.isArray(ch.verses) || ch.verses.length === 0) {
    errors.push('Chapter must include at least one verse');
  } else {
    if (ch.verses.length < ch.expectedVerseCount && ch.coverage !== 'partial') {
      errors.push('Partial chapter (< expectedVerseCount) MUST declare coverage="partial"');
    }
    if (ch.verses.length > ch.expectedVerseCount) {
      errors.push(`Verse count (${ch.verses.length}) exceeds expectedVerseCount (${ch.expectedVerseCount})`);
    }
    const studyIds = new Set((ch.studyNotes || []).map((s) => s.id));
    const origIds = new Set((ch.originalLayer || []).map((o) => o.id));
    const varIds = new Set((ch.variants || []).map((v) => v.id));
    const reflIds = new Set((ch.reflections || []).map((r) => r.id));
    const footnoteNums = new Set((ch.footnotes || []).map((f) => f.number));

    for (const v of ch.verses) {
      const expectedId = `${ch.bookId}.${ch.chapter}.${v.number}`;
      if (v.id !== expectedId) {
        errors.push(`Verse id mismatch: expected ${expectedId}, got ${v.id}`);
      }
      if (!v.text || typeof v.text !== 'string' || !v.text.trim()) {
        errors.push(`Empty verse text at ${v.id}`);
      }
      if (v.footnoteRef != null && !footnoteNums.has(v.footnoteRef)) {
        errors.push(`Missing footnote ${v.footnoteRef} referenced by ${v.id}`);
      }
      for (const ref of v.sourceRefs || []) {
        if (!origIds.has(ref)) errors.push(`Missing originalLayer ref ${ref} in ${v.id}`);
      }
      for (const ref of v.studyRefs || []) {
        if (!studyIds.has(ref)) errors.push(`Missing studyNote ref ${ref} in ${v.id}`);
      }
      for (const ref of v.variants || []) {
        if (!varIds.has(ref)) errors.push(`Missing variant ref ${ref} in ${v.id}`);
      }
      for (const ref of v.reflectionRefs || []) {
        if (!reflIds.has(ref)) errors.push(`Missing reflection ref ${ref} in ${v.id}`);
      }
    }
  }

  if (ch.status === 'published') {
    if (!ch.approval || !ch.approval.approvedBy || !ch.approval.approvedAt) {
      errors.push('Published chapter requires explicit L0 approval metadata');
    }
    if (ch.reviewStatus !== 'verified' && ch.allowUnreviewedPublication !== true) {
      errors.push('Published chapter without independent verification requires allowUnreviewedPublication=true from L0');
    }
    if (ch.sourceEditionId) {
      if (!Array.isArray(ch.originalLayer) || ch.originalLayer.length < (ch.verses || []).length) {
        errors.push(`Published chapter ${ch.bookId}.${ch.chapter} with sourceEditionId=${ch.sourceEditionId} requires complete originalLayer (>= ${ch.verses?.length || 0} entries, got ${ch.originalLayer?.length || 0})`);
      }
      for (const v of ch.verses || []) {
        if (!Array.isArray(v.sourceRefs) || v.sourceRefs.length === 0) {
          errors.push(`Published verse ${v.id} must link at least one sourceRefs entry in originalLayer`);
        }
      }
    }
  }

  if (booksCatalog && Array.isArray(booksCatalog.books)) {
    const book = booksCatalog.books.find((b) => b.bookId === ch.bookId);
    if (!book) {
      errors.push(`Unknown bookId in books.json: ${ch.bookId}`);
    } else if (book.slug !== ch.slug) {
      errors.push(`Slug mismatch for ${ch.bookId}: ${ch.slug} !== ${book.slug}`);
    }
  }

  // Guard against leaking private notes, emails, phone numbers, or tokens in public canonical JSON
  const serialized = JSON.stringify(ch);
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(serialized)) {
    errors.push('Email address detected inside public chapter JSON');
  }
  if (/AIza[0-9A-Za-z_-]{20,}|-----BEGIN PRIVATE KEY-----/.test(serialized)) {
    errors.push('Potential secret detected inside chapter JSON');
  }

  return errors;
}
