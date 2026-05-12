import { NextResponse } from "next/server";
import { allSchools } from "@/lib/platform-data";

/**
 * GET /api/schools
 *
 * Сургуулиудын жагсаалтыг буцаана. Аймаг болон дүүргээр шүүх боломжтой.
 *
 * Query параметрүүд:
 *  - aimag: Аймагаар шүүх (жишээ: "Улаанбаатар")
 *  - duureg: Дүүргээр шүүх (жишээ: "Баянзүрх")
 *  - search: Нэрээр хайх (жишээ: "1-р")
 *  - type: Сургуулийн төрлөөр шүүх (жишээ: "ЕБС", "Хувийн")
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const aimagFilter = searchParams.get("aimag");
  const duuregFilter = searchParams.get("duureg");
  const searchQuery = searchParams.get("search");
  const typeFilter = searchParams.get("type");

  let filtered = [...allSchools];

  // Аймагаар шүүх
  if (aimagFilter) {
    filtered = filtered.filter(
      (school) => school.aimag.toLowerCase() === aimagFilter.toLowerCase()
    );
  }

  // Дүүргээр шүүх
  if (duuregFilter) {
    filtered = filtered.filter(
      (school) => school.duureg.toLowerCase() === duuregFilter.toLowerCase()
    );
  }

  // Нэрээр хайх
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter((school) =>
      school.name.toLowerCase().includes(query)
    );
  }

  // Төрлөөр шүүх
  if (typeFilter) {
    filtered = filtered.filter(
      (school) => school.type.toLowerCase() === typeFilter.toLowerCase()
    );
  }

  // Аймаг, дүүргийн дагуу эрэмбэлэх
  filtered.sort((a, b) => {
    if (a.aimag !== b.aimag) return a.aimag.localeCompare(b.aimag);
    if (a.duureg !== b.duureg) return a.duureg.localeCompare(b.duureg);
    return a.name.localeCompare(b.name);
  });

  // Өгөгдлийн бүтцийн мэдээлэл
  const metadata = {
    total: allSchools.length,
    filtered: filtered.length,
    aimags: Array.from(new Set(allSchools.map((s) => s.aimag))).sort(),
    duuregs: Array.from(new Set(allSchools.map((s) => s.duureg))).sort(),
    types: Array.from(new Set(allSchools.map((s) => s.type))).sort(),
  };

  return NextResponse.json({ schools: filtered, metadata });
}
