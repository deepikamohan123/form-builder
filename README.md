# Form Builder Application

A dynamic form builder built with React, TypeScript, Redux, and Material-UI.

## Features

- Create dynamic forms with customizable fields
- Support for multiple field types: text, number, textarea, select, radio, checkbox, date
- Field validation with custom rules
- Derived fields that compute values based on other fields
- Preview forms as they would appear to end users
- Save and manage forms in localStorage
- Clean, intuitive UI with Material-UI components

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Usage

### Create Form (/create)
- Add fields of different types
- Configure field properties (label, required, default value)
- Set up validation rules
- Create derived fields with formulas
- Save forms to localStorage

### Preview Form (/preview)
- Test forms as end users would see them
- Validate input based on configured rules
- See derived fields update automatically
- Submit forms to test functionality

### My Forms (/myforms)
- View all saved forms
- Preview any saved form
- Delete forms you no longer need

## Technologies Used

- React 18
- TypeScript
- Redux Toolkit
- Material-UI
- React Router
- localStorage for persistence

## Project Structure

```
src/
├── components/          # React components
│   ├── CreateForm.tsx  # Form builder interface
│   ├── PreviewForm.tsx # Form preview/testing
│   ├── MyForms.tsx     # Saved forms list
│   └── Navigation.tsx  # Navigation bar
├── store/              # Redux store
│   ├── store.ts        # Store configuration
│   └── formBuilderSlice.ts # Form builder state
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── validation.ts   # Validation and derived field logic
└── App.tsx             # Main application component
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner 