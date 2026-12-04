// The config ESLint gives one file (its rules, its language options), typed as ESLint types it, for the tests that check
// which lint rules a file gets. ESLint gives no config to a file it ignores: the test then stops here and names the file.
import type { ESLint } from 'eslint';

export async function theLintConfigEslintGivesAFile(
  eslint: ESLint,
  filePath: string,
): Promise<ESLint.CalculatedConfig> {
  const config = await eslint.calculateConfigForFile(filePath);
  if (config === undefined) throw new Error(`ESLint gives ${filePath} no config: is the file ignored?`);
  return config;
}
