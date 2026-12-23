const { existsSync, rmSync, renameSync, writeFileSync } = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const projectRoot = path.resolve(__dirname, "..");
const exportDir = path.join(projectRoot, "out");
const docsDir = path.join(projectRoot, "docs");

// Only remove the build directories directly inside this project.
for (const directory of [exportDir, docsDir]) {
  if (path.dirname(directory) !== projectRoot) {
    throw new Error(`Build directory is outside the project: ${directory}`);
  }
}

try {
  rmSync(exportDir, { recursive: true, force: true });

  // Invoke Next with the current Node executable; no Bash or shell is needed.
  const build = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
    cwd: projectRoot,
    stdio: "inherit",
  });

  if (build.error) throw build.error;
  if (build.status !== 0) {
    console.error("Build failed; the existing docs directory was preserved.");
    process.exit(build.status || 1);
  }

  for (const filename of ["index.html", "404.html"]) {
    if (!existsSync(path.join(exportDir, filename))) {
      throw new Error(`Missing out/${filename}. Enable output: 'export' in next.config.ts.`);
    }
  }

  writeFileSync(path.join(exportDir, ".nojekyll"), "");
  rmSync(docsDir, { recursive: true, force: true });
  renameSync(exportDir, docsDir);
  console.log("Docs ready in ./docs");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
