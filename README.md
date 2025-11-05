# Next.js Analytics Dashboard

A professional, full-featured analytics dashboard built with Next.js 14, TypeScript, and Tailwind CSS. Features real-time data visualization, advanced filtering, dark mode support, and comprehensive testing.

## Features

- **Modern Tech Stack**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Data Visualization**: Interactive charts (Bar, Line, Pie) using Recharts
- **Server-Side Rendering**: Optimized for SEO and fast initial page loads
- **Advanced Filtering**: Filter by date range, user type, and traffic source
- **Dark Mode**: Toggle between light and dark themes with persistence
- **Fully Typed**: Strong TypeScript typing throughout the application
- **Comprehensive Testing**: Unit tests with Jest and React Testing Library
- **CI/CD Pipeline**: Automated testing and deployment with GitHub Actions
- **Responsive Design**: Mobile-first responsive layouts

## Project Structure

```
├── app/
│   ├── globals.css          # Global styles and Tailwind imports
│   ├── layout.tsx            # Root layout with metadata
│   └── page.tsx              # Main dashboard page (Server Component)
├── components/
│   ├── charts/
│   │   ├── BarChart.tsx      # Bar chart component
│   │   ├── LineChart.tsx     # Line chart component
│   │   └── PieChart.tsx      # Pie chart component
│   ├── DashboardClient.tsx   # Client-side dashboard logic
│   ├── DarkModeToggle.tsx    # Dark mode toggle button
│   ├── FilterPanel.tsx       # Analytics filters
│   └── MetricCard.tsx        # Metric display card
├── lib/
│   ├── analyticsApi.ts       # API utilities and data processing
│   └── mockData.ts           # Mock analytics data generator
├── types/
│   └── analytics.ts          # TypeScript type definitions
├── __tests__/
│   ├── analyticsApi.test.ts  # API utility tests
│   ├── DarkModeToggle.test.tsx
│   ├── FilterPanel.test.tsx
│   └── MetricCard.test.tsx
├── .github/
│   └── workflows/
│       └── ci-cd.yml         # GitHub Actions CI/CD pipeline
└── Configuration files
    ├── jest.config.js        # Jest configuration
    ├── jest.setup.js         # Jest setup file
    ├── next.config.js        # Next.js configuration
    ├── tailwind.config.ts    # Tailwind CSS configuration
    ├── tsconfig.json         # TypeScript configuration
    └── package.json          # Project dependencies and scripts
```

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd nextjs-analytics-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report

## Testing

The project includes comprehensive unit tests using Jest and React Testing Library:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

Test coverage includes:
- Component rendering and interactions
- Data filtering and aggregation logic
- Dark mode functionality
- User input handling

## TypeScript Types

All components use strong TypeScript typing. Key types are defined in `types/analytics.ts`:

- `AnalyticsData` - Core analytics data structure
- `AnalyticsFilters` - Filter configuration
- `ChartDataPoint` - Generic chart data
- `AggregatedMetrics` - Calculated metrics
- Component-specific prop types

## CI/CD Pipeline

The project uses GitHub Actions for automated CI/CD:

### Pipeline Stages:

1. **Lint and Type Check**
   - Runs ESLint
   - TypeScript type checking

2. **Test**
   - Runs all unit tests
   - Generates coverage reports
   - Uploads to Codecov

3. **Build**
   - Builds the application
   - Uploads build artifacts

4. **Deploy**
   - **Production**: Deploys to Vercel on push to `main`
   - **Preview**: Deploys preview on pull requests

### Setup for Deployment

To enable automatic deployment to Vercel:

1. Create a Vercel account and project
2. Add the following secrets to your GitHub repository:
   - `VERCEL_TOKEN` - Vercel authentication token
   - `VERCEL_ORG_ID` - Your Vercel organization ID
   - `VERCEL_PROJECT_ID` - Your Vercel project ID

3. Push to `main` branch or create a pull request to trigger deployment

## Dark Mode

Dark mode is implemented using Tailwind CSS's dark mode with class strategy:

- Automatically detects system preference
- Persists user selection in localStorage
- Smooth transitions between themes
- All components support both themes

## Data Visualization

Charts are built with Recharts library:

- **Line Chart**: Shows traffic trends over time
- **Bar Chart**: Compares metrics across traffic sources
- **Pie Chart**: Displays user type distribution

All charts are:
- Responsive and mobile-friendly
- Styled for both light and dark modes
- Fully typed with TypeScript

## Filtering

The dashboard supports multiple filters:

- **Date Range**: Start and end date selection
- **User Type**: Filter by new, returning, or premium users
- **Traffic Source**: Filter by organic, paid, social, direct, or referral

Filters are applied in real-time and can be combined for advanced analysis.

## Performance

- **SSR**: Server-side rendering for initial page load
- **Revalidation**: Data refreshes every hour (configurable)
- **Optimized Rendering**: React memoization for expensive calculations
- **Code Splitting**: Automatic code splitting with Next.js

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Charts by [Recharts](https://recharts.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons and emojis for visual elements
