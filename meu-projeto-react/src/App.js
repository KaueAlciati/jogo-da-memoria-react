import { useEffect, useState } from "react";
import "./App.css";

const emojis = ["🍰", "🍭", "🍩", "🍫", "🧁", "🍪", "🍦", "🥧"];

export default function App() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]); // índice dos virados
  const [matched, setMatched] = useState([]); // índice dos pares
  const [moves, setMoves] = useState(0);
  const [disabled, setDisabled] = useState(false);
  const [won, setWon] = useState(false);

  // cria os pares e embaralha ao iniciar
  useEffect(() => {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }));
    setCards(shuffled);
  }, []);

  // checa vitória
  useEffect(() => {
    if (matched.length === emojis.length * 2) setWon(true);
  }, [matched]);

  function handleFlip(index) {
    if (disabled) return;
    if (flipped.includes(index) || matched.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setDisabled(true);
      setMoves((m) => m + 1);

      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        // é par
        setMatched((prev) => [...prev, first, second]);
        setFlipped([]);
        setDisabled(false);
      } else {
        // não é par → desvira após 1s
        setTimeout(() => {
          setFlipped([]);
          setDisabled(false);
        }, 1000);
      }
    }
  }

  function resetGame() {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setWon(false);
    setDisabled(false);
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Jogo da Memória 🍬</h1>
        <p className="subtitle">Encontre todos os pares com o menor número de jogadas!</p>

        <div className="stats">
          <span>Movimentos: {moves}</span>
          <button className="reset-btn" onClick={resetGame}>
            Reiniciar
          </button>
        </div>

        <div className="grid">
          {cards.map((card, index) => {
            const isFlipped = flipped.includes(index) || matched.includes(index);
            return (
              <div
                key={card.id}
                className={`card ${isFlipped ? "flipped" : ""}`}
                onClick={() => handleFlip(index)}
              >
                <div className="inner">
                  <div className="front">{card.emoji}</div>
                  <div className="back">?</div>
                </div>
              </div>
            );
          })}
        </div>

        {won && (
          <div className="winner">
            🎉 Parabéns! Você venceu em {moves} movimentos!
            <button className="play-again" onClick={resetGame}>
              Jogar novamente
            </button>
          </div>
        )}
      </header>
    </div>
  );
}
