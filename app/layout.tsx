import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Khmer } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/lib/auth";
import { LanguageProvider } from "@/lib/i18n";
import { TourProvider } from "@/components/tour/TourContext";
import { InteractiveTour } from "@/components/tour/InteractiveTour";
import { UserGuidelinesModal } from "@/components/tour/UserGuidelinesModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansKhmer = Noto_Sans_Khmer({
  variable: "--font-khmer",
  subsets: ["khmer", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meeting Management System (MMS) | Smart Room Booking & Logistics",
  description:
    "Centralized platform for real-time room booking, conflict detection, material tracking, and staff scheduling.",
  icons: {
    icon: "/default logo/meeting-time.svg",
    shortcut: "/default logo/meeting-time.svg",
    apple: "/default logo/meeting-time.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${notoSansKhmer.variable} h-full`}>
      <head suppressHydrationWarning>
        <script
          id="mms-theme-script"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('mms-theme');
                  if (saved === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  var savedLang = localStorage.getItem('mms-lang');
                  if (savedLang === 'km' || savedLang === 'en') {
                    document.documentElement.lang = savedLang;
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100 antialiased selection:bg-indigo-600 selection:text-white relative transition-colors duration-200"
      >
        {/* Ambient background subtle pastel glow */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute -top-40 -left-40 w-[30rem] h-[30rem] bg-indigo-200/40 dark:bg-indigo-950/20 rounded-full blur-[128px]" />
          <div className="absolute top-1/3 -right-40 w-[28rem] h-[28rem] bg-violet-200/30 dark:bg-violet-950/20 rounded-full blur-[128px]" />
          <div className="absolute -bottom-40 left-1/3 w-[30rem] h-[30rem] bg-sky-200/30 dark:bg-sky-950/20 rounded-full blur-[128px]" />
        </div>

        <ToastProvider>
          <AuthProvider>
            <LanguageProvider>
              <TourProvider>
                <div className="relative z-10 flex-1 flex flex-col">{children}</div>
                <InteractiveTour />
                <UserGuidelinesModal />
              </TourProvider>
            </LanguageProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
