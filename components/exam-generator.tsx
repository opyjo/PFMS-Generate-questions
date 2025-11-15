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

  // Validation error state
  const [errors, setErrors] = useState({
    yearRange: '',
    numberOfQuestions: '',
    subject: '',
    questionType: '',
    classLevel: '',
    examBoard: ''
  })

  // Clear exam board selection when class level changes and current selection becomes invalid
  useEffect(() => {
    if (classLevel === 'JSS3' && examBoard && !examBoard.includes('BECE')) {
      setExamBoard('')
      toast({
        title: 'Exam Board Cleared',
        description: 'Only BECE examinations are available for JSS3',
      })
    } else if (classLevel === 'SSS3' && examBoard && examBoard.includes('BECE')) {
      setExamBoard('')
      toast({
        title: 'Exam Board Cleared',
        description: 'BECE is not available for SSS3. Please select WASSCE, NECO, or JAMB',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevel])

  // Get available exam boards based on class level
  const getAvailableExamBoards = () => {
    if (classLevel === 'JSS3') {
      return [
        { value: 'NECO-BECE', label: 'NECO - Basic Education Certificate Examination' },
        { value: 'OSUN-BECE', label: 'Osun State - Basic Education Certificate Examination' },
      ]
    } else if (classLevel === 'SSS3') {
      return [
        { value: 'WASSCE', label: 'WASSCE' },
        { value: 'NECO', label: 'NECO' },
        { value: 'JAMB', label: 'JAMB' },
      ]
    }
    return []
  }

  // Validation helper functions
  const validateYearRange = () => {
    const from = parseInt(yearFrom)
    const to = parseInt(yearTo)
    const currentYear = new Date().getFullYear()

    if (from > to) {
      setErrors(prev => ({ ...prev, yearRange: 'Start year cannot be greater than end year' }))
      return false
    }
    if (from < 1990 || to < 1990) {
      setErrors(prev => ({ ...prev, yearRange: 'Years must be 1990 or later' }))
      return false
    }
    if (from > currentYear || to > currentYear) {
      setErrors(prev => ({ ...prev, yearRange: `Years cannot be greater than ${currentYear}` }))
      return false
    }
    setErrors(prev => ({ ...prev, yearRange: '' }))
    return true
  }

  const validateNumberOfQuestions = () => {
    const num = parseInt(numberOfQuestions)
    if (isNaN(num) || num < 1) {
      setErrors(prev => ({ ...prev, numberOfQuestions: 'Must be at least 1 question' }))
      return false
    }
    if (num > 50) {
      setErrors(prev => ({ ...prev, numberOfQuestions: 'Cannot exceed 50 questions' }))
      return false
    }
    setErrors(prev => ({ ...prev, numberOfQuestions: '' }))
    return true
  }

  const validateSubject = () => {
    if (!subject.trim()) {
      setErrors(prev => ({ ...prev, subject: 'Subject is required' }))
      return false
    }
    if (subject.trim().length < 2) {
      setErrors(prev => ({ ...prev, subject: 'Subject must be at least 2 characters' }))
      return false
    }
    setErrors(prev => ({ ...prev, subject: '' }))
    return true
  }

  const validateRequiredFields = () => {
    let isValid = true
    
    if (!questionType) {
      setErrors(prev => ({ ...prev, questionType: 'Please select a question type' }))
      isValid = false
    } else {
      setErrors(prev => ({ ...prev, questionType: '' }))
    }

    if (!classLevel) {
      setErrors(prev => ({ ...prev, classLevel: 'Please select a class level' }))
      isValid = false
    } else {
      setErrors(prev => ({ ...prev, classLevel: '' }))
    }

    if (!examBoard) {
      setErrors(prev => ({ ...prev, examBoard: 'Please select an examination board' }))
      isValid = false
    } else {
      setErrors(prev => ({ ...prev, examBoard: '' }))
    }

    return isValid
  }

  const handleClear = () => {
    setGeneratedQuestions(null)
  }

  const handleGenerate = async () => {
    // Run all validations
    const isRequiredFieldsValid = validateRequiredFields()
    const isSubjectValid = validateSubject()
    const isNumberValid = validateNumberOfQuestions()
    const isYearRangeValid = validateYearRange()

    // Check if all validations passed
    if (!isRequiredFieldsValid || !isSubjectValid || !isNumberValid || !isYearRangeValid) {
      toast({
        title: 'Validation Error',
        description: 'Please fix the errors before generating questions',
        variant: 'destructive',
      })
      return
    }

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
        title: 'Questions Generated Successfully!',
        description: `Generated ${numberOfQuestions} ${questionType.toLowerCase()} questions for ${subject} (${examBoard})`,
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

  const isFormValid = questionType && classLevel && examBoard && subject && numberOfQuestions && 
                      !errors.yearRange && !errors.numberOfQuestions && !errors.subject

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Exam Parameters</CardTitle>
          <CardDescription>Select your exam preferences to generate questions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question-type">
              Question Type <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={questionType} 
              onValueChange={(value) => {
                setQuestionType(value)
                setErrors(prev => ({ ...prev, questionType: '' }))
              }}
            >
              <SelectTrigger 
                id="question-type"
                className={errors.questionType ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="Select question type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Objective">Objective</SelectItem>
                <SelectItem value="Theory">Theory</SelectItem>
              </SelectContent>
            </Select>
            {errors.questionType && (
              <p className="text-sm text-red-500">{errors.questionType}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-level">
              Class Level <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={classLevel} 
              onValueChange={(value) => {
                setClassLevel(value)
                setErrors(prev => ({ ...prev, classLevel: '' }))
              }}
            >
              <SelectTrigger 
                id="class-level"
                className={errors.classLevel ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="Select class level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="JSS3">JSS3</SelectItem>
                <SelectItem value="SSS3">SSS3</SelectItem>
              </SelectContent>
            </Select>
            {errors.classLevel && (
              <p className="text-sm text-red-500">{errors.classLevel}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="exam-board">
              Examination Board <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={examBoard} 
              onValueChange={(value) => {
                setExamBoard(value)
                setErrors(prev => ({ ...prev, examBoard: '' }))
              }}
              disabled={!classLevel}
            >
              <SelectTrigger 
                id="exam-board"
                className={errors.examBoard ? 'border-red-500' : ''}
              >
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
            {errors.examBoard && (
              <p className="text-sm text-red-500">{errors.examBoard}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">
              Subject <span className="text-red-500">*</span>
            </Label>
            <Input
              id="subject"
              placeholder="e.g., Mathematics, English, Biology"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value)
                if (e.target.value.trim()) {
                  setErrors(prev => ({ ...prev, subject: '' }))
                }
              }}
              onBlur={validateSubject}
              className={errors.subject ? 'border-red-500' : ''}
            />
            {errors.subject && (
              <p className="text-sm text-red-500">{errors.subject}</p>
            )}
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
            <Label htmlFor="num-questions">
              Number of Questions <span className="text-red-500">*</span>
            </Label>
            <Input
              id="num-questions"
              type="number"
              min="1"
              max="50"
              value={numberOfQuestions}
              onChange={(e) => {
                setNumberOfQuestions(e.target.value)
                if (e.target.value) {
                  setErrors(prev => ({ ...prev, numberOfQuestions: '' }))
                }
              }}
              onBlur={validateNumberOfQuestions}
              className={errors.numberOfQuestions ? 'border-red-500' : ''}
            />
            <p className="text-xs text-muted-foreground">Enter a value between 1 and 50</p>
            {errors.numberOfQuestions && (
              <p className="text-sm text-red-500">{errors.numberOfQuestions}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="year-from">Year From</Label>
                <Input
                  id="year-from"
                  type="number"
                  min="1990"
                  max={new Date().getFullYear()}
                  value={yearFrom}
                  onChange={(e) => {
                    setYearFrom(e.target.value)
                    if (e.target.value) {
                      setErrors(prev => ({ ...prev, yearRange: '' }))
                    }
                  }}
                  onBlur={validateYearRange}
                  className={errors.yearRange ? 'border-red-500' : ''}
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
                  onChange={(e) => {
                    setYearTo(e.target.value)
                    if (e.target.value) {
                      setErrors(prev => ({ ...prev, yearRange: '' }))
                    }
                  }}
                  onBlur={validateYearRange}
                  className={errors.yearRange ? 'border-red-500' : ''}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Select years between 1990 and {new Date().getFullYear()}</p>
            {errors.yearRange && (
              <p className="text-sm text-red-500">{errors.yearRange}</p>
            )}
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
