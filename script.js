
document.addEventListener("DOMContentLoaded", function () {

  // =================================
  // PERFIL
  // =================================

  const formulario = document.getElementById("perfil-form");

  function carregarPerfil() {
    const dados = localStorage.getItem("vida360_perfil");
    if (!dados) return;

    try {
      const perfil = JSON.parse(dados);

      document.getElementById("nome").value = perfil.nome || "";
      document.getElementById("idade").value = perfil.idade || "";
      document.getElementById("profissao").value = perfil.profissao || "";
      document.getElementById("objetivo").value = perfil.objetivo || "";

    } catch (erro) {
      console.error("Erro ao carregar perfil:", erro);
    }
  }

  if (formulario) {
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();

      const perfil = {
        nome: document.getElementById("nome").value.trim(),
        idade: document.getElementById("idade").value,
        profissao: document.getElementById("profissao").value.trim(),
        objetivo: document.getElementById("objetivo").value.trim()
      };

      const mensagem = document.getElementById("mensagem-perfil");

      if (!perfil.nome) {
        mensagem.textContent = "Digite seu nome.";
        return;
      }

      localStorage.setItem("vida360_perfil", JSON.stringify(perfil));

      mensagem.textContent = "✅ Perfil salvo com sucesso!";
    });
  }

  carregarPerfil();

  // =================================
  // FINANCEIRO
  // =================================

  let gastos = [];

  try {
    gastos = JSON.parse(localStorage.getItem("vida360_gastos")) || [];
  } catch (erro) {
    gastos = [];
  }

  function atualizarFinanceiro() {
    const renda = Number(document.getElementById("renda")?.value) || 0;

    const total = gastos.reduce((soma, gasto) => soma + gasto.valor, 0);

    document.getElementById("mostrar-renda").textContent =
      renda.toFixed(2);

    document.getElementById("mostrar-despesas").textContent =
      total.toFixed(2);

    document.getElementById("saldo").textContent =
      (renda - total).toFixed(2);

    const lista = document.getElementById("lista-gastos");

    if (lista) {
      lista.innerHTML = "";

      gastos.forEach((gasto, indice) => {
        const item = document.createElement("li");
        item.textContent =
          gasto.descricao + " - R$ " + gasto.valor.toFixed(2) + " ";

        const botao = document.createElement("button");
        botao.textContent = "Excluir";

        botao.addEventListener("click", function () {
          gastos.splice(indice, 1);
          salvarGastos();
          atualizarFinanceiro();
        });

        item.appendChild(botao);
        lista.appendChild(item);
      });
    }
  }

  function salvarGastos() {
    localStorage.setItem("vida360_gastos", JSON.stringify(gastos));
  }

  window.adicionarGasto = function () {
    const descricao = document.getElementById("descricao-gasto");
    const valor = document.getElementById("valor-gasto");

    if (!descricao || !valor) return;

    const nomeGasto = descricao.value.trim();
    const valorGasto = Number(valor.value);

    if (!nomeGasto || !Number.isFinite(valorGasto) || valorGasto <= 0) {
      alert("Informe uma descrição e um valor válido.");
      return;
    }

    gastos.push({
      descricao: nomeGasto,
      valor: valorGasto
    });

    salvarGastos();

    descricao.value = "";
    valor.value = "";

    atualizarFinanceiro();
    alert("Despesa adicionada com sucesso!");
  };

  const rendaInput = document.getElementById("renda");

  if (rendaInput) {
    rendaInput.value = localStorage.getItem("vida360_renda") || "";

    rendaInput.addEventListener("input", function () {
      localStorage.setItem("vida360_renda", rendaInput.value);
      atualizarFinanceiro();
    });
  }

  atualizarFinanceiro();

});
