(function () {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const form = byId("solverForm");
  const startInput = byId("startWord");
  const targetInput = byId("targetWord");
  const solveButton = byId("solveButton");
  const sampleButton = byId("sampleButton");
  const swapButton = byId("swapButton");
  const statusLine = byId("statusLine");
  const statusText = byId("statusText");
  const emptyState = byId("emptyState");
  const resultsContent = byId("resultsContent");
  const resultSummary = document.querySelector(".result-summary");
  const resultLabel = byId("resultLabel");
  const resultHeadline = byId("resultHeadline");
  const resultSubline = byId("resultSubline");
  const resultCheck = byId("resultCheck");
  const pathList = byId("pathList");
  const metricsGrid = byId("metricsGrid");
  const compareButton = byId("compareButton");
  const comparisonPanel = byId("comparisonPanel");
  const comparisonGrid = byId("comparisonGrid");
  const comparisonNote = byId("comparisonNote");
  const dictionaryCache = new Map();
  let lastSearch = null;

  function normalizeWord(value) { return value.trim().toLowerCase(); }
  function setStatus(message, state) {
    statusText.textContent = message;
    statusLine.dataset.state = state || "neutral";
  }
  function formatNumber(value) { return Number(value || 0).toLocaleString("en-US"); }
  function formatMilliseconds(value) {
    if (value < 1) return value.toFixed(2) + " ms";
    if (value < 10) return value.toFixed(1) + " ms";
    return Math.round(value).toLocaleString("en-US") + " ms";
  }

  function clearResult() {
    lastSearch = null;
    emptyState.hidden = false;
    resultsContent.hidden = true;
    pathList.replaceChildren();
    metricsGrid.replaceChildren();
    comparisonPanel.hidden = true;
    comparisonGrid.replaceChildren();
    compareButton.setAttribute("aria-expanded", "false");
    compareButton.querySelector("span:first-child").textContent = "Compare with standard BFS";
    compareButton.querySelector("span:last-child").textContent = "＋";
    compareButton.hidden = false;
  }

  async function getDictionary(length) {
    if (dictionaryCache.has(length)) return dictionaryCache.get(length);
    const response = await fetch("dictionaries/" + length + ".txt", { cache: "force-cache" });
    if (!response.ok) throw new Error("The " + length + "-letter dictionary could not be loaded. Please refresh and try again.");
    const text = await response.text();
    const words = new Set(
      text.split(/\r?\n/)
        .map((word) => word.trim().toLowerCase())
        .filter((word) => /^[a-z]{2,12}$/.test(word) && word.length === length)
    );
    if (words.size === 0) throw new Error("The " + length + "-letter dictionary is empty or unavailable.");
    const indexStarted = performance.now();
    const index = window.WordLadderAlgorithms.buildWildcardIndex(words);
    const indexBuildMs = performance.now() - indexStarted;
    const result = { words, index, indexBuildMs, bucketCount: index.size };
    dictionaryCache.set(length, result);
    return result;
  }

  function renderPath(path) {
    pathList.replaceChildren();
    path.forEach((word, index) => {
      const item = document.createElement("li");
      item.className = "path-item";
      const step = document.createElement("span");
      step.className = "path-step-label";
      if (path.length === 1) step.textContent = "START / TARGET";
      else if (index === 0) step.textContent = "START";
      else if (index === path.length - 1) step.textContent = "TARGET";
      else step.textContent = "MOVE " + String(index).padStart(2, "0");

      const letters = document.createElement("span");
      letters.className = "path-letters";
      letters.setAttribute("aria-label", word.toUpperCase());
      for (let position = 0; position < word.length; position += 1) {
        const letter = document.createElement("span");
        const changed = index > 0 && path[index - 1][position] !== word[position];
        letter.className = changed ? "path-letter changed" : "path-letter";
        letter.textContent = word[position].toUpperCase();
        letters.appendChild(letter);
      }
      item.append(step, letters);
      pathList.appendChild(item);
    });
  }

  function addMetric(value, label) {
    const card = document.createElement("div");
    card.className = "metric-card";
    const number = document.createElement("span");
    number.className = "metric-value";
    number.textContent = value;
    const caption = document.createElement("span");
    caption.className = "metric-label";
    caption.textContent = label;
    card.append(number, caption);
    metricsGrid.appendChild(card);
  }

  function renderMetrics(dictionary, result, searchMs) {
    metricsGrid.replaceChildren();
    addMetric(formatNumber(dictionary.words.size), "Words in this length bucket");
    addMetric(formatNumber(result.stats.expandedWords), "Words expanded");
    addMetric(formatNumber(result.stats.patternsScanned), "Patterns scanned");
    addMetric(formatMilliseconds(searchMs), "Search time");

    const totalVisited = (result.stats.forwardVisited || 0) + (result.stats.backwardVisited || 0);
    const detail = document.createElement("p");
    detail.className = "comparison-note";
    detail.textContent = "Index groups: " + formatNumber(dictionary.bucketCount) +
      " · Word states tracked: " + formatNumber(totalVisited) +
      " · Index build: " + formatMilliseconds(dictionary.indexBuildMs);
    metricsGrid.appendChild(detail);
  }

  function renderNoPath(dictionary, result, searchMs, start, target) {
    emptyState.hidden = true;
    resultsContent.hidden = false;
    resultSummary.classList.add("no-path");
    resultLabel.textContent = "NO ROUTE IN THIS WORD LIST";
    resultHeadline.textContent = "No path";
    resultSubline.textContent = start.toUpperCase() + " and " + target.toUpperCase() + " are not connected in this dictionary.";
    resultCheck.textContent = "×";
    pathList.replaceChildren();
    renderMetrics(dictionary, result, searchMs);
    compareButton.hidden = true;
    comparisonPanel.hidden = true;
  }

  function renderSuccess(dictionary, result, searchMs, start, target) {
    emptyState.hidden = true;
    resultsContent.hidden = false;
    resultSummary.classList.remove("no-path");
    resultLabel.textContent = "SHORTEST LADDER FOUND";
    resultHeadline.replaceChildren();
    const moveCount = document.createTextNode(String(result.path.length - 1) + " ");
    const label = document.createElement("span");
    label.textContent = result.path.length - 1 === 1 ? "letter change" : "letter changes";
    resultHeadline.append(moveCount, label);
    resultSubline.textContent = result.path.length + " words from " + start.toUpperCase() + " to " + target.toUpperCase();
    resultCheck.textContent = "✓";
    renderPath(result.path);
    renderMetrics(dictionary, result, searchMs);
    compareButton.hidden = false;
    comparisonPanel.hidden = true;
    comparisonGrid.replaceChildren();
  }

  function addComparisonCell(title, elapsedMs, expandedCount) {
    const cell = document.createElement("div");
    cell.className = "comparison-cell";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const value = document.createElement("span");
    value.textContent = formatNumber(expandedCount);
    const note = document.createElement("small");
    note.textContent = "words expanded · " + formatMilliseconds(elapsedMs);
    cell.append(heading, value, note);
    comparisonGrid.appendChild(cell);
  }

  function runComparison() {
    if (!lastSearch || !lastSearch.result.path) return;
    compareButton.disabled = true;
    compareButton.querySelector("span:first-child").textContent = "Running standard BFS…";
    const started = performance.now();
    const baseline = window.WordLadderAlgorithms.breadthFirstSearch(
      lastSearch.start, lastSearch.target, lastSearch.dictionary.index
    );
    const elapsedMs = performance.now() - started;
    comparisonGrid.replaceChildren();
    addComparisonCell("Bidirectional BFS", lastSearch.searchMs, lastSearch.result.stats.expandedWords);
    addComparisonCell("Standard BFS", elapsedMs, baseline.stats.expandedWords);
    const sameLength = baseline.path && baseline.path.length === lastSearch.result.path.length;
    comparisonNote.textContent = sameLength
      ? "Both searches found a ladder with " + (baseline.path.length - 1) + " moves. The comparison uses the same dictionary and wildcard index; timings can vary between runs and devices."
      : "The baseline search did not return the same path length. Please report this result so the solver can be checked.";
    comparisonPanel.hidden = false;
    compareButton.querySelector("span:first-child").textContent = "Hide comparison";
    compareButton.querySelector("span:last-child").textContent = "−";
    compareButton.disabled = false;
    compareButton.setAttribute("aria-expanded", "true");
  }

  async function solve(event) {
    if (event) event.preventDefault();
    const start = normalizeWord(startInput.value);
    const target = normalizeWord(targetInput.value);
    startInput.value = start.toUpperCase();
    targetInput.value = target.toUpperCase();
    clearResult();

    if (!/^[a-z]{2,12}$/.test(start) || !/^[a-z]{2,12}$/.test(target)) {
      setStatus("Use English letters only. Word lengths must be between 2 and 12.", "error");
      return;
    }
    if (start.length !== target.length) {
      setStatus("The two words must have the same number of letters. Their actual letters do not need to match.", "error");
      return;
    }

    solveButton.disabled = true;
    solveButton.querySelector("span:first-child").textContent = "Preparing dictionary…";
    setStatus("Loading the " + start.length + "-letter word list…", "loading");
    try {
      const dictionary = await getDictionary(start.length);
      if (!dictionary.words.has(start)) {
        throw new Error('"' + start.toUpperCase() + '" is not included in this word list. Try a more common dictionary word.');
      }
      if (!dictionary.words.has(target)) {
        throw new Error('"' + target.toUpperCase() + '" is not included in this word list. Try a more common dictionary word.');
      }
      setStatus("Searching from both ends and expanding the smaller frontier…", "loading");
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const searchStarted = performance.now();
      const result = window.WordLadderAlgorithms.bidirectionalSearch(start, target, dictionary.index);
      const searchMs = performance.now() - searchStarted;
      lastSearch = { start, target, dictionary, result, searchMs };

      if (!result.path) {
        renderNoPath(dictionary, result, searchMs, start, target);
        setStatus("No ladder was found in this dictionary. The search has safely exhausted the reachable words.", "error");
      } else {
        renderSuccess(dictionary, result, searchMs, start, target);
        setStatus("Shortest path found: " + (result.path.length - 1) + " letter changes.", "success");
      }
    } catch (error) {
      clearResult();
      setStatus(error && error.message ? error.message : "Something went wrong while solving this ladder.", "error");
    } finally {
      solveButton.disabled = false;
      solveButton.querySelector("span:first-child").textContent = "Find the shortest ladder";
    }
  }

  form.addEventListener("submit", solve);
  swapButton.addEventListener("click", function () {
    const currentStart = startInput.value;
    startInput.value = targetInput.value;
    targetInput.value = currentStart;
    startInput.focus();
  });
  sampleButton.addEventListener("click", function () {
    startInput.value = "WHITE";
    targetInput.value = "BLACK";
    solve();
  });
  compareButton.addEventListener("click", function () {
    if (comparisonPanel.hidden) {
      runComparison();
    } else {
      comparisonPanel.hidden = true;
      compareButton.querySelector("span:first-child").textContent = "Compare with standard BFS";
      compareButton.querySelector("span:last-child").textContent = "＋";
      compareButton.setAttribute("aria-expanded", "false");
    }
  });
  [startInput, targetInput].forEach(function (input) {
    input.addEventListener("input", function () {
      input.value = input.value.replace(/[^a-z]/gi, "").slice(0, 12).toUpperCase();
    });
  });
})();