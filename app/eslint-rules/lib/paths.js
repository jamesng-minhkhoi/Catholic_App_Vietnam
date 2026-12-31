const norm = (filename) => String(filename || '').replace(/\\/g, '/');

const srcFolder = (filename) => {
  const match = norm(filename).match(/(?:^|\/)src\/([^/]+)\//);
  return match ? match[1] : null;
};

const isInSrc = (filename) => /(?:^|\/)src\//.test(norm(filename));

const isInFolders = (filename, folders) => folders.includes(srcFolder(filename));

const baseName = (filename) => norm(filename).split('/').pop() || '';

const withoutExt = (filename) => baseName(filename).replace(/\.[^.]+$/, '');

const isGeneratedTokens = (filename) => /(?:^|\/)src\/theme\/tokens\.generated\.ts$/.test(norm(filename));

const isTestFile = (filename) =>
  /(?:^|\/)__tests__\/|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(norm(filename));

const isRouteLayout = (filename) => baseName(filename).startsWith('_layout.');

module.exports = {
  norm,
  srcFolder,
  isInSrc,
  isInFolders,
  baseName,
  withoutExt,
  isGeneratedTokens,
  isTestFile,
  isRouteLayout,
};
