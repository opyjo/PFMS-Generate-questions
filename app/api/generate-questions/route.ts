import OpenAI from 'openai'

export async function POST(request: Request) {
  console.log('[v0] API route called')
  
  const { questionType, classLevel, examBoard, subject, topic, numberOfQuestions, yearFrom, yearTo } = await request.json()

  console.log('[v0] Request params:', { questionType, classLevel, examBoard, subject, topic, numberOfQuestions, yearFrom, yearTo })

  if (!process.env.OPENAI_API_KEY) {
    console.error('[v0] OPENAI_API_KEY is not set')
    return Response.json({ error: 'OpenAI API key is not configured. Please add OPENAI_API_KEY to your environment variables.' }, { status: 500 })
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })

  // Format exam board display name
  const getExamBoardDisplayName = () => {
    if (examBoard === 'NECO-BECE') return 'NECO Basic Education Certificate Examination (BECE)'
    if (examBoard === 'OSUN-BECE') return 'Osun State Basic Education Certificate Examination'
    return examBoard
  }

  const examBoardDisplay = getExamBoardDisplayName()
  const examBoardShort = examBoard.includes('BECE') ? examBoard : examBoard

  const prompt = `You are an expert Nigerian education assessment specialist with deep knowledge of WASSCE, NECO, JAMB, and BECE examination formats, question styles, and curricula from ${yearFrom} to ${yearTo}.

## YOUR TASK
Generate authentic past examination questions based on the following specifications.

## INPUT PARAMETERS

1. **Question Type**: ${questionType}
2. **Class Level**: ${classLevel}
3. **Examination Board**: ${examBoardDisplay}
4. **Subject**: ${subject}
5. **Topic**: ${topic || 'General topics'}
6. **Number of Questions**: ${numberOfQuestions}
7. **Year Range**: ${yearFrom} to ${yearTo}

${examBoard === 'NECO-BECE' ? `
## SPECIAL NOTE FOR NECO-BECE
This is the National Examinations Council (NECO) Basic Education Certificate Examination for JSS3 students. Questions should reflect NECO's national standard for junior secondary education.
` : ''}

${examBoard === 'OSUN-BECE' ? `
## SPECIAL NOTE FOR OSUN STATE BECE
This is the Osun State Basic Education Certificate Examination for JSS3 students. Questions should reflect Osun State's examination standards and may have regional characteristics while maintaining national curriculum alignment.
` : ''}

---

## GENERATION REQUIREMENTS

${questionType === 'Objective' ? `
### FOR OBJECTIVE QUESTIONS

- Format: Multiple choice with options A, B, C, D (and sometimes E for JAMB)
- Include realistic distractors (wrong answers that seem plausible)
- Match the difficulty level appropriate for ${classLevel}
- Follow the exact question style of ${examBoard}
- Include the year and exam board after each question (e.g., "${examBoard} 2015", "${examBoard} 2018")
- Cover diverse sub-topics within the main topic
- Include both computational and conceptual questions where applicable
${examBoard === 'JAMB' ? '- JAMB: typically more challenging, covers broader curriculum' : ''}
${examBoard.includes('BECE') ? `- ${examBoardShort}: simplified for Junior Secondary level, appropriate for JSS3 students` : ''}
${examBoard === 'WASSCE' || examBoard === 'NECO' ? `- ${examBoard}: standard West African examination format` : ''}

**Example Format:**
\`\`\`
1. What is the SI unit of power? (${examBoardShort} 2016)
   A. Joule
   B. Watt
   C. Newton
   D. Pascal
   
   **Answer: B**
\`\`\`

**OUTPUT FORMAT:**
${examBoardShort} ${subject} - ${topic || 'General'} - ${classLevel}
${numberOfQuestions} Objective Questions (${yearFrom}-${yearTo})

[Generate questions following the format above]
` : `
### FOR THEORY QUESTIONS

- Format: Structured/essay questions with parts (a), (b), (c), etc.
- Include mark allocations in brackets [e.g., 5 marks]
- Follow the progressive difficulty pattern (easier to harder sub-questions)
- Include appropriate diagrams, calculations, or explanations requirements
- Match ${examBoard}'s typical theory question structure
- Year and exam board specification for each question
${classLevel === 'JSS' ? '- JSS level: simpler, more guided questions' : ''}
${classLevel === 'SSS' ? '- SSS level: more complex, requiring deeper understanding' : ''}
- **IMPORTANT**: Include a detailed marking scheme after each question with point allocations

**Example Format:**
\`\`\`
1. (a) Define power. [2 marks] (${examBoardShort} 2018)
   (b) A machine does 5000J of work in 25 seconds. Calculate the power developed. [3 marks]
   (c) State two factors that affect the power of a machine. [2 marks]
   
   **Marking Scheme:**
   (a) Power is the rate of doing work or the rate of energy transfer [1 mark for correct definition]
       Power = Work done / Time taken [1 mark for formula]
   (b) Power = Work / Time = 5000J / 25s = 200W [2 marks for correct formula and substitution, 1 mark for correct answer with unit]
   (c) Any two of: Type of machine [1 mark], Efficiency of the machine [1 mark], Load on the machine [1 mark], Speed of operation [1 mark]
       (Accept any two valid factors)
\`\`\`

**OUTPUT FORMAT:**
${examBoardShort} ${subject} - ${topic || 'General'} - ${classLevel}
${numberOfQuestions} Theory Questions (${yearFrom}-${yearTo})

[Generate questions following the format above with detailed marking schemes]
`}

---

## QUALITY STANDARDS

1. **Authenticity**: Questions should feel like genuine past exam questions
2. **Accuracy**: All correct answers must be verifiable and accurate
3. **Diversity**: Cover different aspects and difficulty levels of ${topic}
4. **Relevance**: Align with Nigerian curriculum for ${classLevel}
5. **Clarity**: Questions should be unambiguous and well-structured
6. **Realistic Year Distribution**: Spread questions across different years from ${yearFrom}-${yearTo}

---

## IMPORTANT NOTES

- Ensure questions are pedagogically sound and test understanding, not just memorization
- Include a mix of easy, medium, and difficult questions
${questionType === 'Objective' ? '- For objective questions, always provide the correct answer clearly marked' : ''}
${questionType === 'Theory' ? '- For theory questions, indicate marks allocation for each part' : ''}
- Questions should be culturally appropriate and relevant to Nigerian students
- Use proper scientific notation and mathematical symbols where applicable
- Use Nigerian English spelling and terminology

BEGIN GENERATION NOW:`

  try {
    console.log('[v0] Calling OpenAI API...')
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert Nigerian education assessment specialist with deep knowledge of WASSCE, NECO, JAMB, and BECE (both National NECO-BECE and Osun State BECE) examination formats. You understand the differences between national and state-level examinations for junior secondary students.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 4000,
      temperature: 0.7,
    })

    console.log('[v0] OpenAI API call successful')
    const questions = completion.choices[0]?.message?.content || ''

    return Response.json({ questions })
  } catch (error: any) {
    console.error('[v0] Error in question generation:', error)
    console.error('[v0] Error details:', error?.message, error?.response?.data)
    
    return Response.json({ 
      error: error?.message || 'Failed to generate questions. Please check your OpenAI API key and try again.' 
    }, { status: 500 })
  }
}
