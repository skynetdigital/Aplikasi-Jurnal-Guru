import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const isAuthPage = req.nextUrl.pathname.startsWith('/login');

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
      return null;
    }

    if (!isAuth) {
      let from = req.nextUrl.pathname;
      if (req.nextUrl.search) {
        from += req.nextUrl.search;
      }

      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
      );
    }

    if (isAuth) {
      const isPasswordChangePage = req.nextUrl.pathname === '/dashboard/ubah-password';
      
      // Jika wajib ganti password dan sedang bukan di halaman ubah password, redirect
      if (token.mustChangePassword && !isPasswordChangePage) {
        return NextResponse.redirect(new URL('/dashboard/ubah-password', req.url));
      }
      
      // Jika tidak wajib ganti password tapi mencoba akses halaman ubah password, kembalikan ke dashboard
      if (!token.mustChangePassword && isPasswordChangePage) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  },
  {
    callbacks: {
      async authorized() {
        // This is a work-around for handling redirect on auth pages.
        // We return true here so that the middleware function above
        // is always called.
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
