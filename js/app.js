let automaton = new LexicalAutomaton()

const wordInput = document.getElementById("word-input")
const wordList = document.getElementById("word-list")
const statesCount = document.getElementById("states-count")
const tokenInput = document.getElementById("token-input")
const bufferElement = document.getElementById("buffer")
const stateElement = document.getElementById("state")
const finalElement = document.getElementById("final")
const resultElement = document.getElementById("result")

document.getElementById("word-form").addEventListener("submit", (event) => {
  event.preventDefault()

  const result = automaton.addWord(wordInput.value.trim())
  if (result.error) return

  wordInput.value = ""
  renderWords(result.words)
  statesCount.textContent = result.statesCount
  renderGraph(automaton)
})

tokenInput.addEventListener("keydown", (event) => {
  const key = event.key

  if (key === "Backspace") {
    event.preventDefault()
    const token = tokenInput.value.slice(0, -1) // pega da posição 0 até a última -1
    updateTypingUI(automaton.reprocessToken(token))
    tokenInput.value = token
    return
  }

  if (key === " " || key === "Spacebar") {
    event.preventDefault()
    handleChar(" ")
    return
  }

  if (key.length === 1 && /^[a-zA-Z]$/.test(key)) {
    event.preventDefault()
    handleChar(key.toLowerCase())
    return
  }

  if (key.length === 1) event.preventDefault() // se passou por todas as condições anteriores, então é um caractere inválido
})

document.getElementById("reset-btn").addEventListener("click", () => {
  automaton = new LexicalAutomaton()
  const snap = automaton.snapshot()

  renderWords(snap.words)
  statesCount.textContent = snap.statesCount
  tokenInput.value = ""
  resetStatusPanel()
  renderGraph(automaton)
})

function handleChar(char) {
  const data = automaton.processChar(char)
  if (data.ignored) return

  if (data.finalized) {
    resultElement.textContent = data.accepted
      ? `RECONHECIDO: "${data.token}"`
      : `REJEITADO: "${data.token}"`
    resultElement.className = data.accepted ? "result accepted" : "result rejected"
    tokenInput.value = ""
    bufferElement.textContent = "—"
    stateElement.textContent = "q0"
    finalElement.textContent = "nao"
    renderGraph(automaton, "q0")
    return
  }

  updateTypingUI(data)
  tokenInput.value = data.buffer
}

function updateTypingUI(data) {
  bufferElement.textContent = data.buffer || "—"
  stateElement.textContent = data.state
  finalElement.textContent = data.final ? "sim" : "nao"

  if (data.rejectedInProgress) {
    resultElement.textContent = "prefixo invalido (q_trap)"
    resultElement.className = "result rejected"
  }

  renderGraph(automaton, data.state)
}

function resetStatusPanel() {
  bufferElement.textContent = "—"
  stateElement.textContent = "q0"
  finalElement.textContent = "nao"
  resultElement.textContent = "—"
  resultElement.className = "result"
}

function renderWords(words) { // renderiza a lista de palavras
  wordList.innerHTML = words.map((word) => `<li>${word}</li>`).join("")
}

renderWords(automaton.getWords())
statesCount.textContent = automaton.snapshot().statesCount
renderGraph(automaton)
