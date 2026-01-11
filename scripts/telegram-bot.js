import "dotenv/config";
import TelegramBot from "node-telegram-bot-api";
import chalk from "chalk";

let bot = null;
const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const MAX_MSG_LENGTH = 4096;

export function initTelegramBot() {
  if (!token || !chatId) {
    console.log(chalk.yellow("⚠️  Telegram bot not configured"));
    return null;
  }
  try {
    bot = new TelegramBot(token, { polling: false });
    return bot;
  } catch (error) {
    console.error(chalk.red(`❌ Telegram bot init error: ${error.message}`));
    return null;
  }
}

function formatTime() {
  return new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
}

function buildHeaderMessage(summary) {
  const total = Object.values(summary).reduce((a, b) => a + b, 0);
  const passRate = total > 0 ? ((summary.passed / total) * 100).toFixed(1) : 0;

  let msg = "━━━━━━━━━━━━━━━━━━━━\n🔍 *KẾT QUẢ KIỂM TRA BÀI TẬP*\n";
  msg += `⏰ ${formatTime()}\n━━━━━━━━━━━━━━━━━━━━\n\n`;
  msg += "📊 *TỔNG KẾT*\n━━━━━━━━━━━━━━━━━━━━\n";
  msg += `✅ Passed: *${summary.passed}*\n❌ Failed: *${summary.failed}*\n`;
  if (summary.skipped) msg += `⏭️ Skipped: *${summary.skipped}*\n`;
  if (summary.warning) msg += `⚠️ Warning: *${summary.warning}*\n`;
  msg += `\n📈 Tỷ lệ đạt: *${passRate}%*\n📝 Tổng số: *${total}*\n`;
  return msg;
}

function buildMemberMessage(member, memberResults, aiEvaluations) {
  const statusIcons = { passed: "✅", failed: "❌", skipped: "⏭️", warning: "⚠️" };
  const statusTexts = { passed: "PASS", failed: "FAIL", skipped: "SKIPPED", warning: "WARNING" };

  let msg = `\n━━━━━━━━━━━━━━━━━━━━\n👤 *${member.toUpperCase()}*\n━━━━━━━━━━━━━━━━━━━━\n\n`;

  memberResults.forEach((result, index) => {
    const icon = statusIcons[result.status] || "❓";
    msg += `📋 *${result.exercise}*\n${icon} *${statusTexts[result.status] || result.status}*\n\n`;

    if (result.staticCheck?.endpoints) {
      msg += `📌 *Kiểm tra code:*\n`;
      result.staticCheck.endpoints.forEach((ep) => { msg += `${ep.found ? "✅" : "❌"} \`${ep.endpoint}\`\n`; });
      msg += `\n`;
    }

    const tests = result.dynamicTests?.filter((t) => t.endpoint) || [];
    if (tests.length) {
      msg += `🧪 *Test thực tế:*\n`;
      tests.forEach((t) => { msg += `${t.success ? "✅" : "❌"} \`${t.endpoint}\`${t.statusCode ? ` [${t.statusCode}]` : ""}\n`; });
      msg += `\n`;
    }

    const evaluation = aiEvaluations[`${result.member}_${result.exercise}`];
    if (evaluation) {
      msg += `🤖 *AI Đánh giá:*\n📊 *Điểm:* ${evaluation.score}/100\n`;
      msg += `💬 ${evaluation.feedback.slice(0, 300)}${evaluation.feedback.length > 300 ? "..." : ""}\n`;
      
      if (evaluation.strengths?.length) {
        msg += `\n✅ *Điểm mạnh:*\n${evaluation.strengths.slice(0, 3).map((s) => `   • ${s}`).join("\n")}\n`;
      }
      if (evaluation.weaknesses?.length) {
        msg += `\n❌ *Điểm yếu:*\n${evaluation.weaknesses.slice(0, 3).map((w) => `   • ${w}`).join("\n")}\n`;
      }
      if (evaluation.suggestions?.length) {
        msg += `\n💡 *Gợi ý:*\n${evaluation.suggestions.slice(0, 2).map((s) => `   • ${s}`).join("\n")}\n`;
      }
      msg += `\n`;
    }

    if (result.reason) msg += `📝 *Lưu ý:* ${result.reason}\n\n`;
    if (index < memberResults.length - 1) msg += "─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─\n\n";
  });

  return msg;
}

async function sendMessage(content) {
  const opts = { parse_mode: "Markdown", disable_web_page_preview: true };
  
  if (content.length <= MAX_MSG_LENGTH) {
    await bot.sendMessage(chatId, content, opts);
    return;
  }

  // Split by lines if too long
  let chunk = "";
  for (const line of content.split("\n")) {
    if ((chunk + line + "\n").length > MAX_MSG_LENGTH - 100) {
      if (chunk) await bot.sendMessage(chatId, chunk, opts);
      await new Promise((r) => setTimeout(r, 500));
      chunk = line + "\n";
    } else {
      chunk += line + "\n";
    }
  }
  if (chunk) await bot.sendMessage(chatId, chunk, opts);
}

export async function sendResultsToTelegram(results, summary, aiEvaluations = {}) {
  if (!bot || !chatId) return false;

  try {
    const messages = [buildHeaderMessage(summary)];
    
    const resultsByMember = results.reduce((acc, r) => {
      (acc[r.member] ??= []).push(r);
      return acc;
    }, {});

    Object.entries(resultsByMember).forEach(([member, memberResults]) => {
      messages.push(buildMemberMessage(member, memberResults, aiEvaluations));
    });

    for (let i = 0; i < messages.length; i++) {
      await sendMessage(messages[i]);
      if (i < messages.length - 1) await new Promise((r) => setTimeout(r, 800));
    }

    console.log(chalk.green("✅ Results sent to Telegram"));
    return true;
  } catch (error) {
    console.error(chalk.red(`❌ Telegram send error: ${error.message}`));
    return false;
  }
}