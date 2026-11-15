const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const locales = ['en', 'kr', 'uz', 'ru', 'tr'];
const readCatalog = (locale) => JSON.parse(fs.readFileSync(path.join(root, 'public', 'locales', locale, 'common.json'), 'utf8'));
const flatten = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) =>
	child && typeof child === 'object' ? flatten(child, `${prefix}${key}.`) : [`${prefix}${key}`],
);

const catalogs = Object.fromEntries(locales.map((locale) => [locale, readCatalog(locale)]));
const baseKeys = flatten(catalogs.en).sort();
let failed = false;

for (const locale of locales.slice(1)) {
	const localeKeys = flatten(catalogs[locale]).sort();
	const missing = baseKeys.filter((key) => !localeKeys.includes(key));
	const extra = localeKeys.filter((key) => !baseKeys.includes(key));
	if (missing.length || extra.length) {
		failed = true;
		console.error(`${locale}: missing [${missing.join(', ')}], extra [${extra.join(', ')}]`);
	}
}

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
	const fullPath = path.join(directory, entry.name);
	return entry.isDirectory() ? walk(fullPath) : /\.(tsx?|jsx?)$/.test(entry.name) ? [fullPath] : [];
});
const sourceFiles = [...walk(path.join(root, 'pages')), ...walk(path.join(root, 'libs'))];
const usedKeys = new Set();
for (const file of sourceFiles) {
	const source = fs.readFileSync(file, 'utf8');
	for (const match of source.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1)[\s\S])*)\1/g)) usedKeys.add(match[2]);
}
const englishKeys = new Set(baseKeys);
const missingReferences = [...usedKeys].filter((key) => !englishKeys.has(key));
if (missingReferences.length) {
	failed = true;
	console.error(`Translation keys missing from catalogs: ${missingReferences.join(', ')}`);
}

if (failed) process.exit(1);
console.log(`Catalogs match across ${locales.length} locales; ${usedKeys.size} static translation keys are present.`);
