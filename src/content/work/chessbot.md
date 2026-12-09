---
title: Chess Game
summary: I built a chess engine in Java with a friend for a class project, and learned firsthand how search depth and memory use shape performance.
role: Software Developer
date: 2020-12-23
tags: [Java, AI, Java GUI]
featured: false
draft: false
---

> **Private repository:** the code is kept private so that Brock University students can't copy it for their own projects.

## What I built

For a class project, a friend and I built a chess engine in Java with a Java GUI. The engine picks its moves with alpha-beta pruning, which cuts branches of the decision tree that can't change the result.

To keep the solution well structured, we used design patterns such as contracts, factories, and abstract data types.

![Chess Game](./pictures/chess.png)

## What I learned

The biggest weakness was memory. We stored the board as a 2D array holding every piece's information, and copied that whole array for each move we explored. That made the engine slow and heavy, and it capped how deep the decision tree could go.

It taught me how much the choice of data structure decides what an algorithm can do. If I built this game again, how I represent and copy the board would be the first thing I'd change.
