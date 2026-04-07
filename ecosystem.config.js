/**
 * PM2 Ecosystem Configuration
 * =============================
 * Manages all backend applications hosted on this server.
 *
 * Usage:
 *   pm2 start ecosystem.config.js                   # Start all apps
 *   pm2 start ecosystem.config.js --only manet-backend  # Start one app
 *   pm2 restart ecosystem.config.js                 # Restart all
 *   pm2 delete all && pm2 start ecosystem.config.js # Clean restart
 *   pm2 ls                                          # List running apps
 */

"use strict";

const path = require("path");
const fs = require("fs");

// ─── Base Paths ──────────────────────────────────────────────────────────────
// Update these if the deployment directory structure changes.

const ROOT = __dirname;

const MANET_BACKEND = path.join(
  ROOT,
  "manetpune.edu.in",
  
  // Change this to whenever new version folder is added ( ex. 02B_26-03-26_in-process )
  "01B_26-03-26_in-process",
  
  "backend"
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Assert a file exists and return its path. Throws with a clear message
 * if the file is missing so failures are immediately visible.
 */
function requireFile(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`[Ecosystem] Required file missing: ${filePath} (${label})`);
  }
  return filePath;
}

/**
 * Ensure a directory exists; create it if it doesn't.
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

/**
 * Create a standard PM2 app definition with hardened defaults.
 * Pass an overrides object to customise per-app.
 */
function appDef(overrides) {
  const defaults = {
    instances: 1,
    exec_mode: "fork",
    autorestart: true,
    max_restarts: 10, // Give up after 10 crashes
    min_uptime: "10s", // Must stay alive 10s to count as healthy
    kill_timeout: 5000, // Graceful shutdown window (ms)
    restart_delay: 3000, // Wait 3s between restarts
    merge_logs: true,
    time: true,
  };
  return Object.assign({}, defaults, overrides);
}

// ─── Pre-flight ──────────────────────────────────────────────────────────────

// Ensure log directories exist.
ensureDir(path.join(ROOT, "manetpune.edu.in", "logs"));

// ─── Application Definitions ─────────────────────────────────────────────────

module.exports = {
  apps: [
    /* ========================================================================
     *  MANET Pune — Backend API  (port 5000)
     *  Express.js + MySQL
     *  Entry point: app.js
     * ====================================================================== */
    appDef({
      name: "manet-backend",
      namespace: "manet",
      script: "app.js",
      cwd: MANET_BACKEND,
      max_memory_restart: "500M",
      env_file: requireFile(path.join(MANET_BACKEND, ".env"), "MANET env"),
      env: {
        NODE_ENV: "production",
      },
      out_file: path.join(ROOT, "manetpune.edu.in", "logs", "manet-backend.out.log"),
      error_file: path.join(ROOT, "manetpune.edu.in", "logs", "manet-backend.error.log"),
    }),
  ],
};
