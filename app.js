// かんたんTODOアプリ
// 授業用の出発点です。わざとシンプルに作ってあります。
// 改善は GitHub の Issue を1つずつ担当して進めてください。

let tasks = [];
let nextId = 1;
let currentFilter = 'all';

// 検索キーワード（空のときはすべて表示）
let keyword = '';

// 編集中のタスクのID（編集していないときは null）
let editingId = null;
// 編集中の入力内容（他のタスクを操作して再描画しても消えないように保持）
let editingDraft = '';

const form = document.getElementById('add-form');
const input = document.getElementById('task-input');
const dueDateInput = document.getElementById('task-due-date');
const searchInput = document.getElementById('search-input');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const filterButtons = document.querySelectorAll('.filter-btn');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.push({
    id: nextId,
    title: title,
    done: false,
    dueDate: dueDateInput.value
  });
  nextId += 1;
  input.value = '';
  dueDateInput.value = '';
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    render();
  });
});

function render() {
  list.innerHTML = '';
  const today = getToday();

  const sortedTasks = tasks.filter(matchesKeyword).sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  let editInput = null;

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.done;
    if (currentFilter === 'completed') return task.done;
    return true;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    if (isOverdue(task, today)) li.classList.add('overdue');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      render();
    });

    const isEditing = task.id === editingId;
    let titleElement;
    let editButton;

    if (isEditing) {
      editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'task-edit-input';
      editInput.value = editingDraft;
      editInput.setAttribute('aria-label', 'タスクのタイトルを編集');
      editInput.addEventListener('input', () => {
        editingDraft = editInput.value;
      });
      editInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') saveEdit(task);
        if (event.key === 'Escape') cancelEdit();
      });
      titleElement = editInput;

      editButton = document.createElement('button');
      editButton.className = 'edit-button';
      editButton.textContent = '保存';
      editButton.addEventListener('click', () => saveEdit(task));
    } else {
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.title;
      titleElement = span;

      editButton = document.createElement('button');
      editButton.className = 'edit-button';
      editButton.textContent = '編集';
      editButton.addEventListener('click', () => startEdit(task));
    }

    const dueDate = document.createElement('span');
    dueDate.className = 'task-due-date';
    dueDate.textContent = task.dueDate ? `期限: ${task.dueDate}` : '';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      if (task.id === editingId) {
        editingId = null;
        editingDraft = '';
      }
      render();
    });

    li.append(checkbox, titleElement, dueDate, editButton, deleteButton);
    list.appendChild(li);
  });

  // 「編集」を押した直後は、すぐ入力できるように入力欄にフォーカスする
  // （追加欄や検索欄に入力中のときはフォーカスを奪わない）
  if (editInput && document.activeElement !== input && document.activeElement !== searchInput) {
    editInput.focus();
  }

  const doneCount = tasks.filter((t) => t.done).length;
  count.textContent = `タスク：${tasks.length}件 ／ 完了：${doneCount}件`;
}

render();