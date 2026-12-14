
let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
let editando = null;

const formulario = document.getElementById("formTarefa");
const titulo = document.getElementById("titulo");
const descricao = document.getElementById("descricao");
const prioridade = document.getElementById("prioridade");
const prazo = document.getElementById("prazo");

function salvar() {
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

function limpar() {
  formulario.reset();
  editando = null;
  document.getElementById("tituloFormulario").textContent = "Cadastrar tarefa";
  document.getElementById("botaoSalvar").textContent = "Adicionar tarefa";
  document.getElementById("botaoCancelar").classList.add("escondido");
}

document.getElementById("botaoCancelar").onclick = limpar;

formulario.onsubmit = function(evento) {
  evento.preventDefault();

  let tarefa = {
    titulo: titulo.value,
    descricao: descricao.value,
    prioridade: prioridade.value,
    prazo: prazo.value
  };

  if (editando !== null) {
    let atual = tarefas.find(t => t.id === editando);
    Object.assign(atual, tarefa);
  } else {
    tarefa.id = Date.now();
    tarefa.situacao = "a-fazer";
    tarefas.push(tarefa);
  }

  salvar();
  mostrarTarefas();
  limpar();
};

function mostrarTarefas() {
  let colunas = ["a-fazer", "em-andamento", "concluida"];
  let listas = ["listaAFazer", "listaAndamento", "listaConcluidas"];

  for (let i = 0; i < colunas.length; i++) {
    document.getElementById(listas[i]).innerHTML = "";

    let tarefasDaColuna = tarefas.filter(t => t.situacao === colunas[i]);

    tarefasDaColuna.forEach(t => {
      let cartao = document.createElement("div");
      cartao.className = "cartao prioridade-" + t.prioridade;

      cartao.innerHTML = `
        <h3>${t.titulo}</h3>
        <p>${t.descricao}</p>
        <p>Prioridade: ${t.prioridade}</p>
        <p>Prazo: ${t.prazo}</p>
        <button onclick="editar(${t.id})">Editar</button>
        <button onclick="mover(${t.id})">Avançar</button>
        <button onclick="excluir(${t.id})">Excluir</button>
      `;

      document.getElementById(listas[i]).appendChild(cartao);
    });

    document.getElementById(
      ["totalAFazer", "totalAndamento", "totalConcluidas"][i]
    ).textContent = tarefasDaColuna.length;
  }

  atualizarGrafico();
}

function editar(id) {
  let t = tarefas.find(t => t.id === id);

  titulo.value = t.titulo;
  descricao.value = t.descricao;
  prioridade.value = t.prioridade;
  prazo.value = t.prazo;

  editando = id;

  document.getElementById("tituloFormulario").textContent = "Editar tarefa";
  document.getElementById("botaoSalvar").textContent = "Salvar alterações";
  document.getElementById("botaoCancelar").classList.remove("escondido");
}

function excluir(id) {
  if (confirm("Deseja excluir esta tarefa?")) {
    tarefas = tarefas.filter(t => t.id !== id);
    salvar();
    mostrarTarefas();
    if (editando === id) limpar();
  }
}

function mover(id) {
  let t = tarefas.find(t => t.id === id);

  if (t.situacao === "a-fazer") {
    t.situacao = "em-andamento";
  } else if (t.situacao === "em-andamento") {
    t.situacao = "concluida";
  } else {
    t.situacao = "a-fazer";
  }

  salvar();
  mostrarTarefas();
}

function atualizarGrafico() {
  let valores = [
    tarefas.filter(t => t.situacao === "a-fazer").length,
    tarefas.filter(t => t.situacao === "em-andamento").length,
    tarefas.filter(t => t.situacao === "concluida").length
  ];

  if (window.grafico) window.grafico.destroy();

  window.grafico = new Chart(document.getElementById("graficoTarefas"), {
    type: "pie",
    data: {
      labels: ["A fazer", "Em andamento", "Concluídas"],
      datasets: [{
        data: valores,
        backgroundColor: ["#5b8def", "#e6a23c", "#35a879"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

mostrarTarefas();