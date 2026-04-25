import { useState, useEffect } from 'react'

function App() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [status, setStatus] = useState("Очікування дій ⏳");

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleCreate = () => {
    if (hasUnsavedChanges && !window.confirm("Є незбережені зміни. Продовжити без збереження?")) return;
    setText("");
    setFileName("new_file.txt");
    setHasUnsavedChanges(false);
    setStatus("Новий документ 📄");
  };

  const handleOpen = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (hasUnsavedChanges && !window.confirm("Є незбережені зміни. Продовжити без збереження?")) {
      e.target.value = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setText(event.target.result);
      setFileName(file.name);
      setHasUnsavedChanges(false);
      setStatus("Файл відкрито 📂");
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  const handleSave = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName || "document.txt";
    link.click();
    URL.revokeObjectURL(link.href);
    setHasUnsavedChanges(false);
    setStatus("Успішно збережено ✅");
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    setHasUnsavedChanges(true);
    setStatus("Внесення змін... ✍️");
  };

  const handleExit = () => {
    if (hasUnsavedChanges && !window.confirm("Є незбережені зміни. Вийти без збереження?")) return;
    window.location.reload();
  };

  const isEditing = fileName !== "";

  return (
    <div className="flex flex-col h-screen bg-[#f3f4f6] font-sans text-gray-900">
      
      {/* Верхня панель */}
      <header className="flex items-center justify-between px-6 py-2 bg-white shadow-sm relative z-10 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <button onClick={handleCreate} className="px-4 py-2 rounded-lg text-[14px] font-medium text-gray-700 hover:bg-gray-100 hover:text-black transition-all">
            Новий
          </button>
          <label className="px-4 py-2 rounded-lg text-[14px] font-medium text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer transition-all">
            Відкрити
            <input type="file" accept=".txt" onChange={handleOpen} className="hidden" />
          </label>
        </div>
        
        <div className="absolute left-1/2 -translate-x-1/2 text-[15px] font-bold text-gray-800">
          Текстовий редактор
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleSave} 
            disabled={!isEditing} 
            className={`px-4 py-2 rounded-lg text-[14px] font-medium transition-all ${isEditing ? 'text-blue-600 hover:bg-blue-50 hover:text-blue-700' : 'text-gray-400 cursor-not-allowed'}`}
          >
            Зберегти
          </button>
          <button onClick={handleExit} className="px-4 py-2 rounded-lg text-[14px] font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-all">
            Вихід
          </button>
        </div>
      </header>

      {/* Основна частина (Збільшено розміри: max-w-[1200px] та h-[85vh]) */}
      <main className="flex-grow flex justify-center items-center p-6">
        <div className="w-full max-w-[1200px] h-[85vh] bg-white rounded-2xl shadow-lg border border-gray-200 flex flex-col overflow-hidden relative transition-all">
          {isEditing ? (
            <textarea
              className="flex-grow p-8 bg-transparent text-gray-800 text-[16px] outline-none resize-none leading-relaxed"
              value={text}
              onChange={handleTextChange}
              spellCheck="false"
            />
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center">
              <div className="mb-5 opacity-70">
                <svg width="64" height="82" viewBox="0 0 24 30" fill="none" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 2v26a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6H6a2 2 0 0 0-2 2z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="8" y1="13" x2="16" y2="13"></line>
                  <line x1="8" y1="17" x2="16" y2="17"></line>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="8" y1="25" x2="13" y2="25"></line>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Робоча область порожня</h1>
              <p className="text-gray-500 text-[15px]">Виберіть "Новий" або завантажте існуючий файл</p>
            </div>
          )}
        </div>
      </main>

      {/* Нижня панель */}
      <footer className="px-6 py-2 flex justify-between bg-white/60 text-gray-500 text-[13px] font-medium">
        <span>{status} {fileName && <span className="ml-2 pl-2 border-l border-gray-300">{fileName}{hasUnsavedChanges ? '*' : ''}</span>}</span>
        <span>{text.length} символів</span>
      </footer>
      
    </div>
  );
}

export default App;