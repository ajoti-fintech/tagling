import { build } from "esbuild";
import { rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "cjs",
  outfile: "dist/index.js",
  sourcemap: false,
  minify: false,
  logLevel: "info",
  // Keep native / dynamic-require packages external so they load from node_modules.
  external: ["pg-native", "pg", "dotenv"],
});

console.log("[build] server bundle written to dist/index.js");
