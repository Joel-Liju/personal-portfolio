---
title: Niagara College Golf
summary: My first project at Niagara College. I rebuilt the golf tournament registration site in Blazor (.NET) and designed the SQL Server database behind it.
role: Software Developer
date: 2023-10-12
tags: [Azure DevOps, SQL Server, .Net, Blazor]
featured: true
draft: false
---

> **No live link:** this form is hosted and run by [Niagara College](https://www.niagaracollege.ca/), not by me, and it is only open while golf tournament registration is running. Outside of that it shows a "not available" message, so I've described the project here instead of linking to it.

## The problem

This was the first project I was given when I joined Niagara College. The golf tournament registration form was an old web form written in VB, and Microsoft was dropping support for it. That left the college carrying technical debt on a form it relied on every year, so I was tasked with rebuilding the site from scratch.

## What I built

- **Database:** I designed the SQL Server schema myself, including every table and how they relate to each other.
- **Data layer:** I wrote a data layer between the database and the front end, so the UI never talks to the database directly.
- **Front end:** I rebuilt the registration form in Blazor (.NET), keeping the processing on the server side instead of in JavaScript.
- **Delivery:** the work was tracked and delivered through Azure DevOps.

This was where I first put the skills I learned in university into practice on a real production system.

## What I learned

I made mistakes on this design, and learning from them is what made it such a valuable project. The lessons I took from it:

1. Each part of the system should only know about what it needs, and only use the objects it owns.
2. Define the responsibility of each function, class, and layer clearly. When they overlap too much, one code change can break everything.
3. Use JavaScript sparingly and keep the processing on the server side, otherwise the whole flow becomes hard to follow.

I'm still proud of this project, and I've grown a lot as an engineer since building it. I carried these lessons straight into my later work at the college, including the rewrite of the [Career Fair form](/work/niagaravendor).
