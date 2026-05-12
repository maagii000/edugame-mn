import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: {
    default: "EduGame MN - Монголын тоглоомчилсон сургалтын платформ",
    template: "%s | EduGame MN",
  },
  description:
    "Монголын хамгийн анхны хиймэл оюун ухаанд суурилсан, тоглоомчилсон сургалтын систем. Тоглож суралц, өрсөлд, шилдэг нь бол.",
  keywords: [
    "EduGame MN",
    "Монгол боловсрол",
    "тоглоомчилсон сургалт",
    "хиймэл оюун ухаан",
    "сургалтын платформ",
    "Монгол сурагчид",
    "онлайн тест",
    "шалгалт",
  ],
  authors: [{ name: "EduGame MN Team" }],
  openGraph: {
    title: "EduGame MN - Тоглож суралц, өрсөлд, шилдэг нь бол",
    description:
      "Монголын хамгийн анхны хиймэл оюун ухаанд суурилсан, тоглоомчилсон сургалтын систем.",
    type: "website",
    locale: "mn_MN",
    siteName: "EduGame MN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body
        className={`${inter.variable} ${montserrat.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
