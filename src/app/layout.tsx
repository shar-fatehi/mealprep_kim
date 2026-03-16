import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Meal Planner — Plan, Shop, Cook',
  description: 'Generate a personalised weekly meal plan and grocery list in minutes.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2 font-bold text-gray-900 hover:text-emerald-600 transition-colors">
              <span className="text-xl">🥗</span>
              <span>Meal Planner</span>
            </a>
            <nav className="flex items-center gap-4">
              <a href="/plan" className="text-sm text-gray-600 hover:text-emerald-600 transition-colors font-medium">
                My Plan
              </a>
              <a href="/grocery" className="text-sm text-gray-600 hover:text-emerald-600 transition-colors font-medium">
                Grocery List
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
