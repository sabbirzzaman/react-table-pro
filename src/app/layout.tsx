import type { Metadata } from "next";

import { TooltipProvider } from "@/components/ui/tooltip";

import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "React Table Pro",
  description: "Design a TanStack data table visually and copy the component into your project.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
