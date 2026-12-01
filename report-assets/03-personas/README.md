# 03 – Personas

Three fictional personas, one for each kind of person who uses the system.

| File | Persona | Main screens |
|---|---|---|
| `persona-1-waiter-rohit.png` | **Rohit Sharma**, 24, waiter: takes orders on his phone during the rush | New order, Order detail, My orders |
| `persona-2-manager-neha.png` | **Neha Kapoor**, 38, restaurant manager: watches service, menu and staff | Dashboard, Late orders, Menu, Staff |
| `persona-3-kitchen-suresh.png` | **Suresh Yadav**, 45, head cook: needs to see what to cook next | Kitchen board |

- `personas.html` is the source. Open it in a browser to edit the text, then ask Claude to re-export the PNGs.
- Each persona lists goals, v1 frustrations, what they need from v2 (with change IDs such as C16), and a short scenario.

## Suggested text for the report

> Three personas represent the people who use the system. **Rohit** (waiter) needs to take orders quickly
> on a phone with one hand. **Neha** (manager) needs an overview of service, early warning of late orders,
> and control of the menu and staff. **Suresh** (kitchen staff) needs to see, from a distance, which orders
> to cook next and how long they have been waiting. Each persona's frustrations map to a pain point in v1, and their
> needs map to specific changes in v2.

## Note on the kitchen persona

In v2 the kitchen uses the **Kitchen board** on a tablet. There is no separate "kitchen" login yet: the board works for
any signed-in account (managers see every order). If an evaluator asks, a dedicated kitchen role, or a read-only
board account, is a natural next step and can be listed under future work.

If you run the survey, you can update the ages, devices and quotes to match what real respondents said.
