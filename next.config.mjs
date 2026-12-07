/** @type {import('next').NextConfig} */
const nextConfig = {
  // the admin product picker lists public/images/products at runtime
  outputFileTracingIncludes: { "/admin/**": ["./public/images/products/**/*"] },
};
export default nextConfig;
