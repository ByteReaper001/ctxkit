import ignore from "ignore";

export function applyFilters(files, options = {}) {
  let result = files;

  if (options.include && options.include.length > 0) {
    const includeMatcher = ignore().add(options.include);
    // ignore() returns true for paths that match a pattern, so keep the matches
    result = result.filter((file) => includeMatcher.ignores(file));
  }

  if (options.exclude && options.exclude.length > 0) {
    const excludeMatcher = ignore().add(options.exclude);
    result = result.filter((file) => !excludeMatcher.ignores(file));
  }

  return result;
}