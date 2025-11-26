import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-amber-500" />
              <span className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                AT-Soda
              </span>
            </Link>
            <p className="mt-4 text-sm text-gray-600 max-w-md">
              The decentralized soda review platform built on the AT Protocol.
              Rate, review, and discover your next favorite fizzy drink.
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Powered by AT Protocol for federated, user-owned data.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Explore</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/channels" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  All Channels
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  Recent Reviews
                </Link>
              </li>
              <li>
                <Link href="/channel/energy" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  Energy Drinks
                </Link>
              </li>
              <li>
                <Link href="/channel/cola" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  Colas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">About</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  About AT-Soda
                </Link>
              </li>
              <li>
                <a
                  href="https://atproto.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-amber-600 transition-colors"
                >
                  AT Protocol
                </a>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-gray-600 hover:text-amber-600 transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-center text-xs text-gray-500">
            &copy; {currentYear} AT-Soda. All rights reserved. Built with Next.js, Clerk, and Neon.
          </p>
        </div>
      </div>
    </footer>
  );
}
