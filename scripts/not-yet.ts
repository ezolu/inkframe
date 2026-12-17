// Stands in for a command whose checks are not written, so that it never seems to pass.
console.error(`make ${process.argv[2]} is not here yet: nothing was checked or made.`);
process.exitCode = 1;
