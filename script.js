document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const STORAGE = {
    perfil: "vida360_perfil",
    tarefas: "vida360_tarefas",
    objetivos: "vida360_objetivos",
    financeiro: "vida360_financeiro",
    estudos: "vida360_estudos"
  };

  const $ = (id) => document.getElementById(id);
  const read = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      alert("Não foi possível salvar. Verifique o espaço disponível no navegador.");
      return false;
    }
  };
  const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
  const today = () => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };
  const money = (value) => Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  // PERFIL
  const profileForm = $("perfil-form");
  const profileFields = ["nome", "idade", "profissao", "objetivo"];
  const savedProfile = read(STORAGE.perfil, {});
  profileFields.forEach((id) => {
    if ($(id)) $(id).value = savedProfile[id] || "";
  });
  profileForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const profile = {};
    profileFields.forEach((id) => profile[id] = $(id).value.trim());
    if (write(STORAGE.perfil, profile)) $("mensagem-perfil").textContent = "✓ Perfil salvo com sucesso!";
  });

  // PLANEJAMENTO
  let tasks = read(STORAGE.tarefas);
  if (!Array.isArray(tasks)) tasks = [];
  $("tarefa-data").value = today();

  const renderTasks = () => {
    const list = $("lista-tarefas");
    list.replaceChildren();
    const filter = $("filtro-tarefas").value;
    const selectedDate = $("tarefa-data").value || today();
    let visible = tasks.filter(task => {
      if (filter === "hoje") return task.data === today();
      if (filter === "pendentes") return !task.concluida;
      if (filter === "concluidas") return task.concluida;
      return true;
    });
    visible.sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`));

    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = filter === "hoje" ? "Nenhuma atividade para hoje. Adicione sua primeira tarefa!" : "Nenhuma atividade encontrada.";
      list.append(empty);
    }

    visible.forEach(task => {
      const item = document.createElement("div");
      item.className = `task-item${task.concluida ? " completed" : ""}`;
      const time = document.createElement("span");
      time.className = "task-time";
      time.textContent = task.horario;
      const name = document.createElement("span");
      name.className = "task-name";
      name.textContent = `${task.nome} · ${task.data.split("-").reverse().join("/")}`;
      const toggle = document.createElement("button");
      toggle.className = "small-button";
      toggle.type = "button";
      toggle.textContent = task.concluida ? "↩ Desfazer" : "✓ Concluir";
      toggle.addEventListener("click", () => {
        task.concluida = !task.concluida;
        write(STORAGE.tarefas, tasks);
        renderTasks();
      });
      const remove = document.createElement("button");
      remove.className = "small-button danger";
      remove.type = "button";
      remove.textContent = "Excluir";
      remove.addEventListener("click", () => {
        if (confirm("Excluir esta atividade?")) {
          tasks = tasks.filter(itemTask => itemTask.id !== task.id);
          write(STORAGE.tarefas, tasks);
          renderTasks();
        }
      });
      item.append(time, name, toggle, remove);
      list.append(item);
    });

    const todayTasks = tasks.filter(task => task.data === today());
    const done = todayTasks.filter(task => task.concluida).length;
    const percent = todayTasks.length ? Math.round(done / todayTasks.length * 100) : 0;
    $("barra-progresso").style.width = `${percent}%`;
    $("texto-progresso").textContent = `${percent}% concluído (${done} de ${todayTasks.length} tarefas de hoje)`;
  };

  $("tarefa-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("tarefa-nome").value.trim();
    const date = $("tarefa-data").value;
    const time = $("tarefa-horario").value;
    if (!name || !date || !time) return;
    tasks.push({ id: makeId(), nome: name, data: date, horario: time, concluida: false });
    write(STORAGE.tarefas, tasks);
    $("tarefa-form").reset();
    $("tarefa-data").value = today();
    renderTasks();
  });
  $("filtro-tarefas").addEventListener("change", renderTasks);
  renderTasks();

  // OBJETIVOS
  let goals = read(STORAGE.objetivos);
  if (!Array.isArray(goals)) goals = [];
  const renderGoals = () => {
    const list = $("lista-objetivos");
    list.replaceChildren();
    if (!goals.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "Seus objetivos aparecerão aqui.";
      list.append(empty);
    }
    goals.forEach(goal => {
      const item = document.createElement("div");
      item.className = `simple-item${goal.concluido ? " completed" : ""}`;
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = goal.concluido;
      check.setAttribute("aria-label", "Marcar objetivo como concluído");
      check.addEventListener("change", () => {
        goal.concluido = check.checked;
        write(STORAGE.objetivos, goals);
        renderGoals();
      });
      const name = document.createElement("span");
      name.textContent = goal.nome;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "small-button danger";
      remove.textContent = "Excluir";
      remove.addEventListener("click", () => {
        goals = goals.filter(itemGoal => itemGoal.id !== goal.id);
        write(STORAGE.objetivos, goals);
        renderGoals();
      });
      item.append(check, name, remove);
      list.append(item);
    });
  };
  $("objetivo-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("novo-objetivo").value.trim();
    if (!name) return;
    goals.push({ id: makeId(), nome: name, concluido: false });
    write(STORAGE.objetivos, goals);
    $("objetivo-form").reset();
    renderGoals();
  });
  renderGoals();

  // FINANCEIRO
  let movements = read(STORAGE.financeiro);
  if (!Array.isArray(movements)) movements = [];
  const renderFinance = () => {
    const income = movements.filter(m => m.tipo === "receita").reduce((sum, m) => sum + m.valor, 0);
    const expenses = movements.filter(m => m.tipo === "despesa").reduce((sum, m) => sum + m.valor, 0);
    $("total-receitas").textContent = money(income);
    $("total-despesas").textContent = money(expenses);
    $("saldo-financeiro").textContent = money(income - expenses);
    const list = $("lista-movimentacoes");
    list.replaceChildren();
    if (!movements.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "Nenhuma movimentação registrada.";
      list.append(empty);
    }
    movements.slice().reverse().forEach(movement => {
      const item = document.createElement("div");
      item.className = "simple-item";
      const description = document.createElement("span");
      description.textContent = `${movement.descricao} · ${movement.tipo === "receita" ? "Receita" : "Despesa"}`;
      const amount = document.createElement("strong");
      amount.textContent = `${movement.tipo === "receita" ? "+" : "−"} ${money(movement.valor)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "small-button danger";
      remove.textContent = "Excluir";
      remove.addEventListener("click", () => {
        movements = movements.filter(m => m.id !== movement.id);
        write(STORAGE.financeiro, movements);
        renderFinance();
      });
      item.append(description, amount, remove);
      list.append(item);
    });
  };
  $("financeiro-form").addEventListener("submit", event => {
    event.preventDefault();
    const description = $("mov-descricao").value.trim();
    const value = Number($("mov-valor").value);
    const type = $("mov-tipo").value;
    if (!description || !Number.isFinite(value) || value <= 0) return;
    movements.push({ id: makeId(), descricao: description, valor: value, tipo: type, data: today() });
    write(STORAGE.financeiro, movements);
    $("financeiro-form").reset();
    renderFinance();
  });
  renderFinance();

  // CONHECIMENTO / ESTUDOS
  let studies = read(STORAGE.estudos);
  if (!Array.isArray(studies)) studies = [];
  const renderStudies = () => {
    const list = $("lista-estudos");
    list.replaceChildren();
    if (!studies.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "Adicione um assunto que deseja estudar.";
      list.append(empty);
    }
    studies.forEach(study => {
      const item = document.createElement("div");
      item.className = `simple-item${study.concluido ? " completed" : ""}`;
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = study.concluido;
      check.setAttribute("aria-label", "Marcar estudo como concluído");
      check.addEventListener("change", () => {
        study.concluido = check.checked;
        write(STORAGE.estudos, studies);
        renderStudies();
      });
      const name = document.createElement("span");
      name.textContent = study.nome;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "small-button danger";
      remove.textContent = "Excluir";
      remove.addEventListener("click", () => {
        studies = studies.filter(s => s.id !== study.id);
        write(STORAGE.estudos, studies);
        renderStudies();
      });
      item.append(check, name, remove);
      list.append(item);
    });
  };
  $("estudo-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("novo-estudo").value.trim();
    if (!name) return;
    studies.push({ id: makeId(), nome: name, concluido: false });
    write(STORAGE.estudos, studies);
    $("estudo-form").reset();
    renderStudies();
  });
  renderStudies();
});
