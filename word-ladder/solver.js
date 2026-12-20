(function () {
  "use strict";

  function buildWildcardIndex(words) {
    const index = new Map();
    for (const word of words) {
      for (let position = 0; position < word.length; position += 1) {
        const pattern = word.slice(0, position) + "*" + word.slice(position + 1);
        let bucket = index.get(pattern);
        if (!bucket) {
          bucket = [];
          index.set(pattern, bucket);
        }
        bucket.push(word);
      }
    }
    return index;
  }

  function pathToRoot(parentMap, word) {
    const path = [];
    let current = word;
    while (current !== null && current !== undefined) {
      path.push(current);
      current = parentMap.get(current);
    }
    return path.reverse();
  }

  function pathToTarget(parentMap, word) {
    const path = [];
    let current = word;
    while (current !== null && current !== undefined) {
      path.push(current);
      current = parentMap.get(current);
    }
    return path;
  }

  function bidirectionalSearch(start, target, index) {
    if (start === target) {
      return { path: [start], stats: { expandedWords: 0, patternsScanned: 0, neighborChecks: 0, forwardVisited: 1, backwardVisited: 1 } };
    }

    const forwardParent = new Map([[start, null]]);
    const backwardParent = new Map([[target, null]]);
    const forwardDistance = new Map([[start, 0]]);
    const backwardDistance = new Map([[target, 0]]);
    let forwardFrontier = [start];
    let backwardFrontier = [target];
    let forwardDepth = 0;
    let backwardDepth = 0;
    const forwardPatterns = new Set();
    const backwardPatterns = new Set();
    let bestMoves = Infinity;
    let meetingEdge = null;
    const stats = { expandedWords: 0, patternsScanned: 0, neighborChecks: 0 };

    while (forwardFrontier.length > 0 && backwardFrontier.length > 0) {
      const expandForward = forwardFrontier.length <= backwardFrontier.length;
      const frontier = expandForward ? forwardFrontier : backwardFrontier;
      const parentMap = expandForward ? forwardParent : backwardParent;
      const distanceMap = expandForward ? forwardDistance : backwardDistance;
      const oppositeDistanceMap = expandForward ? backwardDistance : forwardDistance;
      const scannedPatterns = expandForward ? forwardPatterns : backwardPatterns;
      const nextFrontier = [];

      for (const word of frontier) {
        stats.expandedWords += 1;
        const currentDistance = distanceMap.get(word);
        for (let position = 0; position < word.length; position += 1) {
          const pattern = word.slice(0, position) + "*" + word.slice(position + 1);
          if (scannedPatterns.has(pattern)) continue;
          scannedPatterns.add(pattern);
          stats.patternsScanned += 1;

          const bucket = index.get(pattern) || [];
          for (const neighbor of bucket) {
            stats.neighborChecks += 1;
            if (neighbor === word) continue;

            const oppositeDistance = oppositeDistanceMap.get(neighbor);
            if (oppositeDistance !== undefined) {
              const candidateMoves = currentDistance + 1 + oppositeDistance;
              if (candidateMoves < bestMoves) {
                bestMoves = candidateMoves;
                meetingEdge = expandForward
                  ? { left: word, right: neighbor }
                  : { left: neighbor, right: word };
              }
            }

            if (!distanceMap.has(neighbor)) {
              distanceMap.set(neighbor, currentDistance + 1);
              parentMap.set(neighbor, word);
              nextFrontier.push(neighbor);
            }
          }
        }
      }

      if (expandForward) {
        forwardFrontier = nextFrontier;
        forwardDepth += 1;
      } else {
        backwardFrontier = nextFrontier;
        backwardDepth += 1;
      }

      // Finish full layers and stop only when no shorter unexplored route can remain.
      if (bestMoves !== Infinity && bestMoves <= forwardDepth + backwardDepth + 1) break;
    }

    if (!meetingEdge) {
      return { path: null, stats: { ...stats, forwardVisited: forwardDistance.size, backwardVisited: backwardDistance.size } };
    }

    const leftPath = pathToRoot(forwardParent, meetingEdge.left);
    const rightPath = pathToTarget(backwardParent, meetingEdge.right);
    return {
      path: leftPath.concat(rightPath),
      stats: { ...stats, forwardVisited: forwardDistance.size, backwardVisited: backwardDistance.size }
    };
  }

  function breadthFirstSearch(start, target, index) {
    if (start === target) {
      return { path: [start], stats: { expandedWords: 0, patternsScanned: 0, neighborChecks: 0, visitedWords: 1 } };
    }
    const parentMap = new Map([[start, null]]);
    const distanceMap = new Map([[start, 0]]);
    const queue = [start];
    const scannedPatterns = new Set();
    let head = 0;
    let found = false;
    const stats = { expandedWords: 0, patternsScanned: 0, neighborChecks: 0 };

    while (head < queue.length && !found) {
      const word = queue[head];
      head += 1;
      stats.expandedWords += 1;
      for (let position = 0; position < word.length && !found; position += 1) {
        const pattern = word.slice(0, position) + "*" + word.slice(position + 1);
        if (scannedPatterns.has(pattern)) continue;
        scannedPatterns.add(pattern);
        stats.patternsScanned += 1;
        const bucket = index.get(pattern) || [];

        for (const neighbor of bucket) {
          stats.neighborChecks += 1;
          if (distanceMap.has(neighbor)) continue;
          distanceMap.set(neighbor, distanceMap.get(word) + 1);
          parentMap.set(neighbor, word);
          queue.push(neighbor);
          if (neighbor === target) { found = true; break; }
        }
      }
    }

    if (!distanceMap.has(target)) {
      return { path: null, stats: { ...stats, visitedWords: distanceMap.size } };
    }
    const path = [];
    let current = target;
    while (current !== null) {
      path.push(current);
      current = parentMap.get(current);
    }
    return { path: path.reverse(), stats: { ...stats, visitedWords: distanceMap.size } };
  }

  window.WordLadderAlgorithms = Object.freeze({
    buildWildcardIndex,
    bidirectionalSearch,
    breadthFirstSearch
  });
})();