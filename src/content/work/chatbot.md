---
title: Capstone project
summary: For my capstone, I helped build a chatbot that answered questions from two knowledge sources, Brock University courses and the Niagara 2022 Canada Games.
role: Full Stack / DevOps
date: 2022-05-01
tags: [Python, Docker, Flask, React]
repo: https://github.com/janecekm/COSC4P02Project2022
featured: false
draft: false
---

> **No live demo:** the app was hosted on Heroku and has since been taken down for lack of use. The code is still on GitHub.

## The problem

For our capstone at Brock University, my team had to build a chatbot that could answer questions about Brock's courses and about the [Canada Games 2022](https://www.canadagames.ca/previous-games/niagara-2022), which took place in Niagara.

## What I built

- **Data pipeline:** we scraped data from the different websites and wrote scripts to clean up what came back.
- **Storage:** the cleaned data was loaded into SQLite, which stores data in flat files. We chose this on purpose, because Heroku didn't offer the amount of free memory we needed for a database server.
- **Back end and front end:** a Python and Flask back end with a React front end.
- **DevOps:** I containerized the app with Docker and built the pipeline that deployed it to Heroku.

## What I learned

This was my first real exposure to Docker, DevOps, and back-end work, and building the deployment pipeline is where I found out how much I enjoy it. It was also my first time building quality software with a team, so I made a lot of mistakes and learned from every one of them.

The lesson I treasure most is that there is always something new to learn and something to experiment with. Just don't forget to have fun while you're at it.
