import React, { useState, useEffect, useRef } from "react";
import "./App.css"; // Import CSS here

const BOARD_SIZE = 20;
const INITIAL_SNAKE = [{ x: 8, y: 8 }, { x: 7, y: 8 }];
const INITIAL_DIRECTION = "RIGHT";

function getRandomFood(snake) {
  while (true) {
    const x = Math.floor(Math.random() * BOARD_SIZE);
    const y = Math.floor(Math.random() * BOARD_SIZE);
    const isOnSnake = snake.some(seg => seg.x === x && seg.y === y);
    if (!isOnSnake) return { x, y };
  }
}

function getNextHead(head, direction) {
  switch (direction) {
    case "UP": return { x: head.x, y: head.y - 1 };
    case "DOWN": return { x: head.x, y: head.y + 1 };
    case "LEFT": return { x: head.x - 1, y: head.y };
    case "RIGHT": return { x: head.x + 1, y: head.y };
    default: return head;
  }
}

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(getRandomFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = e => {
      if (e.key === "ArrowUp" && direction !== "DOWN") setDirection("UP");
      else if (e.key === "ArrowDown" && direction !== "UP") setDirection("DOWN");
      else if (e.key === "ArrowLeft" && direction !== "RIGHT") setDirection("LEFT");
      else if (e.key === "ArrowRight" && direction !== "LEFT") setDirection("RIGHT");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (gameOver) return;

    timerRef.current = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const nextHead = getNextHead(head, direction);

        const hitWall =
          nextHead.x < 0 || nextHead.x >= BOARD_SIZE ||
          nextHead.y < 0 || nextHead.y >= BOARD_SIZE;

        const hitSelf = prevSnake.some(seg => seg.x === nextHead.x && seg.y === nextHead.y);

        if (hitWall || hitSelf) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [nextHead, ...prevSnake];

        if (nextHead.x === food.x && nextHead.y === food.y) {
          setFood(getRandomFood(newSnake));
          setScore(prev => prev + 1);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 250);

    return () => clearInterval(timerRef.current);
  }, [direction, food, gameOver]);

  const handleRestart = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(getRandomFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
  };

  return (
<div className="snake-container">
  <h2>Snake Game</h2>

  <div style={{ position: 'relative' }}>
    <div className="game-board">
      {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, i) => {
        const x = i % BOARD_SIZE;
        const y = Math.floor(i / BOARD_SIZE);
        const isSnake = snake.some(seg => seg.x === x && seg.y === y);
        const isFood = food.x === x && food.y === y;

        const classNames = isSnake ? "snake" : isFood ? "food" : "";

        return <div key={i} className={classNames} />;
      })}
    </div>

    {gameOver && (
      <div className="overlay">
        <h3>Game Over!</h3>
        <button onClick={handleRestart}>Restart</button>
      </div>
    )}
  </div>

  <div className="score">Score: {score}</div>
</div>


  );
}
