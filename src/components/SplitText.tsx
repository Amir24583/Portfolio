// Splits text into per-letter spans for the headline rise. Screen readers get
// the plain string; each word stays unbreakable so lines wrap normally.
export function SplitText({ text, offset = 0 }: { text: string; offset?: number }) {
  let c = offset;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, wi, words) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, ci) => (
              <span key={ci} className="split-char" style={{ "--c": c++ } as React.CSSProperties}>
                {ch}
              </span>
            ))}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </>
  );
}
