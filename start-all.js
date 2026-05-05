const { spawn } = require("child_process");
const path = require("path");

const ROOT = __dirname;

// ── Colors for terminal output ──────────────────────────────────────
const CYAN = "\x1b[36m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";

console.log(`
${BOLD}${GREEN}╔════════════════════════════════════════════╗
║         🌾  Fasal Doctor  🌾               ║
║    Starting Frontend + Backend...          ║
╚════════════════════════════════════════════╝${RESET}
`);

// ── Start Frontend (Next.js on port 3000) ───────────────────────────
const frontend = spawn("npm", ["run", "dev"], {
  cwd: path.join(ROOT, "frontend"),
  shell: true,
  stdio: "pipe",
});

frontend.stdout.on("data", (data) => {
  const lines = data.toString().trim().split("\n");
  lines.forEach((line) => {
    console.log(`${CYAN}[Frontend]${RESET} ${line}`);
  });
});

frontend.stderr.on("data", (data) => {
  const lines = data.toString().trim().split("\n");
  lines.forEach((line) => {
    console.log(`${CYAN}[Frontend]${RESET} ${line}`);
  });
});

frontend.on("close", (code) => {
  console.log(`${CYAN}[Frontend]${RESET} exited with code ${code}`);
});

// ── Start Backend (Uvicorn on port 8000) ────────────────────────────
const pythonPath = path.join(ROOT, "backend", "venv", "Scripts", "python.exe");

const backend = spawn(
  pythonPath,
  ["-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
  {
    cwd: path.join(ROOT, "backend"),
    shell: true,
    stdio: "pipe",
  }
);

backend.stdout.on("data", (data) => {
  const lines = data.toString().trim().split("\n");
  lines.forEach((line) => {
    console.log(`${GREEN}[Backend] ${RESET} ${line}`);
  });
});

backend.stderr.on("data", (data) => {
  const lines = data.toString().trim().split("\n");
  lines.forEach((line) => {
    console.log(`${GREEN}[Backend] ${RESET} ${line}`);
  });
});

backend.on("close", (code) => {
  console.log(`${GREEN}[Backend] ${RESET} exited with code ${code}`);
});

// ── Print links after a short delay ─────────────────────────────────
setTimeout(() => {
  console.log(`
${BOLD}${YELLOW}─────────────────────────────────────────────
  🌐 Frontend:  http://localhost:3000
  🔧 Backend:   http://localhost:8000
  📄 API Docs:  http://localhost:8000/docs
─────────────────────────────────────────────${RESET}
`);
}, 5000);

// ── Graceful shutdown ───────────────────────────────────────────────
process.on("SIGINT", () => {
  console.log("\n Shutting down Fasal Doctor...");
  frontend.kill();
  backend.kill();
  process.exit(0);
});

process.on("SIGTERM", () => {
  frontend.kill();
  backend.kill();
  process.exit(0);
});
