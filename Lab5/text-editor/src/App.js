import React, { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [savedText, setSavedText] = useState("");
  const [fileName, setFileName] = useState("untitled.txt");
  const [isDirty, setIsDirty] = useState(false);
  const fileInputRef = useRef();

  // Відстеження змін
  useEffect(() => {
    setIsDirty(text !== savedText);
  }, [text, savedText]);

  // Попередження при закритті вкладки
  useEffect(() => {
    const handler = (e) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // Новий файл
  const handleNew = () => {
    if (isDirty && !window.confirm("Є незбережені зміни. Продовжити?")) return;

    setText("");
    setSavedText("");
    setFileName("untitled.txt");
  };

  // Відкрити файл
  const handleOpen = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (isDirty && !window.confirm("Є незбережені зміни. Відкрити інший файл?")) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setText(content);
      setSavedText(content);
      setFileName(file.name);
    };
    reader.readAsText(file);
  };

  // Зберегти файл
  const handleSave = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();

    setSavedText(text);
  };

  // Закрити файл
  const handleClose = () => {
    if (isDirty && !window.confirm("Є незбережені зміни. Закрити файл?")) return;

    setText("");
    setSavedText("");
    setFileName("untitled.txt");
  };

  return (
    <div className="app">
      <header className="topbar">
       <div className="title">
          Текстовий редактор
       </div>

        <div className="menu">
          <button onClick={handleNew}>Новий</button>
          <button onClick={() => fileInputRef.current.click()}>Відкрити</button>
          <button onClick={handleSave} disabled={!isDirty}>
            Зберегти
          </button>
          <button onClick={handleClose}>Закрити</button>
        </div>

        <input
          type="file"
          accept=".txt"
          ref={fileInputRef}
          onChange={handleOpen}
          hidden
        />
      </header>

      <div className="statusbar">
        <span className="filename">
          {fileName}
          {isDirty && " *"}
        </span>

        <span className="stats">
          Символів: {text.length}
        </span>
      </div>

      <textarea
        className="editor"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Почніть вводити текст..."
      />
    </div>
  );
}

export default App;
