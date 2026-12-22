import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Trophy, X } from 'lucide-react';
import { useAtlas } from '@/components/atlas/context';
import { questions, scoreQuiz, headMeta } from '@/data/atlas';

export const Route = createFileRoute('/quiz')({
  head: () => headMeta('Викторина', 'Әлем мерекелері туралы викторина. Test your knowledge of world festivals.'),
  component: Quiz,
});

function Quiz() {
  const { lang, t, answers, setAnswers, questionIndex, setQuestionIndex, complete, setComplete } = useAtlas();
  const total = questions.length;
  const question = questions[questionIndex];
  const questionNumber = questionIndex + 1;
  const lastQuestion = questionNumber === total;
  const selectedAnswer = question ? answers[question.id] : undefined;

  function reset() {
    setAnswers({});
    setQuestionIndex(0);
    setComplete(false);
  }

  function advance() {
    if (lastQuestion) setComplete(true);
    else setQuestionIndex(questionIndex + 1);
  }

  return (
    <main className="quiz-page">
      <Link to="/" search={true} className="back-link"><ArrowLeft size={17}/>{t('back')}</Link>
      <p className="eyebrow">{t('quizEye')}</p>
      <h1>{t('quizTitle')}</h1>
      <p className="quiz-page-intro">{t('quizIntro')}</p>
      <div className="quiz-panel">
        {complete ? (
          <div className="quiz-result">
            <Trophy size={52}/>
            <p className="eyebrow">{t('result')}</p>
            <h2 data-testid="quiz-score">{scoreQuiz(answers)} <span>/ {total}</span></h2>
            <p>{t('resultNote')}</p>
            <button className="primary-button" onClick={reset}>{t('retry')}<RotateCcw size={18}/></button>
          </div>
        ) : question && (
          <>
            <div className="quiz-progress-label">
              <span>{t('question')} {questionNumber} / {total}</span>
              <span aria-hidden="true">{String(questionNumber).padStart(2, '0')}</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label={t('question')}
              aria-valuenow={questionNumber}
              aria-valuemin={0}
              aria-valuemax={total}
            >
              <span style={{ width: `${100 * questionNumber / total}%` }}/>
            </div>
            <h2>{question.title[lang]}</h2>
            <div className="quiz-options">
              {question.options.map((option, index) => {
                const isCorrect = option.id === question.correctId;
                const isSelected = option.id === selectedAnswer;
                const state = selectedAnswer ? (isCorrect ? 'correct-option' : isSelected ? 'incorrect-option' : '') : '';
                return (
                  <button
                    key={option.id}
                    data-testid={`answer-${option.id}`}
                    disabled={!!selectedAnswer}
                    onClick={() => setAnswers({ ...answers, [question.id]: option.id })}
                    className={state}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                    {option.text[lang]}
                    {selectedAnswer && isCorrect && <Check size={20}/>}
                    {isSelected && !isCorrect && <X size={20}/>}
                  </button>
                );
              })}
            </div>
            {selectedAnswer && (
              <div className="answer-explanation" role="status">
                <strong>{t(selectedAnswer === question.correctId ? 'correct' : 'incorrect')}</strong>
                <p>{question.explanation[lang]}</p>
              </div>
            )}
            <div className="quiz-panel-bottom">
              <span>{t('educational')} · AlemFest</span>
              <button className="primary-button" disabled={!selectedAnswer} onClick={advance}>
                {t(lastQuestion ? 'finish' : 'next')}<ArrowRight size={17}/>
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
