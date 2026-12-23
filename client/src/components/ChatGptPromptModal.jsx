import { ExternalLink, Smartphone, Laptop, Copy, Check } from 'lucide-react';
import {
  copyPromptToClipboard,
  isMobileDevice,
  openInChatGPT,
  createLanguagePrompt,
} from '../utils/chatgpt';

export default function ChatGptPromptModal({
  promptState,
  copied,
  onCopyResult,
  onClose,
}) {
  if (!promptState) return null;

  const mobile = isMobileDevice();

  const handleCopy = async () => {
    const ok = await copyPromptToClipboard(promptState.prompt);
    onCopyResult(ok);
  };

  const handleOpenInLanguage = (language) => {
    const prompt = createLanguagePrompt(promptState.prompt, language);
    openInChatGPT(prompt);
    copyPromptToClipboard(prompt).then(onCopyResult);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4"
      role="presentation"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chatgpt-prompt-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="chatgpt-prompt-title" className="text-base font-extrabold text-slate-900">
              {promptState.title || 'Prompt ready for ChatGPT'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 flex items-center gap-1.5">
              {mobile ? (
                <>
                  <Smartphone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Choose a language below to open the <strong>ChatGPT mobile app</strong> if installed, otherwise use your browser.
                  </span>
                </>
              ) : (
                <>
                  <Laptop className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Choose a language below to open <strong>ChatGPT Web</strong>. If the prompt is not prefilled, paste the copied version and press Send.
                  </span>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prompt modal"
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            ×
          </button>
        </div>

        <p role="status" className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Prompt copied. Choosing a language will copy that version too.
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-amber-600" />
              <span className="text-amber-700">
                Choose a response language to open ChatGPT. You can also copy the prompt below.
              </span>
            </>
          )}
        </p>

        <textarea
          readOnly
          value={promptState.prompt}
          onFocus={(event) => event.target.select()}
          rows={8}
          aria-label="Study prompt"
          className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Copy prompt again
          </button>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => handleOpenInLanguage('hinglish')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Explain in Hinglish (English script)
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleOpenInLanguage('english')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Explain in English
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
