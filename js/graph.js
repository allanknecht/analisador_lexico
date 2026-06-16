const graphContainer = document.getElementById("graph-states")

if (window.mermaid) {
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: {
      darkMode: true,
      background: "transparent",
      primaryColor: "#1e293b",
      primaryTextColor: "#e8eef7",
      primaryBorderColor: "#475569",
      secondaryColor: "#121a27",
      tertiaryColor: "#0f172a",
      lineColor: "#64748b",
      textColor: "#e8eef7",
      mainBkg: "#1e293b",
      nodeBorder: "#475569",
      clusterBkg: "#182233",
      titleColor: "#e8eef7",
      edgeLabelBackground: "#182233",
      fontFamily: "Segoe UI, system-ui, sans-serif",
    },
    flowchart: { curve: "basis", padding: 20, htmlLabels: false },
  })
}

function buildMermaidSource(automaton, currentState) { // cria cada linha do texto do grafo que o mermaid precisa
  const states = automaton.states
  const lines = []
  lines.push("flowchart LR")

  // 1- Cria cada estado no diagrama
  for (const stateId in states) {
    const state = states[stateId]

    if (stateId === "q_trap") {
      lines.push("  " + stateId + "[" + stateId + "]")
    } else if (state.final === true) {
      lines.push("  " + stateId + "((" + stateId + "))")
    } else {
      lines.push("  " + stateId + "(" + stateId + ")")
    }
  }

  // 2 -  Cria cada seta (transicao) entre estados - fromID eh o estado de origem e toID é o estado de destino--
  for (const fromId in states) {
    const state = states[fromId]
    const transitions = state.transitions

    for (const char in transitions) {
      const toId = transitions[char]
      lines.push('  ' + fromId + ' -->|"' + char + '"| ' + toId)
    }
  }

  // 3 - Estilos dos estados (tema escuro)
  for (const stateId in states) {
    const state = states[stateId]

    if (stateId === "q_trap") {
      lines.push(
        "  style " + stateId + " fill:#2a1215,stroke:#f87171,color:#fca5a5,stroke-width:2px",
      )
    } else if (state.final === true) {
      lines.push(
        "  style " + stateId + " fill:#0f2419,stroke:#4ade80,color:#86efac,stroke-width:2px",
      )
    } else {
      lines.push(
        "  style " + stateId + " fill:#1e293b,stroke:#475569,color:#e8eef7,stroke-width:1.5px",
      )
    }
  }

  // 4 - Destaca o estado atual enquanto é digitado
  if (states[currentState]) {
    lines.push(
      "  style " + currentState + " fill:#0c2d3a,stroke:#22d3ee,color:#67e8f9,stroke-width:3px",
    )
  }

  lines.push("  linkStyle default background:transparent")

  return lines.join("\n")
}







async function renderGraph(automaton, currentState = automaton.current) {
  if (Object.keys(automaton.states).length <= 2 && automaton.words.length === 0) {
    graphContainer.innerHTML =
      '<p class="graph-empty">Adicione palavras para ver os estados e transições.</p>'
    return
  }

  if (!window.mermaid) { //só pra caso o CDN não esteja funcionando ou esteja sem internet
    graphContainer.innerHTML =
      '<p class="graph-empty">Biblioteca de grafo indisponivel .</p>'
    return
  }

  const mermaidText = buildMermaidSource(automaton, currentState)

  try {
    const result = await mermaid.render("automaton-graph", mermaidText)
    const svg = result.svg
    graphContainer.innerHTML = svg
  } catch (error) {
    graphContainer.innerHTML =
      '<p class="graph-empty">Nao foi possivel desenhar o grafo.</p>'
    console.error(error)
  }
}
