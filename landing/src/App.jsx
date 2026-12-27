import { useEffect, useRef, useState } from "react";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CompassIcon } from "@phosphor-icons/react/dist/csr/Compass";
import { CircleIcon } from "@phosphor-icons/react/dist/csr/Circle";
import prompt from "./start.txt?raw";

function CopyPrompt() {
  const [status, setStatus] = useState("ready");
  const resetTimer = useRef();
  const manualCopy = useRef(null);
  const copied = status === "copied";

  useEffect(() => () => clearTimeout(resetTimer.current), []);
  useEffect(() => {
    if (status === "manual") manualCopy.current.select();
  }, [status]);

  async function copy() {
    clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
      resetTimer.current = setTimeout(() => setStatus("ready"), 3000);
    } catch {
      setStatus("manual");
      manualCopy.current?.select();
    }
  }

  return (
    <>
      <button type="button" onClick={copy}>
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon className="copy-icon" aria-hidden />}
        <span aria-live="polite">{copied ? "Скопировано" : "Скопировать промпт"}</span>
      </button>
      {status === "manual" && (
        <label className="manual">
          Не удалось скопировать автоматически. Скопируй выделенный текст вручную.
          <textarea ref={manualCopy} readOnly value={prompt} onFocus={event => event.target.select()} />
        </label>
      )}
    </>
  );
}

export function App() {
  return (
    <main>
      <div className="map" aria-hidden="true">
        <CompassIcon className="compass" weight="light" />
        <CircleIcon className="origin" />
      </div>
      <div className="intro">
        <p className="brand">AI TALENT HUB · ИТМО</p>
        <h1>Потерялся, маленький?&nbsp;🥺</h1>
        <p className="description">
          Скопируй промпт и&nbsp;вставь его в&nbsp;чат с&nbsp;ИИ‑агентом.{" "}
          <span>
            Он проверит курсы, практику и&nbsp;сроки в&nbsp;Talent&nbsp;Track
            и&nbsp;подскажет, что ты мог пропустить и&nbsp;как это наверстать.
          </span>
        </p>
        <CopyPrompt />
      </div>
    </main>
  );
}
