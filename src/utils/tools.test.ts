import test from 'node:test';
import assert from 'node:assert/strict';
import { countTextStats, convertCase, formatJson } from './textTools';
import { convertUnit, calculateBmiMetric, calculateBmiImperial } from './converters';
import {
  generatePassword,
  evaluatePasswordStrength,
  buildWhatsAppUrl,
  parsePageRanges,
} from './passwordGen';

test('countTextStats calculates counts accurately', () => {
  const stats = countTextStats('Hello world! Second sentence.\n\nNew paragraph here.');
  assert.equal(stats.words, 7);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.readingMinutes, 1);
});

test('convertCase transforms all modes', () => {
  assert.equal(convertCase('hello world', 'upper'), 'HELLO WORLD');
  assert.equal(convertCase('HELLO WORLD', 'lower'), 'hello world');
  assert.equal(convertCase('hello world', 'title'), 'Hello World');
  assert.equal(convertCase('hello. world!', 'sentence'), 'Hello. World!');
  assert.equal(convertCase('hello world test', 'camel'), 'helloWorldTest');
  assert.equal(convertCase('Hello World Test', 'kebab'), 'hello-world-test');
  assert.equal(convertCase('Hello World Test', 'snake'), 'hello_world_test');
});

test('formatJson beautifies, minifies, and detects syntax errors', () => {
  const pretty = formatJson('{"a":1,"b":[2,3]}', 2);
  assert.equal(pretty.valid, true);
  assert.equal(pretty.stats?.keys, 2);
  assert.ok(pretty.output?.includes('\n'));
  const mini = formatJson('{ "a": 1, "b": 2 }', 'minify');
  assert.equal(mini.output, '{"a":1,"b":2}');
  assert.equal(formatJson('{bad json}').valid, false);
});

test('convertUnit handles length, weight, temperature, and storage', () => {
  assert.equal(Math.round(convertUnit(1, 'km', 'm', 'length')), 1000);
  assert.equal(Math.round(convertUnit(100, 'C', 'F', 'temperature')), 212);
  assert.equal(Math.round(convertUnit(32, 'F', 'C', 'temperature')), 0);
  assert.equal(convertUnit(1, 'KB', 'B', 'storage'), 1024);
  assert.equal(Math.round(convertUnit(1, 'kg', 'lb', 'weight') * 100) / 100, 2.2);
});

test('BMI calculators return healthy category and ranges', () => {
  const m = calculateBmiMetric(175, 70);
  assert.ok(m);
  assert.equal(m.bmi, 22.9);
  assert.equal(m.category, 'Healthy weight');
  const imp = calculateBmiImperial(5, 9, 154);
  assert.ok(imp);
  assert.equal(imp.category, 'Healthy weight');
});

test('password generator honors length and strength checks', () => {
  const pw = generatePassword({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  assert.equal(pw.length, 20);
  assert.ok(evaluatePasswordStrength(pw).score >= 3);
});

test('buildWhatsAppUrl encodes phone and message safely', () => {
  assert.equal(
    buildWhatsAppUrl('+1', '(415) 555-0192', 'Hi there!'),
    'https://wa.me/14155550192?text=Hi%20there!'
  );
  assert.equal(buildWhatsAppUrl('+1', ''), '');
});

test('parsePageRanges parses single pages, ranges, and rejects invalid input', () => {
  assert.deepEqual(parsePageRanges('1-3, 5, 2', 6), [1, 2, 3, 5]);
  assert.throws(() => parsePageRanges('4-2', 6));
  assert.throws(() => parsePageRanges('9', 6));
});
