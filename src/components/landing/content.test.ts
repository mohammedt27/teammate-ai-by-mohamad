import { describe, expect, it } from 'vitest';
import { defaultLanguage, projects } from './content';

describe('Landing page requirements', () => {
  it('defaults to Arabic', () => {
    expect(defaultLanguage).toBe('ar');
  });
  it('offers exactly three distinct demonstration projects', () => {
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map(project => project.id)).size).toBe(3);
  });
});