#!/usr/bin/env node

/**
 * Solar Icons Validation Script
 *
 * This script validates that all Solar Icons imports follow the V2 convention:
 * - Path-based imports: @solar-icons/react/line-duotone/<icon-name>
 * - Named exports: { IconName }Icon (style is in path, NOT in export name)
 *
 * Usage: node scripts/validate-solar-icons.js [directory]
 *   defaults to ./src if no directory specified
 *
 * Exit codes:
 *   0 - All imports are valid
 *   1 - Found invalid barrel imports or naming issues
 */

const fs = require('fs');
const path = require('path');

const BARREL_IMPORT_PATTERN = /from\s+['"]@solar-icons\/react['"]/g;
const LINE_DUOILNE_IMPORT_PATTERN = /from\s+['"]@solar-icons\/react\/line-duotone\//g;

function validateFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const issues = [];

  // Check for barrel imports
  const barrelMatches = content.match(BARREL_IMPORT_PATTERN);
  if (barrelMatches) {
    issues.push({
      file: filePath,
      type: 'barrel-import',
      message:
        "Found barrel import from '@solar-icons/react'. Use path-based imports instead:\n" +
        "  ✅ CORRECT: import { HomeIcon } from '@solar-icons/react/line-duotone/home';\n" +
        "  ❌ INCORRECT: import { Home } from '@solar-icons/react';",
    });
  }

  // Check for line-duotone imports and validate export names
  const lineDuotoneMatches = content.match(LINE_DUOILNE_IMPORT_PATTERN);
  if (lineDuotoneMatches) {
    // Find the import statement and verify it has Icon suffix (not LineDuotone)
    const importStatements = content.match(/import\s+[^;]+\{[^}]+\}\s+from\s+['"]@solar-icons\/react\/line-duotone\/[^'"]+['"];?/g);
    if (importStatements) {
      for (const stmt of importStatements) {
        // Extract the exported names
        const namesMatch = stmt.match(/\{([^}]+)\}/);
        if (namesMatch) {
          const names = namesMatch[1].split(',').map(n => n.trim().split(':')[0].trim());
          for (const name of names) {
            // V2 convention: export should be { IconName }Icon (e.g., HomeIcon, UserIcon)
            // NOT { IconName }LineDuotone
            // The style (line-duotone) is in the path, not the export name
            if (name.includes('LineDuotone')) {
              issues.push({
                file: filePath,
                type: 'incorrect-suffix',
                message:
                  `Import "${name}" should NOT have "LineDuotone" suffix.\n` +
                  `  ✅ CORRECT: import { ${name.replace('LineDuotone', 'Icon')} } from '...';\n` +
                  `  ❌ INCORRECT: import { ${name} } from '...';\n` +
                  `  (Style is specified in the import path, not the export name)`,
              });
            }
            // Check that export name follows Icon suffix pattern
            else if (!name.endsWith('Icon') && name.charAt(0) === name.charAt(0).toUpperCase()) {
              issues.push({
                file: filePath,
                type: 'missing-icon-suffix',
                message:
                  `Import "${name}" should have "Icon" suffix.\n` +
                  `  ✅ CORRECT: import { ${name}Icon } from '...';\n` +
                  `  ❌ INCORRECT: import { ${name} } from '...';`,
              });
            }
          }
        }
      }
    }
  }

  return issues;
}

function walkDirectory(dir, fileIssues = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    // Skip node_modules, dist, and other non-source directories
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.next') {
      continue;
    }

    if (entry.isDirectory()) {
      walkDirectory(fullPath, fileIssues);
    } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
      const issues = validateFile(fullPath);
      fileIssues.push(...issues);
    }
  }

  return fileIssues;
}

function main() {
  const targetDir = process.argv[2] || './src';
  const fullPath = path.resolve(targetDir);

  console.log(`🔍 Validating Solar Icons imports in ${fullPath}...\n`);

  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Directory does not exist: ${fullPath}`);
    process.exit(1);
  }

  const issues = walkDirectory(fullPath);

  if (issues.length === 0) {
    console.log('✅ All Solar Icons imports are valid!');
    process.exit(0);
  }

  console.log(`❌ Found ${issues.length} issue(s):\n`);

  const seenFiles = new Set();
  for (const issue of issues) {
    if (!seenFiles.has(issue.file)) {
      console.log(`\n📄 ${path.relative(process.cwd(), issue.file)}:`);
      seenFiles.add(issue.file);
    }
    console.log(`   - ${issue.message.replace(/\n/g, '\n     ')}`);
  }

  console.log('\n📝 See docs/solar-icons.md for the import convention.');
  process.exit(1);
}

main();