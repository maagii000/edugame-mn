import { NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}

export async function POST(req: Request) {
  try {
    const { imageBase64, mimeType } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: "Gemini API key missing." }, { status: 500 });
    }

    // Gemini 1.5 Flash API endpoint (2.5 flash lite uses similar endpoint)
    // Using gemini-1.5-flash as the fallback fast model if 2.5 is not universally available in this API format
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const prompt = "Энэ зурган дээрх текстийг маш нарийвчлалтайгаар уншиж гаргаж өгнө үү. Зөвхөн текстийг л буцаана уу.";

    const body = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "")
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2048,
      }
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Gemini API error:", err);
      return NextResponse.json({ error: "Failed to process image with Gemini." }, { status: 500 });
    }

    const data = await response.json();
    
    // Extract text from Gemini response format
    const extractedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return NextResponse.json({ text: extractedText });

  } catch (error: unknown) {
    console.error("Error in vision route:", error);
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
