/**
 * The @modal slot when no product overlay is open. A soft navigation to a URL the slot has no page for would leave the overlay
 * on screen, so every public route has a page in app/(site)/@modal/(none) that renders this: a new public route needs one too.
 * (Not a catch-all: that also claims /admin/*, which Next's strict route matching then answers with a 404.)
 */
export default function NoModal() { return null; }
