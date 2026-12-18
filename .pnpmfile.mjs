// What a package says about itself once it is packed: nothing that only this
// repo can use. The examples keep theirs, since they are built away from here.
function beforePacking(manifest) {
  if (!manifest.name.startsWith("@ezolu/")) return manifest;
  const { devDependencies: _tools, scripts: _scripts, ...shipped } = manifest;
  return shipped;
}

export const hooks = { beforePacking };
