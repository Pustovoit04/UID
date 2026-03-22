import sys
import os
from PySide6.QtWidgets import (QApplication, QMainWindow, QTextEdit, 
                             QFileDialog, QDialog, QVBoxLayout, 
                             QWidget, QPushButton, QHBoxLayout, QLabel, QFrame,
                             QGraphicsDropShadowEffect)
from PySide6.QtCore import Qt, QStandardPaths
from PySide6.QtGui import QColor

class CustomSaveDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.Dialog)
        self.setObjectName("CustomDialog")
        self.setFixedSize(420, 190)
        self.result_value = "cancel"

        layout = QVBoxLayout(self)
        layout.setContentsMargins(30, 30, 30, 30)

        title = QLabel("Збереження")
        title.setObjectName("DialogTitle")
        layout.addWidget(title)

        text = QLabel("У вас є незбережені зміни. Зберегти перед продовженням?")
        text.setObjectName("DialogText")
        text.setWordWrap(True)
        layout.addWidget(text)

        layout.addStretch()

        btn_layout = QHBoxLayout()
        btn_layout.setSpacing(12)

        self.btn_yes = QPushButton("Так")
        self.btn_yes.setObjectName("BtnYes")
        self.btn_yes.clicked.connect(lambda: self.done_with_val("yes"))

        self.btn_no = QPushButton("Ні")
        self.btn_no.setObjectName("BtnNo")
        self.btn_no.clicked.connect(lambda: self.done_with_val("no"))

        self.btn_cancel = QPushButton("Скасувати")
        self.btn_cancel.setObjectName("BtnCancel")
        self.btn_cancel.clicked.connect(self.reject)

        btn_layout.addStretch()
        btn_layout.addWidget(self.btn_yes)
        btn_layout.addWidget(self.btn_no)
        btn_layout.addWidget(self.btn_cancel)
        layout.addLayout(btn_layout)

    def done_with_val(self, val):
        self.result_value = val
        self.accept()

class QtTextEditor(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.Window)
        self.resize(1100, 800)
        self.setAttribute(Qt.WA_TranslucentBackground)
        
        self.current_path = None
        self.is_modified = False

        self.central_widget = QWidget()
        self.central_widget.setObjectName("CentralWidget")
        self.setCentralWidget(self.central_widget)
        self.main_layout = QVBoxLayout(self.central_widget)
        self.main_layout.setContentsMargins(0, 0, 0, 0)
        self.main_layout.setSpacing(0)

        self.init_ui()
        self.load_styles()

    def load_styles(self):
        base_path = os.path.dirname(__file__)
        style_path = os.path.join(base_path, "styles.qss")
        if os.path.exists(style_path):
            with open(style_path, "r", encoding="utf-8") as f:
                self.setStyleSheet(f.read())

    def init_ui(self):
        # --- Верхня панель (Header) ---
        self.header = QFrame()
        self.header.setObjectName("Header")
        self.header.setFixedHeight(70)
        header_layout = QHBoxLayout(self.header)
        header_layout.setContentsMargins(30, 0, 30, 0)

        left_layout = QHBoxLayout()
        left_layout.setSpacing(10)
        self.btn_new = QPushButton("Новий")
        self.btn_new.clicked.connect(self.new_file)
        self.btn_open = QPushButton("Відкрити")
        self.btn_open.clicked.connect(self.open_file)
        left_layout.addWidget(self.btn_new)
        left_layout.addWidget(self.btn_open)
        
        # Динамічна назва по центру
        self.main_title = QLabel("Текстовий редактор")
        self.main_title.setObjectName("MainTitle")

        right_layout = QHBoxLayout()
        right_layout.setSpacing(10)
        self.btn_save = QPushButton("Зберегти")
        self.btn_save.setObjectName("HeaderBtnSave")
        self.btn_save.clicked.connect(self.save_file)
        self.btn_exit = QPushButton("Вихід")
        self.btn_exit.setObjectName("HeaderBtnExit")
        self.btn_exit.clicked.connect(self.exit_app)
        right_layout.addWidget(self.btn_save)
        right_layout.addWidget(self.btn_exit)

        header_layout.addLayout(left_layout)
        header_layout.addStretch()
        header_layout.addWidget(self.main_title)
        header_layout.addStretch()
        header_layout.addLayout(right_layout)
        self.main_layout.addWidget(self.header)

        # --- Центральна область ---
        self.content_container = QFrame()
        self.content_container.setObjectName("ContentContainer")
        container_layout = QVBoxLayout(self.content_container)
        container_layout.setContentsMargins(30, 30, 30, 30) 

        self.work_area = QFrame()
        self.work_area.setObjectName("WorkArea")
        self.work_layout = QVBoxLayout(self.work_area)
        self.work_layout.setContentsMargins(0, 0, 0, 0)

        # Ефект тіні
        self.shadow_effect = QGraphicsDropShadowEffect(self)
        self.shadow_effect.setBlurRadius(35) 
        self.shadow_effect.setColor(QColor(0, 0, 0, 30)) 
        self.shadow_effect.setOffset(0, 8) 
        self.work_area.setGraphicsEffect(self.shadow_effect)

        # Вітальний екран
        self.welcome_widget = QWidget()
        welcome_v = QVBoxLayout(self.welcome_widget)
        welcome_v.setAlignment(Qt.AlignCenter)
        
        icon_label = QLabel("📄") 
        icon_label.setObjectName("WelcomeIcon")
        
        t1 = QLabel("Готовий до роботи")
        t1.setObjectName("WelcomeTitle")
        t2 = QLabel("Створіть документ або відкрийте файл зверху")
        t2.setObjectName("WelcomeSub")
        
        welcome_v.addWidget(icon_label, 0, Qt.AlignCenter)
        welcome_v.addSpacing(15)
        welcome_v.addWidget(t1, 0, Qt.AlignCenter)
        welcome_v.addWidget(t2, 0, Qt.AlignCenter)

        self.editor = QTextEdit()
        self.editor.setObjectName("MainEditor")
        self.editor.setPlaceholderText("Почніть вводити текст тут... ✍️")
        self.editor.hide()
        self.editor.textChanged.connect(self.handle_text_change)

        self.work_layout.addWidget(self.welcome_widget)
        self.work_layout.addWidget(self.editor)
        
        container_layout.addWidget(self.work_area)
        self.main_layout.addWidget(self.content_container, 1)

        # --- Статус-бар ---
        self.status_bar = QFrame()
        self.status_bar.setObjectName("StatusBar")
        self.status_bar.setFixedHeight(40)
        status_l = QHBoxLayout(self.status_bar)
        status_l.setContentsMargins(30, 0, 30, 0)
        
        # Текстовий статус зліва
        self.status_msg = QLabel("Готово")
        # Статистика символів справа
        self.stats_label = QLabel("0 симв.")
        
        status_l.addWidget(self.status_msg)
        status_l.addStretch()
        status_l.addWidget(self.stats_label)
        self.main_layout.addWidget(self.status_bar)

    # --- Логіка перетягування безрамкового вікна ---
    def mousePressEvent(self, event):
        if event.button() == Qt.LeftButton and event.position().y() < self.header.height():
            self.drag_pos = event.globalPosition().toPoint() - self.frameGeometry().topLeft()
            event.accept()

    def mouseMoveEvent(self, event):
        if event.buttons() == Qt.LeftButton and hasattr(self, 'drag_pos'):
            self.move(event.globalPosition().toPoint() - self.drag_pos)
            event.accept()

    # --- Оновлення заголовка вікна ---
    def update_header_title(self):
        name = os.path.basename(self.current_path) if self.current_path else "Новий документ"
        if self.is_modified:
            name += " *"
        self.main_title.setText(name)
            
    # --- Основна логіка ---
    def maybe_save(self):
        if not self.is_modified: return True
        dialog = CustomSaveDialog(self)
        if dialog.exec():
            if dialog.result_value == "yes": return self.save_file()
            if dialog.result_value == "no": return True
        return False

    def new_file(self):
        if self.maybe_save():
            self.welcome_widget.hide()
            self.editor.show()
            self.editor.clear()
            self.current_path = None
            self.is_modified = False
            self.update_header_title()
            self.status_msg.setText("Створено новий документ") # Зміна статусу

    def open_file(self):
        if self.maybe_save():
            docs = QStandardPaths.writableLocation(QStandardPaths.DocumentsLocation)
            path, _ = QFileDialog.getOpenFileName(self, "Відкрити", docs, "Текстові файли (*.txt)")
            if path:
                self.welcome_widget.hide()
                self.editor.show()
                with open(path, 'r', encoding='utf-8') as f: 
                    self.editor.setPlainText(f.read())
                self.current_path = path
                self.is_modified = False
                self.update_header_title()
                self.status_msg.setText("Відкрито файл") # Зміна статусу

    def save_file(self):
        if not self.current_path:
            docs = QStandardPaths.writableLocation(QStandardPaths.DocumentsLocation)
            path, _ = QFileDialog.getSaveFileName(self, "Зберегти", docs, "Текстові файли (*.txt)")
            if not path: return False
            self.current_path = path
            
        with open(self.current_path, 'w', encoding='utf-8') as f: 
            f.write(self.editor.toPlainText())
            
        self.is_modified = False
        self.update_header_title()
        self.status_msg.setText("Збережено") # Зміна статусу
        return True

    def handle_text_change(self):
        if not self.is_modified:
            self.is_modified = True
            self.update_header_title()
            self.status_msg.setText("Редагування...") # Зміна статусу
            
        text = self.editor.toPlainText()
        self.stats_label.setText(f"{len(text)} симв.")

    def exit_app(self):
        if self.maybe_save(): self.close()

if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = QtTextEditor()
    window.show()
    sys.exit(app.exec())