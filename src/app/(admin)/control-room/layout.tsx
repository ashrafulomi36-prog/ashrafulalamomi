import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Control room", template: "%s | Control room" }, robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
