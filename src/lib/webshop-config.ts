// Sett til `false` når webshopen skal åpnes offentlig uten passord.
// Dette skrur automatisk av cookies()-sjekken i layouten (slik at Vercel CDN/ISR-caching aktiveres),
// skrur på forhåndslasting av produktlenker, generateStaticParams, robots-indeksering, sitemap og åpen kasse.
export const WEBSHOP_PASSWORD_PROTECTED = true
