
document.addEventListener("DOMContentLoaded", function () {

  // ELEMENTOS DO PERFIL
  const formulario = document.getElementById("perfil-form");
  const nome = document.getElementById("nome");
  const idade = document.getElementById("idade");
  const profissao = document.getElementById("profissao");
  const objetivo = document.getElementById("objetivo");
  const mensagem = document.getElementById("mensagem");

  // CARREGAR PERFIL SALVO
  function carregarPerfil() {
    const dados = localStorage.getItem("vida360_perfil");

    if (dados) {
      const perfil = JSON.parse(dados);

      nome.value = perfil.nome || "";
      idade.value = perfil.idade || "";
      profissao.value = perfil.profissao || "";
      objetivo.value = perfil.objetivo || "";
    }
  }

  // SALVAR PERFIL
  if (formulario) {
    formulario.addEventListener("submit", function (evento) {

      evento.preventDefault();

      const perfil = {
        nome: nome.value,
        idade: idade.value,
        profissao: profissao.value,
        objetivo: objetivo.value
      };

      localStorage.setItem(
        "vida360_perfil",
        JSON.stringify(perfil)
      );

      if (mensagem) {
        mensagem.textContent =
          "✅ Perfil salvo com sucesso!";
      }

    });
  }

  // RECUPERAR INFORMAÇÕES AO ABRIR
  carregarPerfil();

});

// NAVEGAÇÃO
function mostrarAviso(area) {
  alert("Bem-vindo ao VIDA 360!\n\nVocê abriu a área: " + area);
}

function abrirInicio() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
} 
