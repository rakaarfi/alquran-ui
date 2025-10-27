import { Link } from '@tanstack/react-router'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gray-800 text-white flex items-center p-4 z-10 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
          Al-Quran Tajwid Filter
        </Link>
      </div>
    </header>
  )
}