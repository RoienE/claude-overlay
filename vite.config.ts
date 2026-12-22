import { defineConfig } from "vite";

const host = process.env.TAURI_DEV_HOST;
const root = process.cwd().replaceAll("\\", "/");

export default defineConfig(async () => ({
  // Prevent vite from obscuring Rust errors
  clearScreen: false,
  server: {
    port: 1420,
    // Tauri expects a fixed port; fail if not available
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // Tell vite to ignore watching `src-tauri`, and git worktrees (copies of this repo on
      // other branches). The worktrees path is anchored to this checkout: a `**/` pattern would
      // also match every file when vite runs from inside a worktree.
      ignored: ["**/src-tauri/**", `${root}/.claude/worktrees/**`],
    },
  },
  // to access the Tauri environment variables set by the CLI with information about the current target
  envPrefix: ["VITE_", "TAURI_ENV_*"],
  build: {
    // Tauri uses Chromium on Windows and WebKit on macOS and Linux
    target:
      process.env.TAURI_ENV_PLATFORM == "windows"
        ? "chrome105"
        : "safari13",
    // don't minify for debug builds
    minify: !process.env.TAURI_ENV_DEBUG ? "esbuild" : false,
    // produce sourcemaps for debug builds
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
  },
}));
