import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const errors = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function relative(file) {
  return path.relative(root, file).replaceAll('\\', '/');
}

function missingInputs(text) {
  const inputs = [...text.matchAll(/\\input\{([^}]+)\}/g)];
  return inputs.filter((match) => {
    const target = path.join(root, 'print', `${match[1]}.tex`);
    return !fs.existsSync(target);
  });
}

function checkInputs(files) {
  const main = path.join(root, 'print/main.tex');
  const missing = missingInputs(read(main));
  for (const match of missing) {
    errors.push(`missing input: ${match[1]}`);
  }
  if (files.length === 0) errors.push('no TeX files found');
}

function addLabel(labels, label, file) {
  if (label.startsWith('#')) return;
  if (labels.has(label)) {
    errors.push(`duplicate label: ${label}`);
  }
  labels.set(label, file);
}

function collectExplicitLabels(text, file, labels) {
  const matches = text.matchAll(/\\label\{([^}]+)\}/g);
  for (const match of matches) addLabel(labels, match[1], file);
}

function collectTopicLabels(text, file, labels) {
  const matches = text.matchAll(
    /\\Topic\{[^}]*\}\{[^}]*\}\{([^}]+)\}/g,
  );
  for (const match of matches) addLabel(labels, match[1], file);
}

function collectLabels(files) {
  const labels = new Map();
  for (const file of files) {
    const text = read(file);
    collectExplicitLabels(text, file, labels);
    collectTopicLabels(text, file, labels);
  }
  return labels;
}

function unknownLinks(text, labels) {
  const matches = text.matchAll(
    /\\(?:IndexLink|hyperref)\[([^\]]+)\]/g,
  );
  return [...matches].filter((match) => {
    return !match[1].startsWith('#') && !labels.has(match[1]);
  });
}

function checkLinks(files, labels) {
  for (const file of files) {
    for (const match of unknownLinks(read(file), labels)) {
      errors.push(`${relative(file)}: unknown label ${match[1]}`);
    }
  }
}

function checkFileSize(file) {
  const lines = read(file).split(/\r?\n/);
  if (lines.length > 300) {
    errors.push(`${relative(file)}: ${lines.length} lines`);
  }
  lines.forEach((line, index) => {
    const width = Array.from(line).length;
    if (width > 80) {
      errors.push(`${relative(file)}:${index + 1}: ${width} chars`);
    }
  });
}

function checkSize(files) {
  for (const file of files) checkFileSize(file);
}

function checkTopicFile(file) {
  if (file.endsWith('_TEMPLATE.tex')) return;
  if (!read(file).includes('\\Topic{')) {
    errors.push(`${relative(file)}: missing Topic command`);
  }
}

function checkTopics(files) {
  const separator = `${path.sep}topics${path.sep}`;
  const topics = files.filter((file) => file.includes(separator));
  for (const file of topics) checkTopicFile(file);
}

function main() {
  const files = walk(root).filter((file) => file.endsWith('.tex'));
  checkInputs(files);
  const labels = collectLabels(files);
  checkLinks(files, labels);
  checkSize(files);
  checkTopics(files);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log(`OK: ${files.length} TeX files, ${labels.size} labels`);
}

main();
