import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assessTaskComplexity,
  calculateGlobalScore,
  calculateRealTCO,
  estimateCreditCost,
  findRelatedMemories,
  searchBrainSemantic,
  selectOptimalModel,
} from './engine';
import type { BrainMemory } from '../types';

test('assessTaskComplexity keeps fast mode fast', () => {
  const res = assessTaskComplexity('Diseña una arquitectura multiagente completa con auditoría de seguridad', 'fast');
  assert.equal(res.effectiveMode, 'fast');
  assert.equal(res.autoDowngraded, false);
});

test('assessTaskComplexity auto-downgrades simple tasks even in powerful mode', () => {
  const res = assessTaskComplexity('Resume esto en dos frases', 'powerful');
  assert.equal(res.effectiveMode, 'fast');
  assert.equal(res.autoDowngraded, true);
});

test('assessTaskComplexity keeps powerful mode for complex multi-step tasks', () => {
  const res = assessTaskComplexity(
    'Analizar arquitectura multiagente con cifrado AES-256, evaluar costes TCO en Hong Kong y diseñar roadmap MVP y V2',
    'powerful'
  );
  assert.equal(res.effectiveMode, 'powerful');
  assert.equal(res.autoDowngraded, false);
});

test('selectOptimalModel obeys LOCAL FIRST when device RAM supports local GGUF', () => {
  const res = selectOptimalModel({
    availableRamGb: 16,
    requiredContextK: 64,
    mode: 'fast',
    preferLocal: true,
  });
  assert.equal(res.ruleApplied, 'local_first');
  assert.equal(res.selected.tier, 'local');
  assert.equal(res.selected.costPer1MTokensUsd, 0);
});

test('selectOptimalModel falls back to economical API when context exceeds local window', () => {
  const res = selectOptimalModel({
    availableRamGb: 8,
    requiredContextK: 500,
    mode: 'powerful',
    preferLocal: true,
  });
  assert.equal(res.ruleApplied, 'economy_second');
  assert.equal(res.selected.tier, 'economy');
});

test('searchBrainSemantic ranks title and tag matches higher than body matches', () => {
  const sample: BrainMemory[] = [
    {
      id: '1',
      layer: 'project',
      kind: 'decision',
      title: 'Cifrado AES-256 local-first',
      content: 'Usar Web Crypto API y SQLCipher en Android.',
      tags: ['seguridad', 'aes256'],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      source: 'user',
      encrypted: true,
    },
    {
      id: '2',
      layer: 'global',
      kind: 'note',
      title: 'Notas de marketing',
      content: 'Mencionar seguridad en la landing page.',
      tags: ['growth'],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      source: 'user',
      encrypted: true,
    },
  ];

  const hits = searchBrainSemantic(sample, 'seguridad aes256');
  assert.equal(hits.length, 2);
  assert.equal(hits[0].memory.id, '1');
  assert.ok(hits[0].score > hits[1].score);

  const related = findRelatedMemories(sample[0], sample);
  assert.equal(related.length, 0);
});

test('calculateGlobalScore clamps bounds and averages all 8 dimensions', () => {
  const result = calculateGlobalScore({
    security: 10,
    scalability: 8,
    cost: 9,
    automation: 8,
    maintenance: 7,
    independence: 9,
    profitability: 8,
    strategicValue: 13, // clamps to 10
  });
  assert.equal(result.strategicValue, 10);
  assert.equal(result.global, 8.6);
});

test('estimateCreditCost rewards Brain memory reuse', () => {
  const noReuse = estimateCreditCost('powerful', 600, 0);
  const withReuse = estimateCreditCost('powerful', 600, 4);
  assert.ok(withReuse.creditsUsed < noReuse.creditsUsed);
  assert.ok(withReuse.creditsSaved > 0);
});

test('calculateRealTCO returns ordered low, medium, and high scenarios', () => {
  const scenarios = calculateRealTCO({
    activeUsers: 500,
    dailyTasksPerUser: 10,
    localOffloadPct: 70,
    includeCloudSync: true,
  });
  assert.equal(scenarios.length, 3);
  assert.ok(scenarios[0].annualUsd < scenarios[1].annualUsd);
  assert.ok(scenarios[1].annualUsd < scenarios[2].annualUsd);
});
