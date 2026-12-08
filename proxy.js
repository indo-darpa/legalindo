import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Next.js 16: proxy.js menggantikan middleware.js. Tugasnya hanya me-refresh session
// Supabase dan mengarahkan pengunjung /admin tanpa session ke login.
export async function proxy(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;

  if (!url || !key) {
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !signedIn) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/artikel/:path*'],
};
