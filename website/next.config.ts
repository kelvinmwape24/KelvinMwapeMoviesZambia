import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  async headers(){
    return [{
      source:"/:path*",
      headers:[
        {key:"Content-Security-Policy", value:"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https:; img-src 'self' blob: data: https:; media-src 'self' blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none';"},
        {key:"X-Frame-Options", value:"DENY"},
        {key:"X-Content-Type-Options", value:"nosniff"},
        {key:"Referrer-Policy", value:"no-referrer"},
        {key:"Permissions-Policy", value:"camera=(), microphone=(), geolocation=()"},
        {key:"Strict-Transport-Security", value:"max-age=63072000; includeSubDomains; preload"},
      ]
    }];
  },
};
export default nextConfig;
