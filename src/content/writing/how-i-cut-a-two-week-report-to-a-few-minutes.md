---
title: 'How I cut a two-week report to a few minutes'
description: 'An HR benefits report took nearly two weeks of work in Excel. Here is how I rebuilt it in PeopleSoft so HR could run it themselves.'
date: 2026-12-27
tags:
  - PeopleSoft
  - SQL
  - Automation
draft: false
---

When I was a Programmer Analyst at Niagara College, I built reporting for four departments: ITS, Enrolment, Finance and HR. I worked with PeopleSoft, C#, Python and SQL. This is about one HR report that took nearly two weeks to put together by hand, and now takes a few minutes.

## How it worked before

The report covered the benefits each person was receiving. Someone pulled the data from the database and built several Excel reports from it. They compared those reports against each other to make sure the numbers were right, then stitched them together into the final one.

That took nearly two weeks each time, and the report ran twice a year.

## Tracing the old process

The hardest part was working out what the steps were. The person who used to do this work had left, and there wasn't much documentation to follow. I had to trace the steps and recreate the process before I could change it.

Going through it step by step also showed me what the report didn't need. One step added up each person's benefits in a separate Excel file. That file wasn't part of the final report. It was only used as a filter, to find the people whose total was above a certain amount.

The filter mattered, but the extra file didn't. I could do that calculation inside the process and move on.

While I was tracing all this, I wrote a document explaining it, so the next person wouldn't have to start where I did.

## Choosing where to build it

My first thought was to use Python, or to write straight SQL and get the data that way. Either would have been easier and faster to make.

The problem was who would use it. People at the college mostly worked in PeopleSoft. If I built something separate, they would have a new system to learn, and we would have to train them on it. There was a real chance it wouldn't get used.

So we chose PeopleSoft. It took a bit more work to build, but nobody had to be retrained.

## What I built

HR now opens a page in PeopleSoft, picks the date they want the report to use, and runs it. That starts a job in the background, using a PeopleSoft tool called App Engine.

The job does the work that used to be spread across the Excel files. It uses staging tables, which hold the data while the report is being put together. The filter that once needed its own spreadsheet is now one step in that process. The staging tables also keep the data for historical purposes.

When the job finishes, it creates an Excel file and HR downloads it. They still get a spreadsheet at the end, but they no longer have to build it.

## Checking it against the old way

To check the new version, we ran the report once the old way and once the new way, then compared the results. They matched.

## What changed

People were amazed. They hadn't realized this was possible. My boss deserves credit here too, for taking the initiative to start moving old manual work to automated processes.

HR runs the report themselves now. We only step in when they find a bug or an issue.
