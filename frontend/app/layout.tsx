import type { ReactNode } from 'react'
import './globals.css'

export const metadata = {
  title: '양근당파 Studio',
  description: '양근당파 Studio 포트폴리오와 커미션 안내',
}

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
