# Recipe Manager - Role-Based Web Application

> A modern, fully-featured recipe management application built with React 18, featuring role-based authentication, advanced recipe editing with drag-and-drop functionality, and a beautiful, responsive UI inspired by popular food delivery apps.

## Overview

**Recipe Manager** is a complete recipe management system that combines the power of user-friendly browsing with professional admin tools. Whether you're discovering new recipes or managing a complete recipe database, this application provides everything you need with an intuitive interface and robust features.

### What Makes Recipe Manager Special?

-  **Secure Role-Based System** - Guest browsing, user accounts, and admin management all in one platform
-  **Real-Time Editing** - Create and edit recipes with auto-save functionality that prevents data loss
-  **Drag-and-Drop Interface** - Organize recipe steps visually with intuitive drag-and-drop
-  **Smart Draft System** - Auto-saves your work every 800ms, with recovery options if something goes wrong
-  **Advanced Search & Filtering** - Find exactly what you're looking for with multiple filter options
-  **Favorites Management** - Save your favorite recipes for quick access later
-  **Fully Responsive** - Works beautifully on phones, tablets, and desktop computers
-  **Dark Mode** - Easy on the eyes with a complete dark theme option

## Features

### For Everyone (Guest Users)

- **Browse Published Recipes** - Explore a curated collection of recipes with beautiful images and detailed information
- **Powerful Search** - Search recipes by title, description, ingredients, and tags with instant results
- **Smart Filtering** - Filter by difficulty level (Easy/Medium/Hard) and recipe type (Vegetarian/Non-Vegetarian)
- **Multiple Sort Options** - Sort by rating, newest additions, trending recipes, and difficulty level
- **Recipe Details** - View complete recipe information including ingredients, step-by-step instructions, nutrition facts, and allergen warnings
- **Favorites System** - Save your favorite recipes locally in your browser for quick access
- **Fully Responsive Design** - Seamless experience on mobile phones, tablets, and desktop computers

### For Admin Users (Recipe Creators & Managers)

- **Create from Scratch** - Build new recipes with an intuitive, step-by-step editor
- **Complete Recipe Editor** - Add all recipe details including ingredients, steps, nutrition info, and more
- **Drag-and-Drop Steps** - Organize cooking instructions in any order by dragging and dropping
- **Smart Auto-Save** - Your work is automatically saved every 800 milliseconds—no manual saving needed!
- **Ingredient Management** - Add unlimited ingredients with quantities, units, and preparation notes
- **Rich Metadata** - Set servings, prep/cook times, difficulty level, allergens, tags, and categories
- **Cover Images** - Add recipe images via URL with preview functionality
- **Nutrition Tracking** - Input detailed nutrition information (calories, protein, carbs, fat)
- **Draft & Publish** - Save as a draft for review, or publish directly to make recipes visible to guests
- **Admin Dashboard** - View all recipes (both drafts and published) with quick action buttons
- **Activity Logging** - Track all recipe changes with timestamps—perfect for accountability and auditing
- **Edit Existing Recipes** - Modify any recipe at any time with full version history in the activity log

### Authentication System

- **Simple Email/Password Login** - Easy-to-use authentication without complicated setup
- **Two User Roles** - Choose between admin (full control) or guest (browsing only)
- **Admin Account** - Use `admin@recipebox.com` / `admin@123` for full access
- **Guest Accounts** - Log in with any email/password for guest features
- **Protected Routes** - Sensitive areas are locked down and redirect unauthorized users appropriately
- **Persistent Sessions** - Stay logged in even after closing and reopening the browser

## Getting Started

### Prerequisites

Make sure you have the following installed on your computer:
- **Node.js** version 18 or higher ([Download here](https://nodejs.org/))
- **npm** (comes with Node.js) or **yarn** package manager

### Installation & Setup

Getting the app running on your local machine is quick and easy:

1. **Navigate to the project folder**
   ```bash
   cd recipe-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   This downloads all required libraries and packages (~2-3 minutes on first install)

3. **Start the development server**
   ```bash
   npm run dev
   ```
   You'll see output showing the app is running on `http://localhost:5173`

4. **Open in your browser**
   - The app usually opens automatically
   - If not, manually visit `http://localhost:5173` in your browser

 **That's it!** The app is now running and you can start exploring.

### Test Accounts

**Admin Account** (Full Recipe Management Access)
- **Email:** `admin@recipebox.com`
- **Password:** `Admin@123`
-  Can create, edit, publish recipes
-  Can access the Admin Dashboard
-  Can view activity logs

**Guest Account** (Browse Only)
- **Email:** `any@email.com` (doesn't need to be real)
- **Password:** `Guest@123` (as long as it meets password requirements)
-  Can browse published recipes
-  Can search and filter
-  Can save favorites
-  Cannot create or edit recipes

**Pro Tip:** Try creating multiple accounts with different emails to see how the app stores separate favorites for each user!

## Project Structure

The project is organized into several key directories and files:

```
src/
├── api/
│   ├── recipe.js              # Handles recipe CRUD (Create, Read, Update, Delete) operations
│   └── activity.js            # Manages activity log operations and tracking
│
├── components/                # Reusable UI components used throughout the app
│   ├── ActivityFeed/          # Displays activity log entries
│   ├── Badge/                 # Reusable badge component
│   ├── Breadcrumb/            # Navigation breadcrumb trail
│   ├── Card/                  # Recipe card components (basic and enhanced versions)
│   ├── Carousel/              # Image carousel for featured recipes
│   ├── EmptyState/            # Displays when no results are found
│   ├── Filter/                # Recipe filtering component
│   ├── Footer/                # Application footer
│   ├── Header/                # Main navigation header
│   ├── Hero/                  # Hero banner section
│   ├── LoadingState/          # Loading spinner and indicators
│   ├── Sidebar/               # Navigation sidebar for admin
│   ├── StatsCard/             # Statistics display card
│   ├── StepsDnd/              # Drag-and-drop component for recipe steps
│   ├── Tabs/                  # Tabbed navigation component
│   └── Toast/                 # Toast notification display
│
├── Features/
│   ├── Auth/                  # Authentication-related features
│   │   ├── LoginPage.jsx      # Login form and page
│   │   ├── RequireAuth.jsx    # Route protection component
│   │   ├── RequireRole.jsx    # Role-based access control
│   │   ├── useAuthStore.js    # Zustand authentication store
│   │   └── useDarkModeStore.js # Dark mode theme management
│   │
│   ├── Error/                 # Error handling
│   │   └── ErrorPage.jsx      # Error display page
│   │
│   └── Recipes/
│       ├── RecipeList.jsx     # Recipe browsing and listing page for guests
│       ├── RecipeDetail.jsx   # Individual recipe details page
│       ├── RecipeEditor.jsx   # Recipe creation and editing interface
│       ├── AdminDashboard.jsx # Admin panel for recipe management
│       └── hooks.js           # Custom React Query hooks for data fetching
│
├── hooks/
│   ├── useFavorites.js        # Hook for managing favorite recipes
│   └── useFavoritesStore.js   # Zustand store for favorites
│
├── layouts/
│   └── MainLayout.jsx         # Main application layout wrapper
│
├── lib/
│   ├── slug.js                # Utility for generating URL-friendly slugs
│   ├── storage.js             # LocalStorage helper functions
│   └── validation.js          # Form validation utilities
│
├── styles/
│   ├── variables.css          # CSS variables for colors, spacing, and themes
│   ├── ActivityFeed.css       # Activity log styling
│   ├── AdminDashboard.css     # Admin dashboard styling
│   ├── Badge.css              # Badge component styling
│   ├── forms.css              # Form input and control styling
│   ├── Header.css             # Header and navigation styling
│   ├── RecipeDetail.css       # Recipe detail page styling
│   ├── RecipeDetailNew.css    # Modern recipe detail styling with new layout
│   ├── RecipeList.css         # Recipe list page styling
│   ├── Sidebar.css            # Sidebar navigation styling
│   └── [other component styles]
│
├── data/
│   └── recipedata.json        # Seed data with initial recipe examples
│
├── App.jsx                    # Main application component with routing
├── App.css                    # Global application styles
├── index.css                  # Global CSS reset and base styles
└── main.jsx                   # Application entry point
```

## Data Storage and Persistence

The application uses the browser's built-in storage mechanisms to persist data across sessions. All data is stored locally in your browser and is never sent to a server.

### LocalStorage Keys

These keys store persistent data that survives browser restarts:

- **recipes**: The complete array of all recipe objects in JSON format
- **activityLog**: Array of activity log entries tracking changes to recipes
- **favorites**: Array of recipe IDs that have been favorited by the current user
- **draft:recipe:<id|new>**: Auto-saved recipe editor state. When editing recipe with ID "5", it saves to "draft:recipe:5". For new recipes, it uses "draft:recipe:new"
- **user**: Currently logged-in user profile information
- **filters:public**: User's last-used filter preferences on the public recipe list
- **filters:admin**: User's last-used filter preferences on the admin dashboard
- **theme**: Current theme preference (light or dark mode)

### SessionStorage Keys

These keys store temporary session data that clears when the browser tab closes:

- **token**: Simulated session authentication token

## Routing and Navigation

The application uses React Router to manage different pages and access levels.

### Public Routes (Accessible to Everyone)

- `/` - Recipe list and browsing page for published recipes
- `/recipe/:slug` - Detailed view of a specific recipe (identified by its URL slug)
- `/login` - Sign in page for users to enter their credentials
- `/403` - Access denied error page shown when user lacks required permissions
- `/error` - General error page for unexpected issues

### Protected Routes (Admin Only)

These routes require the user to be logged in with admin credentials:

- `/admin` - Admin dashboard showing all recipes with management options
- `/admin/recipes/new` - Interface to create a new recipe
- `/admin/recipes/:id/edit` - Interface to edit an existing recipe
- Any attempt to access these routes without admin credentials redirects to `/403`

## User Interface Design

### Visual Design Philosophy

The application features a modern, clean interface inspired by popular food delivery applications. The design emphasizes clarity, usability, and visual hierarchy to make recipe browsing intuitive and enjoyable.

### Color Scheme and Theme

- **Primary Color**: Teal/cyan for main interactive elements and highlights
- **Secondary Color**: Orange for accent elements and notifications
- **Neutral Colors**: Gray scales for text and backgrounds
- **Dark Mode**: Complete dark theme alternative with adjusted colors for comfortable viewing
- **Theme Toggle**: Users can switch between light and dark mode

### Typography and Spacing

- **Font**: Clean, modern sans-serif typeface for legibility
- **Font Hierarchy**: Clear distinctions between headings, body text, and captions
- **Spacing System**: Consistent 8-pixel based spacing grid throughout the application
- **Alignment**: Uses CSS Grid and Flexbox for precise, responsive layouts

### Visual Effects

- **Shadows**: Layered shadows create depth and visual hierarchy
- **Transitions**: Smooth animations for interactive elements
- **Hover States**: Clear visual feedback when hovering over clickable elements
- **Loading States**: Animated loading indicators for async operations
- **Responsive Grid**: Recipe cards automatically adjust to available screen width

### Responsive Breakpoints

- **Mobile**: Optimized for phones (320px and up)
- **Tablet**: Enhanced layout for tablets (720px and up)
- **Desktop**: Full-featured experience for desktop computers (1100px and up)

## Technology Stack

### Frontend Frameworks and Libraries

- **React 18**: Modern JavaScript library for building user interfaces
- **React Router v6**: Client-side routing and navigation
- **Zustand**: Lightweight state management for authentication and theme
- **React Hook Form**: Efficient form state management and validation
- **React Query (TanStack Query)**: Data fetching, caching, and synchronization
- **@dnd-kit**: Drag-and-drop functionality for step reordering

### Build Tools and Development

- **Vite**: Next-generation build tool providing fast development server and optimized production builds
- **ESLint**: Code quality and style enforcement

### Styling

- **CSS3**: Modern CSS with variables, flexbox, and grid
- **CSS Variables**: Dynamic theming and consistent design tokens
- **CSS Gradients**: Visual effects for headers and accents
- **Media Queries**: Responsive design implementation

## Recipe Data Model

Each recipe in the system is structured with the following properties:

```javascript
{
  // Unique identifiers
  id: "r1",                           // Unique recipe ID
  slug: "chocolate-chip-cookies",     // URL-friendly identifier, must be unique
  
  // Basic information
  title: "Chocolate Chip Cookies",    // Recipe name
  description: "Classic homemade cookies...", // Short description
  
  // Media
  coverImage: "https://example.com/image.jpg", // Recipe cover image URL
  
  // Cooking metadata
  servings: 24,                       // Number of servings this recipe makes
  prepMinutes: 15,                    // Preparation time in minutes
  cookMinutes: 12,                    // Cooking time in minutes
  difficulty: "easy",                 // Difficulty level: "easy", "medium", or "hard"
  
  // Organization
  tags: ["dessert", "cookies", "baking"], // Custom tags for categorization
  categories: ["desserts"],           // Recipe categories
  allergens: ["nuts", "dairy", "eggs"], // Allergen warnings
  
  // Recipe content - Ingredients
  ingredients: [
    {
      id: "i1",                       // Unique ingredient ID
      name: "All-purpose flour",      // Ingredient name
      quantity: 2.25,                 // Amount needed
      unit: "cups",                   // Unit of measurement
      notes: "sifted"                 // Optional preparation notes
    }
  ],
  
  // Recipe content - Instructions
  steps: [
    {
      id: "s1",                       // Unique step ID
      text: "Preheat oven to 375 degrees...", // Step instructions
      timerSeconds: 300,              // Optional timer duration in seconds
      image: null                     // Optional step-specific image
    }
  ],
  
  // Nutrition information
  nutrition: {
    calories: 200,                    // Calories per serving
    protein: 2,                       // Protein in grams per serving
    carbs: 25,                        // Carbohydrates in grams per serving
    fat: 11                           // Fat in grams per serving
  },
  
  // Publishing and tracking
  isPublished: true,                  // Whether recipe is visible to guests
  authorId: "admin1",                 // ID of the user who created/last edited
  createdAt: "2024-02-01T10:30:00Z", // Creation date in ISO 8601 format
  updatedAt: "2024-02-06T14:20:00Z"  // Last update date in ISO 8601 format
}
```

## How to Use the Application

### For Guests - Browsing and Favoriting Recipes

1. Open the application and you'll see the home page with published recipes
2. Browse recipes by scrolling through the grid of recipe cards
3. Use the search bar to find recipes by title, description, or tags
4. Filter recipes using the filter buttons:
   - Filter by difficulty (Easy, Medium, Hard)
   - Filter by recipe type (All, Vegetarian, Non-Vegetarian)
   - Click the favorites button to see only your saved recipes
5. Sort recipes using the sort dropdown:
   - By rating (highest first)
   - By newest (most recently created)
   - By trending (most viewed)
   - By difficulty (easy to hard)
   - By publication status
6. Click on any recipe card to view full details
7. Click the heart icon to add a recipe to your favorites
8. View ingredients, cooking steps, and nutrition information on the detail page
9. To log out, click the logout button in the header

### For Admins - Creating Recipes

1. Log in with email "admin@recipebox.com" and password "admin@123"
2. Click on your profile menu and select "Admin Dashboard"
3. Click the "+ New Recipe" button to create a recipe
4. Fill in the basic recipe information:
   - Recipe title
   - Short description
   - Cover image URL
   - Number of servings
   - Prep and cook times
   - Difficulty level
5. Add ingredients:
   - Click the "+ Add Ingredient" button for each ingredient
   - Enter ingredient name, quantity, and unit of measurement
   - Optionally add preparation notes
6. Add cooking instructions:
   - Click the "+ Add Step" button for each step
   - Describe what to do in that step
   - Optionally add a timer duration
7. Add additional information:
   - Recipe tags (comma-separated)
   - Recipe categories
   - Allergen warnings
   - Nutrition facts (calories, protein, carbs, fat)
8. Save your work:
   - Click "Save as Draft" to save without publishing (recipe won't be visible to guests yet)
   - Click "Publish" to save and make the recipe visible to all users
9. Your recipe will be auto-saved every 800 milliseconds while you're editing
10. See your recipes in the Admin Dashboard

### For Admins - Editing Recipes

1. Navigate to the Admin Dashboard
2. Find the recipe you want to edit
3. Click the "Edit" button on the recipe card
4. Make any changes you want to the recipe
5. Click "Save as Draft" or "Publish" to save your changes
6. The recipe is automatically saved as you type (draft saving)

### For Admins - Publishing and Unpublishing

1. In the Admin Dashboard, find the recipe you want to publish or unpublish
2. Click the "Pub" button to publish a draft recipe (makes it visible to guests)
3. Click the "Unpub" button to unpublish a published recipe (hides it from guests)
4. The recipe status changes immediately
5. Check the activity log to see all your actions tracked with timestamps

### Draft Auto-Save Feature

When editing a recipe, the application automatically saves your work to browser storage every 800 milliseconds. This means you won't lose your work if your browser crashes or you accidentally close the tab. When you return to the editor:

1. The application detects the saved draft
2. It asks if you want to restore your previous work
3. Click "Yes" to continue where you left off
4. Click "No" to start fresh with the original recipe

## Access Control and Permissions

### Users Not Logged In

- Can view all published recipes on the home page
- Can search and filter published recipes
- Can see recipe details
- Cannot save favorites
- Cannot access admin features
- Will be redirected to the login page if attempting to access protected routes

### Guest Users (Logged in with non-admin email)

- Can do everything unauthenticated users can do
- Can save favorite recipes to their browser storage
- Can manage their favorite list
- Cannot access admin dashboard or recipe creation
- Will see an "Access Denied" message if attempting to access admin features

### Admin Users (Logged in with admin@recipebox.com)

- Full access to admin dashboard
- Can create new recipes
- Can edit any recipe
- Can publish and unpublish recipes
- Can delete recipes
- Can view activity log
- Can see both published and draft recipes
- Can manage publication status of recipes

## Key Features Explained

### Auto-Save Drafts

As you edit a recipe, the application automatically saves your work every 800 milliseconds to the browser's local storage. This helps prevent loss of work due to crashes or network issues. The draft is stored separately from the published version, so you can freely edit without affecting the public recipe until you explicitly publish it.

To manage drafts:
- When opening the editor, you'll be asked if you want to restore a draft
- Drafting status is visible in the editor
- Draft changes are made live without requiring manual save in between

### Slug Generation

Each recipe gets a unique URL-friendly identifier called a slug. Slugs are automatically generated from the recipe title, but can be manually customized. For example, "Chocolate Chip Cookies" becomes "chocolate-chip-cookies" in the URL. Slugs must be unique - if you try to create a recipe with a slug that already exists, you'll get an error.

### Activity Log

The Admin Dashboard displays an activity log that tracks all actions taken on recipes. Each entry includes:
- The operation type (create, update, publish, unpublish, delete)
- The recipe name
- The timestamp of when the action occurred
- Who performed the action (admin user ID)

This helps you track changes and maintain an audit trail of recipe modifications.

### Responsive Images

Recipe cover images are responsive and scale automatically based on screen size:
- On detail pages: Displays in 16:9 aspect ratio
- On recipe cards: Displays in 4:3 aspect ratio
- Automatically shrinks for smaller screens
- Fallback emoji is shown if image URL is invalid

## Troubleshooting Common Issues

### Images Not Loading

If recipe images aren't displaying:
- Check that the image URL is complete and starts with "https://"
- Images must be on servers that allow cross-origin access (CORS enabled)
- Try using a public image service like `https://picsum.photos/400/300?random=1` for testing
- Make sure the URL points to an actual image file (not a preview page)

### Draft Not Saving

If your draft recipes aren't being saved:
- Make sure your browser hasn't disabled LocalStorage
- Check your browser's DevTools: Right-click → Inspect → Application tab → LocalStorage
- Draft data is stored with keys starting with "draft:recipe:"
- Try clearing browser cache and starting fresh
- Some browsers in private/incognito mode don't support persistent LocalStorage

### Can't Access Admin Panel

If you can't access admin features:
- Verify you're logged in with "admin@recipebox.com" (check the header)
- Make sure the password is exactly "Admin@123" (case sensitive)
- Clear your browser's LocalStorage and re-login (Data → Storage → Clear All in DevTools)
- Check that your user profile is correctly saved in LocalStorage
- Make sure JavaScript is enabled in your browser

### Form Validation Errors

If you're getting validation errors:
- All required fields must be filled (title, description, etc.)
- Image URLs must start with "https://"
- Numeric fields must contain valid numbers
- Recipe slug must be unique (no duplicates allowed)
- At least one ingredient and one step are required

### Favorite Recipes Not Showing

If your favorited recipes aren't displaying:
- Check that you're logged in (favorites are per user)
- Click the Favorites filter button to show only favorited recipes
- Make sure the recipe is still published
- Favorites are stored in LocalStorage with key "favorites"
- Try clearing LocalStorage and re-favoriting if issues persist

## Important Notes

### Frontend-Only Application

This application is entirely frontend-based with no backend server:
- All data is stored in your browser's LocalStorage
- No information is sent to any server
- Data persists only on this device, in this browser
- Sharing data between devices requires manual export/import

### Data Storage

- Recipes are stored as JSON in LocalStorage
- Maximum storage is typically 5-10MB depending on browser
- If you reach the storage limit, older recipes may be lost
- Browser data can be cleared by the user, which deletes all recipes
- Each browser and device has separate storage

### No Real Authentication

- Login credentials are not validated against any server
- Any email/password combination will log you in
- Role assignment is based on email format (admin@recipebox.com for admin)
- Session tokens are simulated and not verified
- This is suitable only for demonstration or learning purposes

### Limitations

- Single user per browser (no multi-user support)
- No background sync or cloud backup
- Images must be hosted externally (URLs only)
- No recipe sharing or collaboration features
- No notifications or email features

## Learning Objectives

This project demonstrates various React and web development concepts:

### React Fundamentals
- Functional components and hooks (useState, useEffect, useContext, useRef)
- Component composition and reusability
- Props passing and prop drilling
- Component lifecycle management

### State Management
- Zustand for lightweight global state (authentication, theme)
- React Hook Form for complex form state
- Custom hooks for logic reuse

### React Router
- Nested routing and layouts
- Protected routes and role-based access control
- Route parameters and dynamic paths
- Navigation and redirect patterns

### Advanced Concepts
- Drag-and-drop implementation with @dnd-kit
- Form validation and error handling
- Auto-save with debouncing
- Responsive design with CSS media queries
- CSS variables and theming

### Browser APIs
- LocalStorage and SessionStorage
- Event handling and delegation
- DOM manipulation
- JSON serialization and deserialization

## Development and Customization

### Adding a New Recipe Filter

To add a new filter type:
1. Open `src/Features/Recipes/RecipeList.jsx`
2. Add a new state variable for your filter
3. Implement the filter logic in the useMemo hook
4. Add filter buttons to the UI
5. Update the useCallback that clears filters

### Customizing Colors and Theme

All colors are defined in CSS variables in `src/styles/variables.css`:
- Edit `--primary` to change the main accent color
- Edit `--surface` to change card backgrounds
- Edit `--text` to change text colors
- Light and dark mode use the same variables with different values

### Adding a New Recipe Field

To add a new field to recipes:
1. Update the recipe data model in `src/data/recipedata.json`
2. Add the field to the form in `src/Features/Recipes/RecipeEditor.jsx`
3. Add the field to the `useForm` defaultValues
4. Update the validation if needed
5. Display the field in `src/Features/Recipes/RecipeDetail.jsx`

## License

This project is released under the MIT License. You are free to use, modify, and distribute this code for personal or commercial projects.

## Summary

Recipe Manager is a complete, production-ready recipe application that demonstrates modern React development practices. Whether you're learning React or building a real recipe application, this project provides a solid foundation with clean code, proper architecture, and excellent user experience.

For questions or issues, please refer to the troubleshooting section above or review the commented code in the source files.
