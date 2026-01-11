import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import chalk from "chalk";
import { evaluateWithAI, initModel } from "./ai-evaluator.js";
import { sendResultsToTelegram, initTelegramBot } from "./telegram-bot.js";

/**
 * ⚙️ CONFIG
 */
const TARGET_MEMBERS = process.env.TARGET_MEMBERS_CHECK?.split(",") || ["apt", "hgb"];
const ENABLE_TELEGRAM = true;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.join(__dirname, "..");
const EXERCISE_DIR = path.join(ROOT_DIR, "_exe");
const IGNORE_DIRS = ["_exe", "node_modules", "scripts", ".git", ".github"];

/* ================= UTIL ================= */

function isDirectory(p) {
  return fs.existsSync(p) && fs.statSync(p).isDirectory();
}

function readFileSafe(p) {
  try {
    return fs.readFileSync(p, "utf-8");
  } catch {
    return "";
  }
}

function readAllJsFiles(dir) {
  let result = "";

  function walk(current) {
    const items = fs.readdirSync(current);
    for (const item of items) {
      const fullPath = path.join(current, item);
      if (fs.statSync(fullPath).isDirectory()) {
        walk(fullPath);
      } else if (item.endsWith(".js")) {
        result += `\n// FILE: ${fullPath}\n`;
        result += readFileSafe(fullPath);
      }
    }
  }

  walk(dir);
  return result.trim();
}

/* ================= LOAD DATA ================= */

function getMembers() {
  return fs
    .readdirSync(ROOT_DIR)
    .filter(
      d => isDirectory(path.join(ROOT_DIR, d)) && !IGNORE_DIRS.includes(d)
    );
}

function getExercises() {
  return fs
    .readdirSync(EXERCISE_DIR)
    .filter(d => isDirectory(path.join(EXERCISE_DIR, d)))
    .map(name => ({
      name,
      readmePath: path.join(EXERCISE_DIR, name, "README.md"),
    }));
}

/* ================= CHECK ================= */

async function collectDataForAI(members, exercises) {
  const payload = [];

  for (const exercise of exercises) {
    const requirements = readFileSafe(exercise.readmePath);
    if (!requirements) continue;

    for (const member of members) {
      const memberDir = path.join(ROOT_DIR, member);
      if (!isDirectory(memberDir)) continue;

      const code = readAllJsFiles(memberDir);
      if (!code) continue;

      payload.push({
        member,
        exercise: exercise.name,
        requirements,
        code,
      });
    }
  }

  return payload;
}


/* ================= MAIN ================= */

async function main() {
  console.log(chalk.green("🚀 AI Checker starting...\n"));

  const bot = ENABLE_TELEGRAM ? initTelegramBot() : null;
  await initModel();

  const members = getMembers().filter(m =>
    TARGET_MEMBERS.length ? TARGET_MEMBERS.includes(m) : true
  );

  const exercises = getExercises();

  console.log(
    chalk.yellow(
      `🎯 Checking members: ${members.join(", ")}`
    )
  );

  const aiPayload = await collectDataForAI(members, exercises);
  if (!aiPayload.length) {
    console.log(chalk.red("❌ No data to evaluate"));
    return;
  }

  const aiEvaluation = await evaluateWithAI({
    member: "BATCH",
    exercise: "ALL",
    code: JSON.stringify(aiPayload, null, 2),
    requirements: "Đánh giá từng bài theo đề tương ứng",
  });

  if (!aiEvaluation?.results) {
    console.log(chalk.red("❌ AI did not return valid batch result"));
    return;
  }

  const results = [];
  const aiEvaluations = {};
  const summary = { passed: 0, failed: 0 };

  for (const r of aiEvaluation.results) {
    results.push({
      member: r.member,
      exercise: r.exercise,
      status: r.status,
    });

    aiEvaluations[`${r.member}_${r.exercise}`] = r;

    summary[r.status] = (summary[r.status] || 0) + 1;
  }

  console.log(chalk.green("\n✅ AI CHECK FINISHED\n"));

  if (bot && ENABLE_TELEGRAM) {
    await sendResultsToTelegram(results, summary, aiEvaluations);
  }
}

main().catch(err => {
  console.error(chalk.red("❌ Fatal error"), err);
});
