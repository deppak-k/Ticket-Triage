'use strict';

const rules = require('../../config/rules.json');

/**
 * Find all rule keywords present in the normalized text.
 */
function findMatches(text, keywords) {
  return keywords.filter((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
  });
}

/**
 * Classify the ticket into a category.
 * Custom rule: Security uses 2× weight and wins outright if any keyword matches.
 */
function classifyCategory(text) {
  const scores = {};
  const matchedKeywords = {};

  for (const [cat, cfg] of Object.entries(rules.categories)) {
    const matches = findMatches(text, cfg.keywords);
    scores[cat] = matches.length * (cfg.weight || 1.0);
    matchedKeywords[cat] = matches;
  }

  // Custom rule: Security escalation — any match wins immediately
  if (scores['Security'] > 0) {
    const matched = matchedKeywords['Security'];
    const confidence = Math.min(0.99, 0.5 + 0.15 * matched.length);
    return { category: 'Security', confidence: +confidence.toFixed(2), keywords: matched };
  }

  const best = Object.keys(scores).reduce((a, b) => (scores[a] >= scores[b] ? a : b));
  if (scores[best] === 0) return { category: 'Other', confidence: 0.3, keywords: [] };

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const confidence = total > 0 ? Math.min(0.99, +(scores[best] / total).toFixed(2)) : 0.3;

  return { category: best, confidence, keywords: matchedKeywords[best] };
}

/**
 * Assign priority P0–P3.
 * Custom rule: Security tickets are always at least P1, P0 if urgent.
 */
function assignPriority(text, category, isUrgent) {
  const priorityOrder = ['P0', 'P1', 'P2', 'P3'];
  const priorityValue = (p) => priorityOrder.indexOf(p);

  let priority = 'P3';
  const matchedSignals = [];

  for (const level of priorityOrder) {
    const hits = findMatches(text, rules.prioritySignals[level]);
    if (hits.length > 0) {
      matchedSignals.push(...hits);
      if (priorityValue(level) < priorityValue(priority)) priority = level;
    }
  }

  // Urgency bump — at least P1
  if (isUrgent && priorityValue(priority) > priorityValue('P1')) priority = 'P1';

  // Custom rule: Security always at least P1; urgent Security → P0
  if (category === 'Security') {
    if (isUrgent || priorityValue(priority) < priorityValue('P0')) priority = 'P0';
    else if (priorityValue(priority) > priorityValue('P1')) priority = 'P1';
  }

  return { priority, signals: [...new Set(matchedSignals)] };
}

/**
 * Main analysis entry point.
 */
function analyze(message) {
  const text = message.toLowerCase();

  const urgencyMatches = findMatches(text, rules.urgencyKeywords);
  const isUrgent = urgencyMatches.length > 0;

  const { category, confidence, keywords } = classifyCategory(text);
  const { priority, signals } = assignPriority(text, category, isUrgent);

  return {
    category,
    priority,
    isUrgent,
    confidence,
    keywords,
    signals: [...new Set([...signals, ...urgencyMatches])],
  };
}

module.exports = { analyze, classifyCategory, assignPriority, findMatches };
