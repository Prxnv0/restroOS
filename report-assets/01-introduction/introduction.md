# 01 – Introduction

## Context

Many small and medium restaurants still run service on paper. A waiter writes an order on a ticket, carries it
to the kitchen and pins it to a board. Prices and "sold out" dishes live on a printed menu or a chalkboard.
This causes familiar problems:

- tickets fall off the board or get buried, so an order never reaches the kitchen;
- nobody can say how long a table has been waiting without walking to the kitchen and asking;
- a price changes on the board but not in every waiter's head, so guests are charged differently;
- a dish runs out, but waiters keep taking orders for it.

**Restaurant Orders** is a web application that replaces the paper ticket. Waiters create an order for a
table, add dishes, and follow it through the kitchen (*Placed → Accepted → Preparing → Ready → Served*).
Managers keep the menu, prices and availability up to date, see every order, and are alerted when an order
has waited too long.

## The system studied (v1)

Version 1 was built to meet a set of functional requirements: accounts with manager and waiter roles enforced
on the server, an order lifecycle with strict rules, voiding items with a reason, collaborators on an order,
server-side search and filtering, bulk menu updates, slow-order alerts, a dashboard and a CSV export. It is
deployed (Vercel frontend, Render backend, Supabase PostgreSQL) and covered by an automated test suite.

v1 works, but it was built for correctness, not for the people using it. It's a desktop-only interface with
small controls, raw system terms (e.g. "PLACED", order IDs like "3f9a2c1d"), long single-page screens, and
several tasks that require typing what the system already knows (table numbers, waiter IDs, collaborator
emails).

## Project objective

> Identify the usability problems in the existing restaurant-ordering interface and redesign it so that
> waiters, managers and kitchen staff can complete their everyday tasks faster, with fewer errors, on the
> devices they actually use, without losing any of the original functionality.

## Approach

The project follows the user-centred design process in this report:

1. **Pain points**: problems observed in v1 (section 02).
2. **Personas**: three representative users: a waiter, a manager and a head cook (section 03).
3. **Survey**: checking with real users whether they experience these problems (section 04).
4. **Heuristic evaluation**: a review of v1 against Nielsen's 10 usability heuristics, with severity ratings and an automated accessibility audit (section 05).
5. **Information architecture**: v1 vs v2 sitemaps (section 06).
6. **Wireframes → mockups → prototype**: the redesign, from low fidelity to the working v2 application (sections 07–09).
7. **Usability testing**: the same tasks on v1 and v2, measured (section 10).

## Scope

The redesign covers the whole interface (26 changes, two new screens: Kitchen board and Staff management)
and adds only the small backend features the new screens need. All original rules and tests are kept.
The redesigned version (v2) runs locally; the original (v1) remains deployed for comparison.
