import { HeartIcon } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/30 border-t">
      <div className="container mx-auto py-6 px-4 text-center text-muted-foreground">
        <div className="flex justify-center items-center gap-2 mb-2">
          <HeartIcon className="h-5 w-5 text-red-500" />
          <p>
            This project is developed with love.
          </p>
        </div>
        <a
          href="https://saweria.co/tajweedly"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-blue-600 hover:underline"
        >
          Support the project via Saweria
        </a>
        <div className="mt-4">
          <a href="mailto:help@tajweedly.app" className="text-sm text-muted-foreground hover:text-foreground underline">Contact for Feedback or Support</a>
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          &copy; {currentYear} Al-Quran Tajwid Filter. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
