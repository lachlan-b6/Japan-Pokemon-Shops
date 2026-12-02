# PokéHunt Japan V5

Upload all files to your GitHub Pages repository root. Settings > Pages > main / root. Open online and reload to activate the updated service worker. Back up progress first.

## March directory updates
Edit directory.json on GitHub, keeping existing shop IDs unchanged. Update version and published date. Each shop can have lastVerified (YYYY-MM-DD), hoursVerified, hoursSource, hours (seven Sunday-first pairs of minutes from midnight; null for closed/unknown), coords ([latitude, longitude]), photo (relative photos/ path) and photoCredit. Do not assign a verification date until actually checked. New IDs must be unique. The app's Refresh shop directory button fetches this file without using its service-worker cache and retains a local copy. Existing saved shops, notes and visited flags are separate. shops.js remains an offline fallback.

## Maps and photos
No Google API key or billing required. OpenStreetMap embedded area map requires internet, schematic route clusters remain available offline. Google Maps links open externally. Travel times are approximate; existing opening hours are carried forward and not newly verified. No licensed storefront photos are bundled because permission has not been established. Add your own photos on-device or publish permitted photographs in photos/ and set photo and photoCredit in directory.json. Google Maps photos are viewable via external links. Personal photos are stored in IndexedDB and not part of progress backups.
