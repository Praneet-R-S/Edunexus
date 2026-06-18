import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduNexus — School Management Platform",
  description: "EduNexus v1.1 — A unified, cloud-based school management platform connecting students, parents, teachers, and administrators. Built for K-12 schools with English and Tamil language support.",
  keywords: "school management, EduNexus, education platform, attendance tracking, homework management, bus tracking, Tamil Nadu schools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
