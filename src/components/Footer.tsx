import { HeartIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const { t } = useTranslation()

  return (
    <footer className="bg-muted/30 border-t">
      <div className="container mx-auto py-6 px-4 text-center text-muted-foreground">
        <div className="flex justify-center items-center gap-2 mb-2">
          <HeartIcon className="h-5 w-5 text-red-500" />
          <p>This project is developed with love.</p>
        </div>
        <a
          href="https://saweria.co/rakaarfi"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-blue-600 hover:underline"
        >
          Support the project via Saweria
        </a>

        {/* -- BLOK YANG DIPERBAIKI -- */}
        <div className="mt-4 flex justify-center items-center space-x-4">
          <Link
            to="/terms"
            target="_blank"
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Terms & Privacy
          </Link>
          <span className="text-muted-foreground">•</span>
          <a
            href="mailto:help@tajweedly.app"
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Contact Us
          </a>
        </div>

        <p className="text-sm text-muted-foreground mt-4">
          &copy; {currentYear} {t('appName')}. All Rights Reserved.
        </p>
      </div>
    </footer>
  )
}
