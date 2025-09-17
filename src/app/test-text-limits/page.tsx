'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestTextLimitsPage() {
  const [theory, setTheory] = useState('')
  const [process, setProcess] = useState('')
  const [result, setResult] = useState('')

  const generateText = (length: number) => {
    return 'A'.repeat(length)
  }

  const testLimits = () => {
    const theoryLength = theory.length
    const processLength = process.length
    const totalLength = theoryLength + processLength

    setResult(`
Теория: ${theoryLength.toLocaleString()} символов
Процесс: ${processLength.toLocaleString()} символов
Общий размер: ${totalLength.toLocaleString()} символов

Лимиты:
- Теория: 5MB (5,000,000 символов) - ${theoryLength <= 5000000 ? '✅ OK' : '❌ Превышен'}
- Процесс: 5MB (5,000,000 символов) - ${processLength <= 5000000 ? '✅ OK' : '❌ Превышен'}
- Общий: 20MB (20,000,000 символов) - ${totalLength <= 20000000 ? '✅ OK' : '❌ Превышен'}

Статус: ${totalLength <= 20000000 && theoryLength <= 5000000 && processLength <= 5000000 ? '✅ Все лимиты соблюдены' : '❌ Есть превышения'}
    `)
  }

  return (
    <div className="container mx-auto p-8">
      <Card>
        <CardHeader>
          <CardTitle>Тест лимитов текста</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="theory">Теория (текущий размер: {theory.length.toLocaleString()} символов)</Label>
            <Textarea
              id="theory"
              value={theory}
              onChange={(e) => setTheory(e.target.value)}
              placeholder="Введите текст теории..."
              rows={6}
            />
            <div className="flex gap-2 mt-2">
              <Button onClick={() => setTheory(generateText(1000))} size="sm">
                1K символов
              </Button>
              <Button onClick={() => setTheory(generateText(10000))} size="sm">
                10K символов
              </Button>
              <Button onClick={() => setTheory(generateText(100000))} size="sm">
                100K символов
              </Button>
              <Button onClick={() => setTheory(generateText(1000000))} size="sm">
                1M символов
              </Button>
              <Button onClick={() => setTheory(generateText(5000000))} size="sm">
                5M символов
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="process">Процесс (текущий размер: {process.length.toLocaleString()} символов)</Label>
            <Textarea
              id="process"
              value={process}
              onChange={(e) => setProcess(e.target.value)}
              placeholder="Введите текст процесса..."
              rows={6}
            />
            <div className="flex gap-2 mt-2">
              <Button onClick={() => setProcess(generateText(1000))} size="sm">
                1K символов
              </Button>
              <Button onClick={() => setProcess(generateText(10000))} size="sm">
                10K символов
              </Button>
              <Button onClick={() => setProcess(generateText(100000))} size="sm">
                100K символов
              </Button>
              <Button onClick={() => setProcess(generateText(1000000))} size="sm">
                1M символов
              </Button>
              <Button onClick={() => setProcess(generateText(5000000))} size="sm">
                5M символов
              </Button>
            </div>
          </div>

          <Button onClick={testLimits} className="w-full">
            Проверить лимиты
          </Button>

          {result && (
            <div className="mt-4 p-4 bg-gray-100 rounded-lg">
              <pre className="whitespace-pre-wrap">{result}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
