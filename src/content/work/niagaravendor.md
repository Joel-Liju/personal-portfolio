---
title: Niagara College Career Fair Form
summary: I rebuilt the career fair registration site in .NET and added a dashboard so organizers can track registrations, attendance, food requests, and fundraising.
role: Software Developer
date: 2025-10-12
tags: [Azure DevOps, SQL Server, .Net, Axe DevTools]
featured: true
draft: false
---

> **No live link:** this form is hosted and run by [Niagara College](https://www.niagaracollege.ca/), not by me, so I've described the project here instead of linking to it.

## The problem

Niagara College runs a career fair where companies come to hire students and graduates. Companies needed a simple way to register for the fair and tell the college what they need, such as food. The existing form relied heavily on JavaScript, and a lot of the requirements had changed since it was built.

## What I built

- **Full rewrite:** I rebuilt the site from scratch, .NET to .NET, moving the logic out of JavaScript and onto the server.
- **Registration:** companies can register for the fair and make their requests, like food, in one place.
- **Organizer dashboard:** I added a new dashboard that shows how much money has been raised, how many companies have registered, how many people are attending, and what food is needed.
- **Data and delivery:** the data lives in SQL Server, the work was delivered through Azure DevOps, and I used Axe DevTools to check accessibility.

## The result

The form is now an integral part of the college's fundraising efforts. Coming back to a rewrite after the [Golf project](/work/niagaragolf), I was able to apply what I had learned there about clear layers and keeping the processing on the server.
