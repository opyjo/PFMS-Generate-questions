import { ExamGenerator } from '@/components/exam-generator'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="mb-8 text-center">
          <h1 className="mb-3 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Nigerian Exam Question Generator
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-lg text-muted-foreground leading-relaxed">
            Practice with authentic exam-style questions for WASSCE, NECO, JAMB, and BECE
          </p>
        </div>
        <ExamGenerator />
      </div>
    </main>
  )
}
