import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import chalk from "chalk";

const KEY = process.env.GEMINI_API_KEY;
const genAI = KEY ? new GoogleGenerativeAI(KEY) : null;

let model = null;

export async function initModel() {
  if (!genAI || model) return model;
  model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  console.log(chalk.green("✅ AI model ready"));
  return model;
}

export async function evaluateWithAI({ member, exercise, code, requirements }) {
  if (!KEY) return null;
  const model = await initModel();
  if (!model) return null;

  const prompt = `
Bạn là giảng viên Node.js.

## Đề bài:
${requirements}

## Bài làm của ${member} (${exercise}):
\`\`\`js
${code.slice(0, 5000)}
\`\`\`

Hãy đánh giá:
- Có đáp ứng yêu cầu không?
- Thiếu endpoint nào?
- HTML / JSON đúng chưa?
- Điểm (0-100)

Hãy trả về JSON dạng:
{
  "results": [
    {
      "member": "...",
      "exercise": "...",
      "score": 0-100,
      "status": "passed | failed",
      "feedback": "...",
      "strengths": [],
      "weaknesses": [],
      "suggestions": []
    }
  ]
}
`;

  const res = await model.generateContent(prompt);
  const text = (await res.response).text();

  try {
    return JSON.parse(text.match(/\{[\s\S]*\}/)[0]);
  } catch {
    return {
      score: 50,
      status: "needs_improvement",
      feedback: text,
      strengths: [],
      weaknesses: [],
      suggestions: [],
    };
  }
}
