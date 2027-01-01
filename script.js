
// =================================
// VIDA 360 - SISTEMA PRINCIPAL
// =================================

// Navegação entre áreas
function abrirInicio() {
  document.getElementById("inicio")?.scrollIntoView({
    behavior: "smooth"
  });
}

function abrirArea(area) {
  const elemento = document.getElementById(area);

  if (elemento) {
    elemento.scrollIntoView({
      behavior: "smooth"
    });
  } else {
    alert("Área ainda não disponível: " + area);
  }
}

// =================================
// PERFIL DO USUÁRIO
// =================================

function salvarPerfil() {
  const perfil = {
    nome: document.getElementById("perfilNome")?.value.trim(),
    idade: document.getElementById("perfilIdade")?.value,
    profissao: document.getElementById("perfilProfissao")?.value.trim(),
    objetivo: document.getElementById("perfilObjetivo")?.value.trim()
  };

  if (!perfil.nome) {
    alert("Digite seu nome antes de salvar.");
    return;
  }

  localStorage.setItem("vida360_perfil", JSON.stringify(perfil));

  alert("Seu perfil foi salvo com sucesso! 🎉");
}

// Carregar perfil salvo
function carregarPerfil() {
  const dados = localStorage.getItem("vida360_perfil");

  if (!dados) return;

  const perfil = JSON.parse(dados);

  document.getElementById("perfilNome").value = perfil.nome || "";
  document.getElementById("perfilIdade").value = perfil.idade || "";
  document.getElementById("perfilProfissao").value = perfil.profissao || "";
  document.getElementById("perfilObjetivo").value = perfil.objetivo || "";
}

// =================================
// AVISOS
// =================================

function mostrarAviso(area) {
  alert(
    "Bem-vindo ao VIDA 360!\n\n" +
    "Você abriu a área: " + area
  );
}

// Inicialização
document.addEventListener("DOMContentLoaded", carregarPerfil);
