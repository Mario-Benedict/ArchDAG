import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ArchDAG — Interactive System Architecture Studio',
  description:
    'Learn how real-world systems actually work by dragging real architecture shapes, stepping through live request animations, breaking them, and evolving from Bad to Optimal.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FAF6F0] text-[#1E1915] antialiased selection:bg-amber-200/70 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
