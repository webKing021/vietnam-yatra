import { describe, expect, it } from 'vitest';
import { findCard } from './cards';
import { GUIDES, findGuide, guidesFor } from './whatif';

const GUJARATI = /[઀-૿]/;
const LATIN = /[A-Za-z]/;

describe('the guides for when something goes wrong', () => {
  it('are in both languages', () => {
    for (const guide of GUIDES) {
      for (const words of [guide, guide.about, ...guide.steps, ...(guide.planner ?? [])]) {
        if (words === undefined) continue;
        expect(words.gu, guide.id).toMatch(GUJARATI);
        expect(words.gu, guide.id).not.toMatch(LATIN);
        expect(words.en, guide.id).not.toMatch(GUJARATI);
      }
    }
  });

  it('link only to cards that exist', () => {
    for (const guide of GUIDES)
      for (const link of [...(guide.links ?? []), ...(guide.plannerLinks ?? [])])
        if (link.kind === 'card') expect(findCard(link.id), link.id).toBeDefined();
  });

  it('leave Vietnam out of trips to other places', () => {
    expect(guidesFor(true).map((guide) => guide.id)).toEqual(GUIDES.map((guide) => guide.id));
    const elsewhere = guidesFor(false);
    expect(elsewhere.length).toBeGreaterThan(4);
    for (const id of ['sapa', 'flood', 'cable-car'])
      expect(findGuide(id, false), id).toBeUndefined();
    for (const guide of elsewhere) {
      expect(guide.steps.length, guide.id).toBeGreaterThan(0);
      expect(JSON.stringify(guide), guide.id).not.toMatch(/Vietnam|Hanoi|Sapa|Da Nang|\bdong\b/);
      expect(guide.links?.some((link) => link.kind === 'card') ?? false, guide.id).toBe(false);
    }
  });
});
