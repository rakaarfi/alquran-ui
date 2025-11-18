import { Link } from '@tanstack/react-router'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-muted/30 border-t h-16">
      <div className="h-full flex flex-col items-center justify-center gap-1 px-4 text-center text-sm text-muted-foreground">
        {/* Line 1: Copyright */}
        <div>
          <span>&copy; {currentYear} Tajweedly • All Rights Reserved</span>
        </div>

        {/* Line 2: Links */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <a
            href="mailto:help@tajweedly.app"
            className="hover:text-foreground underline"
          >
            Contact Us
          </a>
          <span>•</span>
          <Link
            to="/terms"
            target="_blank"
            className="hover:text-foreground underline"
          >
            Terms & Privacy
          </Link>
          <span>•</span>
          <a
            href="https://saweria.co/tajweedly"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground underline font-medium"
          >
            Support via Saweria
          </a>
        </div>
      </div>
    </footer>
  )
}
