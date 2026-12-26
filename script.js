// Verificador de força de senhas — 100% client-side.
// Nenhuma senha é enviada, salva ou registrada: tudo acontece nesta página.

const COMUNS = [
  "123456", "123456789", "12345", "12345678", "qwerty", "password",
  "senha", "senha123", "admin", "letmein", "abc123", "111111",
  "123123", "iloveyou", "brasil", "futebol", "flamengo", "corinthians",
];

function temSequencia(senha) {
  const s = senha.toLowerCase();
  if (/(.)\1\1/.test(s)) return true; // aaa, 111…
  const sequencias = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  return sequencias.some((seq) => {
    for (let i = 0; i + 3 <= seq.length; i++) {
      if (s.includes(seq.slice(i, i + 3))) return true;
    }
    return false;
  });
}

// Estimativa simples de entropia (bits): comprimento × log2(tamanho do alfabeto usado)
function entropia(senha) {
  let alfabeto = 0;
  if (/[a-z]/.test(senha)) alfabeto += 26;
  if (/[A-Z]/.test(senha)) alfabeto += 26;
  if (/[0-9]/.test(senha)) alfabeto += 10;
  if (/[^A-Za-z0-9]/.test(senha)) alfabeto += 33;
  if (!alfabeto) return 0;
  return Math.round(senha.length * Math.log2(alfabeto));
}

function analisar(senha) {
  const checks = {
    tamanho: senha.length >= 12,
    maiuscula: /[A-Z]/.test(senha),
    minuscula: /[a-z]/.test(senha),
    numero: /[0-9]/.test(senha),
    simbolo: /[^A-Za-z0-9]/.test(senha),
    comum: senha.length > 0 && !COMUNS.includes(senha.toLowerCase()),
    repeticao: senha.length > 0 && !temSequencia(senha),
  };
  const bits = entropia(senha);
  let nivel = 0; // 0 vazia · 1 fraca · 2 média · 3 boa · 4 forte
  if (senha.length > 0) {
    nivel = 1;
    if (bits >= 40 && checks.comum) nivel = 2;
    if (bits >= 60 && checks.comum && checks.repeticao) nivel = 3;
    if (bits >= 80 && checks.comum && checks.repeticao && checks.tamanho) nivel = 4;
    if (!checks.comum) nivel = 1;
  }
  return { checks, bits, nivel };
}

const NIVEIS = [
  { rotulo: "Comece a digitar para ver a análise.", largura: "0%", cor: "transparent" },
  { rotulo: "Fraca — fácil de adivinhar ou quebrar.", largura: "25%", cor: "var(--fraca)" },
  { rotulo: "Média — melhor, mas ainda dá para reforçar.", largura: "50%", cor: "var(--media)" },
  { rotulo: "Boa — resistente para o uso do dia a dia.", largura: "75%", cor: "var(--boa)" },
  { rotulo: "Forte — excelente! Só não reutilize em outra conta.", largura: "100%", cor: "var(--forte)" },
];

if (typeof document !== "undefined") {
  const input = document.getElementById("senha");
  const barra = document.getElementById("barra");
  const resultado = document.getElementById("resultado");
  const botao = document.getElementById("mostrar");

  input.addEventListener("input", () => {
    const { checks, bits, nivel } = analisar(input.value);
    for (const [chave, ok] of Object.entries(checks)) {
      document.getElementById("c-" + chave).classList.toggle("ok", ok);
    }
    const info = NIVEIS[nivel];
    barra.style.width = info.largura;
    barra.style.background = info.cor;
    resultado.textContent = nivel === 0
      ? info.rotulo
      : `${info.rotulo} (entropia estimada: ~${bits} bits)`;
  });

  botao.addEventListener("click", () => {
    const mostrar = input.type === "password";
    input.type = mostrar ? "text" : "password";
    botao.textContent = mostrar ? "Ocultar" : "Mostrar";
    botao.setAttribute("aria-pressed", String(mostrar));
    input.focus();
  });
}

if (typeof module !== "undefined") module.exports = { analisar, entropia, temSequencia };
