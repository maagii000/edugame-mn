import { NextResponse } from "next/server";

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}

export async function POST(req: Request) {
  try {
    const { text, grade, subject, textbookName, chapterName } = await req.json();

    if (!text || text.length < 50) {
      return NextResponse.json({ error: "Text too short or missing." }, { status: 400 });
    }

    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json({ error: "API key missing." }, { status: 500 });
    }

    const textbookContext = textbookName
      ? `Сурах бичиг: ${textbookName}${chapterName ? `, Бүлэг: ${chapterName}` : ""}`
      : "";

    const prompt = `
Та бол Монгол улсын ЕБС-ийн ${grade}-р ангийн ${subject} хичээлийн шилдэг багш юм.
${textbookContext}
Доорх текстийг уншиж, сурагчдын мэдлэгийг шалгах зорилготой 5 ширхэг 'Олон сонголттой (Multiple Choice)' асуулт боловсруулна уу.

Асуулт бүр дараах шаардлагыг хангасан байна:
1. Зөвхөн өгөгдсөн текстээс сэдэвлэнэ.
2. Асуултууд хялбар, дунд, хүнд гэсэн түвшинтэй байх.
3. 4 сонголттой байх (А, Б, В, Г) бөгөөд зөвхөн 1 нь зөв байна.
4. Зөв хариултын тайлбарыг давхар гаргаж өгнө (Сурагч буруу хариулбал сургах зорилготой).
5. Буцаах хариу заавал JSON форматтай байна.

JSON Формат:
[
  {
    "question_text": "Асуулт...",
    "type": "multiple_choice",
    "difficulty": "easy" | "medium" | "hard",
    "options": ["А. ...", "Б. ...", "В. ...", "Г. ..."],
    "correct_answer": "А. ...",
    "explanation": "Яагаад энэ хариулт зөв болох тухай тайлбар..."
  }
]

Текст:
"""
${text}
"""
    `;

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat", // Or deepseek-reasoner
        messages: [
          { role: "system", content: "You are a helpful educational assistant that outputs strictly JSON." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" } // DeepSeek V4 supports this
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("DeepSeek API error:", err);
      return NextResponse.json({ error: "Failed to generate quiz." }, { status: 500 });
    }

    const data = await response.json();
    let questions;
    
    try {
      // The API might wrap the JSON in markdown blocks like \`\`\`json ... \`\`\`
      let content = data.choices[0].message.content;
      if (content.startsWith("\`\`\`json")) {
        content = content.replace(/\`\`\`json\n/, "").replace(/\n\`\`\`$/, "");
      }
      questions = JSON.parse(content);
      // Ensure it's an array if the model returned { "questions": [...] }
      if (questions.questions) {
        questions = questions.questions;
      }
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json({ error: "Failed to parse AI response." }, { status: 500 });
    }

    return NextResponse.json({ questions });

  } catch (error: unknown) {
    console.error("Error in generate-quiz route:", error);
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
