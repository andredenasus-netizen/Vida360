
document.addEventListener("DOMContentLoaded", function () {

  // =================================
  // VIDA 360 - PERFIL
  // =================================

  const formulario = document.getElementById("perfil-form");

  const nome = document.getElementById("nome");
  const idade = document.getElementById("idade");
  const profissao = document.getElementById("profissao");
  const objetivo = document.getElementById("objetivo");
  const mensagem = document.getElementById("mensagem-perfil");

  // Carregar perfil salvo
  function carregarPerfil() {
    const dados = localStorage.getItem("vida360_perfil");

    if (!dados) return;

    try {
      const perfil = JSON.parse(dados);

      nome.value = perfil.nome || "";
      idade.value = perfil.idade || "";
      profissao.value = perfil.profissao || "";
      objetivo.value = perfil.objetivo || "";

    } catch (erro) {
      console.error("Erro ao carregar perfil:", erro);
    }
  }

  // Salvar perfil
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const perfil = {
      nome: nome.value.trim(),
      idade: idade.value,
      profissao: profissao.value.trim(),
      objetivo: objetivo.value.trim()
    };

    if (!perfil.nome) {
      mensagem.textContent = "Digite seu nome para continuar.";
      return;
    }

    localStorage.setItem(
      "vida360_perfil",
      JSON.stringify(perfil)
    );

    mensagem.textContent = "✅ Perfil salvo com sucesso!";

  });

  carregarPerfil();

  // =================================
  // NAVEGAÇÃO
  // =================================

  window.abrirInicio = function () {
    document.getElementById("inicio").scrollIntoView({
      behavior: "smooth"
    });
  };

  // =================================
  // AVISOS
  // =================================

  window.mostrarAviso = function (area) {
    alert(
      "Bem-vindo ao VIDA 360!\n\n" +
      "Você abriu a área: " + area
    );
  };

});
