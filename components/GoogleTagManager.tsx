import Script from 'next/script'

interface GoogleTagManagerProps {
  containerId?: string
}

/**
 * Loads Google Tag Manager once for the entire application.
 * The container ID is public, but remains configurable per environment.
 */
export default function GoogleTagManager({ containerId }: GoogleTagManagerProps) {
  return (
    <>
      <Script id="gtm-configuration-check" strategy="afterInteractive">
        {`console.info("[GTM] NEXT_PUBLIC_GTM_ID:", ${JSON.stringify(containerId || 'not configured').replace(/</g, '\\u003c')});`}
      </Script>
      {containerId && <>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${containerId}');
        `}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${containerId}`}
          height="0"
          width="0"
          style={{ display: 'none', visibility: 'hidden' }}
          title="Google Tag Manager"
        />
      </noscript>
      </>}
    </>
  )
}
