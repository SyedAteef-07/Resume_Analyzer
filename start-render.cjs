const { cpSync } = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const frontend = path.join(__dirname, "frontend");
const standalone = path.join(frontend, ".next", "standalone");
const apiPort = process.env.API_PORT || "5000";
cpSync(path.join(frontend, ".next", "static"), path.join(standalone, ".next", "static"), { recursive: true });
cpSync(path.join(frontend, "public"), path.join(standalone, "public"), { recursive: true });

const children = [];
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill();
  setTimeout(() => {
    for (const child of children) child.kill("SIGKILL");
  }, 5000).unref();
}

function run(name, entry, variables) {
  const child = spawn(process.execPath, [entry], {
    env: { ...process.env, ...variables }, stdio: "inherit",
  });
  children.push(child);
  child.on("error", error => {
    console.error(`Could not start ${name}`, error.code || error.name);
    stop(1);
  });
  child.on("exit", (code, signal) => {
    if (stopping) return;
    console.error(`${name} exited`, code ?? signal);
    stop(1);
  });
}

process.once("SIGTERM", () => stop(0));
process.once("SIGINT", () => stop(0));

run("Express", path.join(__dirname, "backend", "server.js"), { API_HOST: "127.0.0.1", PORT: apiPort });
run("Next.js", path.join(standalone, "server.js"), {
  HOSTNAME: "0.0.0.0",
  PORT: process.env.PORT || "10000",
  BACKEND_URL: `http://127.0.0.1:${apiPort}`,
});
