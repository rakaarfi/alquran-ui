import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import { FeatureCard } from '@/components/FeatureCard'
import {
  FilterIcon,
  BookMarkedIcon,
  FileDownIcon,
  ArrowRightIcon,
  HeartIcon,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

// Komponen mini untuk visual placeholder yang disempurnakan
function FilterAppVisual() {
  const { t } = useTranslation()
  return (
    <div className="w-full max-w-3xl mx-auto bg-card/60 backdrop-blur-sm rounded-xl border border-border/80 shadow-2xl shadow-primary/10">
      <div className="p-3 border-b flex items-center gap-1.5">
        <div className="h-3 w-3 rounded-full bg-red-500/80"></div>
        <div className="h-3 w-3 rounded-full bg-yellow-500/80"></div>
        <div className="h-3 w-3 rounded-full bg-green-500/80"></div>
      </div>
      <div className="p-4 space-y-3">
        {/* Filter yang aktif */}
        <div className="flex items-center gap-2 p-1.5 rounded-md border border-dashed border-primary/30 bg-primary/5">
          <div className="px-2 py-1 text-xs font-semibold rounded-sm bg-green-500/10 text-green-700 dark:text-green-300">
            {t('queryBuilder.include')}
          </div>
          <span className="text-sm text-foreground/80">
            {t('queryBuilder.groupPrefix', { name: 'Qalqalah' })}
          </span>
        </div>
        {/* Kartu hasil palsu */}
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
    </div>
  )
}

// Komponen footer minimalis untuk landing page
function LandingFooter() {
  const { t } = useTranslation()
  return (
    <footer className="py-8">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {t('appName')}. All Rights Reserved.
        </p>
      </div>
    </footer>
  )
}

function LandingPage() {
  const { t } = useTranslation()
  const faqItems = t('landing.faq.items', { returnObjects: true }) as {
    question: string
    answer: string
  }[]

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/2 w-[200%] h-[200%] bg-gradient-radial from-primary/10 via-background to-background"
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
          <div className="mt-16">
            <FilterAppVisual />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30 border-y">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight font-heading">
              {t('landing.features.title')}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t('landing.features.subtitle')}
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            <FeatureCard
              icon={FilterIcon}
              title={t('landing.features.filter.title')}
              description={t('landing.features.filter.description')}
            />
            <FeatureCard
              icon={BookMarkedIcon}
              title={t('landing.features.collections.title')}
              description={t('landing.features.collections.description')}
            />
            <FeatureCard
              icon={FileDownIcon}
              title={t('landing.features.export.title')}
              description={t('landing.features.export.description')}
            />
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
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
      <section className="py-20 bg-muted/30 border-y">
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
