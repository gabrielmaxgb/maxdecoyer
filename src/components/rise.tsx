/** Text whose words rise into place when the page arrives. */
export function Rise({ children }: { children: string }) {
  return children.split(" ").map((word, i) => (
    <span key={`${i}-${word}`}>
      {i ? " " : null}
      <span className="rise">
        <span data-rise>{word}</span>
      </span>
    </span>
  ));
}
