import { Outfit } from "next/font/google";
import StoreProvider from "@/store/StoreProvider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "TaskFlow — Premium Task Manager",
  description: "Manage your tasks with a modern, glassmorphic task manager powered by Next.js and Redux.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}

