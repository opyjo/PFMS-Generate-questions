'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'
import { GeneratedQuestions } from './generated-questions'
import { useToast } from '@/hooks/use-toast'

export function ExamGenerator() {
  const [questionType, setQuestionType] = useState('')
  const [classLevel, setClassLevel] = useState('')
  const [examBoard, setExamBoard] = useState('')
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [numberOfQuestions, setNumberOfQuestions] = useState('5')
  const [yearFrom, setYearFrom] = useState('1990')
  const [yearTo, setYearTo] = useState(new Date().getFullYear().toString())
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedQuestions, setGeneratedQuestions] = useState<string | null>(null)
  const { toast } = useToast()

  // Clear exam board selection when class level changes and current selection becomes invalid
  useEffect(() => {
    if (classLevel === 'JSS3' && examBoard && examBoard !== 'BECE') {
      setExamBoard('')
    } else if (classLevel === 'SSS3' && examBoard === 'BECE') {
      setExamBoard('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevel])

  // Get available exam boards based on class level
  const getAvailableExamBoards = () => {
    if (classLevel === 'JSS3') {
      return [{ value: 'BECE', label: 'BECE' }]
    } else if (classLevel === 'SSS3') {
      return [
        { value: 'WASSCE', label: 'WASSCE' },
        { value: 'NECO', label: 'NECO' },
        { value: 'JAMB', label: 'JAMB' },
      ]
    }
    return []
  }

  const handleClear = () => {
    setGeneratedQuestions(null)
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    setGeneratedQuestions(null)
    
    try {
      console.log('[v0] Sending request to generate questions...')
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionType,
          classLevel,
          examBoard,
          subject,
          topic,
          numberOfQuestions: parseInt(numberOfQuestions),
          yearFrom: parseInt(yearFrom),
          yearTo: parseInt(yearTo),
        }),
      })

      if (!response.ok) {
        console.error('[v0] Response not OK:', response.status, response.statusText)
        const errorData = await response.json().catch(() => ({ error: 'Unknown error occurred' }))
        throw new Error(errorData.error || `Server error: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('[v0] Questions generated successfully')
      
      if (!data.questions) {
        throw new Error('No questions were generated. Please try again.')
      }
      
      setGeneratedQuestions(data.questions)
      toast({
        title: 'Questions Generated',
        description: 'Your exam questions have been generated successfully!',
      })
    } catch (error: any) {
      console.error('[v0] Error generating questions:', error)
      toast({
        title: 'Generation Failed',
        description: error?.message || 'Failed to generate questions. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const isFormValid = questionType && classLevel && examBoard && subject && numberOfQuestions

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Exam Parameters</CardTitle>
          <CardDescription>Select your exam preferences to generate questions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question-type">Question Type</Label>
            <Select value={questionType} onValueChange={setQuestionType}>
              <SelectTrigger id="question-type">
                <SelectValue placeholder="Select question type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Objective">Objective</SelectItem>
                <SelectItem value="Theory">Theory</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-level">Class Level</Label>
            <Select value={classLevel} onValueChange={setClassLevel}>
              <SelectTrigger id="class-level">
                <SelectValue placeholder="Select class level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="JSS3">JSS3</SelectItem>
                <SelectItem value="SSS3">SSS3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="exam-board">Examination Board</Label>
            <Select 
              value={examBoard} 
              onValueChange={setExamBoard}
              disabled={!classLevel}
            >
              <SelectTrigger id="exam-board">
                <SelectValue placeholder={classLevel ? "Select exam board" : "Select class level first"} />
              </SelectTrigger>
              <SelectContent>
                {getAvailableExamBoards().map((board) => (
                  <SelectItem key={board.value} value={board.value}>
                    {board.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="e.g., Mathematics, English, Biology"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Topic (Optional)</Label>
            <Input
              id="topic"
              placeholder="e.g., Algebraic Expressions, Photosynthesis"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="num-questions">Number of Questions</Label>
            <Input
              id="num-questions"
              type="number"
              min="1"
              max="50"
              value={numberOfQuestions}
              onChange={(e) => setNumberOfQuestions(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year-from">Year From</Label>
              <Input
                id="year-from"
                type="number"
                min="1990"
                max={new Date().getFullYear()}
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year-to">Year To</Label>
              <Input
                id="year-to"
                type="number"
                min="1990"
                max={new Date().getFullYear()}
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
              />
            </div>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={handleGenerate}
            disabled={!isFormValid || isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Questions...
              </>
            ) : (
              'Generate Questions'
            )}
          </Button>
        </CardContent>
      </Card>

      <GeneratedQuestions
        questions={generatedQuestions}
        questionType={questionType}
        examBoard={examBoard}
        isGenerating={isGenerating}
        subject={subject}
        topic={topic}
        classLevel={classLevel}
        onClear={handleClear}
      />
    </div>
  )
}
