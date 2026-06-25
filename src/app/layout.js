import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "../components/Navbar";
import { BackgroundLines } from "@/components/ui/background-lines";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "BiteDash - Premium Food Delivery & Tracking",
  description: "Experience premium food delivery at your fingertips from top-rated local restaurants.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="bg-zinc-950 text-zinc-50 min-h-full flex flex-col font-sans">
        <BackgroundLines className="min-h-screen w-full flex flex-col justify-start">
          <Toaster theme="dark" position="top-right" richColors closeButton />
          <Navbar />
          <main className="flex-grow pt-20 pb-10 w-full relative z-20">
            {children}
          </main>
          
          {/* Footer */}
          <footer className="bg-zinc-900 border-t border-zinc-800/80 py-8 text-center text-xs text-zinc-500 w-full relative z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <p>&copy; {new Date().getFullYear()} BiteDash Inc. All rights reserved.</p>
              <p className="mt-2 text-zinc-600">Delivering fresh meals from your favorite local kitchens.</p>
            </div>
          </footer>
        </BackgroundLines>
      </body>
    </html>
  );
}
