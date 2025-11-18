"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileQuestion, Download, X, Loader2 } from "lucide-react";
import {
  Document,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  Packer,
} from "docx";
import { saveAs } from "file-saver";

interface GeneratedQuestionsProps {
  questions: string | null;
  questionType: string;
  examBoard: string;
  isGenerating: boolean;
  subject?: string;
  topic?: string;
  classLevel?: string;
  onClear?: () => void;
}

export function GeneratedQuestions({
  questions,
  questionType,
  examBoard,
  isGenerating,
  subject,
  topic,
  classLevel,
  onClear,
}: GeneratedQuestionsProps) {
  const handleDownloadWord = async () => {
    if (!questions) return;

    try {
      // Split questions into lines for better formatting
      const lines = questions.split("\n");
      const paragraphs: Paragraph[] = [];

      // Add title
      const title = `${examBoard} ${subject || ""} - ${topic || ""} - ${
        classLevel || ""
      }`;
      paragraphs.push(
        new Paragraph({
          text: title.trim(),
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      );

      paragraphs.push(
        new Paragraph({
          text: `${questionType} Questions`,
          heading: HeadingLevel.HEADING_2,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        })
      );

      // Process each line
      lines.forEach((line) => {
        const trimmedLine = line.trim();

        if (trimmedLine === "") {
          // Empty line - add spacing
          paragraphs.push(
            new Paragraph({
              text: "",
              spacing: { after: 100 },
            })
          );
        } else if (/^\d+\./.test(trimmedLine)) {
          // Question number (starts with number followed by period)
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: trimmedLine,
                  bold: true,
                  size: 24,
                }),
              ],
              spacing: { before: 200, after: 100 },
            })
          );
        } else if (/^[A-E]\./.test(trimmedLine)) {
          // Multiple choice option
          paragraphs.push(
            new Paragraph({
              text: `   ${trimmedLine}`,
              spacing: { after: 50 },
            })
          );
        } else if (trimmedLine.startsWith("**Answer:")) {
          // Answer line
          const answerText = trimmedLine.replace(/\*\*/g, "");
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: answerText,
                  bold: true,
                  color: "008000",
                }),
              ],
              spacing: { before: 100, after: 200 },
            })
          );
        } else if (trimmedLine.startsWith("**Marking Scheme:")) {
          // Marking scheme header
          const markingSchemeText = trimmedLine.replace(/\*\*/g, "");
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: markingSchemeText,
                  bold: true,
                  color: "0066CC",
                }),
              ],
              spacing: { before: 100, after: 100 },
            })
          );
        } else if (/^\([a-z]\)/.test(trimmedLine)) {
          // Theory sub-question
          paragraphs.push(
            new Paragraph({
              text: `   ${trimmedLine}`,
              spacing: { after: 100 },
            })
          );
        } else {
          // Regular text
          paragraphs.push(
            new Paragraph({
              text: trimmedLine,
              spacing: { after: 100 },
            })
          );
        }
      });

      // Create document
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      // Generate and download
      const blob = await Packer.toBlob(doc);
      const fileName = `${examBoard}_${subject || "Exam"}_${
        topic || "Questions"
      }_${new Date().toISOString().split("T")[0]}.docx`;
      saveAs(blob, fileName);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Failed to generate Word document. Please try again.");
    }
  };

  if (isGenerating) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Generated Questions</CardTitle>
          <CardDescription>AI is working on your questions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="relative inline-flex h-20 w-20 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-primary/10 animate-pulse" />
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
              </div>
              <div className="space-y-2">
                <p className="text-base font-medium text-foreground">
                  Generating Questions...
                </p>
                <p className="text-sm text-muted-foreground">
                  AI is creating {questionType.toLowerCase()} questions for {examBoard}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!questions) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Generated Questions</CardTitle>
          <CardDescription>Your questions will appear here</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <FileQuestion className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Select parameters and click generate
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Generated Questions</CardTitle>
            <CardDescription>
              {questionType} questions for {examBoard}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={onClear}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
            <Button
              onClick={handleDownloadWord}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Word
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <div className="whitespace-pre-wrap rounded-lg bg-muted p-4 font-mono text-sm leading-relaxed">
            {questions}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
