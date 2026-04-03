'use strict';

const { analyze, classifyCategory, assignPriority, findMatches } = require('../src/services/analyzer');

// ── findMatches ────────────────────────────────────────────────────────────

describe('findMatches', () => {
  test('finds single keyword', () => {
    expect(findMatches('my invoice is wrong', ['invoice'])).toContain('invoice');
  });

  test('is case-insensitive', () => {
    expect(findMatches('URGENT issue', ['urgent'])).toContain('urgent');
  });

  test('returns empty array when no match', () => {
    expect(findMatches('hello world', ['invoice', 'crash'])).toHaveLength(0);
  });

  test('matches multi-word phrases', () => {
    expect(findMatches('I want to close account please', ['close account'])).toContain('close account');
  });
});

// ── classifyCategory ───────────────────────────────────────────────────────

describe('classifyCategory', () => {
  test('classifies billing ticket', () => {
    const { category } = classifyCategory('i was overcharged on my invoice');
    expect(category).toBe('Billing');
  });

  test('classifies technical ticket', () => {
    const { category } = classifyCategory('app keeps crashing with 500 error');
    expect(category).toBe('Technical');
  });

  test('classifies account ticket', () => {
    const { category } = classifyCategory('my account is locked and i cannot access my profile');
    expect(category).toBe('Account');
  });

  test('classifies feature request', () => {
    const { category } = classifyCategory('it would be great if you could add dark mode');
    expect(category).toBe('Feature Request');
  });

  test('falls back to Other on unrecognized message', () => {
    const { category } = classifyCategory('hello how are you today');
    expect(category).toBe('Other');
  });

  // Custom rule tests
  test('Security wins even when other categories also match', () => {
    const { category } = classifyCategory('my account was hacked and payment was made');
    expect(category).toBe('Security');
  });

  test('confidence is within [0, 1]', () => {
    const { confidence } = classifyCategory('refund my invoice please');
    expect(confidence).toBeGreaterThanOrEqual(0);
    expect(confidence).toBeLessThanOrEqual(1);
  });
});

// ── assignPriority ─────────────────────────────────────────────────────────

describe('assignPriority', () => {
  test('P0 for outage signals', () => {
    const { priority } = assignPriority('production is down and we have an outage', 'Technical', false);
    expect(priority).toBe('P0');
  });

  test('P1 for urgent signals', () => {
    const { priority } = assignPriority('this is urgent please fix asap', 'Billing', false);
    expect(priority).toBe('P1');
  });

  test('P3 for low-signal message', () => {
    const { priority } = assignPriority('i have a question about the feature request', 'Feature Request', false);
    expect(priority).toBe('P3');
  });

  test('urgency bumps priority to at least P1', () => {
    const { priority } = assignPriority('slow loading sometimes', 'Technical', true);
    expect(['P0', 'P1']).toContain(priority);
  });

  // Custom rule tests
  test('Security non-urgent ticket is at least P1', () => {
    const { priority } = assignPriority('i noticed a potential vulnerability', 'Security', false);
    expect(['P0', 'P1']).toContain(priority);
  });

  test('Security urgent ticket is P0', () => {
    const { priority } = assignPriority('system has been breached urgently', 'Security', true);
    expect(priority).toBe('P0');
  });
});

// ── analyze (full integration) ─────────────────────────────────────────────

describe('analyze', () => {
  test('returns all required fields', () => {
    const result = analyze('My payment failed and I need a refund');
    expect(result).toHaveProperty('category');
    expect(result).toHaveProperty('priority');
    expect(result).toHaveProperty('isUrgent');
    expect(result).toHaveProperty('confidence');
    expect(result).toHaveProperty('keywords');
    expect(result).toHaveProperty('signals');
  });

  test('detects urgency correctly', () => {
    expect(analyze('fix this asap it is blocked').isUrgent).toBe(true);
    expect(analyze('i have a question about billing').isUrgent).toBe(false);
  });

  test('full security escalation: hacked + urgent → Security + P0', () => {
    const result = analyze('We have been hacked urgently need help production down');
    expect(result.category).toBe('Security');
    expect(result.priority).toBe('P0');
    expect(result.isUrgent).toBe(true);
  });

  test('billing classification end-to-end', () => {
    const result = analyze('Invoice overcharged refund payment billing credit card fee');
    expect(result.category).toBe('Billing');
    expect(result.confidence).toBeGreaterThanOrEqual(0.5);
  });

  test('keywords array is not empty for clear ticket', () => {
    const result = analyze('I cannot login getting 500 error crash every time');
    expect(result.keywords.length).toBeGreaterThan(0);
  });
});
