import { useState, useEffect, useRef } from "react";
import "./style.css";

function App() {
  // Todos + LocalStorage
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos([...todos, { text: input, done: false }]);
    setInput("");
    inputRef.current?.focus();
  };

  const clearTodos = () => {
    if (todos.length === 0) return;
    if (window.confirm("Alle Aufgaben wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.")) {
      setTodos([]);
      inputRef.current?.focus();
    }
  };

  const toggleTodo = (index) => {
    const copy = [...todos];
    copy[index].done = !copy[index].done;
    setTodos(copy);
  };

  const deleteTodo = (index) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  const doneCount = todos.filter(t => t.done).length;
  const percent = todos.length === 0 ? 0 : (doneCount / todos.length) * 100;

  // Bitcoin-Preis
  const [btcPrice, setBtcPrice] = useState("Lade...");

  useEffect(() => {
    async function fetchBitcoin() {
      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur"
        );
        const data = await res.json();
        setBtcPrice(`€${data.bitcoin.eur.toLocaleString()}`);
      } catch {
        setBtcPrice("Preis nicht verfügbar");
      }
    }

    fetchBitcoin();
    const interval = setInterval(fetchBitcoin, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <div className="app">
        <h1>🚀 WebDev Lern-Tracker</h1>

        <div className="todo-box">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTodo(); } }}
            placeholder="Neues Lernziel..."
          />
          <button onClick={addTodo}>+</button>
          <button className="clear-btn" onClick={clearTodos}>Alle löschen</button>
        </div>

        {/* Scrollbare Liste */}
        <ul className="todo-list">
          {todos.map((todo, i) => (
            <li
              key={i}
              onClick={() => toggleTodo(i)}
              className={todo.done ? "done" : ""}
            >
              {todo.text}
              <button
                className="delete-btn"
                onClick={(e) => { e.stopPropagation(); deleteTodo(i); }}
              >
                X
              </button>
            </li>
          ))}
        </ul>

        {/* Fortschritt */}
        <div className="progress-wrapper">
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
          >
            <div
              className="progress-fill"
              style={{ width: `${percent}%` }}
            >
              <span className="progress-label">{Math.round(percent)}%</span>
              <span className="progress-stripes" aria-hidden="true" />
            </div>
          </div>
          <p className="progress-text">
            {doneCount} / {todos.length} erledigt
          </p>
        </div>
      </div>

      {/* Footer fix unten */}
      <footer className="footer">
        ₿ Bitcoin Preis: {btcPrice}
      </footer>
    </div>
  );
}

export default App;
