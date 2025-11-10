import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import { FeatureCard } from '@/components/FeatureCard'
import { FilterIcon, BookMarkedIcon, FileDownIcon, ArrowRightIcon, HeartIcon } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  const { t } = useTranslation()
  const faqItems = t('landing.faq.items', { returnObjects: true }) as {
    question: string
    answer: string
  }[]

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="py-24 sm:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            {t('landing.hero.title')}
          </h1>
          <p className="mt-6 text-lg max-w-2xl mx-auto text-muted-foreground">
            {t('landing.hero.subtitle')}
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg">
              <Link to="/app">
                {t('landing.hero.cta')} <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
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
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight font-heading">
            {t('landing.donation.title')}
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto text-muted-foreground">
            {t('landing.donation.subtitle')}
          </p>
          <div className="mt-10">
            <Button asChild size="lg">
              <a href="https://saweria.co/rakaarfi" target="_blank" rel="noopener noreferrer">
                <HeartIcon className="mr-2 h-5 w-5" /> {t('landing.donation.cta')}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}