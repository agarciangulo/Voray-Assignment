# TDABC Project

An interactive profitability and capacity analyzer that turns Time-Driven Activity-Based Costing (TDABC) from a spreadsheet exercise into a product you can use.

**Live:** https://voray-assignment.vercel.app

## What it is

Most cost accounting is taught — and practiced — in static spreadsheets. You change a number, you re-run a formula, you squint at a pivot table. TDABC Project takes that workflow and turns it into an interactive web app: change an input, see how profit, capacity utilization, and portfolio strategy respond in real time.

The model is grounded in a real managerial accounting problem: a company sells several event-style "products," each consuming shared labor capacity (host identification, venue interaction, list building, guest interaction, etc.). Traditional overhead allocation uses a single blanket markup on labor — which hides which products actually pay their way. TDABC allocates cost based on the **time each activity actually consumes**, which flips the profitability picture in non-obvious ways.

## What you can do with it

- **Profitability** — compare traditional vs. TDABC profit and margin for each product, side by side.
- **Capacity** — see how much of each team's annual capacity each product consumes, and which activities are bottlenecks.
- **Optimizer** — evaluate combinations of products against capacity constraints and find the mix that maximizes profit without overrunning any team.
- **Strategy / sensitivity** — adjust price, cost, and hour assumptions to see which levers actually move the bottom line.

## Why I built it

This started as a class assignment for MIT Sloan's managerial accounting course (15.521). The "deliverable" was a written analysis. I wanted to see if I could do something more useful with it: take the underlying model out of the spreadsheet, make it interactive, and ship it as a product that someone who isn't me could load in a browser and actually learn from.

The interesting work wasn't the accounting — it was the translation. Turning a set of case exhibits into a typed data model, wiring that into a calculation engine pure enough to trust, then layering a UI that makes the results legible without dumbing them down.

## Tech

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **Recharts** for visualizations
- Calculation engine is pure TypeScript in `src/lib/` — fully separable from the UI, fully unit-testable

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Status

Published and stable. Not actively developed — built as a finished piece.
