import { useState, useEffect, useRef } from "react";
import "./style.css";

const API_URL = "http://localhost:3001";

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const inputRef = useRef(null);

  // Funktion: Alle Todos löschen (Frontend + Backend)
  const clearTodos = async () => {
    if (todos.length === 0) return; // Nichts zu löschen

    if (window.confirm("Alle Aufgaben wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.")) {
      try {
        // Backend-Request, um DB zu leeren
        await fetch("http://localhost:3001/todos", {
          method: "DELETE",
        });

        // Frontend-State leeren → Liste sofort aktualisieren
        setTodos([]);
        inputRef.current?.focus(); // Cursor zurück ins Input-Feld
      } catch (error) {
        console.error("Fehler beim Löschen aller Todos:", error);
        alert("Todos konnten nicht gelöscht werden!");
      }
    }
  };

  // Todos laden
  const loadTodos = async () => {
    const res = await fetch(`${API_URL}/todos`);
    const data = await res.json();
    setTodos(data);
  };

  // Todo hinzufügen
  const addTodo = async () => {
    if (!input.trim()) return;

    await fetch(`${API_URL}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: input }),
    });

    setInput("");
    loadTodos();
    inputRef.current.focus();
  };

  // Todo löschen
  const deleteTodo = async (id) => {
    await fetch(`${API_URL}/todos/${id}`, {
      method: "DELETE",
    });

    loadTodos();
  };

  const toggleTodo = async (id) => {
    await fetch(`${API_URL}/todos/${id}`, {
      method: "PATCH"
    });

    loadTodos();
  };

  // Bitcoin-Preis State
  const [btcPrice, setBtcPrice] = useState("Lade...");

  // Bitcoin-Preis vom API laden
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

    fetchBitcoin(); // einmal beim Mount
    const interval = setInterval(fetchBitcoin, 60000); // alle 60 Sekunden aktualisieren
    return () => clearInterval(interval); // Cleanup
  }, []);


  // Anzahl erledigte Todos und Fortschritt berechnen
  const doneCount = todos.filter(t => t.done).length; // erledigte Todos zählen
  const percent = todos.length === 0 ? 0 : (doneCount / todos.length) * 100; // Prozent


  useEffect(() => {
    loadTodos();
    inputRef.current?.focus();
  }, []);

  return (
    <div className="container">
      <div className="app">
        <h1>🚀 Todo-Tracker</h1>

        <div className="todo-box">
          {/* Input-Feld für neue Todos */}
          <input
            ref={inputRef} // Referenz, um nach dem Löschen Fokus zu setzen
            value={input} // aktueller Wert aus State
            onChange={(e) => setInput(e.target.value)} // State aktualisieren beim Tippen
            placeholder="Neue Aufgabe..."
            onKeyDown={(e) => e.key === "Enter" && addTodo()} // Enter → Todo hinzufügen
          />
          {/* Button zum Hinzufügen einzelner Todos */}
          <button onClick={addTodo}>+</button>
          {/* Button zum Löschen aller Todos */}
          <button className="clear-btn" onClick={clearTodos}>Alle löschen</button>
        </div>
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={todo.done ? "done" : ""}
              onClick={() => toggleTodo(todo.id)}>
              {todo.text}
              <button
                className="delete-btn"
                onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id); }}
              >X</button>
            </li>
          ))}
        </ul>
      </div>
      {/* Fortschrittsbalken direkt unter der scrollbaren Liste */}
      <div className="progress-wrapper">
        {/* Text über der Bar, rechtsbündig */}
        <p className="progress-text">
          {todos.length === 0 ? "0/0" : `${doneCount}/${todos.length}`}
        </p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percent}%` }}></div>
        </div>
      </div>
      <footer className="footer">
        ₿ Bitcoin Preis: {btcPrice}
      </footer>

    </div>
  );
}

export default App;
