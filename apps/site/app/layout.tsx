import './global.css'
import './styles.css'
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'

const GITHUB_REPO_URL = 'https://github.com/huozhi/sugar-high'
const X_URL = 'https://x.com/huozhi'

export default function Layout({ children }) {
  return (
    <html>
      <body>
        {children}
        <footer className="site-footer">
          <div className="container-960 site-footer__inner">
            Made by
            <a
              className="site-footer__link"
              href={X_URL}
              target="_blank"
              rel="noreferrer"
            >
              @huozhi
            </a>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL('https://sugar-high.vercel.app'),
  title: 'Sugar High',
  authors: [{ name: '@huozhi' }],
  description:
    'Tiny syntax highlighter for the web and the terminal. 33 languages, zero dependencies.',
  icons: {
    icon: [
      { url: '/icon-light.svg', type: 'image/svg+xml' },
      {
        url: '/icon-dark.svg',
        type: 'image/svg+xml',
        media: '(prefers-color-scheme: dark)',
      },
    ],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}
