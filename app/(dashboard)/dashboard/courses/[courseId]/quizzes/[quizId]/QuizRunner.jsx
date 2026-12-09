"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CheckboxList, CheckboxListItem } from "@astryxdesign/core/CheckboxList";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, errorMessage } from "@/lib/client";

function Answer({ question, number, value, onChange }) {
  const label = `${number}. ${question.prompt}`;

  if (question.type === "SHORT_TEXT") {
    return <TextInput label={label} value={value ?? ""} onChange={onChange} />;
  }
  if (question.type === "MULTIPLE") {
    return (
      <CheckboxList label={label} description="Choose all that apply" value={value ?? []} onChange={onChange}>
        {question.options.map((option) => (
          <CheckboxListItem key={option.id} value={option.id} label={option.text} />
        ))}
      </CheckboxList>
    );
  }
  return (
    <RadioList label={label} value={value ?? ""} onChange={onChange}>
      {question.options.map((option) => (
        <RadioListItem key={option.id} value={option.id} label={option.text} />
      ))}
    </RadioList>
  );
}

export function QuizRunner({ quizId, questions, passMark }) {
  const router = useRouter();
  const toast = useToast();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      setResult(await call("post", `/api/quizzes/${quizId}/attempts`, { answers }));
      router.refresh();
    } catch (error) {
      toast({ body: errorMessage(error), type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const correct = new Map(result?.results.map((item) => [item.questionId, item.correct]));
  const retry = () => {
    setResult(null);
    setAnswers({});
  };

  return (
    <VStack gap={4}>
      {questions.map((question, index) => (
        <Card key={question.id}>
          <VStack gap={2}>
            <Answer
              question={question}
              number={index + 1}
              value={answers[question.id]}
              onChange={(value) => !result && setAnswers((current) => ({ ...current, [question.id]: value }))}
            />
            {result && (
              <Banner
                status={correct.get(question.id) ? "success" : "error"}
                title={correct.get(question.id) ? "Correct" : "Not correct"}
              />
            )}
          </VStack>
        </Card>
      ))}
      {result ? (
        <Banner
          status={result.passed ? "success" : "warning"}
          title={`You scored ${result.score}%. ${result.passed ? "Passed." : `You need ${passMark}% to pass.`}`}
          description={result.attemptsLeft === null ? undefined : `Attempts left: ${result.attemptsLeft}`}
          endContent={result.attemptsLeft !== 0 && <Button label="Try again" size="sm" onClick={retry} />}
        />
      ) : (
        <Button label="Submit answers" variant="primary" isLoading={busy} onClick={submit} />
      )}
    </VStack>
  );
}
