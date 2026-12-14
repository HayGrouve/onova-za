'use client'

// What shows when the root layout itself throws. It replaces the whole
// document, so it brings its own <html> and plain inline styles: no global
// CSS, fonts, Radix or Clerk, nothing that could be what broke.
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="bg">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: '1.5rem',
          fontFamily: 'system-ui, sans-serif',
          lineHeight: 1.5,
          colorScheme: 'light dark',
        }}
      >
        <title>Нещо се счупи | онова за</title>
        <main style={{ maxWidth: '34rem' }}>
          <h1 style={{ fontSize: '2.5rem', lineHeight: 1.1, margin: 0 }}>
            Нещо се счупи.
          </h1>
          <p style={{ fontSize: '1.125rem', margin: '1rem 0 1.5rem' }}>
            Сайтът не се зареди както трябва. Опитай пак след малко.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ font: 'inherit', padding: '0.6rem 1.1rem' }}
          >
            Опитай пак
          </button>{' '}
          {/* A full page load on purpose: the root layout is what broke. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ marginLeft: '0.75rem' }}>
            Към началото
          </a>
        </main>
      </body>
    </html>
  )
}
