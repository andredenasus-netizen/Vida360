
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const KEY = {
    profile: "vida360_perfil",
    tasks: "vida360_tarefas",
    goals: "vida360_objetivos",
    money: "vida360_financeiro",
    learning: "vida360_estudos",
    theme: "vida360_tema"
  };

  const $ = id => document.getElementById(id);

  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      alert("Não foi possível salvar neste dispositivo.");
      return false;
    }
  };

  const id = () =>
    window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`;

  const today = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  const brl = value =>
    Number(value).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  // NAVEGAÇÃO

  const pages = [...document.querySelectorAll(".page")];
  const navLinks = [...document.querySelectorAll(".nav-link")];

  function showPage(pageId) {
    const target = pages.some(page => page.id === pageId)
      ? pageId
      : "inicio";

    pages.forEach(page =>
      page.classList.toggle("active", page.id === target)
    );

    navLinks.forEach(link =>
      link.classList.toggle("active", link.dataset.page === target)
    );

    if (location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const pageId = link.getAttribute("href").slice(1);

      if (pages.some(page => page.id === pageId)) {
        event.preventDefault();
        showPage(pageId);
      }
    });
  });

  showPage(location.hash.slice(1) || "inicio");

  // TEMA CLARO E ESCURO

  const storedTheme = localStorage.getItem(KEY.theme);

  const systemDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    $("theme-toggle").textContent =
      theme === "dark" ? "☀" : "☾";

    $("theme-toggle").setAttribute(
      "aria-label",
      theme === "dark"
        ? "Mudar para tema claro"
        : "Mudar para tema escuro"
    );
  }

  applyTheme(storedTheme || (systemDark ? "dark" : "light"));

  $("theme-toggle").addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark"
        ? "light"
        : "dark";

    localStorage.setItem(KEY.theme, next);
    applyTheme(next);
  });

  // DATA

  $("data-hoje").textContent =
    new Date().toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    }).toUpperCase();

  // PERFIL

  const profile = read(KEY.profile, {});

  ["nome", "idade", "profissao", "objetivo"].forEach(field => {
    $(field).value = profile[field] || "";
  });

  function updateGreeting() {
    const name = $("nome").value.trim();

    $("nome-boas-vindas").textContent =
      name ? `, ${name}` : "";
  }

  updateGreeting();

  $("perfil-form").addEventListener("submit", event => {
    event.preventDefault();

    const data = {};

    ["nome", "idade", "profissao", "objetivo"].forEach(field => {
      data[field] = $(field).value.trim();
    });

    if (save(KEY.profile, data)) {
      $("mensagem-perfil").textContent =
        "Perfil salvo. Que bom ter você aqui!";

      updateGreeting();
    }
  });

  // ROTINA

  let tasks = read(KEY.tasks, []);

  if (!Array.isArray(tasks)) tasks = [];

  $("tarefa-data").value = today();

  function renderTasks() {
    const list = $("lista-tarefas");

    list.replaceChildren();

    const filter = $("filtro-tarefas").value;

    let rows = tasks.filter(task =>
      filter === "hoje"
        ? task.data === today()
        : filter === "pendentes"
        ? !task.concluida
        : filter === "concluidas"
        ? task.concluida
        : true
    );

    rows.sort((a, b) =>
      `${a.data}${a.horario}`.localeCompare(
        `${b.data}${b.horario}`
      )
    );

    if (!rows.length) {
      const empty = document.createElement("p");

      empty.className = "subheading";
      empty.textContent =
        "Nada por aqui ainda. Adicione uma atividade para começar.";

      list.append(empty);
    }

    rows.forEach(task => {
      const item = document.createElement("div");

      item.className =
        `task-item${task.concluida ? " completed" : ""}`;

      const time = document.createElement("span");

      time.className = "task-time";
      time.textContent = task.horario;

      const name = document.createElement("span");

      name.className = "task-name";

      name.textContent =
        `${task.nome} · ${task.data.split("-").reverse().join("/")}`;

      const toggle = document.createElement("button");

      toggle.type = "button";
      toggle.className = "small-button";

      toggle.textContent =
        task.concluida ? "Desfazer" : "✓ Feito";

      toggle.addEventListener("click", () => {
        task.concluida = !task.concluida;

        save(KEY.tasks, tasks);
        renderTasks();
      });

      const remove = document.createElement("button");

      remove.type = "button";
      remove.className = "small-button danger";
      remove.textContent = "Excluir";

      remove.addEventListener("click", () => {
        if (confirm("Excluir esta atividade?")) {
          tasks = tasks.filter(t => t.id !== task.id);

          save(KEY.tasks, tasks);
          renderTasks();
        }
      });

      item.append(time, name, toggle, remove);
      list.append(item);
    });

    const todayRows = tasks.filter(t => t.data === today());

    const done = todayRows.filter(t => t.concluida).length;

    const percent = todayRows.length
      ? Math.round(done / todayRows.length * 100)
      : 0;

    $("barra-progresso").style.width = `${percent}%`;

    $("texto-progresso").textContent =
      `${done} de ${todayRows.length} concluídas`;

    $("home-percent").textContent = `${percent}%`;

    $("resumo-hoje").textContent = todayRows.length
      ? `${done} de ${todayRows.length} atividades concluídas. Continue no seu ritmo!`
      : "Vamos começar com uma pequena tarefa?";
  }

  $("tarefa-form").addEventListener("submit", event => {
    event.preventDefault();

    const nome = $("tarefa-nome").value.trim();
    const data = $("tarefa-data").value;
    const horario = $("tarefa-horario").value;

    if (!nome || !data || !horario) return;

    tasks.push({
      id: id(),
      nome,
      data,
      horario,
      concluida: false
    });

    save(KEY.tasks, tasks);

    $("tarefa-form").reset();
    $("tarefa-data").value = today();

    renderTasks();
  });

  $("filtro-tarefas").addEventListener(
    "change",
    renderTasks
  );

  renderTasks();

  // METAS

  let goals = read(KEY.goals, []);

  if (!Array.isArray(goals)) goals = [];

  function renderGoals() {
    const list = $("lista-objetivos");

    list.replaceChildren();

    if (!goals.length) {
      const p = document.createElement("p");

      p.className = "subheading";

      p.textContent =
        "Suas metas vão aparecer aqui. Comece com algo que importa para você.";

      list.append(p);
    }

    goals.forEach(goal => {
      const item = document.createElement("div");

      item.className =
        `simple-item${goal.done ? " completed" : ""}`;

      const check = document.createElement("input");

      check.type = "checkbox";
      check.checked = !!goal.done;

      check.setAttribute(
        "aria-label",
        "Concluir objetivo"
      );

      check.addEventListener("change", () => {
        goal.done = check.checked;

        save(KEY.goals, goals);
        renderGoals();
      });

      const text = document.createElement("span");

      text.textContent = goal.name;

      const del = document.createElement("button");

      del.type = "button";
      del.className = "small-button danger";
      del.textContent = "Excluir";

      del.addEventListener("click", () => {
        goals = goals.filter(g => g.id !== goal.id);

        save(KEY.goals, goals);
        renderGoals();
      });

      item.append(check, text, del);
      list.append(item);
    });
  }

  $("objetivo-form").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("novo-objetivo").value.trim();

    if (!name) return;

    goals.push({
      id: id(),
      name,
      done: false
    });

    save(KEY.goals, goals);

    $("objetivo-form").reset();

    renderGoals();
  });

  renderGoals();

  // FINANÇAS

  let movements = read(KEY.money, []);

  if (!Array.isArray(movements)) movements = [];

  function renderMoney() {
    const income = movements
      .filter(m => m.type === "receita")
      .reduce((s, m) => s + m.value, 0);

    const expense = movements
      .filter(m => m.type === "despesa")
      .reduce((s, m) => s + m.value, 0);

    $("total-receitas").textContent = brl(income);

    $("total-despesas").textContent = brl(expense);

    $("saldo-financeiro").textContent =
      brl(income - expense);

    const list = $("lista-movimentacoes");

    list.replaceChildren();

    if (!movements.length) {
      const p = document.createElement("p");

      p.className = "subheading";

      p.textContent =
        "Suas movimentações aparecerão aqui.";

      list.append(p);
    }

    movements.slice().reverse().forEach(m => {
      const item = document.createElement("div");

      item.className = "simple-item";

      const desc = document.createElement("span");

      desc.textContent =
        `${m.description} · ${m.type === "receita" ? "Entrada" : "Saída"}`;

      const value = document.createElement("strong");

      value.textContent =
        `${m.type === "receita" ? "+" : "−"} ${brl(m.value)}`;

      const del = document.createElement("button");

      del.type = "button";
      del.className = "small-button danger";
      del.textContent = "Excluir";

      del.addEventListener("click", () => {
        movements = movements.filter(x => x.id !== m.id);

        save(KEY.money, movements);
        renderMoney();
      });

      item.append(desc, value, del);

      list.append(item);
    });
  }

  $("financeiro-form").addEventListener("submit", event => {
    event.preventDefault();

    const description = $("mov-descricao").value.trim();

    const value = Number($("mov-valor").value);

    const type = $("mov-tipo").value;

    if (!description || !Number.isFinite(value) || value <= 0) {
      return;
    }

    movements.push({
      id: id(),
      description,
      value,
      type
    });

    save(KEY.money, movements);

    $("financeiro-form").reset();

    renderMoney();
  });

  renderMoney();

  // APRENDIZADO

  let studies = read(KEY.learning, []);

  if (!Array.isArray(studies)) studies = [];

  function renderStudies() {
    const list = $("lista-estudos");

    list.replaceChildren();

    if (!studies.length) {
      const p = document.createElement("p");

      p.className = "subheading";

      p.textContent =
        "Adicione um assunto que desperte sua curiosidade.";

      list.append(p);
    }

    studies.forEach(study => {
      const item = document.createElement("div");

      item.className =
        `simple-item${study.done ? " completed" : ""}`;

      const check = document.createElement("input");

      check.type = "checkbox";
      check.checked = !!study.done;

      check.setAttribute(
        "aria-label",
        "Marcar aprendizado como concluído"
      );

      check.addEventListener("change", () => {
        study.done = check.checked;

        save(KEY.learning, studies);
        renderStudies();
      });

      const text = document.createElement("span");

      text.textContent = study.name;

      const del = document.createElement("button");

      del.type = "button";
      del.className = "small-button danger";
      del.textContent = "Excluir";

      del.addEventListener("click", () => {
        studies = studies.filter(s => s.id !== study.id);

        save(KEY.learning, studies);
        renderStudies();
      });

      item.append(check, text, del);

      list.append(item);
    });
  }

  $("estudo-form").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("novo-estudo").value.trim();

    if (!name) return;

    studies.push({
      id: id(),
      name,
      done: false
    });

    save(KEY.learning, studies);

    $("estudo-form").reset();

    renderStudies();
  });

  renderStudies();

});
