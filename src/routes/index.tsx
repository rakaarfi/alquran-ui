import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import {
  FilterIcon,
  BookMarkedIcon,
  FileDownIcon,
  ArrowRightIcon,
  HeartIcon,
  Share2Icon,
  CheckCircle2Icon,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

// --- KOMPONEN VISUAL ---

function FilterAppVisual() {
  const { t } = useTranslation()
  return (
    <Card className="w-full max-w-2xl mx-auto bg-card/60 backdrop-blur-sm shadow-2xl shadow-primary/10">
      <div className="p-3 border-b flex items-center gap-1.5">
        <div className="h-3 w-3 rounded-full bg-red-500/80"></div>
        <div className="h-3 w-3 rounded-full bg-yellow-500/80"></div>
        <div className="h-3 w-3 rounded-full bg-green-500/80"></div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 p-1.5 rounded-md border border-dashed border-primary/30 bg-primary/5">
          <div className="px-2 py-1 text-xs font-semibold rounded-sm bg-green-500/10 text-green-700 dark:text-green-300">
            {t('queryBuilder.include')}
          </div>
          <span className="text-sm text-foreground/80">
            {t('queryBuilder.groupPrefix', { name: 'Qalqalah' })}
          </span>
        </div>
        <div className="p-3 rounded-lg border bg-background/70">
          <p className="text-sm font-semibold text-foreground/90">
            Al-Ikhlas [112:1]
          </p>
          <p className="font-arabic text-right text-xl mt-2 mb-3">
            قُلْ هُوَ ٱللَّهُ أَحَدٌ
          </p>
          <div className="flex gap-1.5">
            <Badge
              variant="secondary"
              className="bg-primary/10 border-primary/30"
            >
              Qalqalah Kubra (Waqaf)
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  )
}

function WorkflowVisual() {
  return (
    <Card className="w-full max-w-2xl mx-auto bg-card/60 backdrop-blur-sm shadow-2xl shadow-green-500/10 relative overflow-hidden">
      <div className="p-4 opacity-40 blur-sm scale-95">
        <div className="space-y-3">
          <div className="h-20 bg-muted/80 rounded-lg border"></div>
          <div className="h-20 bg-muted/80 rounded-lg border"></div>
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <Card className="w-10/12 bg-background shadow-lg">
          <div className="p-3 border-b">
            <h3 className="text-sm font-semibold">Export Collection</h3>
          </div>
          <div className="p-3 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="header" className="text-xs text-muted-foreground">
                Custom Header
              </Label>
              <div className="w-full h-7 rounded-sm bg-muted/50 border"></div>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="translation-toggle" className="text-sm">
                Include Translation
              </Label>
              <Switch id="translation-toggle" checked={true} />
            </div>
            <Button size="sm" className="w-full" variant="default">
              <FileDownIcon className="mr-2 h-4 w-4" /> Download PDF
            </Button>
          </div>
        </Card>
      </div>
    </Card>
  )
}

function ShareVisual() {
  return (
    <Card className="w-full max-w-2xl mx-auto bg-card/60 backdrop-blur-sm shadow-2xl shadow-sky-500/10">
      <div className="p-2 border-b flex items-center gap-2">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
          <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
        </div>
        <div className="flex-grow bg-muted/80 rounded-md h-6 text-xs flex items-center px-2 text-muted-foreground">
          tajweedly.app/share/ab12cd34
        </div>
      </div>
      <div className="p-4 bg-background/20">
        <h2 className="font-heading text-lg font-bold">Materi Idgham</h2>
        <div className="mt-4 p-3 rounded-lg border bg-background/70">
          <p className="text-sm font-semibold text-foreground/90">
            An-Nisa [4:86]
          </p>
          <p className="font-arabic text-right text-lg mt-2">
            ...إِنَّ ٱللَّهَ كَانَ عَلَىٰ كُلِّ شَىْءٍ حَسِيبًا
          </p>
        </div>
      </div>
    </Card>
  )
}

function LandingFooter() {
  const { t } = useTranslation()
  return (
    <footer className="py-8">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {t('appName')}. All Rights Reserved.
        </p>
        <div className="mt-4 flex justify-center items-center space-x-4">
          <Link to="/terms" target="_blank" className="text-sm text-muted-foreground hover:text-foreground underline">Terms & Privacy</Link>
          <span className="text-muted-foreground">•</span>
          <a href="mailto:help@tajweedly.app" className="text-sm text-muted-foreground hover:text-foreground underline">Contact Us</a>
        </div>
      </div>
    </footer>
  )
}

// --- KOMPONEN UTAMA ---

function LandingPage() {
  const { t } = useTranslation()
  const faqItems = t('landing.faq.items', { returnObjects: true }) as {
    question: string
    answer: string
  }[]

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-20 sm:pt-32 sm:pb-28">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/2 w-[200%] h-[200%] bg-gradient-radial from-primary/5 via-background to-background"
        />
        <div className="container relative mx-auto px-4 text-center">
          <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            {t('landing.hero.title')}
          </h1>
          <p className="mt-6 text-lg max-w-2xl mx-auto text-muted-foreground">
            {t('landing.hero.subtitle')}
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg">
              <Link to="/app">
                {t('landing.hero.cta')}{' '}
                <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 space-y-24">
        {/* Feature 1: Filter */}
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="md:pr-8">
            <Badge variant="secondary" className="mb-4">
              {t('landing.features.filter.badge')}
            </Badge>
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              {t('landing.features.filter.title')}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.features.filter.description')}
            </p>
            <ul className="mt-6 space-y-3 text-muted-foreground">
              <li className="flex items-start">
                <CheckCircle2Icon className="h-5 w-5 mr-3 text-primary flex-shrink-0 mt-1" />
                <span>{t('landing.features.filter.point1')}</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2Icon className="h-5 w-5 mr-3 text-primary flex-shrink-0 mt-1" />
                <span>{t('landing.features.filter.point2')}</span>
              </li>
            </ul>
          </div>
          <div>
            <FilterAppVisual />
          </div>
        </div>

        {/* Feature 2: Collections & Export */}
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="md:order-2 md:pl-8">
            <Badge variant="secondary" className="mb-4">
              {t('landing.features.collections.badge')}
            </Badge>
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              {t('landing.features.collections.title')}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.features.collections.description')}
            </p>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.features.export.description')}
            </p>
          </div>
          <div className="md:order-1">
            <WorkflowVisual />
          </div>
        </div>

        {/* Feature 3: Sharing */}
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="md:pr-8">
            <Badge variant="secondary" className="mb-4">
              {t('landing.features.share.badge')}
            </Badge>
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              {t('landing.features.share.title')}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.features.share.description')}
            </p>
          </div>
          <div>
            <ShareVisual />
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-muted/30 border-y">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight font-heading">
              {t('landing.faq.title')}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.faq.subtitle')}
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full mt-12">
            {faqItems.map((item, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Donation Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight font-heading">
            {t('landing.donation.title')}
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto text-muted-foreground">
            {t('landing.donation.subtitle')}
          </p>
          <div className="mt-10">
            <Button asChild size="lg">
              <a
                href="https://saweria.co/tajweedly"
                target="_blank"
                rel="noopener noreferrer"
              >
                <HeartIcon className="mr-2 h-5 w-5" />{' '}
                {t('landing.donation.cta')}
              </a>
            </Button>
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  )
}
