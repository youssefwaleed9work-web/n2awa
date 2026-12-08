// A soft navigation to a URL the @modal slot does not match would leave the product overlay on screen; matching "/" and
// every other path to a slot page that renders nothing closes it (breadcrumbs, the order confirmation page …).
export default function NoModal() { return null; }
