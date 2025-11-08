import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/test-dark-mode')({
  component: TestDarkMode,
})

function TestDarkMode() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-4">Test Dark Mode</h1>
        <p className="mb-4">This page uses the theme context. You should be able to toggle between light/dark mode using the theme toggle in the header.</p>
        
        <div className="bg-card text-card-foreground p-6 rounded-lg shadow-md mb-4">
          <h2 className="text-xl font-semibold mb-2">Card Example</h2>
          <p>This card component uses the theme variables for its colors.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-primary text-primary-foreground p-4 rounded">
            Primary background
          </div>
          <div className="bg-secondary text-secondary-foreground p-4 rounded">
            Secondary background
          </div>
          <div className="bg-muted text-muted-foreground p-4 rounded">
            Muted background
          </div>
          <div className="bg-destructive text-destructive-foreground p-4 rounded">
            Destructive background
          </div>
        </div>
      </div>
    </div>
  )
}