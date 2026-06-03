# Warehouse Management System

A full-stack web application built for managing warehouse operations, including ingredients, recipes, menus, and users.

## 🚀 Tech Stack

- **Frontend:** [Next.js 15](https://nextjs.org/) (App Router), React 19
- **Backend/Database:** [Convex](https://convex.dev/) (Real-time backend)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Language:** TypeScript

## 📦 Features

- **Ingredients Management:** Track and manage raw materials.
- **Recipes Management:** Create and manage recipes composed of various ingredients.
- **Menu Management:** Organize and display final menu items.
- **User Management:** Handle roles and permissions.
- **Real-time Updates:** Data is synchronized in real-time powered by Convex.

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd warehouse-management-system
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Convex:
   ```bash
   npm run convex:dev
   ```
   This will initialize your Convex backend and provide you with the necessary `.env.local` variables.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Project Structure

```
warehouse-management-system/
├── app/               # Next.js App Router (Pages, Layouts)
├── components/        # Reusable React components
├── convex/            # Convex backend logic (Mutations, Queries, Schema)
│   ├── ingredients.ts
│   ├── menu.ts
│   ├── recipes.ts
│   ├── users.ts
│   └── schema.ts
├── docs/              # Documentation files
├── lib/               # Utility functions
├── public/            # Static assets
└── package.json       # Project dependencies and scripts
```

## 📜 Available Scripts

- `npm run dev`: Starts the Next.js development server.
- `npm run build`: Builds the application for production.
- `npm run start`: Starts the Next.js production server.
- `npm run lint`: Runs ESLint to catch errors.
- `npm run convex:dev`: Runs the Convex development server for real-time backend updates.

## 📄 License

This project is licensed under the MIT License.
