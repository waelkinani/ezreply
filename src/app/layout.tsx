import type { ReactNode } from "react";

export const metadata = { title: "EZReply", description: "Comment-to-DM for Instagram and Facebook" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: "3rem auto", maxWidth: 560, padding: "0 1rem" }}>
        {children}
      </body>
    </html>
  );
}
