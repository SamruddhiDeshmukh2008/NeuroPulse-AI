import { useEffect, useRef, useState } from 'react';
import { Brain, Puzzle } from 'lucide-react';
import { Card } from './Card';

const pairs = ['🌿', '🌙', '☀️', '🌊', '🌱', '🌙', '☀️', '🌊'];

function shuffledMemoryCards() {
  return [...pairs]
    .map((value, index) => ({ id: `${Date.now()}-${index}-${Math.random()}`, value }))
    .sort(() => Math.random() - 0.5);
}

function shuffledPuzzle() {
  const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let blank = 8;
  let previousBlank = -1;
  for (let move = 0; move < 80; move += 1) {
    const neighbors = [blank - 3, blank + 3];
    if (blank % 3 > 0) neighbors.push(blank - 1);
    if (blank % 3 < 2) neighbors.push(blank + 1);
    const options = neighbors.filter((index) => index >= 0 && index < 9 && index !== previousBlank);
    const next = options[Math.floor(Math.random() * options.length)];
    [tiles[blank], tiles[next]] = [tiles[next], tiles[blank]];
    previousBlank = blank;
    blank = next;
  }
  return tiles;
}

export function MindfulnessGames() {
  const [game, setGame] = useState('memory');
  const [cards, setCards] = useState(shuffledMemoryCards);
  const [flipped, setFlipped] = useState([]);
  const [matches, setMatches] = useState([]);
  const [moves, setMoves] = useState(0);
  const [tiles, setTiles] = useState(shuffledPuzzle);
  const [puzzleMoves, setPuzzleMoves] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const resetMemory = () => {
    window.clearTimeout(timeoutRef.current);
    setCards(shuffledMemoryCards());
    setFlipped([]);
    setMatches([]);
    setMoves(0);
  };

  const flipCard = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matches.includes(index)) return;
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((count) => count + 1);
      if (cards[nextFlipped[0]].value === cards[nextFlipped[1]].value) {
        setMatches((current) => [...current, ...nextFlipped]);
        setFlipped([]);
      } else {
        timeoutRef.current = window.setTimeout(() => setFlipped([]), 750);
      }
    }
  };

  const moveTile = (index) => {
    const blank = tiles.indexOf(0);
    if (Math.abs(Math.floor(index / 3) - Math.floor(blank / 3)) + Math.abs((index % 3) - (blank % 3)) !== 1) return;
    setTiles((current) => {
      const next = [...current];
      [next[index], next[blank]] = [next[blank], next[index]];
      return next;
    });
    setPuzzleMoves((count) => count + 1);
  };

  const solved = tiles.every((tile, index) => tile === (index === 8 ? 0 : index + 1));

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <h2 className="font-bold text-[var(--color-text)] flex items-center gap-2">
            <Brain size={19} className="text-purple-500" /> Mindful mini-games
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">Take a low-pressure focus break; there is no timer.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setGame('memory')} aria-pressed={game === 'memory'} className={`px-3 py-2 rounded-xl text-sm font-medium ${game === 'memory' ? 'bg-brand-500 text-white' : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'}`}>
            Memory
          </button>
          <button type="button" onClick={() => setGame('puzzle')} aria-pressed={game === 'puzzle'} className={`px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-1 ${game === 'puzzle' ? 'bg-brand-500 text-white' : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'}`}>
            <Puzzle size={15} /> Tile puzzle
          </button>
        </div>
      </div>

      {game === 'memory' ? (
        <div className="max-w-md mx-auto">
          <div className="grid grid-cols-4 gap-2.5">
            {cards.map((card, index) => {
              const isVisible = flipped.includes(index) || matches.includes(index);
              return (
                <button
                  type="button"
                  key={card.id}
                  onClick={() => flipCard(index)}
                  disabled={matches.includes(index)}
                  aria-label={isVisible ? `Card ${index + 1}: ${card.value}` : `Reveal card ${index + 1}`}
                  className={`aspect-square rounded-2xl text-2xl transition-all duration-200 ${isVisible ? 'bg-emerald-100 dark:bg-emerald-950/40 scale-[0.98]' : 'bg-brand-50 dark:bg-brand-950/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 hover:-translate-y-0.5'}`}
                >
                  {isVisible ? card.value : '✦'}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-4 text-sm">
            <p className="text-[var(--color-text-secondary)]">Moves: <span className="font-semibold text-[var(--color-text)]">{moves}</span> · Pairs: <span className="font-semibold text-[var(--color-text)]">{matches.length / 2}/4</span></p>
            <button type="button" onClick={resetMemory} className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">Shuffle</button>
          </div>
          {matches.length === cards.length && <p className="text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-4" role="status">All pairs found. Take a breath before your next activity.</p>}
        </div>
      ) : (
        <div className="max-w-sm mx-auto">
          <div className="grid grid-cols-3 gap-2.5">
            {tiles.map((tile, index) => (
              <button
                type="button"
                key={index}
                onClick={() => moveTile(index)}
                disabled={!tile}
                aria-label={tile ? `Move tile ${tile}` : 'Empty puzzle space'}
                className={`aspect-square rounded-2xl text-xl font-bold transition-all ${tile ? 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:-translate-y-0.5' : 'bg-transparent'}`}
              >
                {tile || ''}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 text-sm">
            <p className="text-[var(--color-text-secondary)]">Moves: <span className="font-semibold text-[var(--color-text)]">{puzzleMoves}</span></p>
            <button type="button" onClick={() => { setTiles(shuffledPuzzle()); setPuzzleMoves(0); }} className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">New puzzle</button>
          </div>
          {solved && <p className="text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-4" role="status">Puzzle complete. Nice steady focus.</p>}
        </div>
      )}
    </Card>
  );
}
