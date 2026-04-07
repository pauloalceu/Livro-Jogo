let player = { 
  vida: 10, 
  ataque: 3, 
  sorte: 0,
  inventario: [],
  flags: {}
};

const items = {
  pocao: {
    nome: "Poção",
    usar: () => {
      player.vida += 5;
      //alert("Curou 5 de vida!");
    }
  },
  chave: {
    nome: "Chave"
  }
};

const story = {

  inicio: {
    text: "01 - Você chega à entrada de uma antiga caverna. Dizem que um artefato poderoso está escondido lá dentro.",
    image: "img/caverna.jpg",
    choices: [
      { text: "33 - Entrar na caverna", next: "entrada" },
      { text: "04 - Ir embora", next: "covarde" }
    ]
  },

  covarde: {
    text: "04 - Você decide que sua vida vale mais que o perigo. Mas sempre se perguntará o que havia lá dentro...",
    image: "img/floresta.jpg",
    choices: [
	        { text: "01 - Recomeçar",  action: () => resetPlayer(), next: "inicio" }
    ]
  },

  entrada: {
    text: "33 - O interior é escuro e úmido. Você vê um baú e um corredor.",
    image: "img/caverna_interior.jpg",
    choices: [
      { text: "07 - Abrir o baú", next: "bau" },
      { text: "85 - Seguir pelo corredor", next: "corredor" }
    ]
  },
  
bau: {
  text: "07 - Dentro do baú você encontra uma poção e uma chave enferrujada.",
  image: "img/bau.jpg",
  action: () => {
    if (!player.flags.bauAberto) {
      player.inventario.push("pocao");
      player.inventario.push("chave");
      player.flags.bauAberto = true;
      //alert("Você pegou os itens!");
    } else {
      alert("O baú está vazio.");
    }
  },
  choices: [
    { text: "Voltar", next: "entrada" }
  ]
},

  corredor: {
    text: "85 - Você avança pelo corredor e encontra um goblin hostil!",
    image: "img/goblin.jpg",
    combat: { inimigo: "goblin", vida: 8, ataque: 2 },
    choices: [
      { text: "17 - Continuar", next: "porta" }
    ]
  },

  porta: {
    text: "17 - Uma porta trancada bloqueia seu caminho.",
    image: "img/porta.jpg",
    choices: [
      {
        text: "21 - Usar chave",
        condition: () => player.inventario.includes("chave"),
        action: () => { player.flags.portaAberta = true; removeItem("chave"); },
        next: "sala_tesouro"
      },
      {
        text: "21 ou 09 - Arrombar (teste de força)",
        test: "ataque",
        dificuldade: 5,
        success: "sala_tesouro",
        fail: "queda"
      },
      { text: "33 - Voltar", next: "entrada" }
    ]
  },

  queda: {
    text: "09 - Ao tentar arrombar, o chão cede! Você cai e perde 5 de vida.",
    image: "img/queda.jpg",
    action: () => player.vida -= 5,
    choices: [
      { text: "33 - Se levantar", next: "entrada" }
    ]
  },

  sala_tesouro: {
    text: "21 - Você entra em uma sala enorme com um altar brilhante. Mas algo está errado...",
    image: "img/altar.jpg",
    choices: [
      { text: "44 - Pegar o artefato", next: "boss" },
      { text: "05 - Investigar a sala", next: "segredo" }
    ]
  },

  segredo: {
    text: "05 - Você encontra uma runa mágica que aumenta sua sorte!",
    image: "img/runa.jpg",
    action: () => player.sorte += 2,
    choices: [
      { text: "44 - Agora pegar o artefato", next: "boss" }
    ]
  },

  boss: {
    text: "44 - Um guardião sombrio emerge das sombras!",
    image: "img/boss.jpg",
    combat: { inimigo: "guardiao", vida: 12, ataque: 4 },
    choices: [
      { text: "09 - Enfrentar o Chefão", next: "chefao" }
    ]
  },

  chefao: {
    text: "09 - Com o guardião derrotado, você pega o artefato. Seu poder é imenso!",
    image: "img/tesouro.jpg",
    choices: [
      {
        text: "16 - Usar o poder para o bem",
        next: "final_bom"
      },
      {
        text: "14 - Usar o poder para dominar tudo",
        next: "final_mau"
      }
    ]
  },

  final_bom: {
    text: "16 - Você se torna um herói lendário, lembrado por gerações.",
    image: "img/heroi.jpg",
    choices: [
      { text: "01 - Jogar novamente",  action: () => resetPlayer(), next: "inicio" }
    ]
  },

  final_mau: {
    text: "14 - O poder corrompe sua alma. Você se torna um tirano temido.",
    image: "img/vilao.jpg",
    choices: [
      { text: "01 - Recomeçar",   action: () => resetPlayer(), next: "inicio" }
    ]
  }

};





// ================= SISTEMA =================

function removeItem(item) {
  const index = player.inventario.indexOf(item);
  if (index !== -1) {
    player.inventario.splice(index, 1);
  }
}

function resetPlayer() {
  player = { 
    vida: 10, 
    ataque: 3, 
    sorte: 0,
    inventario: [],
    flags: {}
  };
  salvar();
}

function salvar() {
  localStorage.setItem("save", JSON.stringify(player));
}

function carregar() {
  const save = localStorage.getItem("save");
  if (save) player = JSON.parse(save);
}

function rolarDado() {
  return Math.floor(Math.random() * 6) + 1;
}

function combate(data) {
  let inimigoVida = data.vida;

  while (player.vida > 0 && inimigoVida > 0) {
    inimigoVida -= player.ataque + rolarDado();

    if (inimigoVida > 0) {
      player.vida -= data.ataque + rolarDado();
    }
  }

  if (inimigoVida <= 0) {
    alert("Você venceu!");
  } else {
    alert("Você perdeu!");
  }
}

function teste(atributo, dificuldade, success, fail) {
  const roll = rolarDado();
  const total = (player[atributo] || 0) + roll;

  if (total >= dificuldade) {
    showScene(success);
  } else {
    showScene(fail);
  }
}

function updateUI() {
  document.getElementById("status").innerText =
    `❤️ Vida: ${player.vida} | ⚔️ Ataque: ${player.ataque} | 🍀 Sorte: ${player.sorte}`;

  const inv = document.getElementById("inventory");
  inv.innerHTML = "";

  player.inventario.forEach((itemKey, i) => {
    const li = document.createElement("li");
    const item = items[itemKey];

    const btn = document.createElement("button");
    btn.innerText = item.nome;

    btn.onclick = () => {
      item.usar();
      player.inventario.splice(i, 1); // remove após uso
      updateUI();
      salvar();
    };

    li.appendChild(btn);
    inv.appendChild(li);
  });
}

function showScene(key) {
  const scene = story[key];

  if (!scene) {
    console.error("Cena não encontrada:", key);
    return;
  }

  document.getElementById("sceneImage").src = scene.image || "";

  if (scene.action) scene.action();

  if (scene.combat) combate(scene.combat);

if (player.vida <= 0) {
  updateUI();
  document.getElementById("text").innerText = "💀 Você morreu!";
  document.getElementById("choices").innerHTML = `
    <button onclick="resetPlayer(); showScene('inicio')">
      Recomeçar
    </button>
  `;
  return;
}

  document.getElementById("text").innerText = scene.text;

  const choicesDiv = document.getElementById("choices");
  choicesDiv.innerHTML = "";

  scene.choices
    .filter(choice => !choice.condition || choice.condition())
    .forEach(choice => {
      const btn = document.createElement("button");
      btn.innerText = choice.text;

      btn.onclick = () => {
        if (choice.action) choice.action();

        if (choice.test) {
          teste(choice.test, choice.dificuldade, choice.success, choice.fail);
        } else {
          showScene(choice.next);
        }

        salvar();
      };

      choicesDiv.appendChild(btn);
    });

  updateUI();
}

// INIT
carregar();
showScene("inicio");