# 🚀 Quantum Circuit Simulator

## 🧠 Overview

The **Quantum Circuit Simulator** is an interactive web application for designing, simulating, and visualizing quantum circuits. It simplifies complex quantum computing concepts into a user-friendly interface, making it easier to experiment and learn.

---

## ✨ Features

* 🧩 Drag-and-drop placement for **H**, **X**, **Z**, and **CNOT** quantum gates
* 🔀 Reorder or remove gates in a circuit
* 🔢 Support for **1–4 qubits**
* ⚡ Interactive circuit simulation using state-vector simulation with **1024 measurement shots**
* 📊 Visualization of measurement counts, probabilities, and simulation results
* 🔍 Pre-built example circuits for learning
* 🧠 Circuit optimization insights and simplifications
* 📖 Explanations of circuit behavior

---

## 🛠 Tech Stack

* **Frontend:** React + TypeScript
* **Build Tool:** Vite
* **Styling:** Tailwind CSS + shadcn-ui
* **Data Visualization:** Recharts
* **Routing & Data:** React Router + TanStack Query
* **Animation:** Framer Motion
* **Testing:** Vitest + Testing Library, with Playwright available for end-to-end testing

---

## ▶️ How to Run Locally

### Prerequisites

* [Node.js](https://nodejs.org/) **18 or newer** (developed and tested with Node.js 22)
* npm (bundled with Node.js)

### Install and start

```bash
git clone https://github.com/Mehaboobsania/quantum_hackathon-lords--R3S.git
cd quantum_hackathon-lords--R3S
npm install
npm run dev
```

Then open:

```
http://localhost:8080/
```

If port `8080` is already in use, Vite will choose another port and print it in the terminal. If Vite prints a different local URL, open that URL instead.

---

## 📦 Build

Create a production build:

```bash
npm run build
```

The output is written to `dist/`. Preview it locally with:

```bash
npm run preview
```

A development-mode production build is also available with `npm run build:dev`.

---

## 🧪 Testing

Run the unit/component test suite once:

```bash
npm test
```

Run Vitest in watch mode:

```bash
npm run test:watch
```

Run ESLint:

```bash
npm run lint
```

### Playwright

Playwright is included for end-to-end testing, but this repository does not currently include an e2e test suite. Before adding browser tests, install Playwright's browser binaries:

```bash
npx playwright install
npx playwright test
```

The checked-in Playwright config currently expects the `lovable-agent-playwright-config` helper package.

---

## 🗂 Project Structure

```
src/
  components/   Reusable UI components and quantum circuit components
  hooks/        Custom React hooks
  lib/          Quantum simulation logic and utilities
  pages/        Route-level pages
  test/         Test setup and tests
```

---

## 💡 Problem Statement

Understanding quantum circuits is complex due to abstract mathematical concepts. This project aims to simplify quantum computing by providing a visual and interactive simulation environment.

---

## 🚀 Deployment

The project has been deployed with Vercel.

**Live Link:** https://quantum-hackathon-lords-r3-qjh9jscr9-r3-s.vercel.app

---

## 🚀 Future Enhancements

* More quantum gate support
* Backend integration for advanced simulations
* Export/import circuit functionality
* Deployment for global access

---

## 📌 Note

Minor environment-specific issues may occur while running locally. The project was successfully demonstrated during the hackathon.
