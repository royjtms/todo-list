document.addEventListener('DOMContentLoaded', () => {
  const taskInput       = document.getElementById('task-input');
  const addTaskBtn      = document.getElementById('add-task-btn');
  const taskList        = document.getElementById('task-list');
  const emptyState      = document.getElementById('empty-state');
  const progressBar     = document.getElementById('progress');
  const progressNumbers = document.getElementById('numbers');
  const statPercent     = document.getElementById('stat-percent');
  const progressMsg     = document.getElementById('progress-message');
  const appDate         = document.getElementById('app-date');
  const appFooter       = document.getElementById('app-footer');
  const remainingCount  = document.getElementById('remaining-count');
  const clearCompleted  = document.getElementById('clear-completed');
  const filterBtns      = document.querySelectorAll('.filter-btn');

  let currentFilter = 'all';

  /* ─── Date Display ─── */
  const now = new Date();
  appDate.textContent = now.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  });

  /* ─── Progress Messages ─── */
  const messages = {
    0:   "Ready to start? Let's go! ✨",
    25:  "Nice start! Keep the momentum! 💪",
    50:  "Halfway there, you're crushing it! 🔥",
    75:  "Almost done — finish strong! ⚡",
    100: "All done! You're amazing! 🎉",
  };

  /* ─── Empty / Full State ─── */
  const toggleEmptyState = () => {
    const hasTasks = taskList.children.length > 0;
    const visibleItems = taskList.querySelectorAll('li:not([style*="display: none"])');
    const hasVisible = visibleItems.length > 0;

    emptyState.classList.toggle('visible', !hasVisible);
    appFooter.classList.toggle('visible', hasTasks);
  };

  /* ─── Progress Update ─── */
  const updateProgress = (checkCompletion = true) => {
    const totalTasks     = taskList.children.length;
    const completedTasks = taskList.querySelectorAll('.checkbox:checked').length;
    const activeTasks    = totalTasks - completedTasks;
    const pct            = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    progressBar.style.width = `${pct}%`;
    statPercent.textContent  = `${pct}%`;

    /* Update counter bubble */
    progressNumbers.innerHTML = `${completedTasks}<span>/${totalTasks}</span>`;

    /* Update motivational message */
    const msgKey = pct === 100 ? 100 : pct >= 75 ? 75 : pct >= 50 ? 50 : pct >= 25 ? 25 : 0;
    progressMsg.textContent = messages[msgKey];

    /* Remaining count in footer */
    remainingCount.textContent = activeTasks === 1
      ? '1 task left'
      : `${activeTasks} tasks left`;

    if (checkCompletion && totalTasks > 0 && completedTasks === totalTasks) {
      Confetti();
    }
  };

  /* ─── LocalStorage ─── */
  const saveTaskToLocalStorage = () => {
    const tasks = Array.from(taskList.querySelectorAll('li')).map(li => ({
      text:      li.querySelector('span').textContent,
      completed: li.querySelector('.checkbox').checked,
    }));
    localStorage.setItem('tasks', JSON.stringify(tasks));
  };

  const loadTasksFromLocalStorage = () => {
    const savedTasks = JSON.parse(localStorage.getItem('tasks')) || [];
    savedTasks.forEach(({ text, completed }) => addTask(text, completed, false));
    toggleEmptyState();
    updateProgress(false);
  };

  /* ─── Filter ─── */
  const applyFilter = () => {
    Array.from(taskList.querySelectorAll('li')).forEach(li => {
      const isCompleted = li.classList.contains('completed');
      let show = true;
      if (currentFilter === 'active')    show = !isCompleted;
      if (currentFilter === 'completed') show = isCompleted;
      li.style.display = show ? '' : 'none';
    });
    toggleEmptyState();
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      applyFilter();
    });
  });

  /* ─── Add Task ─── */
  const addTask = (text, completed = false, checkCompletion = true) => {
    const taskText = (text || taskInput.value).trim();
    if (!taskText) {
      taskInput.focus();
      taskInput.classList.add('shake');
      setTimeout(() => taskInput.classList.remove('shake'), 400);
      return;
    }

    const li = document.createElement('li');
    li.innerHTML = `
      <input type="checkbox" class="checkbox" ${completed ? 'checked' : ''} />
      <span>${taskText}</span>
      <div class="task-buttons">
        <button class="edit-btn"   aria-label="Edit task"><i class="fa-solid fa-pen"></i></button>
        <button class="delete-btn" aria-label="Delete task"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;

    const checkbox = li.querySelector('.checkbox');
    const editBtn  = li.querySelector('.edit-btn');
    const span     = li.querySelector('span');

    if (completed) {
      li.classList.add('completed');
      editBtn.disabled = true;
      editBtn.style.opacity = '0.4';
      editBtn.style.pointerEvents = 'none';
    }

    /* Checkbox toggle */
    checkbox.addEventListener('change', () => {
      const isChecked = checkbox.checked;
      li.classList.toggle('completed', isChecked);
      editBtn.disabled         = isChecked;
      editBtn.style.opacity    = isChecked ? '0.4' : '1';
      editBtn.style.pointerEvents = isChecked ? 'none' : 'auto';
      updateProgress();
      applyFilter();
      saveTaskToLocalStorage();
    });

    /* Edit */
    editBtn.addEventListener('click', () => {
      if (!checkbox.checked) {
        taskInput.value = span.textContent;
        taskInput.focus();
        li.remove();
        toggleEmptyState();
        updateProgress(false);
        saveTaskToLocalStorage();
      }
    });

    /* Delete with fade-out */
    li.querySelector('.delete-btn').addEventListener('click', () => {
      li.style.transition = 'opacity .2s ease, transform .2s ease';
      li.style.opacity    = '0';
      li.style.transform  = 'translateX(20px)';
      setTimeout(() => {
        li.remove();
        toggleEmptyState();
        updateProgress();
        saveTaskToLocalStorage();
      }, 200);
    });

    taskList.appendChild(li);
    taskInput.value = '';
    applyFilter();
    toggleEmptyState();
    updateProgress(checkCompletion);
    saveTaskToLocalStorage();
  };

  /* ─── Clear Completed ─── */
  clearCompleted.addEventListener('click', () => {
    const completedItems = taskList.querySelectorAll('li.completed');
    completedItems.forEach(li => {
      li.style.transition = 'opacity .2s ease';
      li.style.opacity    = '0';
      setTimeout(() => li.remove(), 200);
    });
    setTimeout(() => {
      toggleEmptyState();
      updateProgress(false);
      saveTaskToLocalStorage();
    }, 250);
  });

  /* ─── Form Submit / Enter ─── */
  addTaskBtn.addEventListener('click',  (e) => { e.preventDefault(); addTask(); });
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTask(); }
  });

  /* ─── Init ─── */
  loadTasksFromLocalStorage();
});

/* ─── Confetti ─── */
const Confetti = () => {
  const count = 200;
  const defaults = { origin: { y: 0.7 } };

  const fire = (ratio, opts) => confetti(
    Object.assign({}, defaults, opts, {
      particleCount: Math.floor(count * ratio),
    })
  );

  fire(0.25, { spread: 26, startVelocity: 55 });
  fire(0.20, { spread: 60 });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  fire(0.10, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  fire(0.10, { spread: 120, startVelocity: 45 });
};