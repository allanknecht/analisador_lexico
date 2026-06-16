class LexicalAutomaton {
  constructor() {
    // construção: grafo de estados e vocabulário
    this.states = {
      q0: { id: "q0", transitions: {}, final: false },
      q_trap: { id: "q_trap", transitions: {}, final: false }
    }
    this.words = []

    // reconhecimento: sessão de digitação em andamento
    this.current = "q0"
    this.buffer = ""
  }

  // --- Construção do autômato (cadastro de palavras) ---

  addWord(word) {
    const normalized = word.toLowerCase().replace(/[^a-z]/g, "")
    if (!normalized) return { error: "Use apenas letras minusculas (a-z)." }

    let stateId = "q0"
    for (const char of normalized) {
      const transitions = this.states[stateId].transitions
      if (!transitions[char]) transitions[char] = this.createState()
      stateId = transitions[char]
    }

    this.states[stateId].final = true
    if (!this.words.includes(normalized)) this.words.push(normalized)

    return {
      word: normalized,
      words: this.getWords(),
      statesCount: Object.keys(this.states).length
    }
  }

  createState() {
    const id = `q${Object.keys(this.states).length - 1}`
    this.states[id] = { id, transitions: {}, final: false }
    return id
  }

  getWords() {
    return [...this.words].sort()
  }

  // --- Reconhecimento de tokens (teste de digitação) ---

  processChar(char) {
    if (char === " ") return this.finalize()
    if (!/^[a-z]$/.test(char)) return { ignored: true }

    this.buffer += char

    if (this.current === "q_trap") {
      return this.typingStatus({ rejectedInProgress: true })
    }

    const nextState = this.states[this.current].transitions[char]
    this.current = nextState || "q_trap"

    return this.typingStatus()
  }

  typingStatus({ rejectedInProgress = false } = {}) {
    return {
      state: this.current,
      buffer: this.buffer,
      final: this.states[this.current].final,
      rejectedInProgress: rejectedInProgress || this.current === "q_trap"
    }
  }

  finalize() {
    const accepted = this.current !== "q_trap" && this.states[this.current].final
    const result = {
      finalized: true, // token finalizado (digitou espaço)
      accepted, // token aceito ou rejeitado
      token: this.buffer,
      state: this.current
    }
    this.resetTyping()
    return result
  }

  resetTyping() {
    this.current = "q0"
    this.buffer = ""
  }

  reprocessToken(text) {
    this.resetTyping()
    const normalized = text.toLowerCase().replace(/[^a-z]/g, "")
    for (const char of normalized) this.processChar(char)
    return this.typingStatus()
  }

  // --- Geral (visão do autômato + digitação) ---

  snapshot() {
    return {
      words: this.getWords(),
      state: this.current,
      buffer: this.buffer,
      final: this.states[this.current].final,
      statesCount: Object.keys(this.states).length
    }
  }
}
