import type { Metadata } from "next"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

export const metadata: Metadata = {
  title: "情绪盲盒交换站 - 大学生匿名情绪互助平台",
  description: "温暖治愈的情绪宣泄与互助平台，大学生匿名分享情绪、随机抽取盲盒、温暖回复",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
