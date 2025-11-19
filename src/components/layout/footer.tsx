import Link from 'next/link'
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <div className="h-4 w-4 bg-white rounded-sm"></div>
              </div>
              <span className="text-xl font-bold">DreamNest</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your trusted partner for finding and customizing your dream home.
              Explore multiple communities, customize interiors, and get instant quotations.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/communities" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Browse Communities
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors text-sm">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Services</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/interior-design" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Interior Design
                </Link>
              </li>
              <li>
                <Link href="/customization" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Home Customization
                </Link>
              </li>
              <li>
                <Link href="/quotation" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Instant Quotation
                </Link>
              </li>
              <li>
                <Link href="/site-visit" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Schedule Site Visit
                </Link>
              </li>
              <li>
                <Link href="/loan-assistance" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Loan Assistance
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-400">Phone</p>
                  <p className="text-sm font-medium">+91 98765 43210</p>
                  <p className="text-sm font-medium">+91 87654 32109</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="text-sm font-medium">info@dreamnest.com</p>
                  <p className="text-sm font-medium">support@dreamnest.com</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-400">Office</p>
                  <p className="text-sm font-medium">
                    DreamNest Headquarters<br />
                    123 Business Park,<br />
                    Andheri East, Mumbai 400069<br />
                    Maharashtra, India
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              © {new Date().getFullYear()} DreamNest. All rights reserved.
            </div>
            <div className="flex flex-wrap items-center space-x-6 text-sm">
              <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/refund" className="text-gray-400 hover:text-white transition-colors">
                Refund Policy
              </Link>
              <Link href="/sitemap" className="text-gray-400 hover:text-white transition-colors">
                Sitemap
              </Link>
              <Link href="/rera" className="text-gray-400 hover:text-white transition-colors">
                RERA Registration
              </Link>
            </div>
          </div>
        </div>

        {/* RERA Disclosure */}
        <div className="border-t border-gray-800 mt-4 pt-4">
          <div className="text-xs text-gray-500 text-center">
            <p>
              RERA Registration No: MH01234567890 | Disclaimer: The information provided on this website is for informational purposes only.
              Prices, availability, and specifications are subject to change without notice.
              Please verify all details with our sales representatives.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}