import { NextResponse } from "next/server";
import { textbooks, type Textbook } from "@/lib/platform-data";

/**
 * GET /api/textbooks
 *
 * Параметргүй дуудах: Бүх сурах бичгийг буцаана.
 * ?subject=Нийгэм судлал&grade=10: Шүүлтүүртэй хайлт.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const subjectFilter = searchParams.get("subject");
    const gradeFilter = searchParams.get("grade");

    let result: Textbook[] = textbooks;

    if (subjectFilter) {
      result = result.filter(
        (t) => t.subject.toLowerCase() === subjectFilter.toLowerCase()
      );
    }

    if (gradeFilter) {
      const gradeNum = parseInt(gradeFilter, 10);
      if (!isNaN(gradeNum)) {
        result = result.filter((t) => t.grade === gradeNum);
      }
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
