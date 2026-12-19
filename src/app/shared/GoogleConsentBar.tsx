'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

export type ConsentChoice = 'allow' | 'decline';
export type ConsentSaveState = 'saved' | 'session-only' | null;
type FocusTarget = 'change' | ConsentChoice | null;

interface GoogleConsentBarProps {
  choice: ConsentChoice | null;
  editing: boolean;
  saveState: ConsentSaveState;
  onChoose: (next: ConsentChoice) => void;
  onEdit: () => void;
  onCancel: () => void;
}

function formatConsentStatus(choice: ConsentChoice, saveState: ConsentSaveState) {
  const state = choice === 'allow' ? 'allowed' : 'declined';
  if (saveState === 'saved') return `Analytics ${state}. Saved.`;
  if (saveState === 'session-only') return `Analytics ${state} for this visit.`;
  return `Analytics ${state}.`;
}

export default function GoogleConsentBar({
  choice,
  editing,
  saveState,
  onChoose,
  onEdit,
  onCancel,
}: GoogleConsentBarProps) {
  const focusTargetRef = useRef<FocusTarget>(null);
  const changeButtonRef = useRef<HTMLButtonElement>(null);
  const allowButtonRef = useRef<HTMLButtonElement>(null);
  const declineButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = focusTargetRef.current;
    if (!target) return;
    focusTargetRef.current = null;
    if (target === 'change') {
      changeButtonRef.current?.focus();
    } else if (target === 'allow') {
      allowButtonRef.current?.focus();
    } else {
      declineButtonRef.current?.focus();
    }
  }, [choice, editing]);

  const showPrompt = choice === null || editing;

  function handleChoose(next: ConsentChoice) {
    focusTargetRef.current = 'change';
    onChoose(next);
  }

  function handleEdit() {
    focusTargetRef.current = choice ?? 'allow';
    onEdit();
  }

  function handleCancel() {
    focusTargetRef.current = 'change';
    onCancel();
  }

  return (
    <section
      aria-label="Google Analytics"
      className="border-t border-border text-sm"
      onKeyDown={event => {
        if (event.key === 'Escape' && editing && choice !== null) {
          event.preventDefault();
          handleCancel();
        }
      }}
    >
      <div
        className={
          showPrompt
            ? 'site-frame flex flex-wrap items-center justify-between gap-4 py-5'
            : 'site-frame flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4'
        }
      >
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={showPrompt ? 'sr-only' : 'text-muted-foreground'}
        >
          {!showPrompt && choice !== null ? formatConsentStatus(choice, saveState) : ''}
        </p>
        {showPrompt ? (
          <>
            <p className="max-w-xl text-muted-foreground" id="analytics-purpose">
              Allow Google Analytics cookies to measure visits, clicks, downloads, page speed and
              successful contact requests? Your message stays private.
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="analytics-purpose">
              {(['allow', 'decline'] as const).map(option => (
                <Button
                  key={option}
                  ref={option === 'allow' ? allowButtonRef : declineButtonRef}
                  type="button"
                  variant="outline"
                  className="h-11 min-w-24 underline-offset-4 aria-pressed:border-ring aria-pressed:text-foreground aria-pressed:underline"
                  aria-pressed={choice === option}
                  onClick={() => handleChoose(option)}
                >
                  {option === 'allow' ? 'Allow' : 'Decline'}
                </Button>
              ))}
              {editing && choice !== null && (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 px-4 text-muted-foreground hover:text-foreground"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
              )}
            </div>
          </>
        ) : (
          <Button
            ref={changeButtonRef}
            type="button"
            variant="outline"
            className="h-11 px-4"
            aria-label="Change Google Analytics cookie preference"
            onClick={handleEdit}
          >
            Change
          </Button>
        )}
      </div>
    </section>
  );
}
